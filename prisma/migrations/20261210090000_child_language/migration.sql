-- AlterTable
ALTER TABLE "app"."learner_profiles" ADD COLUMN     "language" TEXT NOT NULL DEFAULT 'en';


-- Only the languages the app supports.
ALTER TABLE "app"."learner_profiles" ADD CONSTRAINT "learner_profiles_language_check" CHECK ("language" IN ('en', 'af'));
