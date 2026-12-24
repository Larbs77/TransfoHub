import { redirect } from "next/navigation";
import { AuthBrandShell } from "@/components/auth-brand-shell";
import { getSession } from "@/lib/auth";
import { listAccessibleProgrammes } from "@/lib/programme";
import { chooseProgrammeAction } from "./actions";

export default async function ChoixProgrammePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await getSession();
  if (!session.userId || session.isMaintenance) redirect("/login");
  if (session.mustChangePwd) redirect("/change-password");

  const access = await listAccessibleProgrammes(session.userId);
  if (access.length === 0) redirect("/aucun-programme");

  const params = await searchParams;
  const failed = params.error === "1";

  return (
    <AuthBrandShell>
      <div className="w-full max-w-lg rounded-2xl border bg-card p-6 shadow-sm">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#00BDBB]">
          TransfoHub
        </p>
        <h1 className="mt-1 text-2xl font-bold text-primary">Choisir un programme</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Votre compte ouvre plusieurs programmes. Le choix est mémorisé pour les prochaines connexions. Vous pourrez en changer depuis la barre du haut.
        </p>
        {failed && (
          <p className="mt-3 text-sm text-destructive">
            Ce programme n&apos;est plus disponible pour votre compte.
          </p>
        )}
        <div className="mt-5 space-y-2">
          {access.map((programme) => (
            <form key={programme.id} action={chooseProgrammeAction}>
              <input type="hidden" name="programmeId" value={programme.id} />
              <button
                type="submit"
                className="flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors hover:border-[#0A3C74] hover:bg-accent"
              >
                <span>
                  <span className="block font-medium text-foreground">
                    {programme.libelle}
                  </span>
                  <span className="text-xs text-muted-foreground">{programme.code}</span>
                </span>
                <span
                  className="size-3 shrink-0 rounded-full"
                  style={{ backgroundColor: programme.couleur }}
                />
              </button>
            </form>
          ))}
        </div>
      </div>
    </AuthBrandShell>
  );
}
