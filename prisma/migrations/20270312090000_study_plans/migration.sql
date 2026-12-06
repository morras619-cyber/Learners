-- CreateEnum
CREATE TYPE "app"."StudyDayChange" AS ENUM ('skip', 'extra', 'done');

-- CreateTable
CREATE TABLE "app"."study_availability" (
    "learnerProfileId" UUID NOT NULL,
    "weekdays" INTEGER[],
    "minutes" INTEGER NOT NULL,
    "busyDaysOff" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "study_availability_pkey" PRIMARY KEY ("learnerProfileId")
);

-- CreateTable
CREATE TABLE "app"."study_days" (
    "learnerProfileId" UUID NOT NULL,
    "day" DATE NOT NULL,
    "change" "app"."StudyDayChange" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "study_days_pkey" PRIMARY KEY ("learnerProfileId","day","change")
);

-- AddForeignKey
ALTER TABLE "app"."study_availability" ADD CONSTRAINT "study_availability_learnerProfileId_fkey" FOREIGN KEY ("learnerProfileId") REFERENCES "app"."learner_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."study_days" ADD CONSTRAINT "study_days_learnerProfileId_fkey" FOREIGN KEY ("learnerProfileId") REFERENCES "app"."learner_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- Study times: real weekdays only, at least one; a session length the app offers.
ALTER TABLE "app"."study_availability" ADD CONSTRAINT "study_availability_weekdays_check"
  CHECK (cardinality("weekdays") BETWEEN 1 AND 7 AND "weekdays" <@ ARRAY[1,2,3,4,5,6,7]
         AND array_position("weekdays", NULL) IS NULL);
ALTER TABLE "app"."study_availability" ADD CONSTRAINT "study_availability_minutes_check"
  CHECK ("minutes" IN (10, 15, 20, 25));
