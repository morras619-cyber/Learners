-- Stage 41: link a child's own phone with a one-time code from the parent's phone.
-- AlterTable
ALTER TABLE "app"."family_devices" ADD COLUMN     "onlyChosen" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "app"."family_device_children" (
    "familyDeviceId" UUID NOT NULL,
    "learnerProfileId" UUID NOT NULL,

    CONSTRAINT "family_device_children_pkey" PRIMARY KEY ("familyDeviceId","learnerProfileId")
);

-- CreateTable
CREATE TABLE "app"."device_link_codes" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "codeHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "usedAt" TIMESTAMP(3),

    CONSTRAINT "device_link_codes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."device_link_code_children" (
    "deviceLinkCodeId" UUID NOT NULL,
    "learnerProfileId" UUID NOT NULL,

    CONSTRAINT "device_link_code_children_pkey" PRIMARY KEY ("deviceLinkCodeId","learnerProfileId")
);

-- CreateIndex
CREATE INDEX "family_device_children_learnerProfileId_idx" ON "app"."family_device_children"("learnerProfileId");

-- CreateIndex
CREATE UNIQUE INDEX "device_link_codes_codeHash_key" ON "app"."device_link_codes"("codeHash");

-- CreateIndex
CREATE INDEX "device_link_codes_userId_idx" ON "app"."device_link_codes"("userId");

-- CreateIndex
CREATE INDEX "device_link_codes_expiresAt_idx" ON "app"."device_link_codes"("expiresAt");

-- CreateIndex
CREATE INDEX "device_link_code_children_learnerProfileId_idx" ON "app"."device_link_code_children"("learnerProfileId");

-- AddForeignKey
ALTER TABLE "app"."family_device_children" ADD CONSTRAINT "family_device_children_familyDeviceId_fkey" FOREIGN KEY ("familyDeviceId") REFERENCES "app"."family_devices"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."family_device_children" ADD CONSTRAINT "family_device_children_learnerProfileId_fkey" FOREIGN KEY ("learnerProfileId") REFERENCES "app"."learner_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."device_link_codes" ADD CONSTRAINT "device_link_codes_userId_fkey" FOREIGN KEY ("userId") REFERENCES "app"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."device_link_code_children" ADD CONSTRAINT "device_link_code_children_deviceLinkCodeId_fkey" FOREIGN KEY ("deviceLinkCodeId") REFERENCES "app"."device_link_codes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."device_link_code_children" ADD CONSTRAINT "device_link_code_children_learnerProfileId_fkey" FOREIGN KEY ("learnerProfileId") REFERENCES "app"."learner_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- A link code works for a short time only (the app uses 10 minutes).
ALTER TABLE "app"."device_link_codes" ADD CONSTRAINT "device_link_codes_short_life" CHECK ("expiresAt" > "createdAt" AND "expiresAt" <= "createdAt" + INTERVAL '30 minutes');
