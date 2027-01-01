/**
 * Memo lock (founder, 31 December 2026, #142): the memo of a published written question never
 * changes unnoticed. It covers everything in a memo that decides a mark, in both languages:
 * accepted answers, memo points, the model answer and how strictly the answer is read. Prompts and
 * reading passages are wording and are not covered; objective, format and marks are already fixed
 * by the marking lock (marking-lock.ts).
 *
 * Every stored answer keeps the memo it was marked with (src/exams/marks-stay.db.test.ts), so a
 * correction never touches a mark already given. It must be listed here with its reason.
 *
 * src/questions/memo-lock.json holds one fingerprint per written question as it was first locked,
 * and the explained changes since, oldest first. Both only ever grow. It lives beside the code, not
 * under data/, because it changes nothing that a child or parent is given.
 */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { z } from "zod";
import { readWrittenFile, writtenFiles } from "./import-written";
import { canonical } from "./marking-lock";
import type { WrittenQuestion } from "./written";

export const MEMO_LOCK_FILE = "src/questions/memo-lock.json";

const Print = z.string().regex(/^[0-9a-f]{16}$/);
const MemoLockSchema = z.strictObject({
  note: z.string(),
  changes: z.array(
    z.strictObject({
      id: z.string().min(1),
      was: Print,
      now: Print,
      /** What changed and why, in plain words. */
      why: z.string().trim().min(15),
      /** Where it was decided: a founder decision, an open question or an issue. */
      decision: z.string().regex(/FD-\d{4}|OQ ?\d+|#\d+/),
    }),
  ),
  memos: z.record(z.string(), Print),
});
export type MemoLock = z.infer<typeof MemoLockSchema>;
export type MemoChange = MemoLock["changes"][number];

function memoPrint(q: WrittenQuestion): string {
  const side = (l: "en" | "af") => ({
    accept: q[l].accept,
    points: q[l].points,
    model: q[l].model,
  });
  const memo = {
    en: side("en"),
    af: side("af"),
    pointsEn: q.pointsEn,
    closed: q.closed,
    spellingCounts: q.spellingCounts,
    caseMatters: q.caseMatters,
    punctuationMatters: q.punctuationMatters,
    reasonNeedsFirst: q.reasonNeedsFirst,
  };
  return createHash("sha256").update(canonical(memo)).digest("hex").slice(0, 16);
}

/** Written question id -> fingerprint of its memo in the files now. */
export const currentMemos = (paths: string[] = writtenFiles()) =>
  new Map(
    paths.flatMap((p) =>
      readWrittenFile(p).file.questions.map((q) => [q.id, memoPrint(q)] as const),
    ),
  );

export const parseMemoLock = (text: string): MemoLock => MemoLockSchema.parse(JSON.parse(text));
export const readMemoLock = (path = MEMO_LOCK_FILE) => parseMemoLock(readFileSync(path, "utf8"));

/** Every memo that differs from the lock without an explanation, as readable lines. */
export function memoViolations(lock: MemoLock, now: ReadonlyMap<string, string>): string[] {
  const out: string[] = [];
  const last = new Map(Object.entries(lock.memos));
  for (const c of lock.changes) {
    if (last.get(c.id) !== c.was)
      out.push(
        `${c.id}: the change ${c.was} to ${c.now} does not follow on what was there before. A listed change is never edited, removed or moved.`,
      );
    last.set(c.id, c.now);
  }
  // A question that was removed is reported by the marking lock.
  for (const [id, print] of last)
    if (now.has(id) && now.get(id) !== print)
      out.push(
        `${id}: its memo changed (accepted answers, memo points, model answer or how strictly it is read). ` +
          `Put it back, or add to the end of "changes" in ${MEMO_LOCK_FILE}: the id, "was": "${print}", "now": "${now.get(id)}", why, and the decision.`,
      );
  return out;
}

/**
 * The lock may only grow. Beside the questions alone, a changed memo could be hidden by rewriting
 * its fingerprint or an old line here; beside the lock as it was before (the base branch, in CI:
 * scripts/review/memo-lock-grew.ts) it cannot. Returns what was lost, as readable lines.
 */
export function lockLosses(before: MemoLock, after: MemoLock): string[] {
  return [
    ...Object.entries(before.memos)
      .filter(([id, print]) => after.memos[id] !== print)
      .map(([id]) => `${id}: its first fingerprint was changed or removed. Put it back.`),
    ...before.changes
      .filter((c, i) => canonical(c) !== canonical(after.changes[i] ?? null))
      .map((c) => `${c.id}: the listed change to ${c.now} was edited, removed or moved.`),
  ];
}

/** Written questions whose memo is not locked yet. */
export const unlockedMemos = (lock: MemoLock, now: ReadonlyMap<string, string>) =>
  [...now.keys()].filter((id) => !(id in lock.memos)).sort();

/** Adds the memos of new questions. Writes nothing when a locked memo changed unexplained. */
export function updateMemoLock(path = MEMO_LOCK_FILE, now = currentMemos()) {
  // A missing or damaged file stops here: a fresh lock would silently accept every change.
  const lock = readMemoLock(path);
  const violations = memoViolations(lock, now);
  const added = violations.length ? [] : unlockedMemos(lock, now);
  if (added.length) {
    const memos = { ...lock.memos, ...Object.fromEntries(added.map((id) => [id, now.get(id)!])) };
    const sorted = Object.fromEntries(Object.entries(memos).sort(([a], [b]) => (a < b ? -1 : 1)));
    writeFileSync(path, `${JSON.stringify({ ...lock, memos: sorted }, null, 2)}\n`);
  }
  return { added, violations };
}
