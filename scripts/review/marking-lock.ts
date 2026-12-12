/**
 * npm run questions:lock - add newly written question ids to data/questions/marking-lock.json.
 * It never changes or removes a locked id: if a published question's marking changed, it stops
 * and says which, and the fix is a new id plus a "superseded" entry (docs/deployment-safety.md).
 */
import { updateLock } from "@/questions/marking-lock";

const { added, violations } = updateLock();
if (violations.length) {
  console.log("Marking lock NOT updated: these published questions changed incompatibly:");
  for (const v of violations) console.log(`  - ${v}`);
  process.exit(1);
}
console.log(`Marking lock updated: ${added.length} new question id(s) added.`);
