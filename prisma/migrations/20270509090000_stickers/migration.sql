-- CreateEnum
CREATE TYPE "app"."StickerReason" AS ENUM ('kept_going', 'came_back', 'finished_hard_one');

-- CreateTable
CREATE TABLE "app"."stickers" (
    "id" UUID NOT NULL,
    "learnerProfileId" UUID NOT NULL,
    "reason" "app"."StickerReason" NOT NULL,
    "skillId" UUID NOT NULL,
    "practiceSessionId" UUID NOT NULL,
    "earnedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "stickers_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "stickers_practiceSessionId_key" ON "app"."stickers"("practiceSessionId");

-- CreateIndex
CREATE INDEX "stickers_learnerProfileId_earnedAt_idx" ON "app"."stickers"("learnerProfileId", "earnedAt");

-- CreateIndex
CREATE UNIQUE INDEX "stickers_learnerProfileId_skillId_reason_key" ON "app"."stickers"("learnerProfileId", "skillId", "reason");

-- AddForeignKey
ALTER TABLE "app"."stickers" ADD CONSTRAINT "stickers_learnerProfileId_fkey" FOREIGN KEY ("learnerProfileId") REFERENCES "app"."learner_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."stickers" ADD CONSTRAINT "stickers_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "curriculum"."diagnostic_skills"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."stickers" ADD CONSTRAINT "stickers_practiceSessionId_fkey" FOREIGN KEY ("practiceSessionId") REFERENCES "app"."practice_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

