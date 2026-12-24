import type { PrismaClient } from "@/generated/prisma/client";
import { readProgrammeIdFromSession } from "@/lib/session";

/**
 * Models that store programmeId. Lists, counts and creates follow the session.
 * find/update/delete by id are checked so a guessed UUID cannot cross portfolios.
 */
const DIRECT = new Set([
  "Chantier",
  "Rmd",
  "Raid",
  "Comite",
  "ComiteParametre",
  "Settings",
  "StatusConfig",
  "RaidFieldOption",
  "Adherence",
  "JalonTemplate",
]);

/** Child rows: the programme is the parent's. */
const RELATION_SCOPE: Record<string, (programmeId: string) => object> = {
  Jalon: (programmeId) => ({ chantier: { programmeId } }),
  MembreEquipe: (programmeId) => ({ chantier: { programmeId } }),
  SaisieTemps: (programmeId) => ({ chantier: { programmeId } }),
  ConsultationQuestion: (programmeId) => ({ chantier: { programmeId } }),
  FavoriChantier: (programmeId) => ({ chantier: { programmeId } }),
  ChantierRmd: (programmeId) => ({ chantier: { programmeId } }),
  UserChantierConsultation: (programmeId) => ({ chantier: { programmeId } }),
  Workstream: (programmeId) => ({ jalon: { chantier: { programmeId } } }),
  Activite: (programmeId) => ({
    workstream: { jalon: { chantier: { programmeId } } },
  }),
  AdherenceDependant: (programmeId) => ({ adherence: { programmeId } }),
  WorkstreamTemplate: (programmeId) => ({ jalonTemplate: { programmeId } }),
  ActiviteTemplate: (programmeId) => ({
    workstreamTemplate: { jalonTemplate: { programmeId } },
  }),
  Equipe: (programmeId) => ({
    OR: [
      { type: "institutionnelle" },
      { chantier: { programmeId } },
    ],
  }),
  Ressource: (programmeId) => ({
    programmeLiens: { some: { programmeId } },
  }),
};

const LIST_OPS = new Set([
  "findMany",
  "findFirst",
  "findFirstOrThrow",
  "count",
  "aggregate",
  "groupBy",
  "updateMany",
  "deleteMany",
]);

const ID_OPS = new Set([
  "findUnique",
  "findUniqueOrThrow",
  "update",
  "delete",
  "upsert",
]);

type AnyArgs = {
  where?: Record<string, unknown>;
  data?: Record<string, unknown> | Record<string, unknown>[];
  create?: Record<string, unknown>;
};

function delegateName(model: string): string {
  return model.charAt(0).toLowerCase() + model.slice(1);
}

function mergeWhere(where: unknown, scope: object) {
  if (
    !where ||
    (typeof where === "object" &&
      Object.keys(where as object).length === 0)
  ) {
    return scope;
  }
  return { AND: [where, scope] };
}

function scopeFor(model: string, programmeId: string): object | null {
  if (DIRECT.has(model)) return { programmeId };
  const rel = RELATION_SCOPE[model];
  return rel ? rel(programmeId) : null;
}

function programmeOfRow(
  model: string,
  row: Record<string, unknown> | null,
  activeProgrammeId?: string
): string | "shared" | null {
  if (!row) return null;
  if (model === "Ressource") {
    const links = row.programmeLiens as { programmeId?: string }[] | undefined;
    if (links?.some((link) => link.programmeId === activeProgrammeId)) {
      return "shared";
    }
    return null;
  }
  if (typeof row.programmeId === "string") return row.programmeId;
  if (model === "Equipe") {
    if (row.type === "institutionnelle") return "shared";
    const chantier = row.chantier as { programmeId?: string } | null | undefined;
    return chantier?.programmeId ?? null;
  }
  const chantier = row.chantier as { programmeId?: string } | undefined;
  if (chantier?.programmeId) return chantier.programmeId;
  const jalon = row.jalon as { chantier?: { programmeId?: string } } | undefined;
  if (jalon?.chantier?.programmeId) return jalon.chantier.programmeId;
  const workstream = row.workstream as
    | { jalon?: { chantier?: { programmeId?: string } } }
    | undefined;
  if (workstream?.jalon?.chantier?.programmeId) {
    return workstream.jalon.chantier.programmeId;
  }
  const adherence = row.adherence as { programmeId?: string } | undefined;
  if (adherence?.programmeId) return adherence.programmeId;
  const jalonTemplate = row.jalonTemplate as { programmeId?: string } | undefined;
  if (jalonTemplate?.programmeId) return jalonTemplate.programmeId;
  const workstreamTemplate = row.workstreamTemplate as
    | { jalonTemplate?: { programmeId?: string } }
    | undefined;
  if (workstreamTemplate?.jalonTemplate?.programmeId) {
    return workstreamTemplate.jalonTemplate.programmeId;
  }
  return null;
}

