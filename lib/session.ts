import { getIronSession } from "iron-session";
import { cookies } from "next/headers";

/** Role code (dynamic — matches AppRole.code). */
export type Role = string;

export type DashboardType = "complete" | "limited";

export interface SessionData {
  userId: string;
  username: string;
  /** Effective role inside the active programme. */
  role: Role;
  mustChangePwd: boolean;
  ressourceId: string | null;
  dashboardType: DashboardType;
  /** File-based system maintenance user (not in DB). */
  isMaintenance?: boolean;
  /** Portfolio currently open. Empty until login resolution. */
  programmeActifId?: string | null;
  /** User.role === Admin. Sees every programme and may create one. */
  isPlatformAdmin?: boolean;
}

export const sessionOptions = {
  password: process.env.SESSION_SECRET!,
  cookieName: "pmo_session",
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
    sameSite: "lax" as const,
    maxAge: 60 * 60 * 8, // 8 hours
  },
};

export async function getSession() {
  const cookieStore = await cookies();
  return getIronSession<SessionData>(cookieStore, sessionOptions);
}

/** Programme of the open session. Null outside a request, for maintenance, and before the choice. */
export async function readProgrammeIdFromSession(): Promise<string | null> {
  try {
    const session = await getSession();
    if (!session.userId || session.isMaintenance) return null;
    return session.programmeActifId || null;
  } catch {
    return null;
  }
}
