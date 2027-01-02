-- Stage 24c: re-check question forms and the re-check about a week later.
-- CreateEnum
CREATE TYPE "curriculum"."DiagnosticItemUse" AS ENUM ('practice', 'recheck');

-- AlterTable
ALTER TABLE "curriculum"."diagnostic_items" ADD COLUMN     "use" "curriculum"."DiagnosticItemUse" NOT NULL DEFAULT 'practice';

-- AlterTable
ALTER TABLE "app"."attempts" ADD COLUMN     "laterRecheck" BOOLEAN NOT NULL DEFAULT false;
