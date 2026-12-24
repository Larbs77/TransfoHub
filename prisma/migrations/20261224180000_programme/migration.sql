-- Multi-programme: one portfolio boundary. Existing rows become TRANSFORMATION.

CREATE TABLE "Programme" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "libelle" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "couleur" TEXT NOT NULL DEFAULT '#0A3C74',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Programme_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Programme_code_key" ON "Programme"("code");
CREATE INDEX "Programme_is_active_idx" ON "Programme"("is_active");

INSERT INTO "Programme" ("id", "code", "libelle", "description", "couleur", "is_active", "createdAt", "updatedAt")
VALUES (
    '00000000-0000-4000-8000-000000000001',
    'TRANSFORMATION',
    'Programme de transformation',
    'Programme initial repris de la base existante.',
    '#0A3C74',
    true,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
);

-- User memory of the last programme
ALTER TABLE "User" ADD COLUMN "dernierProgrammeId" TEXT;
CREATE INDEX "User_dernierProgrammeId_idx" ON "User"("dernierProgrammeId");
ALTER TABLE "User"
    ADD CONSTRAINT "User_dernierProgrammeId_fkey"
    FOREIGN KEY ("dernierProgrammeId") REFERENCES "Programme"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE "ProgrammeMembre" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "programmeId" TEXT NOT NULL,
    "roleCode" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ProgrammeMembre_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ProgrammeMembre_userId_programmeId_key" ON "ProgrammeMembre"("userId", "programmeId");
CREATE INDEX "ProgrammeMembre_programmeId_idx" ON "ProgrammeMembre"("programmeId");
CREATE INDEX "ProgrammeMembre_userId_idx" ON "ProgrammeMembre"("userId");

ALTER TABLE "ProgrammeMembre"
    ADD CONSTRAINT "ProgrammeMembre_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ProgrammeMembre"
    ADD CONSTRAINT "ProgrammeMembre_programmeId_fkey"
    FOREIGN KEY ("programmeId") REFERENCES "Programme"("id") ON DELETE CASCADE ON UPDATE CASCADE;

INSERT INTO "ProgrammeMembre" ("id", "userId", "programmeId", "roleCode", "is_active", "createdAt", "updatedAt")
SELECT
    md5(u."id" || '00000000-0000-4000-8000-000000000001'),
    u."id",
    '00000000-0000-4000-8000-000000000001',
    u."role",
    true,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM "User" u;

-- Helper: attach programmeId, enforce NOT NULL, add FK.
-- Applied inline per table so the migration stays explicit.

ALTER TABLE "Chantier" ADD COLUMN "programmeId" TEXT;
UPDATE "Chantier" SET "programmeId" = '00000000-0000-4000-8000-000000000001';
ALTER TABLE "Chantier" ALTER COLUMN "programmeId" SET NOT NULL;
DROP INDEX "Chantier_code_key";
CREATE UNIQUE INDEX "Chantier_programmeId_code_key" ON "Chantier"("programmeId", "code");
CREATE INDEX "Chantier_programmeId_idx" ON "Chantier"("programmeId");
ALTER TABLE "Chantier"
    ADD CONSTRAINT "Chantier_programmeId_fkey"
    FOREIGN KEY ("programmeId") REFERENCES "Programme"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "Rmd" ADD COLUMN "programmeId" TEXT;
UPDATE "Rmd" SET "programmeId" = '00000000-0000-4000-8000-000000000001';
ALTER TABLE "Rmd" ALTER COLUMN "programmeId" SET NOT NULL;
CREATE INDEX "Rmd_programmeId_idx" ON "Rmd"("programmeId");
ALTER TABLE "Rmd"
    ADD CONSTRAINT "Rmd_programmeId_fkey"
    FOREIGN KEY ("programmeId") REFERENCES "Programme"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "Raid" ADD COLUMN "programmeId" TEXT;
UPDATE "Raid" SET "programmeId" = '00000000-0000-4000-8000-000000000001';
ALTER TABLE "Raid" ALTER COLUMN "programmeId" SET NOT NULL;
DROP INDEX "Raid_code_key";
CREATE UNIQUE INDEX "Raid_programmeId_code_key" ON "Raid"("programmeId", "code");
CREATE INDEX "Raid_programmeId_idx" ON "Raid"("programmeId");
ALTER TABLE "Raid"
    ADD CONSTRAINT "Raid_programmeId_fkey"
    FOREIGN KEY ("programmeId") REFERENCES "Programme"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "RaidCodeSequence" DROP CONSTRAINT "RaidCodeSequence_pkey";
ALTER TABLE "RaidCodeSequence" ADD COLUMN "programmeId" TEXT;
UPDATE "RaidCodeSequence" SET "programmeId" = '00000000-0000-4000-8000-000000000001';
ALTER TABLE "RaidCodeSequence" ALTER COLUMN "programmeId" SET NOT NULL;
ALTER TABLE "RaidCodeSequence" ADD CONSTRAINT "RaidCodeSequence_pkey" PRIMARY KEY ("programmeId", "type");
ALTER TABLE "RaidCodeSequence"
    ADD CONSTRAINT "RaidCodeSequence_programmeId_fkey"
    FOREIGN KEY ("programmeId") REFERENCES "Programme"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Comite" ADD COLUMN "programmeId" TEXT;
