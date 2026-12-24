-- A person (Ressource) can be mobilized on one or more programmes.
-- Existing people are attached to the initial portfolio only.

CREATE TABLE "ProgrammeRessource" (
    "ressourceId" TEXT NOT NULL,
    "programmeId" TEXT NOT NULL,
    "roleCode" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ProgrammeRessource_pkey" PRIMARY KEY ("ressourceId", "programmeId")
);

CREATE INDEX "ProgrammeRessource_programmeId_idx" ON "ProgrammeRessource"("programmeId");

ALTER TABLE "ProgrammeRessource"
    ADD CONSTRAINT "ProgrammeRessource_ressourceId_fkey"
    FOREIGN KEY ("ressourceId") REFERENCES "Ressource"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ProgrammeRessource"
    ADD CONSTRAINT "ProgrammeRessource_programmeId_fkey"
    FOREIGN KEY ("programmeId") REFERENCES "Programme"("id") ON DELETE CASCADE ON UPDATE CASCADE;

INSERT INTO "ProgrammeRessource" ("ressourceId", "programmeId", "roleCode", "createdAt")
SELECT
    r."id",
    '00000000-0000-4000-8000-000000000001',
    COALESCE(
        (
            SELECT pm."roleCode"
            FROM "ProgrammeMembre" pm
            INNER JOIN "User" u ON u."id" = pm."userId"
            WHERE u."ressourceId" = r."id"
              AND pm."programmeId" = '00000000-0000-4000-8000-000000000001'
            LIMIT 1
        ),
        (SELECT u."role" FROM "User" u WHERE u."ressourceId" = r."id" LIMIT 1),
        ''
    ),
    CURRENT_TIMESTAMP
FROM "Ressource" r;
