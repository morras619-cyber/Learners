-- Stage 25a: a hand-written tap question always carries its marking plan.
ALTER TABLE "curriculum"."questions" ADD CONSTRAINT "questions_authored_has_plan" CHECK (
  "authoredKey" IS NULL OR ("source" = 'authored' AND "content" IS NOT NULL)
);
