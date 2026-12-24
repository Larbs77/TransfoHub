"use server";

import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { activateProgramme, listAccessibleProgrammes } from "@/lib/programme";

export async function chooseProgrammeAction(formData: FormData) {
  const session = await getSession();
  if (!session.userId || session.isMaintenance) redirect("/login");
  if (session.mustChangePwd) redirect("/change-password");

  const programmeId = String(formData.get("programmeId") ?? "");
  const access = await listAccessibleProgrammes(session.userId);
  const chosen = access.find((p) => p.id === programmeId);
  if (!chosen) {
    redirect("/choix-programme?error=1");
  }
  await activateProgramme(session, chosen);
  redirect("/");
}
