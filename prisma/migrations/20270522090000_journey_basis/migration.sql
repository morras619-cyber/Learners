-- Founder decisions 268-270 (22 December 2026): teaching journeys without a confirmed mix-up,
-- and the one reteaching policy (engine v4.4). Designed and rehearsed on local databases only.
--
-- A journey now records its BASIS: "misconception" (a "likely" mix-up, as before) or
-- "skill_gap" (a demonstrated gap whose cause is not known). The mix-up code stays the inferred
-- cause and is NULL for a skill-gap journey: no misconception ID is ever invented. What was
-- observed when the journey started is kept apart, in "observed". The unique constraints use
-- "focus", a non-null key naming the journey's kind (the mix-up code, or the literal
-- 'skill-gap'), because Postgres treats NULLs as distinct in unique indexes.

CREATE TYPE "app"."JourneyBasis" AS ENUM ('misconception', 'skill_gap');

-- v4.4's new conclusions (added values are not used in this migration).
ALTER TYPE "app"."LearningDecisionKind" ADD VALUE IF NOT EXISTS 'switched_method';
ALTER TYPE "app"."LearningDecisionKind" ADD VALUE IF NOT EXISTS 'stepped_back';
ALTER TYPE "app"."LearningDecisionKind" ADD VALUE IF NOT EXISTS 'step_back_not_needed';
ALTER TYPE "app"."LearningDecisionKind" ADD VALUE IF NOT EXISTS 'transfer_shown';
ALTER TYPE "app"."LearningDecisionKind" ADD VALUE IF NOT EXISTS 'transfer_not_shown';
ALTER TYPE "app"."LearningDecisionKind" ADD VALUE IF NOT EXISTS 'transfer_not_enough_evidence';
ALTER TYPE "app"."LearningDecisionKind" ADD VALUE IF NOT EXISTS 'transfer_not_available';
-- Decision 273: "ready to resume teaching this skill" after a step back; never mastery.
ALTER TYPE "app"."LearningDecisionKind" ADD VALUE IF NOT EXISTS 'ready_to_resume';

ALTER TABLE "app"."skill_journeys"
  ADD COLUMN "basis" "app"."JourneyBasis" NOT NULL DEFAULT 'misconception',
  ADD COLUMN "observed" JSONB,
  ADD COLUMN "stepBackSkill" TEXT;

-- Backfill: every existing journey was started for a "likely" mix-up (the default basis above).
-- Nothing was recorded then about what was observed, so "observed" stays NULL: it is never
-- made up afterwards.
ALTER TABLE "app"."skill_journeys" ALTER COLUMN "mixUp" DROP NOT NULL;

-- The focus is DERIVED, never written: the mix-up code, or 'skill-gap' when there is none. A
-- generated column cannot disagree with the mix-up (existing rows get it at once).
ALTER TABLE "app"."skill_journeys"
  ADD COLUMN "focus" TEXT NOT NULL GENERATED ALWAYS AS (COALESCE("mixUp", 'skill-gap'::text)) STORED;

-- A skill-gap journey has no mix-up; a misconception journey always has one, and no mix-up code
-- may look like the skill-gap key.
ALTER TABLE "app"."skill_journeys" ADD CONSTRAINT "skill_journeys_basis_mix_up" CHECK (
  ("basis" = 'misconception') = ("mixUp" IS NOT NULL) AND "mixUp" IS DISTINCT FROM 'skill-gap'
);

DROP INDEX "app"."skill_journeys_learnerProfileId_skillId_mixUp_episode_key";
DROP INDEX "app"."skill_journeys_learnerProfileId_skillId_mixUp_open_key";
CREATE UNIQUE INDEX "skill_journeys_learnerProfileId_skillId_focus_episode_key" ON "app"."skill_journeys"("learnerProfileId", "skillId", "focus", "episode");
CREATE UNIQUE INDEX "skill_journeys_learnerProfileId_skillId_focus_open_key" ON "app"."skill_journeys"("learnerProfileId", "skillId", "focus", "open");
