import { getRessources } from "@/app/(app)/actions";
import { getEquipesForSelect } from "@/app/(app)/admin/equipes/actions";
import { getActiveRolesForSelect } from "@/app/(app)/admin/roles/actions";
import { getSession, requirePageAccess } from "@/lib/auth";
import { listActiveProgrammes } from "@/lib/programme";
import { RessourcesList } from "@/components/ressources-list";

export default async function RessourcesPage() {
  await requirePageAccess("/ressources");
  const session = await getSession();
  const canCreateAccount = session.role === "Admin";

  const [ressources, equipesInstitutionnelles, equipesFonctionnelles, activeRoles, programmes] =
    await Promise.all([
      getRessources(),
      getEquipesForSelect({
        activeOnly: false,
        type: "institutionnelle",
      }).catch(() => []),
      getEquipesForSelect({
        activeOnly: false,
        type: "fonctionnelle",
      }).catch(() => []),
      canCreateAccount
        ? getActiveRolesForSelect().catch(() => [])
        : Promise.resolve([]),
      listActiveProgrammes(),
    ]);

  const equipes = [...equipesInstitutionnelles, ...equipesFonctionnelles];

  return (
    <RessourcesList
      ressources={ressources}
      equipes={equipes}
      activeRoles={activeRoles}
      canCreateAccount={canCreateAccount}
      programmes={programmes}
      activeProgrammeId={session.programmeActifId ?? ""}
    />
  );
}
