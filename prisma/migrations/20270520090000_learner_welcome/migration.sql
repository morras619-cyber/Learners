-- The child's own welcome (founder, 18 December 2026): which subjects the child says they enjoy
-- and find hard (tapped subject cards, never free text) and when they finished the welcome.
ALTER TABLE "app"."learner_profiles" ADD COLUMN "saysEnjoys" TEXT[] DEFAULT ARRAY[]::TEXT[];
ALTER TABLE "app"."learner_profiles" ADD COLUMN "saysHard" TEXT[] DEFAULT ARRAY[]::TEXT[];
ALTER TABLE "app"."learner_profiles" ADD COLUMN "welcomedAt" TIMESTAMP(3);

-- At most three of each, and only subject codes (capital letters).
ALTER TABLE "app"."learner_profiles" ADD CONSTRAINT "learner_profiles_says_check" CHECK (
  "saysEnjoys" IS NOT NULL
  AND "saysHard" IS NOT NULL
  AND cardinality("saysEnjoys") <= 3
  AND cardinality("saysHard") <= 3
  AND array_to_string("saysEnjoys", ',') ~ '^([A-Z]{2,10}(,[A-Z]{2,10})*)?$'
  AND array_to_string("saysHard", ',') ~ '^([A-Z]{2,10}(,[A-Z]{2,10})*)?$'
);
