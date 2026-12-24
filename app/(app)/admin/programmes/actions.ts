"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prismaUnscoped } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import {
  activateProgramme,
  listAccessibleProgrammes,
  requirePlatformAdmin,
} from "@/lib/programme";
import { createProgrammeWithClone, type CloneSelection } from "@/lib/programme-clone";

export async function getProgrammesAdminData() {
  await requirePlatformAdmin();
  const programmes = await prismaUnscoped.programme.findMany({
    orderBy: [{ is_active: "desc" }, { libelle: "asc" }],
    include: {
      _count: {
        select: { chantiers: true, membres: true },
      },
    },
  });
  return { programmes };
}

export async function createProgrammeAction(formData: FormData) {
  const session = await requirePlatformAdmin();
  const clone: CloneSelection = {
    parametres: formData.get("parametres") === "on",
    statuts: formData.get("statuts") === "on",
    optionsRaid: formData.get("optionsRaid") === "on",
    typesComites: formData.get("typesComites") === "on",
    modelesJalons: formData.get("modelesJalons") === "on",
  };
  const sourceRaw = String(formData.get("sourceProgrammeId") ?? "");
  const wantsClone = Object.values(clone).some(Boolean);
  try {
    await createProgrammeWithClone({
      code: String(formData.get("code") ?? ""),
      libelle: String(formData.get("libelle") ?? ""),
      description: String(formData.get("description") ?? ""),
      couleur: String(formData.get("couleur") ?? "#0A3C74"),
      sourceProgrammeId: wantsClone && sourceRaw ? sourceRaw : null,
      clone,
      creatorUserId: session.userId,
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Création impossible.";
    redirect(`/admin/programmes?error=${encodeURIComponent(message)}`);
  }
  revalidatePath("/admin/programmes");
  redirect("/admin/programmes?created=1");
}

export async function switchProgrammeAction(formData: FormData) {
  const session = await getSession();
  if (!session.userId || session.isMaintenance) redirect("/login");
  const programmeId = String(formData.get("programmeId") ?? "");
  const access = await listAccessibleProgrammes(session.userId);
  const chosen = access.find((p) => p.id === programmeId);
  if (!chosen) redirect("/");
  await activateProgramme(session, chosen);
  const next = String(formData.get("next") ?? "");
  const dest =
    next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/login")
      ? next
      : "/";
  redirect(dest);
}
