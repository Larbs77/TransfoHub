/**
 * Server-only RAID code allocation (uses Prisma / PostgreSQL).
 * Do not import this module from Client Components.
 */
import { prisma } from "@/lib/prisma";
import { readProgrammeIdFromSession } from "@/lib/session";
import {
  formatRaidCode,
  raidCodePrefixForType,
} from "@/lib/raid-code";

type Queryable = {
  $queryRaw: typeof prisma.$queryRaw;
  $executeRaw: typeof prisma.$executeRaw;
};

/**
 * Atomically allocate the next code for a RAID type (A_00001, R_00002, …).
 * Safe under concurrent creates (Postgres upsert + RETURNING).
 */
async function resolveSequenceProgrammeId(
  explicit?: string | null
): Promise<string> {
  if (explicit) return explicit;
  const fromSession = await readProgrammeIdFromSession();
  if (fromSession) return fromSession;
  const only = await prisma.programme.findFirst({
    where: { is_active: true },
    orderBy: { createdAt: "asc" },
    select: { id: true },
  });
  if (!only) throw new Error("Aucun programme actif pour allouer un code RAID.");
  return only.id;
}

export async function allocateNextRaidCode(
  type: string,
  db: Queryable = prisma,
  programmeId?: string | null
): Promise<string> {
  const prefix = raidCodePrefixForType(type);
  if (!prefix) {
    throw new Error(
      `Type RAID inconnu pour code automatique : « ${type} » (Action, Risque, Information, Décision)`
    );
  }
  const pid = await resolveSequenceProgrammeId(programmeId);

  const rows = await db.$queryRaw<Array<{ last: number }>>`
    INSERT INTO "RaidCodeSequence" ("programmeId", "type", "last")
    VALUES (${pid}, ${type}, 1)
    ON CONFLICT ("programmeId", "type") DO UPDATE
    SET "last" = "RaidCodeSequence"."last" + 1
    RETURNING "last"
  `;
  const last = rows[0]?.last;
  if (last == null || !Number.isFinite(Number(last))) {
    throw new Error("Impossible d'allouer un code RAID");
  }
  return formatRaidCode(prefix, Number(last));
}

/**
 * After importing an explicit code, raise the sequence so auto-codes do not clash.
 */
export async function bumpRaidCodeSequenceIfNeeded(
  type: string,
  number: number,
  db: Queryable = prisma,
  programmeId?: string | null
): Promise<void> {
  if (!Number.isInteger(number) || number < 1) return;
  const pid = await resolveSequenceProgrammeId(programmeId);
  await db.$executeRaw`
    INSERT INTO "RaidCodeSequence" ("programmeId", "type", "last")
    VALUES (${pid}, ${type}, ${number})
    ON CONFLICT ("programmeId", "type") DO UPDATE
    SET "last" = GREATEST("RaidCodeSequence"."last", EXCLUDED."last")
  `;
}
