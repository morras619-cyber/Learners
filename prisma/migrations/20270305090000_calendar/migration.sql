-- Stage 31b: the family calendar (docs/specs/stage-31-calendar-and-exam-preparation.md).

-- CreateEnum
CREATE TYPE "app"."CalendarEventKind" AS ENUM ('test', 'exam', 'project', 'homework', 'sport', 'school_event', 'other');

-- CreateTable
CREATE TABLE "app"."calendar_events" (
    "id" UUID NOT NULL,
    "learnerProfileId" UUID NOT NULL,
    "kind" "app"."CalendarEventKind" NOT NULL,
    "title" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "startTime" TEXT,
    "endTime" TEXT,
    "repeatsWeeklyUntil" DATE,
    "subjectId" UUID,
    "reminderDaysBefore" INTEGER,
    "doneAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "calendar_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."calendar_event_topics" (
    "eventId" UUID NOT NULL,
    "topicId" UUID NOT NULL,

    CONSTRAINT "calendar_event_topics_pkey" PRIMARY KEY ("eventId","topicId")
);

-- CreateIndex
CREATE INDEX "calendar_events_learnerProfileId_date_idx" ON "app"."calendar_events"("learnerProfileId", "date");

-- CreateIndex
CREATE INDEX "calendar_event_topics_topicId_idx" ON "app"."calendar_event_topics"("topicId");

-- AddForeignKey
ALTER TABLE "app"."calendar_events" ADD CONSTRAINT "calendar_events_learnerProfileId_fkey" FOREIGN KEY ("learnerProfileId") REFERENCES "app"."learner_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."calendar_events" ADD CONSTRAINT "calendar_events_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "curriculum"."subjects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."calendar_event_topics" ADD CONSTRAINT "calendar_event_topics_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "app"."calendar_events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."calendar_event_topics" ADD CONSTRAINT "calendar_event_topics_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "curriculum"."topics"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- The title is the only free text: typed by a parent, short, one line.
ALTER TABLE "app"."calendar_events" ADD CONSTRAINT "calendar_events_title_check"
  CHECK (char_length("title") BETWEEN 1 AND 60 AND "title" = btrim("title") AND "title" !~ '[\r\n\t]');
-- Times are "HH:MM" (24-hour). An end time needs a start time and comes after it.
ALTER TABLE "app"."calendar_events" ADD CONSTRAINT "calendar_events_times_check"
  CHECK (("startTime" IS NULL OR "startTime" ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$')
     AND ("endTime" IS NULL OR ("startTime" IS NOT NULL AND "endTime" ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' AND "endTime" > "startTime")));
-- Only sport, school events and "other" repeat (weekly), for at most a year.
ALTER TABLE "app"."calendar_events" ADD CONSTRAINT "calendar_events_repeat_check"
  CHECK ("repeatsWeeklyUntil" IS NULL OR ("kind" IN ('sport', 'school_event', 'other')
     AND "repeatsWeeklyUntil" > "date" AND "repeatsWeeklyUntil" <= "date" + 366));
-- A subject only for school work; "done" only for projects and homework.
ALTER TABLE "app"."calendar_events" ADD CONSTRAINT "calendar_events_subject_check"
  CHECK ("subjectId" IS NULL OR "kind" IN ('test', 'exam', 'project', 'homework'));
ALTER TABLE "app"."calendar_events" ADD CONSTRAINT "calendar_events_done_check"
  CHECK ("doneAt" IS NULL OR "kind" IN ('project', 'homework'));
ALTER TABLE "app"."calendar_events" ADD CONSTRAINT "calendar_events_reminder_check"
  CHECK ("reminderDaysBefore" IS NULL OR "reminderDaysBefore" IN (1, 2, 7));
