/**
 * The marking baseline (WMI3, issues #133 and #130, work package 09): what the written questions
 * are, and what the real marking does with 121 invented answers. Nothing here is a teacher's
 * judgement and nothing here changes a mark: the test says so when the marking or the questions
 * move, so that no change to a child's marks can slip in unseen.
 *
 * The last part shows, without building it, what the marking lock does not yet refuse
 * (docs/specs/marking-integrity.md, SM1, SM5; open question 461, founder card #142).
 */
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { isRealSlip } from "@/exams/slip-note";
import { readWrittenFile, storedWritten, writtenFiles } from "./import-written";
import { currentQuestions, lockViolations } from "./marking-lock";
import { contactIn, inWords } from "./typed-signs";
import { markWritten, writtenKey, type WrittenQuestion } from "./written";

const files = writtenFiles().map((path) => ({ path, parsed: readWrittenFile(path) }));
const bank = new Map(files.flatMap((f) => f.parsed.file.questions.map((q) => [q.id, q] as const)));

type Case = {
  n: number;
  question: string;
  language: "en" | "af";
  answer: string;
  /** An AI's view of a fair teacher, not a teacher's mark. */
  fair: "mark" | "no mark" | "judge" | "part marks";
  then: "right" | "wrong" | "parent" | "refused";
};
const { cases } = JSON.parse(
  readFileSync("src/questions/fixtures/written-marking-cases.json", "utf8"),
) as { cases: Case[] };

/** What the child's answer meets today: the signs written as words, then the one marking code. */
function now(c: Case) {
  const q = bank.get(c.question)!;
  if (contactIn(c.answer)) return { verdict: "refused", note: false };
  const m = markWritten(writtenKey(q, c.language), inWords(c.answer, c.language, q.format));
  if (m.status === "refused") return { verdict: "refused", note: false };
  const note =
    m.nearMiss !== undefined &&
    // As in slip-note.ts: a language-structure question (part 04) never gets the note.
    !/^(ENG|AFR)(HL|FAL)-G\d-T\d-04-/.test(c.question) &&
    isRealSlip({ prompt: q[c.language].prompt, given: c.answer, nearMiss: m.nearMiss });
  return { verdict: m.status === "check" ? "parent" : m.status, note };
}

describe("the written questions, counted", () => {
  const all = [...bank.values()];
  const count = (f: (q: WrittenQuestion) => boolean) => all.filter(f).length;

  it("are the 716 questions and 1 379 marks of the audit", () => {
    expect(all).toHaveLength(716);
    expect(all.reduce((s, q) => s + q.marks, 0)).toBe(1379);
    const byGrade = (g: number) =>
      files
        .filter((f) => f.parsed.file.grade === g)
        .reduce((s, f) => s + f.parsed.file.questions.length, 0);
    expect([4, 5, 6, 7].map(byGrade)).toEqual([1, 2, 279, 434]);
    expect(
      ["type_word", "type_short", "written", "on_paper"].map((x) => count((q) => q.format === x)),
    ).toEqual([93, 142, 447, 34]);
  });

  it("a person marks every sentence and everything on paper: the app never gives that mark", () => {
    const people = all.filter((q) => q.format === "written" || q.format === "on_paper");
    expect(people).toHaveLength(481);
    expect(people.reduce((s, q) => s + q.marks, 0)).toBe(1144);
    for (const q of people)
      for (const language of ["en", "af"] as const)
        expect(
          markWritten(writtenKey(q, language), inWords(q[language].model, language, q.format))
            .status,
          q.id,
        ).toBe("check");
  });
});

