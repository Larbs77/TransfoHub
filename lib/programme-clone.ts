import { prismaUnscoped } from "@/lib/prisma";

export type CloneSelection = {
  parametres: boolean;
  statuts: boolean;
  optionsRaid: boolean;
  typesComites: boolean;
  modelesJalons: boolean;
};

export async function createProgrammeWithClone(input: {
  code: string;
  libelle: string;
  description?: string;
  couleur?: string;
  sourceProgrammeId: string | null;
  clone: CloneSelection;
  creatorUserId: string;
}) {
  const code = input.code.trim().toUpperCase().replace(/\s+/g, "_");
  const libelle = input.libelle.trim();
  if (!code) throw new Error("Le code du programme est obligatoire.");
  if (code.length > 40) throw new Error("Le code ne peut pas dépasser 40 caractères.");
  if (!/^[A-Z0-9_-]+$/.test(code)) {
    throw new Error("Le code ne peut contenir que des lettres, chiffres, _ et -.");
  }
  if (!libelle) throw new Error("Le libellé du programme est obligatoire.");

  const clash = await prismaUnscoped.programme.findUnique({ where: { code } });
  if (clash) throw new Error("Un programme avec ce code existe déjà.");

  const sourceId = input.sourceProgrammeId;
  if (sourceId) {
    const source = await prismaUnscoped.programme.findUnique({
      where: { id: sourceId },
      select: { id: true },
    });
    if (!source) throw new Error("Programme source introuvable.");
  }

  return prismaUnscoped.$transaction(async (tx) => {
    const programme = await tx.programme.create({
      data: {
        code,
        libelle,
        description: (input.description ?? "").trim(),
        couleur: input.couleur || "#0A3C74",
        is_active: true,
      },
    });

    await tx.programmeMembre.create({
      data: {
        userId: input.creatorUserId,
        programmeId: programme.id,
        roleCode: "Admin",
        is_active: true,
      },
    });

    if (!sourceId) return programme;
    const clone = input.clone;

    if (clone.parametres) {
      const settings = await tx.settings.findUnique({
        where: { programmeId: sourceId },
      });
      if (settings) {
        await tx.settings.create({
          data: {
            programmeId: programme.id,
            seuil_relance_jours: settings.seuil_relance_jours,
            seuil_qa_critique_heures: settings.seuil_qa_critique_heures,
            poids_precadrage: settings.poids_precadrage,
            poids_cadrage: settings.poids_cadrage,
            poids_execution: settings.poids_execution,
            poids_cloture: settings.poids_cloture,
            planning_detail_gouvernance: settings.planning_detail_gouvernance,
          },
        });
      }
    }

    if (clone.statuts) {
      const rows = await tx.statusConfig.findMany({
        where: { programmeId: sourceId },
      });
      if (rows.length) {
        await tx.statusConfig.createMany({
          data: rows.map((row) => ({
            programmeId: programme.id,
            type: row.type,
            label: row.label,
            color: row.color,
            position: row.position,
          })),
        });
      }
    }

    if (clone.optionsRaid) {
      const rows = await tx.raidFieldOption.findMany({
        where: { programmeId: sourceId },
      });
      if (rows.length) {
        await tx.raidFieldOption.createMany({
          data: rows.map((row) => ({
            programmeId: programme.id,
            kind: row.kind,
            label: row.label,
            color: row.color,
            position: row.position,
          })),
        });
      }
    }

    if (clone.typesComites) {
      const rows = await tx.comiteParametre.findMany({
        where: { programmeId: sourceId },
      });
      if (rows.length) {
        await tx.comiteParametre.createMany({
          data: rows.map((row) => ({
            programmeId: programme.id,
            name: row.name,
            description: row.description,
            frequency: row.frequency,
            niveau: row.niveau,
            owner: row.owner,
            equipeId: row.equipeId,
            short_label: row.short_label,
            color: row.color,
            position: row.position,
            is_active: row.is_active,
          })),
        });
      }
    }

    if (clone.modelesJalons) {
      const templates = await tx.jalonTemplate.findMany({
        where: { programmeId: sourceId },
        include: {
          workstreams: { include: { activites: true }, orderBy: { ordre: "asc" } },
        },
        orderBy: { ordre: "asc" },
      });
      for (const template of templates) {
        await tx.jalonTemplate.create({
          data: {
            programmeId: programme.id,
            phase: template.phase,
            nom: template.nom,
            ordre: template.ordre,
            offsetPct: template.offsetPct,
            workstreams: {
              create: template.workstreams.map((ws) => ({
                nom: ws.nom,
                ordre: ws.ordre,
                description: ws.description,
                activites: {
                  create: ws.activites.map((act) => ({
                    nom: act.nom,
                    ordre: act.ordre,
                    description: act.description,
                  })),
                },
              })),
            },
          },
        });
      }
    }

    return programme;
  });
}
