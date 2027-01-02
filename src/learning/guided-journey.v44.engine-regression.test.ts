/**
 * ENGINE REGRESSION, v4.4 (FD-0069, 22 December 2026; issue #51). The guided Grade 6 fractions
 * journey suite, unchanged, with engine v4.4 switched on (RETEACH_V44=true). Four of its tests
 * failed under v4.4 (Lerato's earlier idea, Marike's bad-day stop, Thando's scenes, the heads-up):
 * the #51 safeguard regressions are shared with v4.5. Never edit an expectation here to make it
 * pass: fix the engine. Runs in the `engine-regression` vitest project only
 * (`npm run test:engines`), not part of `npm run ci` (docs/standards/engine-regression-standard.md).
 */
import { guidedJourneySuite } from "./guided-journey-suite";

guidedJourneySuite({ label: "engine v4.4 (RETEACH_V44=true)", env: { RETEACH_V44: "true" } });
