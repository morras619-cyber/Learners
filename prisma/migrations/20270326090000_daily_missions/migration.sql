-- AlterEnum
ALTER TYPE "app"."XpReason" ADD VALUE 'mission_completed';

-- AlterTable
ALTER TABLE "app"."learner_profiles" ADD COLUMN     "missionsOn" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "app"."xp_ledger" ADD COLUMN     "dailyMissionId" UUID;

-- CreateTable
CREATE TABLE "app"."daily_missions" (
    "id" UUID NOT NULL,
    "learnerProfileId" UUID NOT NULL,
    "day" DATE NOT NULL,
    "steps" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "daily_missions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "daily_missions_learnerProfileId_day_key" ON "app"."daily_missions"("learnerProfileId", "day");

-- CreateIndex
CREATE UNIQUE INDEX "xp_ledger_dailyMissionId_key" ON "app"."xp_ledger"("dailyMissionId");

-- AddForeignKey
ALTER TABLE "app"."xp_ledger" ADD CONSTRAINT "xp_ledger_dailyMissionId_fkey" FOREIGN KEY ("dailyMissionId") REFERENCES "app"."daily_missions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."daily_missions" ADD CONSTRAINT "daily_missions_learnerProfileId_fkey" FOREIGN KEY ("learnerProfileId") REFERENCES "app"."learner_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- XP comes from at most one thing: a round, a practice test or a mission's bonus.
ALTER TABLE "app"."xp_ledger" DROP CONSTRAINT "xp_ledger_one_source_check";
ALTER TABLE "app"."xp_ledger" ADD CONSTRAINT "xp_ledger_one_source_check"
  CHECK (num_nonnulls("practiceSessionId", "practiceTestId", "dailyMissionId") <= 1);
-- The steps are a list.
ALTER TABLE "app"."daily_missions" ADD CONSTRAINT "daily_missions_steps_check"
  CHECK (jsonb_typeof("steps") = 'array' AND jsonb_array_length("steps") <= 4);
