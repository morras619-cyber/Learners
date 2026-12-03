-- AlterTable
ALTER TABLE "app"."learner_profiles" ADD COLUMN     "outfitBackground" TEXT,
ADD COLUMN     "outfitHat" TEXT;

-- AlterTable
ALTER TABLE "app"."mastery" ADD COLUMN     "difficultyLevel" INTEGER NOT NULL DEFAULT 1;


-- Levels are 1 (easiest) to 3 (the ATP's own numbers).
ALTER TABLE "app"."mastery" ADD CONSTRAINT "mastery_difficulty_level_1_to_3" CHECK ("difficultyLevel" BETWEEN 1 AND 3);
-- Dress-up choices are short keys of built-in items, never free text.
ALTER TABLE "app"."learner_profiles" ADD CONSTRAINT "learner_profiles_outfit_keys" CHECK (
  ("outfitHat" IS NULL OR "outfitHat" ~ '^[a-z-]{1,20}$') AND
  ("outfitBackground" IS NULL OR "outfitBackground" ~ '^[a-z-]{1,20}$')
);
