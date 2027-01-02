-- Stage 25b: mix-up codes may contain digits (e.g. PLANTS_GIVE_OFF_CO2_IN_PHOTOSYNTHESIS), as the
-- question files allow. Still a fixed code, never free text: capitals, digits and underscores,
-- at most 40, starting with a capital or underscore. Every code allowed before is still allowed.
ALTER TABLE "app"."attempts" DROP CONSTRAINT "attempts_misconception_code_check";
ALTER TABLE "app"."attempts" ADD CONSTRAINT "attempts_misconception_code_check"
  CHECK ("misconceptionCode" IS NULL OR "misconceptionCode" ~ '^[A-Z_][A-Z0-9_]{0,39}$');
