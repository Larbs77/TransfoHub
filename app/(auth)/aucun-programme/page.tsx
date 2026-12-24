import { redirect } from "next/navigation";
import { AuthBrandShell } from "@/components/auth-brand-shell";
import { logoutAction } from "@/app/(auth)/login/actions";
import { getSession } from "@/lib/auth";
import { listAccessibleProgrammes } from "@/lib/programme";

export default async function AucunProgrammePage() {
  const session = await getSession();
  if (!session.userId || session.isMaintenance) redirect("/login");
  if (session.mustChangePwd) redirect("/change-password");

  const access = await listAccessibleProgrammes(session.userId);
  if (access.length > 0) redirect("/choix-programme");

  return (
    <AuthBrandShell>
      <div className="w-full max-w-lg rounded-2xl border bg-card p-6 shadow-sm">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#00BDBB]">
          TransfoHub
        </p>
        <h1 className="mt-1 text-2xl font-bold text-primary">Aucun programme</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Votre compte n&apos;est rattaché à aucun programme actif. Un administrateur de la plateforme doit vous affecter un programme avant que vous puissiez entrer.
        </p>
        <form action={logoutAction} className="mt-5">
          <button
            type="submit"
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            Se déconnecter
          </button>
        </form>
      </div>
    </AuthBrandShell>
  );
}
