-- CreateEnum
CREATE TYPE "app"."TestMarker" AS ENUM ('app', 'waiting', 'parent');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "curriculum"."QuestionType" ADD VALUE 'type_word';
ALTER TYPE "curriculum"."QuestionType" ADD VALUE 'type_short';
ALTER TYPE "curriculum"."QuestionType" ADD VALUE 'written';
ALTER TYPE "curriculum"."QuestionType" ADD VALUE 'on_paper';

-- AlterTable
ALTER TABLE "app"."practice_test_answers" ADD COLUMN     "checkedAt" TIMESTAMP(3),
ADD COLUMN     "markedBy" "app"."TestMarker" NOT NULL DEFAULT 'app',
ADD COLUMN     "marks" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "marksAwarded" INTEGER,
ADD COLUMN     "pointsTicked" JSONB;

-- AlterTable
ALTER TABLE "app"."practice_tests" ADD COLUMN     "marksAwarded" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "marksTotal" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "waitingCount" INTEGER NOT NULL DEFAULT 0;


-- Stage 46: answers already given were worth one mark each, marked by the app.
UPDATE "app"."practice_test_answers" SET "marksAwarded" = CASE WHEN "isCorrect" THEN 1 ELSE 0 END;
UPDATE "app"."practice_tests" SET "marksTotal" = "questionCount", "marksAwarded" = "correctCount";

-- Typed answers (Stage 46) are at most 300 characters; "" is an answer written on paper.
ALTER TABLE "app"."practice_test_answers" DROP CONSTRAINT "practice_test_answers_given_check";
ALTER TABLE "app"."practice_test_answers" ADD CONSTRAINT "practice_test_answers_given_check"
  CHECK (char_length("answerGiven") BETWEEN 0 AND 300 AND "questionIndex" BETWEEN 0 AND 99);
-- Marks: 1-10 per question; the marks given are empty only while waiting for the parent.
ALTER TABLE "app"."practice_test_answers" ADD CONSTRAINT "practice_test_answers_marks_check"
  CHECK ("marks" BETWEEN 1 AND 10
    AND ("marksAwarded" IS NULL OR "marksAwarded" BETWEEN 0 AND "marks")
    AND (("markedBy" = 'waiting') = ("marksAwarded" IS NULL))
    AND (NOT "isCorrect" OR "marksAwarded" = "marks"));
ALTER TABLE "app"."practice_tests" ADD CONSTRAINT "practice_tests_marks_check"
  CHECK ("marksTotal" >= 0 AND "marksAwarded" BETWEEN 0 AND "marksTotal"
    AND "waitingCount" BETWEEN 0 AND "questionCount");
