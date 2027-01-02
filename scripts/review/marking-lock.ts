/**
 * npm run questions:lock - add newly written question ids to data/questions/marking-lock.json.
 * It never changes or removes a locked id: if a published question's marking changed, it stops
 * and says which, and the fix is a new id plus a "superseded" entry (docs/deployment-safety.md).
 * The same for the memos of written questions in src/questions/memo-lock.json, where a change is
 * allowed once it is listed with its reason.
 */
import { updateLock } from "@/questions/marking-lock";
import { updateMemoLock } from "@/questions/memo-lock";

const { added, violations } = updateLock();
if (violations.length) {
  console.log("Marking lock NOT updated: these published questions changed incompatibly:");
  for (const v of violations) console.log(`  - ${v}`);
  process.exit(1);
}
console.log(`Marking lock updated: ${added.length} new question id(s) added.`);

const memos = updateMemoLock();
if (memos.violations.length) {
  console.log("Memo lock NOT updated: these memos changed without an explanation:");
  for (const v of memos.violations) console.log(`  - ${v}`);
  process.exit(1);
}
console.log(`Memo lock updated: ${memos.added.length} new question id(s) added.`);
