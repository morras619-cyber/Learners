/**
 * A-B51-2, slice 1 (issue #51; spec revision 6.3 section 0.9 and the approved clarifications of
 * #51 comment 8037734868): the checks that fail today, and the newer engines.
 *
 *   - v4.3 (the default): only the known defects (SLICE_KNOWN_DEFECTS), unchanged, for every
 *     child, in exactly the scenarios where they fail. They are EXPECTED TO FAIL until A-B51-3
 *     fixes them behind its off switch. The CI gate (b51-slice1.db.test.ts) runs every other check.
 *   - v4.4 and v4.5 (off, FD-0069): every check, unchanged, as newer.engine-regression.test.ts
 *     does for the standard. The ones that fail are listed in SLICE_KNOWN_DEFECTS too.
 *
 * Outside `npm run ci`: run with `npm run test:engines`. Never skip or loosen a check here: when
 * one passes, remove it from SLICE_KNOWN_DEFECTS (and the guard) in review.
 */
import { vi } from "vitest";

vi.mock("server-only", () => ({}));

import { DEFAULT_ENGINE, ENGINE_VERSIONS, ORDERS } from "./standard";
import { sliceSuite } from "./b51-slice1";

for (const order of ORDERS) sliceSuite(DEFAULT_ENGINE, order, { knownDefects: "known" });
for (const e of ENGINE_VERSIONS)
  if (e.version !== DEFAULT_ENGINE) for (const order of ORDERS) sliceSuite(e.version, order);
