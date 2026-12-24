-- The app role lives on ProgrammeMembre (the account), not on the person.
ALTER TABLE "ProgrammeRessource" DROP COLUMN IF EXISTS "roleCode";
