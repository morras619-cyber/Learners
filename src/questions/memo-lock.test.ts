/** A memo of a written question never changes unnoticed (founder decision #142). See memo-lock.ts. */
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  currentMemos,
  lockLosses,
  memoViolations,
  readMemoLock,
  unlockedMemos,
  updateMemoLock,
  type MemoChange,
} from "./memo-lock";
import type { WrittenQuestion } from "./written";

const dir = mkdtempSync(join(tmpdir(), "written-lock-"));
const FILE = "data/questions/nst/grade6-written.json";
type RawFile = { questions: WrittenQuestion[] };

/** The same file with one change, beside a copy of its passages. */
function changed(name: string, edit: (f: RawFile) => void) {
  const f = JSON.parse(readFileSync(FILE, "utf8")) as RawFile;
  edit(f);
  const folder = mkdtempSync(join(dir, name));
  writeFileSync(
    join(folder, "grade6.json"),
    readFileSync(join(dirname(FILE), "grade6.json"), "utf8"),
  );
  const path = join(folder, basename(FILE));
  writeFileSync(path, JSON.stringify(f));
  return path;
}
const was = currentMemos([FILE]);
const lock = { note: "", changes: [], memos: Object.fromEntries(was) };
const refused = (path: string, changes: MemoChange[] = []) =>
  memoViolations({ ...lock, changes }, currentMemos([path]));

describe("the committed memo lock", () => {
  it("holds the memo of every written question, and every change is explained", () => {
    const committed = readMemoLock();
    const now = currentMemos();
    expect(now.size).toBeGreaterThan(700);
    expect(memoViolations(committed, now)).toEqual([]);
    // After adding questions: npm run questions:lock.
    expect(unlockedMemos(committed, now)).toEqual([]);
  });
});

describe("a changed memo under the same id (#142)", () => {
  const typed = (f: RawFile) => f.questions.find((q) => q.format === "type_word")!;
  const sentence = (f: RawFile) => f.questions.find((q) => q.format === "written")!;
  const sunlight = (f: RawFile) => void typed(f).en.accept!.push("sunlight");

  it("a changed question text is wording: allowed", () => {
    expect(refused(changed("wording-", (f) => void (typed(f).en.prompt += " ")))).toEqual([]);
  });

  it.each<[string, (f: RawFile) => void]>([
    ["another accepted answer", sunlight],
    [
      "an accepted answer less",
      (f) =>
        void f.questions
          .find((q) => q.format === "type_short" && q.en.accept!.length > 2)!
          .en.accept!.pop(),
    ],
    ["an accepted answer in Afrikaans only", (f) => void typed(f).af.accept!.push("sonlig")],
    ["another memo point", (f) => void (sentence(f).en.points[0] = "Something else")],
    ["another memo point in Afrikaans", (f) => void (sentence(f).af.points[0] = "Iets anders")],
    ["another model answer", (f) => void (sentence(f).en.model = "Something else entirely.")],
    ["spelling now counts", (f) => void (typed(f).spellingCounts = !typed(f).spellingCounts)],
    [
      "an open list now closed",
      (f) => void Object.assign(typed(f), { spellingCounts: true, closed: true }),
    ],
  ])("%s: refused until it is explained", (_, edit) => {
    const path = changed("memo-", edit);
    expect(refused(path)).toEqual([expect.stringContaining("its memo changed")]);
  });

  it("an explained change passes; a wrong, lost or reordered explanation does not", () => {
    const one = changed("one-", sunlight);
    const two = changed("two-", (f) => {
      sunlight(f);
      typed(f).en.accept!.push("daylight");
    });
    const print = (path: string) => currentMemos([path]);
    const id = typed(JSON.parse(readFileSync(FILE, "utf8")) as RawFile).id;
    const say = (from: Map<string, string>, to: Map<string, string>): MemoChange => ({
      id,
      was: from.get(id)!,
      now: to.get(id)!,
      why: "The memo left out a right answer.",
      decision: "#142",
    });
    const first = say(was, print(one));
    const second = say(print(one), print(two));
    expect(refused(one, [first])).toEqual([]);
    expect(refused(two, [first, second])).toEqual([]);
    // Later changes need their own line; a line once written stays, in its place.
    expect(refused(two, [first])).toHaveLength(1);
    expect(refused(two, [second])).toHaveLength(1);
    expect(refused(two, [second, first])).not.toEqual([]);
    expect(refused(FILE, [first])).toHaveLength(1);
  });

  it("the lock itself may only grow beside the one before it: nothing quietly refreshed", () => {
    const [a, b] = [...was.keys()];
    const line = (id: string, now: string): MemoChange => ({
      id,
      was: was.get(id)!,
      now,
      why: "The memo left out a right answer.",
      decision: "#142",
    });
    const [x, y] = ["0".repeat(16), "1".repeat(16)];
    const before = { ...lock, changes: [line(a, x), line(b, x)] };
    expect(lockLosses(before, { ...before, changes: [...before.changes, line(a, y)] })).toEqual([]);
    expect(lockLosses(before, { ...before, memos: { ...lock.memos, new: x } })).toEqual([]);
    const { [a]: gone, ...rest } = lock.memos;
    expect(gone).toBeDefined();
    expect(lockLosses(before, { ...before, memos: rest })).toHaveLength(1);
    expect(lockLosses(before, { ...before, memos: { ...lock.memos, [a]: x } })).toHaveLength(1);
    expect(lockLosses(before, { ...before, changes: [line(a, x)] })).toHaveLength(1);
    expect(lockLosses(before, { ...before, changes: [line(a, y), line(b, x)] })).toHaveLength(1);
    expect(lockLosses(before, { ...before, changes: [line(b, x), line(a, x)] })).toHaveLength(2);
  });

  it("the lock file only gains memos: an unexplained change writes nothing", () => {
    const path = join(dir, "lock.json");
    writeFileSync(path, JSON.stringify({ ...lock, memos: {} }));
    expect(updateMemoLock(path, was).added).toHaveLength(was.size);
    const before = readFileSync(path, "utf8");
    expect(JSON.parse(before).memos).toEqual(lock.memos);
    const now = currentMemos([changed("lock-", sunlight)]);
    expect(updateMemoLock(path, now).violations).toHaveLength(1);
    expect(readFileSync(path, "utf8")).toBe(before);
    writeFileSync(path, "<<<<<<< HEAD");
    expect(() => updateMemoLock(path, was)).toThrow();
  });
});
