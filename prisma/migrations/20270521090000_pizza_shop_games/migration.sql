-- Pizza Shop (founder approval of PS2C, 18 December 2026; docs/specs/pizza-shop-ps3-ps7.md).
-- One row per game. The server keeps the maths cards and their answers here; the game only sees
-- the questions. Playing is never mastery evidence; the fresh check afterwards is an ordinary
-- practice session (activity game_check, no hints) marked by the existing engine.
ALTER TYPE "app"."ActivityKind" ADD VALUE 'game_check';
ALTER TYPE "app"."XpReason" ADD VALUE 'game_order';
ALTER TYPE "app"."XpReason" ADD VALUE 'game_bonus';

CREATE TABLE "app"."game_sessions" (
    "id" UUID NOT NULL,
    "learnerProfileId" UUID NOT NULL,
    "game" TEXT NOT NULL,
    "grade" INTEGER NOT NULL,
    "term" INTEGER NOT NULL,
    "topicId" UUID,
    "orders" JSONB NOT NULL,
    "progress" JSONB NOT NULL,
    "checkSessionId" UUID,
    "skin" TEXT,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" TIMESTAMP(3),

    CONSTRAINT "game_sessions_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "game_sessions_checkSessionId_key" ON "app"."game_sessions"("checkSessionId");
CREATE INDEX "game_sessions_learnerProfileId_startedAt_idx" ON "app"."game_sessions"("learnerProfileId", "startedAt");
ALTER TABLE "app"."game_sessions" ADD CONSTRAINT "game_sessions_learnerProfileId_fkey" FOREIGN KEY ("learnerProfileId") REFERENCES "app"."learner_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Only the Pizza Shop for now; grades 1-7, terms 1-4; the cards and progress are JSON objects.
ALTER TABLE "app"."game_sessions" ADD CONSTRAINT "game_sessions_values_check" CHECK (
  "game" = 'pizza'
  AND "grade" BETWEEN 1 AND 7
  AND "term" BETWEEN 1 AND 4
  AND jsonb_typeof("orders") = 'array'
  AND jsonb_array_length("orders") <= 12
  AND jsonb_typeof("progress") = 'object'
  AND ("skin" IS NULL OR "skin" ~ '^[a-z]{1,16}$')
);

-- Stars from a game: which game and which star in it. Unique together, so a repeated or
-- refreshed submission can never give the same stars twice.
ALTER TABLE "app"."xp_ledger" ADD COLUMN "gameSessionId" UUID;
ALTER TABLE "app"."xp_ledger" ADD COLUMN "gameSlot" TEXT;
CREATE UNIQUE INDEX "xp_ledger_gameSessionId_gameSlot_key" ON "app"."xp_ledger"("gameSessionId", "gameSlot");
ALTER TABLE "app"."xp_ledger" ADD CONSTRAINT "xp_ledger_gameSessionId_fkey" FOREIGN KEY ("gameSessionId") REFERENCES "app"."game_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "app"."xp_ledger" DROP CONSTRAINT "xp_ledger_one_source_check";
ALTER TABLE "app"."xp_ledger" ADD CONSTRAINT "xp_ledger_one_source_check"
  CHECK (num_nonnulls("practiceSessionId", "practiceTestId", "dailyMissionId", "gameSessionId") <= 1);
ALTER TABLE "app"."xp_ledger" ADD CONSTRAINT "xp_ledger_game_slot_check"
  CHECK (("gameSessionId" IS NULL) = ("gameSlot" IS NULL) AND ("gameSlot" IS NULL OR "gameSlot" ~ '^(order-[0-9]{1,2}|bonus)$'));
