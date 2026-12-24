import { prisma } from "@/lib/prisma";
import { readProgrammeIdFromSession } from "@/lib/session";

/** Settings row of the active programme. Scripts without a session get the oldest row. */
export async function getProgrammeSettings() {
  const programmeId = await readProgrammeIdFromSession();
  if (!programmeId) {
    return prisma.settings.findFirst({ orderBy: { id: "asc" } });
  }
  return prisma.settings.findFirst({ where: { programmeId } });
}
