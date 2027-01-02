/**
 * MIF3.3: writes the four scripted D2 journeys as JSON for the review app. Maintainer-only.
 * The learners are scripted: the journeys show Wraggies' routing, not learning.
 *   tsx scripts/teaching/mif3-d2-journeys.ts /absolute/d2-journeys.json
 */
import { writeFileSync } from "node:fs";
import { isAbsolute } from "node:path";
import { d2Journeys } from "../../src/teaching/mif3/d2-journeys";
import { RETEACH_DEFAULT } from "../../src/teaching/mif3/reteach";

const target = process.argv[2];
if (!target || !isAbsolute(target)) throw new Error("usage: tsx mif3-d2-journeys.ts /abs/out.json");
writeFileSync(
  target,
  JSON.stringify({
    schema: "mif3.d2-journeys/1",
    scripted: true,
    rule: RETEACH_DEFAULT,
    journeys: d2Journeys(),
  }),
);
