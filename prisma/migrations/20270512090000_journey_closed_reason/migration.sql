-- Founder decision (11 December 2026): when a subject pack's question pool or rules change, a
-- journey under way is closed with a note to the parent instead of being removed, and the child
-- starts afresh with the new questions. Only a finished journey can carry a reason.
ALTER TABLE "app"."skill_journeys" ADD COLUMN "closedReason" TEXT;
ALTER TABLE "app"."skill_journeys" ADD CONSTRAINT "skill_journeys_closed_reason" CHECK ("closedReason" IS NULL OR ("closedReason" = 'questions_changed' AND "finishedAt" IS NOT NULL));
