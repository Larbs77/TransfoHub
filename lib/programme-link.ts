import { prismaUnscoped } from "@/lib/prisma";
import { listAccessibleProgrammes } from "@/lib/programme";
import { getSession } from "@/lib/session";

export type ProgrammeSwitchTarget = {
  programmeId: string;
  libelle: string;
  title: string;
};

async function offerIfOtherProgramme(
  programmeId: string,
  title: string
): Promise<ProgrammeSwitchTarget | null> {
  const session = await getSession();
  if (!session.userId || session.programmeActifId === programmeId) return null;
  const access = await listAccessibleProgrammes(session.userId);
  const programme = access.find((p) => p.id === programmeId);
  if (!programme) return null;
  return { programmeId, libelle: programme.libelle, title };
}

/** When the active programme hides the row, offer to open the programme that owns it. */
export async function foreignChantierOffer(
  id: string
): Promise<ProgrammeSwitchTarget | null> {
  const row = await prismaUnscoped.chantier.findUnique({
    where: { id },
    select: { nom: true, programmeId: true },
  });
  if (!row) return null;
  return offerIfOtherProgramme(row.programmeId, row.nom);
}

export async function foreignRaidOffer(
  id: string
): Promise<ProgrammeSwitchTarget | null> {
  const row = await prismaUnscoped.raid.findUnique({
    where: { id },
    select: { intitule: true, code: true, programmeId: true },
  });
  if (!row) return null;
  return offerIfOtherProgramme(row.programmeId, `${row.code} — ${row.intitule}`);
}
