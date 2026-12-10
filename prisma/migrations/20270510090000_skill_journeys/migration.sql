-- Full-app integration I2: the shared teaching engine's record (founder approval, 10 December 2026).
-- skill_journeys: one row per child, skill and mix-up (founder decision C: two mix-ups on one skill
-- are taught as two independent journeys); "events" is the journey's record (replayed to resume).
-- A mix-up that comes back after a finished journey starts a new episode (founder approval of the
-- retention and restart design): finished episodes are kept unchanged with all their evidence.
-- attempts.skillJourneyId: the one journey an answer belongs to (decision 2), so no answer is
-- ever evidence in two journeys.
-- learning_decisions: the engine's conclusions with the evidence behind each. Both are deleted
-- with the child (cascade) and included in the parent's data download.

-- CreateEnum
CREATE TYPE "app"."JourneyPhase" AS ENUM ('starting', 'explaining', 'practising', 'checking', 'waiting_for_later_check', 'revising', 'finished');

-- CreateEnum
CREATE TYPE "app"."LearningDecisionKind" AS ENUM ('explanation_worked', 'b_helped', 'b_not_shown', 'independent_confirmed', 'remembered', 'forgotten', 'retaught', 'revision_needed', 'alone_while_practising', 'late_check_passed', 'late_check_failed', 'not_shown_while_practising', 'practise_again', 'not_yet_confirmed', 'insufficient_recent_evidence', 'copying_noticed', 'parent_suggested');

