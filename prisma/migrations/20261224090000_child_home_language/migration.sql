-- AlterTable
ALTER TABLE "app"."learner_profiles" ADD COLUMN     "homeLanguage" TEXT NOT NULL DEFAULT 'en';

-- Existing children: their Home Language subject is their learning language.
UPDATE "app"."learner_profiles" SET "homeLanguage" = "language";

-- Only the languages the app supports.
ALTER TABLE "app"."learner_profiles" ADD CONSTRAINT "learner_profiles_home_language_check" CHECK ("homeLanguage" IN ('en', 'af'));
