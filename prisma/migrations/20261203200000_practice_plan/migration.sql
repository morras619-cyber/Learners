-- DropIndex
DROP INDEX "app"."attempts_practiceSessionId_idx";

-- AlterTable
ALTER TABLE "app"."attempts" ADD COLUMN     "questionIndex" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "app"."practice_sessions" ADD COLUMN     "plan" JSONB NOT NULL DEFAULT '{}';

-- CreateIndex
CREATE UNIQUE INDEX "attempts_practiceSessionId_questionIndex_key" ON "app"."attempts"("practiceSessionId", "questionIndex");


ALTER TABLE "app"."attempts" ADD CONSTRAINT "attempts_question_index_range" CHECK ("questionIndex" >= 0 AND "questionIndex" < 50);
