/**
 * The guided Grade 6 fractions journey (P0.1/P0.2) under the DEFAULT engine, v4.3 (FD-0069: v4.4
 * and v4.5 off by default). The suite itself is in guided-journey-suite.ts; the same tests run
 * with engines v4.4 and v4.5 in guided-journey.v44/v45.engine-regression.test.ts.
 */
import { guidedJourneySuite } from "./guided-journey-suite";

guidedJourneySuite({ label: "default engine (v4.3)", env: {} });
