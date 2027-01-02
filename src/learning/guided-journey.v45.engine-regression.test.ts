/**
 * ENGINE REGRESSION, v4.5 (FD-0067, FD-0069, 22 December 2026; issue #51). The guided Grade 6
 * fractions journey suite, unchanged, with engine v4.5 switched on (RETEACH_V44 and TEACHING_V45;
 * v4.5 builds on v4.4). Its failures are the open safeguard defects of issue #51 (review rows 5-9
 * of docs/review/oneapp-db-failures-review-2026-12-22.md). Never edit an expectation here to make
 * it pass: fix the engine. Runs in the `engine-regression` vitest project only
 * (`npm run test:engines`), not part of `npm run ci` (docs/standards/engine-regression-standard.md).
 */
import { guidedJourneySuite } from "./guided-journey-suite";

guidedJourneySuite({
  label: "engine v4.5 (RETEACH_V44=true, TEACHING_V45=true)",
  env: { RETEACH_V44: "true", TEACHING_V45: "true" },
});
