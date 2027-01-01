-- Founder decision of 31 December 2026 (#176, steps 5 and 6): what a test covers (sure or not,
-- parts of a topic) and prescribed works. Approved for local rehearsal only: running this on a
-- shared or live database needs the founder's separate approval.
--
-- Only adds. Existing events keep "scope" NULL, which means "not asked", never "confirmed".

CREATE TYPE "app"."ExamScope" AS ENUM ('confirmed', 'partly', 'unknown');
CREATE TYPE "app"."WorkKind" AS ENUM ('novel', 'short_story', 'drama', 'folktale', 'poem', 'other');
CREATE TYPE "app"."WorkRange" AS ENUM ('all', 'chapters', 'pages');

ALTER TABLE "app"."calendar_events" ADD COLUMN "scope" "app"."ExamScope";
ALTER TABLE "app"."calendar_events" ADD CONSTRAINT "calendar_events_scope_kind"
  CHECK ("scope" IS NULL OR "kind" IN ('test', 'exam'));

CREATE TABLE "app"."calendar_event_parts" (
  "eventId" UUID NOT NULL,
  "topicId" UUID NOT NULL,
  "objectiveId" UUID NOT NULL,

  CONSTRAINT "calendar_event_parts_pkey" PRIMARY KEY ("eventId", "objectiveId")
);
CREATE INDEX "calendar_event_parts_eventId_topicId_idx" ON "app"."calendar_event_parts"("eventId", "topicId");
CREATE INDEX "calendar_event_parts_objectiveId_idx" ON "app"."calendar_event_parts"("objectiveId");
ALTER TABLE "app"."calendar_event_parts" ADD CONSTRAINT "calendar_event_parts_eventId_topicId_fkey"
  FOREIGN KEY ("eventId", "topicId") REFERENCES "app"."calendar_event_topics"("eventId", "topicId") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "app"."calendar_event_parts" ADD CONSTRAINT "calendar_event_parts_objectiveId_fkey"
  FOREIGN KEY ("objectiveId") REFERENCES "curriculum"."objectives"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "app"."calendar_event_works" (
  "id" UUID NOT NULL,
  "eventId" UUID NOT NULL,
  "sortOrder" INTEGER NOT NULL,
  "kind" "app"."WorkKind" NOT NULL,
  "title" TEXT NOT NULL,
  "range" "app"."WorkRange" NOT NULL,
  "from" INTEGER,
  "to" INTEGER,

  CONSTRAINT "calendar_event_works_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "calendar_event_works_title" CHECK (char_length("title") BETWEEN 1 AND 80 AND "title" !~ '[\r\n]'),
  -- At most five works a test: five places, each used once.
  CONSTRAINT "calendar_event_works_place" CHECK ("sortOrder" BETWEEN 0 AND 4),
  -- "to" is named as NOT NULL: a CHECK that works out as "unknown" would let the row through.
  CONSTRAINT "calendar_event_works_range" CHECK (
    ("range" = 'all' AND "from" IS NULL AND "to" IS NULL)
    OR ("range" <> 'all' AND "from" IS NOT NULL AND "to" IS NOT NULL
        AND "from" BETWEEN 1 AND 2000 AND "to" BETWEEN "from" AND 2000)
  )
);
CREATE UNIQUE INDEX "calendar_event_works_eventId_sortOrder_key" ON "app"."calendar_event_works"("eventId", "sortOrder");
ALTER TABLE "app"."calendar_event_works" ADD CONSTRAINT "calendar_event_works_eventId_fkey"
  FOREIGN KEY ("eventId") REFERENCES "app"."calendar_events"("id") ON DELETE CASCADE ON UPDATE CASCADE;
