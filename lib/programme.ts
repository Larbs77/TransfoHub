import type { IronSession } from "iron-session";
import { redirect } from "next/navigation";
import { prismaUnscoped } from "@/lib/prisma";
import { getRoleByCode, resolveAllowedPages } from "@/lib/roles";
import { getSession, type SessionData } from "@/lib/session";

export type ProgrammeAccess = {
  id: string;
  code: string;
  libelle: string;
  couleur: string;
  roleCode: string;
};

const programmeSelect = {
  id: true,
  code: true,
  libelle: true,
  couleur: true,
  is_active: true,
} as const;

/**
 * Programmes the user may open.
 * A platform Admin (User.role) sees every active programme.
 * Everyone else sees active memberships only.
 */
export async function listAccessibleProgrammes(
  userId: string
): Promise<ProgrammeAccess[]> {
  const user = await prismaUnscoped.user.findUnique({
    where: { id: userId },
    select: { role: true },
  });
  if (!user) return [];

  const memberships = await prismaUnscoped.programmeMembre.findMany({
    where: {
      userId,
      is_active: true,
      programme: { is_active: true },
    },
    select: {
      roleCode: true,
      programme: { select: programmeSelect },
    },
    orderBy: { programme: { libelle: "asc" } },
  });

  if (user.role === "Admin") {
    const all = await prismaUnscoped.programme.findMany({
      where: { is_active: true },
      select: programmeSelect,
      orderBy: { libelle: "asc" },
    });
    return all.map((programme) => ({
      id: programme.id,
      code: programme.code,
      libelle: programme.libelle,
      couleur: programme.couleur,
      roleCode:
        memberships.find((m) => m.programme.id === programme.id)?.roleCode ??
        "Admin",
    }));
  }

  return memberships.map((m) => ({
    id: m.programme.id,
    code: m.programme.code,
    libelle: m.programme.libelle,
    couleur: m.programme.couleur,
    roleCode: m.roleCode,
  }));
}

export async function activateProgramme(
  session: IronSession<SessionData>,
  programme: ProgrammeAccess
) {
  session.programmeActifId = programme.id;
  session.role = programme.roleCode;
  session.isPlatformAdmin = session.isPlatformAdmin || programme.roleCode === "Admin";
  await prismaUnscoped.user.update({
    where: { id: session.userId },
    data: { dernierProgrammeId: programme.id },
  });
  const user = await prismaUnscoped.user.findUnique({
    where: { id: session.userId },
    select: { role: true },
  });
  session.isPlatformAdmin = user?.role === "Admin";
  await session.save();
}

type ProgrammeLinkDb = {
  programmeRessource: {
    findMany: (args: {
      where: { ressourceId: string };
      select: { programmeId: true };
    }) => Promise<{ programmeId: string }[]>;
    deleteMany: (args: {
      where: { ressourceId: string };
    }) => Promise<unknown>;
    createMany: (args: {
      data: { ressourceId: string; programmeId: string }[];
    }) => Promise<unknown>;
  };
  user: {
    findUnique: (args: {
      where: { ressourceId: string };
      select: { id: true; role: true };
    }) => Promise<{ id: string; role: string } | null>;
  };
  programmeMembre: {
    updateMany: (args: {
      where: { userId: string; programmeId: { in: string[] } };
      data: { is_active: false };
    }) => Promise<unknown>;
  };
};

/**
 * Replace the programmes a person is mobilized on.
 * Dropping a programme closes the linked account's access to it.
 * Roles are not stored here.
 */
export async function setRessourceProgrammes(
  db: ProgrammeLinkDb,
  ressourceId: string,
  programmeIds: string[]
) {
  const unique = [...new Set(programmeIds.filter(Boolean))];
  const next = new Set(unique);
  const existing = await db.programmeRessource.findMany({
    where: { ressourceId },
    select: { programmeId: true },
  });
  const removed = existing
    .map((row) => row.programmeId)
    .filter((id) => !next.has(id));

  await db.programmeRessource.deleteMany({ where: { ressourceId } });
  if (unique.length > 0) {
    await db.programmeRessource.createMany({
      data: unique.map((programmeId) => ({ ressourceId, programmeId })),
    });
  }

  if (removed.length === 0) return;
  const account = await db.user.findUnique({
    where: { ressourceId },
    select: { id: true, role: true },
  });
  if (!account || account.role === "Admin") return;
  await db.programmeMembre.updateMany({
    where: { userId: account.id, programmeId: { in: removed } },
    data: { is_active: false },
  });
}

export async function listActiveProgrammes() {
  return prismaUnscoped.programme.findMany({
    where: { is_active: true },
    orderBy: { libelle: "asc" },
    select: { id: true, code: true, libelle: true },
  });
}

/** Attach a user to the programme currently open. */
export async function ensureProgrammeMembership(
  userId: string,
  roleCode: string,
  programmeId?: string | null
) {
  const pid = programmeId || (await readActiveProgrammeId());
  if (!pid) return;
  await prismaUnscoped.programmeMembre.upsert({
    where: { userId_programmeId: { userId, programmeId: pid } },
    create: { userId, programmeId: pid, roleCode, is_active: true },
    update: { roleCode, is_active: true },
  });
}

export async function readActiveProgrammeId(): Promise<string | null> {
  const session = await getSession();
  return session.programmeActifId || null;
}

function safeInternalPath(raw: string | null | undefined): string | null {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return null;
  if (
    raw.startsWith("/login") ||
    raw.startsWith("/choix-programme") ||
    raw.startsWith("/aucun-programme") ||
    raw.startsWith("/change-password")
  ) {
    return null;
  }
  return raw;
}

/** One programme, or a still-valid last programme: enter. Otherwise the chooser. */
export async function redirectAfterAuth(
  userId: string,
  rawRedirect?: string | null
): Promise<never> {
  const access = await listAccessibleProgrammes(userId);
  if (access.length === 0) redirect("/aucun-programme");

  const user = await prismaUnscoped.user.findUnique({
    where: { id: userId },
    select: { dernierProgrammeId: true, role: true },
  });
  const remembered = access.find((p) => p.id === user?.dernierProgrammeId);
  const chosen = access.length === 1 ? access[0] : remembered ?? null;
  if (!chosen) redirect("/choix-programme");

  const session = await getSession();
  session.isPlatformAdmin = user?.role === "Admin";
  await activateProgramme(session, chosen);

  const role = await getRoleByCode(chosen.roleCode);
  let pages = resolveAllowedPages(role);
  if (chosen.roleCode === "Admin" || user?.role === "Admin") {
    pages = ["/", ...pages];
  }
  const asked = safeInternalPath(rawRedirect);
  const landing = asked || (pages.includes("/") ? "/" : pages[0] || "/");
  redirect(landing);
}

export async function requirePlatformAdmin(): Promise<SessionData> {
  const session = await getSession();
  if (!session.userId || session.isMaintenance) {
    redirect("/login");
  }
  const user = await prismaUnscoped.user.findUnique({
    where: { id: session.userId },
    select: { role: true },
  });
  if (user?.role !== "Admin") {
    throw new Error("Accès réservé à l'administrateur de la plateforme.");
  }
  return session as SessionData;
}
