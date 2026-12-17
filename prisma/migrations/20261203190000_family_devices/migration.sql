-- CreateTable
CREATE TABLE "app"."family_devices" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastUsedAt" TIMESTAMP(3),
    "revokedAt" TIMESTAMP(3),

    CONSTRAINT "family_devices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."learner_sessions" (
    "id" UUID NOT NULL,
    "learnerProfileId" UUID NOT NULL,
    "familyDeviceId" UUID NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revokedAt" TIMESTAMP(3),

    CONSTRAINT "learner_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "family_devices_tokenHash_key" ON "app"."family_devices"("tokenHash");

-- CreateIndex
CREATE INDEX "family_devices_userId_idx" ON "app"."family_devices"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "learner_sessions_tokenHash_key" ON "app"."learner_sessions"("tokenHash");

-- CreateIndex
CREATE INDEX "learner_sessions_learnerProfileId_idx" ON "app"."learner_sessions"("learnerProfileId");

-- AddForeignKey
ALTER TABLE "app"."family_devices" ADD CONSTRAINT "family_devices_userId_fkey" FOREIGN KEY ("userId") REFERENCES "app"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."learner_sessions" ADD CONSTRAINT "learner_sessions_learnerProfileId_fkey" FOREIGN KEY ("learnerProfileId") REFERENCES "app"."learner_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."learner_sessions" ADD CONSTRAINT "learner_sessions_familyDeviceId_fkey" FOREIGN KEY ("familyDeviceId") REFERENCES "app"."family_devices"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- A child's log-in must expire, and soon (at most 12 hours after it starts).
ALTER TABLE "app"."learner_sessions" ADD CONSTRAINT "learner_sessions_short_lived"
  CHECK ("expiresAt" > "createdAt" AND "expiresAt" <= "createdAt" + INTERVAL '12 hours');
