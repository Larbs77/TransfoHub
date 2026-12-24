import { createPrismaClient } from "@/lib/create-prisma";
import { withProgrammeScope } from "@/lib/programme-scope";
import type { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  prismaUnscoped: PrismaClient | undefined;
  prismaModelStamp?: string;
};

/**
 * Bump whenever the Prisma schema gains fields/models so HMR drops a stale
 * singleton (otherwise findUnique/update rejects unknown fields).
 */
const PRISMA_MODEL_STAMP = "programme-v4";

function clientLooksCurrent(client: PrismaClient): boolean {
  try {
    const c = client as unknown as {
      user?: unknown;
      appRole?: { findFirst?: unknown };
      mailServerConfig?: { findFirst?: unknown };
      relanceRun?: { findMany?: unknown };
      comiteParametre?: { findMany?: unknown };
      equipe?: { findMany?: unknown };
      ressourceEquipeFonctionnelle?: { findMany?: unknown };
      raidComment?: { findMany?: unknown };
      raidCommentMention?: { findMany?: unknown };
      raidPartage?: { findMany?: unknown };
      raidAuditLog?: { findMany?: unknown };
      raidFieldOption?: { findMany?: unknown };
      equipeRaidCategorieAccess?: { findMany?: unknown };
      raidCodeSequence?: { findFirst?: unknown };
      notification?: { findMany?: unknown };
      workflowRequest?: { findMany?: unknown };
      workstreamTemplate?: { findMany?: unknown };
      activiteTemplate?: { findMany?: unknown };
      workstream?: { findMany?: unknown };
      activite?: { findMany?: unknown };
      userChantierConsultation?: { findMany?: unknown };
      adherenceDependant?: { findMany?: unknown };
      _runtimeDataModel?: {
        models?: Record<
          string,
          { fields?: Record<string, unknown> | Array<{ name: string }> }
        >;
      };
    };
    // Force recreate when new models are missing (stale HMR singleton).
    if (!c.user) return false;
    if (typeof (c as { programme?: { findMany?: unknown } }).programme?.findMany !== "function") {
      return false;
    }
    if (typeof c.appRole?.findFirst !== "function") return false;
    if (typeof c.mailServerConfig?.findFirst !== "function") return false;
    if (typeof c.relanceRun?.findMany !== "function") return false;
    if (typeof c.comiteParametre?.findMany !== "function") return false;
    if (typeof c.equipe?.findMany !== "function") return false;
    if (typeof c.ressourceEquipeFonctionnelle?.findMany !== "function") return false;
    if (typeof c.raidComment?.findMany !== "function") return false;
    if (typeof c.raidCommentMention?.findMany !== "function") return false;
    if (typeof c.raidPartage?.findMany !== "function") return false;
    if (typeof c.raidAuditLog?.findMany !== "function") return false;
    if (typeof c.raidFieldOption?.findMany !== "function") return false;
    if (typeof c.equipeRaidCategorieAccess?.findMany !== "function") return false;
    if (typeof c.raidCodeSequence?.findFirst !== "function") return false;
    if (typeof c.notification?.findMany !== "function") return false;
    if (typeof c.workflowRequest?.findMany !== "function") return false;
    if (typeof c.workstreamTemplate?.findMany !== "function") return false;
    if (typeof c.activiteTemplate?.findMany !== "function") return false;
    if (typeof c.workstream?.findMany !== "function") return false;
    if (typeof c.activite?.findMany !== "function") return false;
    if (typeof c.userChantierConsultation?.findMany !== "function") return false;
    if (typeof c.adherenceDependant?.findMany !== "function") return false;

    const comiteModel = c._runtimeDataModel?.models?.Comite;
    if (comiteModel?.fields) {
      const fields = comiteModel.fields;
      const hasChantierId = Array.isArray(fields)
        ? fields.some((f) => f.name === "chantierId")
        : "chantierId" in fields;
      if (!hasChantierId) return false;
      const hasCreatedBy = Array.isArray(fields)
        ? fields.some((f) => f.name === "createdByUserId")
        : "createdByUserId" in fields;
      if (!hasCreatedBy) return false;
    }
    const comiteParamModel = c._runtimeDataModel?.models?.ComiteParametre;
    if (comiteParamModel?.fields) {
      const fields = comiteParamModel.fields;
      const hasNiveau = Array.isArray(fields)
        ? fields.some((f) => f.name === "niveau")
        : "niveau" in fields;
      if (!hasNiveau) return false;
    }

    const chantierModel = c._runtimeDataModel?.models?.Chantier;
    if (chantierModel?.fields) {
      const fields = chantierModel.fields;
      const hasLien = Array.isArray(fields)
        ? fields.some((f) => f.name === "lien_espace_documentaire")
        : "lien_espace_documentaire" in fields;
      if (!hasLien) return false;
    }

    const raidModel = c._runtimeDataModel?.models?.Raid;
    if (raidModel?.fields) {
      const fields = raidModel.fields;
      const hasCode = Array.isArray(fields)
        ? fields.some((f) => f.name === "code")
        : "code" in fields;
      if (!hasCode) return false;
      const hasMaitrise = Array.isArray(fields)
        ? fields.some((f) => f.name === "niveau_maitrise")
        : "niveau_maitrise" in fields;
      if (!hasMaitrise) return false;
      const hasRisqueLie = Array.isArray(fields)
        ? fields.some((f) => f.name === "risqueLieId")
        : "risqueLieId" in fields;
      if (!hasRisqueLie) return false;
      const hasRaidDeletedAt = Array.isArray(fields)
        ? fields.some((f) => f.name === "deletedAt")
        : "deletedAt" in fields;
      if (!hasRaidDeletedAt) return false;
    }

    const adherenceModel = c._runtimeDataModel?.models?.Adherence;
    if (adherenceModel?.fields) {
      const fields = adherenceModel.fields;
      const hasDeletedAt = Array.isArray(fields)
        ? fields.some((f) => f.name === "deletedAt")
        : "deletedAt" in fields;
      if (!hasDeletedAt) return false;
      const hasLivrables = Array.isArray(fields)
        ? fields.some((f) => f.name === "livrables")
        : "livrables" in fields;
      if (!hasLivrables) return false;
    }

    const mailModel = c._runtimeDataModel?.models?.MailServerConfig;
    if (mailModel?.fields) {
      const fields = mailModel.fields;
      const hasAppUrl = Array.isArray(fields)
        ? fields.some((f) => f.name === "app_url")
        : "app_url" in fields;
      if (!hasAppUrl) return false;
      const hasAppMail = Array.isArray(fields)
        ? fields.some((f) => f.name === "app_mail_enabled")
        : "app_mail_enabled" in fields;
      if (!hasAppMail) return false;
      const hasRelanceMail = Array.isArray(fields)
        ? fields.some((f) => f.name === "relance_mail_enabled")
        : "relance_mail_enabled" in fields;
      if (!hasRelanceMail) return false;
    }

    const favoriModel = c._runtimeDataModel?.models?.FavoriChantier;
    if (favoriModel?.fields) {
      const fields = favoriModel.fields;
      const hasUserId = Array.isArray(fields)
        ? fields.some((f) => f.name === "userId")
        : "userId" in fields;
      if (!hasUserId) return false;
    }

    return true;
  } catch {
    return false;
  }
}