describe("121 invented answers", () => {
  it("are marked exactly as in the audit, but for the signs (B4) and unknown words (#144)", () => {
    const moved = cases.filter((c) => now(c).verdict !== c.then).map((c) => [c.n, now(c).verdict]);
    // 2% is right; R10 000 and a plus sign go to the parent (item B4 of the audit).
    const signs = [75, 119, 120];
    expect(moved.filter(([n]) => signs.includes(n as number))).toEqual([
      [75, "right"],
      [119, "parent"],
      [120, "parent"],
    ]);
    // #144: an unknown word in a content question waits; it was 0 at once. Nothing became right.
    const unknown = moved.filter(([n]) => !signs.includes(n as number));
    expect(unknown.map(([n]) => n)).toEqual([
      3, 4, 5, 7, 8, 12, 13, 14, 17, 18, 35, 38, 39, 41, 42, 43, 46, 47, 48, 49, 52, 56, 59, 60, 66,
      70, 71, 72, 74,
    ]);
    for (const [n, verdict] of unknown) {
      expect(verdict, String(n)).toBe("parent");
      expect(cases.find((c) => c.n === n)!.then, String(n)).toBe("wrong");
    }
  });

  it("still holds the known faults, no more and no fewer", () => {
    const wrongly = (fair: Case["fair"], verdict: string) =>
      cases.filter((c) => c.fair === fair && now(c).verdict === verdict).map((c) => c.n);
    // 18 before #144. These three are language questions, where only the listed words are right.
    expect(wrongly("mark", "wrong")).toEqual([81, 96, 97]);
    expect(wrongly("no mark", "right")).toEqual([87, 105]);
  });

  it("no longer calls a wrong form or a copied question a spelling slip", () => {
    // The five answers with which the note misled the parent (item B2 of the audit).
    for (const n of [79, 80, 85, 86, 103])
      expect(now(cases.find((c) => c.n === n)!), String(n)).toEqual({
        verdict: "parent",
        note: false,
      });
  });

  it("right words that say the opposite never get the mark from the app", () => {
    const opposite = [24, 25, 84, 91, 104, 118];
    for (const n of opposite)
      expect(now(cases.find((c) => c.n === n)!).verdict, String(n)).toBe("parent");
  });
});

// ─────────────────────── What the lock does not yet refuse (nothing is built) ───────────────────────

const dir = mkdtempSync(join(tmpdir(), "written-lock-"));
const FILE = "data/questions/nst/grade6-written.json";
type RawFile = {
  questions: WrittenQuestion[];
  passages?: Record<string, { en: { text: string } }>;
};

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
/** Today's lock: the lines it prints for this change. */
const refused = (path: string) =>
  lockViolations(
    { note: "", questions: Object.fromEntries(currentQuestions([], [FILE]).fingerprints) },
    currentQuestions([], [path]),
  );
/** SM1 as proposed: everything that decides or explains a mark, in both languages. */
function proposed(path: string) {
  const parsed = readWrittenFile(path);
  return new Map(
    parsed.file.questions.map((q) => {
      const s = storedWritten(q, parsed);
      const side = (l: "en" | "af") => [s[l].accept, s[l].points, s.passageText?.[l]];
      const what = [
        q.objective,
        s.format,
        s.marks,
        side("en"),
        side("af"),
        s.pointsEn,
        s.closed,
        s.spellingCounts,
        s.caseMatters,
        s.punctuationMatters,
        s.reasonNeedsFirst,
      ];
      return [q.id, createHash("sha256").update(JSON.stringify(what)).digest("hex")] as const;
    }),
  );
}
const caught = (path: string) => {
  const was = proposed(FILE);
  return [...proposed(path)].filter(([id, x]) => was.get(id) !== x).map(([id]) => id);
};

describe("a changed memo under the same id (SM1 and SM5, proposed and not built)", () => {
  const typed = (f: RawFile) => f.questions.find((q) => q.format === "type_word")!;

  it("controls: changed marks are refused today, changed wording is allowed by both", () => {
    const marks = changed("marks-", (f) => {
      const q = f.questions.find((x) => x.format === "written" && x.marks === 2)!;
      q.marks = 3;
      for (const l of ["en", "af"] as const) q[l].points = [...q[l].points, "One more point"];
    });
    expect(refused(marks)).toHaveLength(1);
    const wording = changed("wording-", (f) => void (typed(f).en.prompt += " "));
    expect(refused(wording)).toEqual([]);
    expect(caught(wording)).toEqual([]);
  });

  it.each<[string, (f: RawFile) => void]>([
    ["another accepted answer", (f) => void typed(f).en.accept!.push("sunlight")],
    ["an accepted answer in Afrikaans only", (f) => void typed(f).af.accept!.push("sonlig")],
    [
      "another memo point",
      (f) =>
        void (f.questions.find((q) => q.format === "written")!.en.points[0] = "Something else"),
    ],
    ["spelling now counts", (f) => void (typed(f).spellingCounts = !typed(f).spellingCounts)],
  ])("%s: today's lock says nothing, the proposed one would", (_, edit) => {
    const path = changed("memo-", edit);
    // When #142 is approved and built, the first line turns round.
    expect(refused(path)).toEqual([]);
    expect(caught(path)).toHaveLength(1);
  });
});
