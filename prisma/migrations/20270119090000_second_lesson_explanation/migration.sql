-- Stage 24b: a second, different explanation per skill ("Learn it another way").
-- DropIndex
DROP INDEX "curriculum"."skill_lessons_skillId_language_key";

-- AlterTable
ALTER TABLE "curriculum"."skill_lessons" ADD COLUMN     "explanation" INTEGER NOT NULL DEFAULT 1;

-- CreateIndex
CREATE UNIQUE INDEX "skill_lessons_skillId_language_explanation_key" ON "curriculum"."skill_lessons"("skillId", "language", "explanation");

