import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { NavBar } from "@/components/nav-bar";
import { ChatWidget } from "@/components/chat-widget";
import { UserProvider } from "@/components/user-provider";
import { UserThemeSync } from "@/components/user-theme-sync";
import {
  getRoleByCode,
  resolveAllowedPages,
  resolveAllowedWritePages,
  resolveRaidCreateScope,
} from "@/lib/roles";
import {
  getUserConsultationChantierIds,
  getUserMemberChantierIds,
} from "@/lib/auth";
import {
  LEGACY_ROLE_COLORS,
  LEGACY_ROLE_LABELS,
} from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { listAccessibleProgrammes } from "@/lib/programme";
import type { Theme } from "@/lib/theme-script";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session.userId) {
    redirect("/login");
  }

  // File-based maintenance user → critical console only
  if (session.isMaintenance) {
    redirect("/maintenance/db");
  }

  if (session.mustChangePwd) {
    redirect("/change-password");
  }

  if (!session.programmeActifId) {
    redirect("/choix-programme");
  }

  const [role, dbUser, programmes] = await Promise.all([
    getRoleByCode(session.role),
    prisma.user.findUnique({
      where: { id: session.userId },
      select: {
        first_name: true,
        last_name: true,
        username: true,
        role: true,
        avatar_url: true,
        theme_preference: true,
        updatedAt: true,
      },
    }),
    listAccessibleProgrammes(session.userId),
  ]);

  const allowedPages = resolveAllowedPages(role);
  if (
    dbUser?.role === "Admin" &&
    !allowedPages.includes("/admin/programmes")
  ) {
    allowedPages.push("/admin/programmes");
  }
  const allowedWritePages = resolveAllowedWritePages(role);
  const canUseApp = !!role?.is_active;
  const consultationChantierIds = canUseApp
    ? await getUserConsultationChantierIds(session)
    : [];
  const memberChantierIdsRaw = canUseApp
    ? await getUserMemberChantierIds(session)
    : [];
  const memberChantierIds =
    memberChantierIdsRaw === "all" ? [] : memberChantierIdsRaw;
  const roleLabel =
    role?.label ?? LEGACY_ROLE_LABELS[session.role] ?? session.role;
  const roleColor =
    role?.color ?? LEGACY_ROLE_COLORS[session.role] ?? "#6b7280";
  const fullName = `${dbUser?.first_name ?? ""} ${dbUser?.last_name ?? ""}`.trim();
  const displayName = fullName || dbUser?.username || session.username;
  const themePreference: Theme =
    dbUser?.theme_preference === "dark" ? "dark" : "light";

  return (
    <UserProvider
      user={{
        userId: session.userId,
        username: session.username,
        displayName,
        avatarUrl: dbUser?.avatar_url ?? "",
        avatarVersion: dbUser?.updatedAt
          ? new Date(dbUser.updatedAt).getTime()
          : 0,
        role: session.role,
        roleLabel,
        roleColor,
        allowedPages: canUseApp ? allowedPages : [],
        allowedWritePages: canUseApp ? allowedWritePages : [],
        ressourceId: session.ressourceId,
        dashboardType: session.dashboardType || "complete",
        raidCreateScope: canUseApp ? resolveRaidCreateScope(role) : "none",
        chantierScope: canUseApp
          ? session.role === "Admin"
            ? "all"
            : role?.chantier_scope === "all" ||
                role?.chantier_scope === "assigned"
              ? role.chantier_scope
              : "none"
          : "none",
        consultationChantierIds: canUseApp ? consultationChantierIds : [],
        memberChantierIds: canUseApp ? memberChantierIds : [],
      }}
    >
      <UserThemeSync preference={themePreference} />
      <NavBar
        programmes={programmes.map((p) => ({
          id: p.id,
          code: p.code,
          libelle: p.libelle,
        }))}
        activeProgrammeId={session.programmeActifId}
      >
        {children}
      </NavBar>
      {session.role === "Admin" && <ChatWidget />}
    </UserProvider>
  );
}