UPDATE "Comite" SET "programmeId" = '00000000-0000-4000-8000-000000000001';
ALTER TABLE "Comite" ALTER COLUMN "programmeId" SET NOT NULL;
CREATE INDEX "Comite_programmeId_idx" ON "Comite"("programmeId");
ALTER TABLE "Comite"
    ADD CONSTRAINT "Comite_programmeId_fkey"
    FOREIGN KEY ("programmeId") REFERENCES "Programme"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "ComiteParametre" ADD COLUMN "programmeId" TEXT;
UPDATE "ComiteParametre" SET "programmeId" = '00000000-0000-4000-8000-000000000001';
ALTER TABLE "ComiteParametre" ALTER COLUMN "programmeId" SET NOT NULL;
DROP INDEX "ComiteParametre_name_key";
CREATE UNIQUE INDEX "ComiteParametre_programmeId_name_key" ON "ComiteParametre"("programmeId", "name");
CREATE INDEX "ComiteParametre_programmeId_idx" ON "ComiteParametre"("programmeId");
ALTER TABLE "ComiteParametre"
    ADD CONSTRAINT "ComiteParametre_programmeId_fkey"
    FOREIGN KEY ("programmeId") REFERENCES "Programme"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "Settings" ADD COLUMN "programmeId" TEXT;
UPDATE "Settings" SET "programmeId" = '00000000-0000-4000-8000-000000000001';
ALTER TABLE "Settings" ALTER COLUMN "programmeId" SET NOT NULL;
CREATE UNIQUE INDEX "Settings_programmeId_key" ON "Settings"("programmeId");
ALTER TABLE "Settings"
    ADD CONSTRAINT "Settings_programmeId_fkey"
    FOREIGN KEY ("programmeId") REFERENCES "Programme"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "StatusConfig" ADD COLUMN "programmeId" TEXT;
UPDATE "StatusConfig" SET "programmeId" = '00000000-0000-4000-8000-000000000001';
ALTER TABLE "StatusConfig" ALTER COLUMN "programmeId" SET NOT NULL;
DROP INDEX "StatusConfig_type_label_key";
CREATE UNIQUE INDEX "StatusConfig_programmeId_type_label_key" ON "StatusConfig"("programmeId", "type", "label");
CREATE INDEX "StatusConfig_programmeId_idx" ON "StatusConfig"("programmeId");
ALTER TABLE "StatusConfig"
    ADD CONSTRAINT "StatusConfig_programmeId_fkey"
    FOREIGN KEY ("programmeId") REFERENCES "Programme"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "RaidFieldOption" ADD COLUMN "programmeId" TEXT;
UPDATE "RaidFieldOption" SET "programmeId" = '00000000-0000-4000-8000-000000000001';
ALTER TABLE "RaidFieldOption" ALTER COLUMN "programmeId" SET NOT NULL;
DROP INDEX "RaidFieldOption_kind_label_key";
CREATE UNIQUE INDEX "RaidFieldOption_programmeId_kind_label_key" ON "RaidFieldOption"("programmeId", "kind", "label");
CREATE INDEX "RaidFieldOption_programmeId_idx" ON "RaidFieldOption"("programmeId");
ALTER TABLE "RaidFieldOption"
    ADD CONSTRAINT "RaidFieldOption_programmeId_fkey"
    FOREIGN KEY ("programmeId") REFERENCES "Programme"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "Adherence" ADD COLUMN "programmeId" TEXT;
UPDATE "Adherence" SET "programmeId" = '00000000-0000-4000-8000-000000000001';
ALTER TABLE "Adherence" ALTER COLUMN "programmeId" SET NOT NULL;
DROP INDEX "Adherence_code_key";
CREATE UNIQUE INDEX "Adherence_programmeId_code_key" ON "Adherence"("programmeId", "code");
CREATE INDEX "Adherence_programmeId_idx" ON "Adherence"("programmeId");
ALTER TABLE "Adherence"
    ADD CONSTRAINT "Adherence_programmeId_fkey"
    FOREIGN KEY ("programmeId") REFERENCES "Programme"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "JalonTemplate" ADD COLUMN "programmeId" TEXT;
UPDATE "JalonTemplate" SET "programmeId" = '00000000-0000-4000-8000-000000000001';
ALTER TABLE "JalonTemplate" ALTER COLUMN "programmeId" SET NOT NULL;
CREATE INDEX "JalonTemplate_programmeId_idx" ON "JalonTemplate"("programmeId");
ALTER TABLE "JalonTemplate"
    ADD CONSTRAINT "JalonTemplate_programmeId_fkey"
    FOREIGN KEY ("programmeId") REFERENCES "Programme"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Institutional team names stay unique. Functional names may repeat across programmes.
DROP INDEX "Equipe_name_key";
CREATE UNIQUE INDEX "Equipe_name_institutionnelle_key"
    ON "Equipe"("name")
    WHERE "type" = 'institutionnelle';
