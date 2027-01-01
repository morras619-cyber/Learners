/**
 * npm run questions:lock-grew - the memo lock on this branch still holds everything it held on
 * integration (founder decision #142). On integration itself it looks at the commit before.
 * Read-only; it stops when it cannot see what to compare with.
 */
import { execFileSync } from "node:child_process";
import { lockLosses, MEMO_LOCK_FILE, parseMemoLock, readMemoLock } from "@/questions/memo-lock";

const git = (...args: string[]) =>
  execFileSync("git", args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }).trim();

const head = git("rev-parse", "HEAD");
const shared = git("merge-base", "origin/integration", "HEAD");
const base = shared === head ? git("rev-parse", "HEAD^1") : shared;
if (!git("ls-tree", "--name-only", base, MEMO_LOCK_FILE)) {
  console.log(`Memo lock: new since ${base.slice(0, 9)}, nothing to compare yet.`);
} else {
  const lost = lockLosses(parseMemoLock(git("show", `${base}:${MEMO_LOCK_FILE}`)), readMemoLock());
  if (lost.length) {
    console.log(`Memo lock: not everything is there any more since ${base.slice(0, 9)}:`);
    for (const l of lost) console.log(`  - ${l}`);
    process.exit(1);
  }
  console.log(`Memo lock: everything since ${base.slice(0, 9)} is still there.`);
}
