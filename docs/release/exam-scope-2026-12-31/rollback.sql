-- Takes back 20270601090000_exam_scope_and_works (#176). Rehearsed on a local copy only.
-- Every event, topic, practice test and answer stays. Only what was written down with the new
-- fields goes: how sure the parent was, ticked parts and names of prescribed works.
-- Put the earlier app version back FIRST: the new one reads these tables.
BEGIN;
DROP TABLE "app"."calendar_event_works";
DROP TABLE "app"."calendar_event_parts";
ALTER TABLE "app"."calendar_events" DROP COLUMN "scope";
DROP TYPE "app"."WorkRange";
DROP TYPE "app"."WorkKind";
DROP TYPE "app"."ExamScope";
DELETE FROM "_prisma_migrations" WHERE "migration_name" = '20270601090000_exam_scope_and_works';
COMMIT;
