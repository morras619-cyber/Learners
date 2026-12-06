-- AlterTable
ALTER TABLE "app"."xp_ledger" ADD COLUMN     "practiceTestId" UUID;

-- CreateTable
CREATE TABLE "app"."practice_tests" (
    "id" UUID NOT NULL,
    "learnerProfileId" UUID NOT NULL,
    "calendarEventId" UUID,
    "subjectId" UUID NOT NULL,
    "blueprintId" TEXT,
    "minutes" INTEGER NOT NULL,
    "plan" JSONB NOT NULL,
    "questionCount" INTEGER NOT NULL DEFAULT 0,
    "correctCount" INTEGER NOT NULL DEFAULT 0,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "practice_tests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."practice_test_answers" (
    "practiceTestId" UUID NOT NULL,
    "questionIndex" INTEGER NOT NULL,
    "topicId" UUID NOT NULL,
    "questionId" UUID NOT NULL,
    "shown" JSONB NOT NULL,
    "answerGiven" TEXT NOT NULL,
    "isCorrect" BOOLEAN NOT NULL,
    "misconceptionCode" TEXT,
    "timeTakenMs" INTEGER,
    "answeredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "practice_test_answers_pkey" PRIMARY KEY ("practiceTestId","questionIndex")
);

-- CreateIndex
CREATE INDEX "practice_tests_learnerProfileId_startedAt_idx" ON "app"."practice_tests"("learnerProfileId", "startedAt");

-- AddForeignKey
ALTER TABLE "app"."practice_tests" ADD CONSTRAINT "practice_tests_learnerProfileId_fkey" FOREIGN KEY ("learnerProfileId") REFERENCES "app"."learner_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."practice_tests" ADD CONSTRAINT "practice_tests_calendarEventId_fkey" FOREIGN KEY ("calendarEventId") REFERENCES "app"."calendar_events"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."practice_tests" ADD CONSTRAINT "practice_tests_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "curriculum"."subjects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."practice_test_answers" ADD CONSTRAINT "practice_test_answers_practiceTestId_fkey" FOREIGN KEY ("practiceTestId") REFERENCES "app"."practice_tests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."practice_test_answers" ADD CONSTRAINT "practice_test_answers_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "curriculum"."topics"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."xp_ledger" ADD CONSTRAINT "xp_ledger_practiceTestId_fkey" FOREIGN KEY ("practiceTestId") REFERENCES "app"."practice_tests"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- A practice test suggests between 5 and 90 minutes; counts stay sensible.
ALTER TABLE "app"."practice_tests" ADD CONSTRAINT "practice_tests_minutes_check"
  CHECK ("minutes" BETWEEN 5 AND 90);
ALTER TABLE "app"."practice_tests" ADD CONSTRAINT "practice_tests_counts_check"
  CHECK ("questionCount" >= 0 AND "correctCount" >= 0 AND "correctCount" <= "questionCount");
-- Answers are short: a number, a choice, tapped keys or one word (no free text).
ALTER TABLE "app"."practice_test_answers" ADD CONSTRAINT "practice_test_answers_given_check"
  CHECK (char_length("answerGiven") BETWEEN 1 AND 50 AND "questionIndex" BETWEEN 0 AND 99);
-- XP comes from at most one thing.
ALTER TABLE "app"."xp_ledger" ADD CONSTRAINT "xp_ledger_one_source_check"
  CHECK ("practiceSessionId" IS NULL OR "practiceTestId" IS NULL);
