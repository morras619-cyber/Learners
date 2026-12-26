-- Stage 25a: tap question formats and a stored marking plan for hand-written questions.
-- AlterEnum


ALTER TYPE "curriculum"."QuestionType" ADD VALUE 'choose_all';
ALTER TYPE "curriculum"."QuestionType" ADD VALUE 'best_explanation';
ALTER TYPE "curriculum"."QuestionType" ADD VALUE 'order';
ALTER TYPE "curriculum"."QuestionType" ADD VALUE 'match';
ALTER TYPE "curriculum"."QuestionType" ADD VALUE 'word_bank';
ALTER TYPE "curriculum"."QuestionType" ADD VALUE 'true_false';
ALTER TYPE "curriculum"."QuestionType" ADD VALUE 'spell';

-- AlterTable
ALTER TABLE "curriculum"."questions" ADD COLUMN     "authoredKey" TEXT,
ADD COLUMN     "content" JSONB;

-- CreateIndex
CREATE UNIQUE INDEX "questions_authoredKey_key" ON "curriculum"."questions"("authoredKey");

