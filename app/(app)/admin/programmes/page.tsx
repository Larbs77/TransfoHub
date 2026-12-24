import { requirePlatformAdmin } from "@/lib/programme";
import { getProgrammesAdminData } from "./actions";
import { ProgrammeAdmin } from "./programme-admin";

export default async function ProgrammesPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; created?: string }>;
}) {
  await requirePlatformAdmin();
  const [{ programmes }, params] = await Promise.all([
    getProgrammesAdminData(),
    searchParams,
  ]);

  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto max-w-5xl space-y-6 p-4 md:p-6">
        <ProgrammeAdmin
          programmes={programmes.map((p) => ({
            id: p.id,
            code: p.code,
            libelle: p.libelle,
            description: p.description,
            couleur: p.couleur,
            is_active: p.is_active,
            chantiers: p._count.chantiers,
            membres: p._count.membres,
          }))}
          error={params.error ? decodeURIComponent(params.error) : ""}
          notice={
            params.created
              ? "Programme créé. Mobilisez les personnes sur Ressources, puis réglez leurs rôles sur Utilisateurs."
              : ""
          }
        />
      </main>
    </div>
  );
}