function getClients(): { scoped: PrismaClient; base: PrismaClient } {
  const cached = globalForPrisma.prisma;
  const baseCached = globalForPrisma.prismaUnscoped;
  const stampOk = globalForPrisma.prismaModelStamp === PRISMA_MODEL_STAMP;

  if (cached && baseCached && stampOk && clientLooksCurrent(cached)) {
    return { scoped: cached, base: baseCached };
  }

  if (baseCached) {
    void baseCached.$disconnect().catch(() => undefined);
  }

  const base = createPrismaClient();
  const scoped = withProgrammeScope(base);
  globalForPrisma.prisma = scoped;
  globalForPrisma.prismaUnscoped = base;
  globalForPrisma.prismaModelStamp = PRISMA_MODEL_STAMP;
  return { scoped, base };
}

function proxyClient(pick: "scoped" | "base"): PrismaClient {
  return new Proxy({} as PrismaClient, {
    get(_target, prop, receiver) {
      const client = getClients()[pick];
      const value = Reflect.get(client, prop, receiver);
      return typeof value === "function" ? value.bind(client) : value;
    },
  });
}

/** Queries follow the active programme when the session has one. */
export const prisma = proxyClient("scoped");

/**
 * Full database. Used to clone a catalogue from another programme
 * and to read rows while checking their programme.
 */
export const prismaUnscoped = proxyClient("base");
