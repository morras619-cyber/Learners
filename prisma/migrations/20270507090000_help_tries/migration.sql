-- CreateEnum
CREATE TYPE "app"."HelpStep" AS ENUM ('again', 'twin');

-- CreateEnum
CREATE TYPE "app"."HelpKind" AS ENUM ('none', 'hint', 'example', 'explanation');

-- CreateTable
CREATE TABLE "app"."help_tries" (
    "id" UUID NOT NULL,
    "attemptId" UUID NOT NULL,
    "learnerProfileId" UUID NOT NULL,
    "step" "app"."HelpStep" NOT NULL,
    "help" "app"."HelpKind" NOT NULL,
    "questionId" UUID,
    "shown" JSONB,
    "answerGiven" TEXT NOT NULL,
    "isCorrect" BOOLEAN NOT NULL,
    "gaveUp" BOOLEAN NOT NULL DEFAULT false,
    "misconceptionCode" TEXT,
    "answeredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "help_tries_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "help_tries_learnerProfileId_answeredAt_idx" ON "app"."help_tries"("learnerProfileId", "answeredAt");

-- CreateIndex
CREATE UNIQUE INDEX "help_tries_attemptId_step_key" ON "app"."help_tries"("attemptId", "step");

-- AddForeignKey
ALTER TABLE "app"."help_tries" ADD CONSTRAINT "help_tries_attemptId_fkey" FOREIGN KEY ("attemptId") REFERENCES "app"."attempts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."help_tries" ADD CONSTRAINT "help_tries_learnerProfileId_fkey" FOREIGN KEY ("learnerProfileId") REFERENCES "app"."learner_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."help_tries" ADD CONSTRAINT "help_tries_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "curriculum"."questions"("id") ON DELETE SET NULL ON UPDATE CASCADE;


-- Stage 49a: the same limits as attempts. Answers are numbers or choice keys (at most 50
-- characters, "" when the child tapped "Show me the answer"); mix-ups are fixed codes.
ALTER TABLE "app"."help_tries" ADD CONSTRAINT "help_tries_answer_short" CHECK (char_length("answerGiven") <= 50);
ALTER TABLE "app"."help_tries" ADD CONSTRAINT "help_tries_misconception_code_check"
  CHECK ("misconceptionCode" IS NULL OR "misconceptionCode" ~ '^[A-Z_][A-Z0-9_]{0,39}$');
ALTER TABLE "app"."help_tries" ADD CONSTRAINT "help_tries_gave_up"
  CHECK (NOT "gaveUp" OR ("answerGiven" = '' AND NOT "isCorrect" AND "misconceptionCode" IS NULL));
