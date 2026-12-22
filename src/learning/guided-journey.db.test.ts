/**
 * The guided Grade 6 fractions journey (P0.1/P0.2) under the DEFAULT engine: v4.4 on, v4.5 off
 * (FD-0040, FD-0067). The suite itself is in guided-journey-suite.ts; the same tests run with
 * engine v4.5 switched on in guided-journey.v45-regression.test.ts.
 */
import { guidedJourneySuite } from "./guided-journey-suite";

guidedJourneySuite({ label: "default engine (v4.4)", env: {} });
