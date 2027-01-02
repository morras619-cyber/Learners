/**
 * The DEFAULT engine's known defects: the checks of the engine regression standard that v4.3
 * genuinely fails today (founder, Option A, 23 December 2026; open question 316, 24 December 2026).
 * Each is a mandatory #51 release blocker. They run here unchanged, for every child, in exactly
 * the scenarios (selection seed and tie order) where they fail, outside the CI gate, and are
 * expected to FAIL until #51 fixes them. A green CI never means the Educational Brain is fully
 * verified: these results are reported separately. They are never skipped or weakened: when one passes, remove it from
 * V43_KNOWN_DEFECTS (and the guard test) in review so it gates CI again.
 *
 * Run with `npm run test:engines`.
 */
import { DEFAULT_ENGINE, engineStandardSuite } from "./standard";

engineStandardSuite(DEFAULT_ENGINE, { knownDefects: "known" });
