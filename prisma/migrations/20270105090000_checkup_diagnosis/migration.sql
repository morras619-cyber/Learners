-- CreateEnum
CREATE TYPE "curriculum"."DiagnosticSkillKind" AS ENUM ('target', 'earlier');

-- CreateEnum
CREATE TYPE "curriculum"."DiagnosticCategory" AS ENUM ('conceptual', 'procedural', 'application', 'misconception_check');

-- CreateEnum
CREATE TYPE "app"."SessionKind" AS ENUM ('practice', 'checkup', 'lesson', 'guided', 'independent', 'retest');

-- AlterTable
ALTER TABLE "app"."attempts" ADD COLUMN     "category" "curriculum"."DiagnosticCategory",
ADD COLUMN     "diagnosticItemId" UUID,
ADD COLUMN     "misconceptionCode" TEXT,
ADD COLUMN     "notSure" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "skillId" UUID;

-- AlterTable
ALTER TABLE "app"."practice_sessions" ADD COLUMN     "kind" "app"."SessionKind" NOT NULL DEFAULT 'practice',
ADD COLUMN     "skillId" UUID;

-- CreateTable
CREATE TABLE "curriculum"."diagnostic_skills" (
    "id" UUID NOT NULL,
    "curriculumVersionId" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "topicId" UUID NOT NULL,
    "kind" "curriculum"."DiagnosticSkillKind" NOT NULL,
    "gradeLabel" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "childName" TEXT NOT NULL,
    "childNameAf" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL,
    "status" "curriculum"."ContentStatus" NOT NULL DEFAULT 'draft',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "diagnostic_skills_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "curriculum"."diagnostic_skill_objectives" (
    "skillId" UUID NOT NULL,
    "objectiveId" UUID NOT NULL,

    CONSTRAINT "diagnostic_skill_objectives_pkey" PRIMARY KEY ("skillId","objectiveId")
);

-- CreateTable
CREATE TABLE "curriculum"."diagnostic_skill_earlier" (
    "skillId" UUID NOT NULL,
    "earlierSkillId" UUID NOT NULL,

    CONSTRAINT "diagnostic_skill_earlier_pkey" PRIMARY KEY ("skillId","earlierSkillId")
);

-- CreateTable
CREATE TABLE "curriculum"."misconceptions" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "parentText" TEXT NOT NULL,
    "doTogether" TEXT NOT NULL,
    "status" "curriculum"."ContentStatus" NOT NULL DEFAULT 'draft',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "misconceptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "curriculum"."diagnostic_items" (
    "id" UUID NOT NULL,
    "skillId" UUID NOT NULL,
    "objectiveId" UUID NOT NULL,
    "category" "curriculum"."DiagnosticCategory" NOT NULL,
    "generatorKey" TEXT NOT NULL,
    "params" JSONB NOT NULL,
    "status" "curriculum"."ContentStatus" NOT NULL DEFAULT 'draft',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "diagnostic_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "curriculum"."skill_lessons" (
    "id" UUID NOT NULL,
    "skillId" UUID NOT NULL,
    "language" TEXT NOT NULL,
    "steps" JSONB NOT NULL,
    "status" "curriculum"."ContentStatus" NOT NULL DEFAULT 'draft',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "skill_lessons_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "diagnostic_skills_topicId_idx" ON "curriculum"."diagnostic_skills"("topicId");

-- CreateIndex
CREATE UNIQUE INDEX "diagnostic_skills_curriculumVersionId_code_key" ON "curriculum"."diagnostic_skills"("curriculumVersionId", "code");

-- CreateIndex
CREATE INDEX "diagnostic_skill_objectives_objectiveId_idx" ON "curriculum"."diagnostic_skill_objectives"("objectiveId");

-- CreateIndex
CREATE UNIQUE INDEX "misconceptions_code_key" ON "curriculum"."misconceptions"("code");

-- CreateIndex
CREATE UNIQUE INDEX "diagnostic_items_skillId_category_generatorKey_key" ON "curriculum"."diagnostic_items"("skillId", "category", "generatorKey");

-- CreateIndex
CREATE UNIQUE INDEX "skill_lessons_skillId_language_key" ON "curriculum"."skill_lessons"("skillId", "language");

-- CreateIndex
CREATE INDEX "attempts_learnerProfileId_skillId_idx" ON "app"."attempts"("learnerProfileId", "skillId");

-- AddForeignKey
ALTER TABLE "curriculum"."diagnostic_skills" ADD CONSTRAINT "diagnostic_skills_curriculumVersionId_fkey" FOREIGN KEY ("curriculumVersionId") REFERENCES "curriculum"."curriculum_versions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "curriculum"."diagnostic_skills" ADD CONSTRAINT "diagnostic_skills_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "curriculum"."topics"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "curriculum"."diagnostic_skill_objectives" ADD CONSTRAINT "diagnostic_skill_objectives_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "curriculum"."diagnostic_skills"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "curriculum"."diagnostic_skill_objectives" ADD CONSTRAINT "diagnostic_skill_objectives_objectiveId_fkey" FOREIGN KEY ("objectiveId") REFERENCES "curriculum"."objectives"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "curriculum"."diagnostic_skill_earlier" ADD CONSTRAINT "diagnostic_skill_earlier_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "curriculum"."diagnostic_skills"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "curriculum"."diagnostic_skill_earlier" ADD CONSTRAINT "diagnostic_skill_earlier_earlierSkillId_fkey" FOREIGN KEY ("earlierSkillId") REFERENCES "curriculum"."diagnostic_skills"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "curriculum"."diagnostic_items" ADD CONSTRAINT "diagnostic_items_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "curriculum"."diagnostic_skills"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "curriculum"."diagnostic_items" ADD CONSTRAINT "diagnostic_items_objectiveId_fkey" FOREIGN KEY ("objectiveId") REFERENCES "curriculum"."objectives"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "curriculum"."skill_lessons" ADD CONSTRAINT "skill_lessons_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "curriculum"."diagnostic_skills"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."practice_sessions" ADD CONSTRAINT "practice_sessions_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "curriculum"."diagnostic_skills"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."attempts" ADD CONSTRAINT "attempts_diagnosticItemId_fkey" FOREIGN KEY ("diagnosticItemId") REFERENCES "curriculum"."diagnostic_items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."attempts" ADD CONSTRAINT "attempts_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "curriculum"."diagnostic_skills"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- Checks the app relies on (added by hand).
ALTER TABLE "app"."attempts" ADD CONSTRAINT "attempts_misconception_code_check"
  CHECK ("misconceptionCode" IS NULL OR "misconceptionCode" ~ '^[A-Z_]{1,40}$');
ALTER TABLE "app"."attempts" ADD CONSTRAINT "attempts_not_sure_check"
  CHECK (NOT "notSure" OR ("answerGiven" = '?' AND NOT "isCorrect" AND "misconceptionCode" IS NULL));
ALTER TABLE "app"."practice_sessions" ADD CONSTRAINT "practice_sessions_skill_check"
  CHECK (("kind" IN ('practice', 'checkup')) = ("skillId" IS NULL));
ALTER TABLE "curriculum"."skill_lessons" ADD CONSTRAINT "skill_lessons_language_check"
  CHECK ("language" IN ('en', 'af'));
