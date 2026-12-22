/**
 * ENGINE v4.5 REGRESSION (FD-0067, 22 December 2026; issue #51). The guided Grade 6 fractions
 * journey suite, unchanged, with TEACHING_V45=true (v4.4 stays on by default). Its failures are
 * the open v4.5 safeguard defects of issue #51 (review rows 5, 6, 7, 8 and 9 of
 * docs/review/oneapp-db-failures-review-2026-12-22.md): an early grown-up referral, the
 * zero-practice safeguard, the rest per focus, mix-up scenes and the heads-up. Never edit an
 * expectation here to make it pass: fix v4.5. Runs in the `v45-regression` vitest project only
 * (`npm run test:v45`), which is not part of `npm run ci`; once #51 is resolved and v4.5 is
 * verified, this file joins the db project.
 */
import { guidedJourneySuite } from "./guided-journey-suite";

guidedJourneySuite({ label: "engine v4.5 (TEACHING_V45=true)", env: { TEACHING_V45: "true" } });
