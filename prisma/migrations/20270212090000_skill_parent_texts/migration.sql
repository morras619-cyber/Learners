-- Stage 24e: parent wording per skill ("what to work on next", "try this together").
-- AlterTable
ALTER TABLE "curriculum"."diagnostic_skills" ADD COLUMN     "tryTogether" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "workOnNext" TEXT NOT NULL DEFAULT '';
