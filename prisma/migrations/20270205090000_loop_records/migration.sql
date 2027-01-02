-- Stage 24d: whether the hint was opened in "practise with hints".
-- AlterTable
ALTER TABLE "app"."attempts" ADD COLUMN     "hintShown" BOOLEAN NOT NULL DEFAULT false;