-- CreateTable
CREATE TABLE "app"."skill_journeys" (
    "id" UUID NOT NULL,
    "learnerProfileId" UUID NOT NULL,
    "skillId" UUID NOT NULL,
    "packKey" TEXT NOT NULL,
    "rulesVersion" TEXT NOT NULL,
    "poolVersion" TEXT NOT NULL,
    "mixUp" TEXT NOT NULL,
    "episode" INTEGER NOT NULL DEFAULT 1,
    "previousJourneyId" UUID,
    "startMethod" TEXT,
    "worked" TEXT,
    "open" BOOLEAN DEFAULT true,
    "startedOn" DATE NOT NULL,
    "events" JSONB NOT NULL DEFAULT '[]',
    "eventCount" INTEGER NOT NULL DEFAULT 0,
    "phase" "app"."JourneyPhase" NOT NULL DEFAULT 'starting',
    "nextDueOn" DATE,
    "finishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "skill_journeys_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."learning_decisions" (
    "id" UUID NOT NULL,
    "journeyId" UUID NOT NULL,
    "learnerProfileId" UUID NOT NULL,
    "seq" INTEGER NOT NULL,
    "kind" "app"."LearningDecisionKind" NOT NULL,
    "day" INTEGER NOT NULL,
    "decidedOn" DATE NOT NULL,
    "evidence" INTEGER[],
    "independentOnly" BOOLEAN NOT NULL,
    "note" TEXT NOT NULL,
    "rulesVersion" TEXT NOT NULL,
    "laterCheck" INTEGER,
    "lateCheck" BOOLEAN,
    "practiceSessions" INTEGER,
    "daysSincePractice" INTEGER,
    "mixUpShown" BOOLEAN,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "learning_decisions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "skill_journeys_previousJourneyId_key" ON "app"."skill_journeys"("previousJourneyId");

-- CreateIndex
CREATE UNIQUE INDEX "skill_journeys_learnerProfileId_skillId_mixUp_episode_key" ON "app"."skill_journeys"("learnerProfileId", "skillId", "mixUp", "episode");

-- CreateIndex
CREATE UNIQUE INDEX "skill_journeys_learnerProfileId_skillId_mixUp_open_key" ON "app"."skill_journeys"("learnerProfileId", "skillId", "mixUp", "open");

-- CreateIndex
CREATE INDEX "learning_decisions_learnerProfileId_decidedOn_idx" ON "app"."learning_decisions"("learnerProfileId", "decidedOn");

-- CreateIndex
CREATE UNIQUE INDEX "learning_decisions_journeyId_seq_key" ON "app"."learning_decisions"("journeyId", "seq");

-- AddForeignKey
ALTER TABLE "app"."skill_journeys" ADD CONSTRAINT "skill_journeys_learnerProfileId_fkey" FOREIGN KEY ("learnerProfileId") REFERENCES "app"."learner_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."skill_journeys" ADD CONSTRAINT "skill_journeys_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "curriculum"."diagnostic_skills"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."skill_journeys" ADD CONSTRAINT "skill_journeys_previousJourneyId_fkey" FOREIGN KEY ("previousJourneyId") REFERENCES "app"."skill_journeys"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AlterTable: each answer belongs to at most ONE journey (decision 2: one owner per answer).
ALTER TABLE "app"."attempts" ADD COLUMN "skillJourneyId" UUID;

-- CreateIndex
CREATE INDEX "attempts_skillJourneyId_idx" ON "app"."attempts"("skillJourneyId");

-- AddForeignKey
ALTER TABLE "app"."attempts" ADD CONSTRAINT "attempts_skillJourneyId_fkey" FOREIGN KEY ("skillJourneyId") REFERENCES "app"."skill_journeys"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."learning_decisions" ADD CONSTRAINT "learning_decisions_journeyId_fkey" FOREIGN KEY ("journeyId") REFERENCES "app"."skill_journeys"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."learning_decisions" ADD CONSTRAINT "learning_decisions_learnerProfileId_fkey" FOREIGN KEY ("learnerProfileId") REFERENCES "app"."learner_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- Checks: the record is a list; counts and day numbers are never negative.
ALTER TABLE "app"."skill_journeys" ADD CONSTRAINT "skill_journeys_events_is_list" CHECK (jsonb_typeof("events") = 'array');
ALTER TABLE "app"."skill_journeys" ADD CONSTRAINT "skill_journeys_event_count" CHECK ("eventCount" >= 0 AND "eventCount" = jsonb_array_length("events"));
ALTER TABLE "app"."learning_decisions" ADD CONSTRAINT "learning_decisions_seq_day" CHECK ("seq" >= 0 AND "day" >= 0);
ALTER TABLE "app"."skill_journeys" ADD CONSTRAINT "skill_journeys_mix_up_named" CHECK (length("mixUp") BETWEEN 1 AND 80);

-- Episodes: "open" is TRUE while a journey is unfinished and NULL once finished, so the unique index
-- on (child, skill, mix-up, open) allows any number of finished episodes but only one open one.
-- Episode 1 has no previous episode; every later one names the finished episode before it.
ALTER TABLE "app"."skill_journeys" ADD CONSTRAINT "skill_journeys_open_until_finished" CHECK (("finishedAt" IS NULL AND "open" IS TRUE) OR ("finishedAt" IS NOT NULL AND "open" IS NULL));
ALTER TABLE "app"."skill_journeys" ADD CONSTRAINT "skill_journeys_episode_chain" CHECK ("episode" >= 1 AND ("episode" = 1) = ("previousJourneyId" IS NULL));
ALTER TABLE "app"."skill_journeys" ADD CONSTRAINT "skill_journeys_start_method" CHECK ("startMethod" IS NULL OR "startMethod" IN ('A', 'B'));
ALTER TABLE "app"."skill_journeys" ADD CONSTRAINT "skill_journeys_worked" CHECK ("worked" IS NULL OR "worked" IN ('A', 'B', 'practice'));
-- Memory checks: number 1 (one week) or 2 (three weeks); the practice history is never negative.
ALTER TABLE "app"."learning_decisions" ADD CONSTRAINT "learning_decisions_memory_check" CHECK (("laterCheck" IS NULL OR "laterCheck" IN (1, 2)) AND ("practiceSessions" IS NULL OR "practiceSessions" >= 0) AND ("daysSincePractice" IS NULL OR "daysSincePractice" >= 0));

-- Conclusions are history: never edited after they are written (like the XP ledger). They can
-- still be deleted, with the journey or the child, so they never become undeletable.
CREATE TRIGGER "learning_decisions_no_update" BEFORE UPDATE ON "app"."learning_decisions"
  FOR EACH ROW EXECUTE FUNCTION "app"."reject_change"();
