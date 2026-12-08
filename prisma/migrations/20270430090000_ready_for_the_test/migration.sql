-- CreateEnum
CREATE TYPE "app"."PracticeTestKind" AS ENUM ('full', 'check');

-- CreateEnum
CREATE TYPE "app"."NotificationKind" AS ENUM ('test_reminder', 'ready_card', 'help_tonight', 'answers_to_check', 'child_adventure');

-- AlterTable
ALTER TABLE "app"."family_devices" ADD COLUMN     "notifyOn" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "notifyTime" TEXT NOT NULL DEFAULT '16:00';

-- AlterTable
ALTER TABLE "app"."practice_tests" ADD COLUMN     "kind" "app"."PracticeTestKind" NOT NULL DEFAULT 'full';

-- CreateTable
CREATE TABLE "app"."push_subscriptions" (
    "id" UUID NOT NULL,
    "endpoint" TEXT NOT NULL,
    "p256dh" TEXT NOT NULL,
    "auth" TEXT NOT NULL,
    "userId" UUID,
    "familyDeviceId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastSentAt" TIMESTAMP(3),

    CONSTRAINT "push_subscriptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."notification_settings" (
    "userId" UUID NOT NULL,
    "testReminders" BOOLEAN NOT NULL DEFAULT true,
    "readyCard" BOOLEAN NOT NULL DEFAULT true,
    "helpTonight" BOOLEAN NOT NULL DEFAULT true,
    "answersToCheck" BOOLEAN NOT NULL DEFAULT true,
    "helpTonightTime" TEXT NOT NULL DEFAULT '17:30',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "notification_settings_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "app"."notifications_sent" (
    "id" UUID NOT NULL,
    "userId" UUID,
    "familyDeviceId" UUID,
    "kind" "app"."NotificationKind" NOT NULL,
    "ref" TEXT NOT NULL,
    "sentAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifications_sent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "push_subscriptions_endpoint_key" ON "app"."push_subscriptions"("endpoint");

-- CreateIndex
CREATE INDEX "push_subscriptions_userId_idx" ON "app"."push_subscriptions"("userId");

-- CreateIndex
CREATE INDEX "push_subscriptions_familyDeviceId_idx" ON "app"."push_subscriptions"("familyDeviceId");

-- CreateIndex
CREATE INDEX "notifications_sent_sentAt_idx" ON "app"."notifications_sent"("sentAt");

-- CreateIndex
CREATE UNIQUE INDEX "notifications_sent_userId_kind_ref_key" ON "app"."notifications_sent"("userId", "kind", "ref");

-- CreateIndex
CREATE UNIQUE INDEX "notifications_sent_familyDeviceId_kind_ref_key" ON "app"."notifications_sent"("familyDeviceId", "kind", "ref");

-- AddForeignKey
ALTER TABLE "app"."push_subscriptions" ADD CONSTRAINT "push_subscriptions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "app"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."push_subscriptions" ADD CONSTRAINT "push_subscriptions_familyDeviceId_fkey" FOREIGN KEY ("familyDeviceId") REFERENCES "app"."family_devices"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."notification_settings" ADD CONSTRAINT "notification_settings_userId_fkey" FOREIGN KEY ("userId") REFERENCES "app"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."notifications_sent" ADD CONSTRAINT "notifications_sent_userId_fkey" FOREIGN KEY ("userId") REFERENCES "app"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."notifications_sent" ADD CONSTRAINT "notifications_sent_familyDeviceId_fkey" FOREIGN KEY ("familyDeviceId") REFERENCES "app"."family_devices"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Stage 47 rules the database keeps.
-- A child phone's notification time: after school, never late (14:00-18:30).
ALTER TABLE "app"."family_devices" ADD CONSTRAINT "family_devices_notify_time_check"
  CHECK ("notifyTime" ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' AND "notifyTime" BETWEEN '14:00' AND '18:30');
-- A subscription belongs to exactly one: a parent account or a linked phone.
ALTER TABLE "app"."push_subscriptions" ADD CONSTRAINT "push_subscriptions_owner_check"
  CHECK (("userId" IS NULL) <> ("familyDeviceId" IS NULL));
ALTER TABLE "app"."push_subscriptions" ADD CONSTRAINT "push_subscriptions_shape_check"
  CHECK ("endpoint" LIKE 'https://%' AND char_length("endpoint") <= 1000
    AND "p256dh" ~ '^[A-Za-z0-9_-]{80,100}$' AND "auth" ~ '^[A-Za-z0-9_-]{16,32}$');
-- "Help tonight" between 07:00 and 19:30; quiet between 20:00 and 07:00.
ALTER TABLE "app"."notification_settings" ADD CONSTRAINT "notification_settings_time_check"
  CHECK ("helpTonightTime" ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' AND "helpTonightTime" BETWEEN '07:00' AND '19:30');
ALTER TABLE "app"."notifications_sent" ADD CONSTRAINT "notifications_sent_owner_check"
  CHECK (("userId" IS NULL) <> ("familyDeviceId" IS NULL) AND char_length("ref") BETWEEN 1 AND 100);