const PRECHECK_SELECT: Record<string, object> = {
  Chantier: { programmeId: true },
  Rmd: { programmeId: true },
  Raid: { programmeId: true },
  Comite: { programmeId: true },
  ComiteParametre: { programmeId: true },
  Settings: { programmeId: true },
  StatusConfig: { programmeId: true },
  RaidFieldOption: { programmeId: true },
  Adherence: { programmeId: true },
  JalonTemplate: { programmeId: true },
  Jalon: { chantier: { select: { programmeId: true } } },
  MembreEquipe: { chantier: { select: { programmeId: true } } },
  SaisieTemps: { chantier: { select: { programmeId: true } } },
  ConsultationQuestion: { chantier: { select: { programmeId: true } } },
  FavoriChantier: { chantier: { select: { programmeId: true } } },
  ChantierRmd: { chantier: { select: { programmeId: true } } },
  UserChantierConsultation: { chantier: { select: { programmeId: true } } },
  Workstream: { jalon: { select: { chantier: { select: { programmeId: true } } } } },
  Activite: {
    workstream: {
      select: { jalon: { select: { chantier: { select: { programmeId: true } } } } },
    },
  },
  AdherenceDependant: { adherence: { select: { programmeId: true } } },
  WorkstreamTemplate: { jalonTemplate: { select: { programmeId: true } } },
  ActiviteTemplate: {
    workstreamTemplate: { select: { jalonTemplate: { select: { programmeId: true } } } },
  },
  Equipe: { type: true, chantier: { select: { programmeId: true } } },
  Ressource: { programmeLiens: { select: { programmeId: true } } },
};

function stampCreate(data: Record<string, unknown>, programmeId: string) {
  if (!data.programmeId && !data.programme) data.programmeId = programmeId;
}

/**
 * Returns a client that hides other programmes whenever a session has one.
 * Scripts and the maintenance user have no programmeActifId, so they see the whole database.
 */
export function withProgrammeScope(base: PrismaClient): PrismaClient {
  const extended = base.$extends({
    query: {
      $allModels: {
        async $allOperations({ model, operation, args, query }) {
          const programmeId = await readProgrammeIdFromSession();
          const scope = programmeId ? scopeFor(model, programmeId) : null;
          if (!programmeId || !scope) return query(args);

          const a = args as AnyArgs;

          if (LIST_OPS.has(operation)) {
            a.where = mergeWhere(a.where, scope) as AnyArgs["where"];
            return query(args);
          }

          if (operation === "create" && DIRECT.has(model) && a.data && !Array.isArray(a.data)) {
            stampCreate(a.data, programmeId);
            return query(args);
          }

          if (operation === "createMany" && DIRECT.has(model) && Array.isArray(a.data)) {
            for (const row of a.data) stampCreate(row, programmeId);
            return query(args);
          }

          if (operation === "upsert" && DIRECT.has(model) && a.create) {
            stampCreate(a.create, programmeId);
          }

          if (ID_OPS.has(operation) && a.where && PRECHECK_SELECT[model]) {
            const delegate = (
              base as unknown as Record<
                string,
                {
                  findUnique: (q: {
                    where: unknown;
                    select: object;
                  }) => Promise<Record<string, unknown> | null>;
                }
              >
            )[delegateName(model)];
            const existing = await delegate.findUnique({
              where: a.where,
              select: PRECHECK_SELECT[model],
            });
            const owner = programmeOfRow(model, existing, programmeId);
            if (existing && owner !== "shared" && owner !== programmeId) {
              if (operation === "findUnique") return null;
              throw new Error("Élément hors du programme actif.");
            }
          }

          return query(args);
        },
      },
    },
  });

  return extended as unknown as PrismaClient;
}
