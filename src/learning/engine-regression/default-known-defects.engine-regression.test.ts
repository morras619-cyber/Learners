/**
 * The DEFAULT engine's known defects: the checks of the engine regression standard that v4.3
 * genuinely fails today (founder, Option A, 23 December 2026). Each is a mandatory #51 release
 * blocker. They run here unchanged, in both tie orders, outside the CI gate, and are expected to
 * FAIL until #51 fixes them. They are never skipped or weakened: when one passes, remove it from
 * V43_KNOWN_DEFECTS (and the guard test) in review so it gates CI again.
 *
 * Run with `npm run test:engines`.
 */
import { DEFAULT_ENGINE, engineStandardSuite, V43_KNOWN_DEFECT_NAMES } from "./standard";

engineStandardSuite(DEFAULT_ENGINE, { only: V43_KNOWN_DEFECT_NAMES });
