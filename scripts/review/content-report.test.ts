import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  atRisk,
  compare,
  problems,
  reduced,
  rows,
  type Entry,
  type Question,
  type Register,
  type Snapshot,
} from "./content-compare";
import { report } from "./content-report";

/** Made-up questions: "A-G4-T1-01-01-Q1" is about objective A-G4-T1-01-01. */
const q = (id: string, more: Partial<Question> & { taught?: number; two?: number } = {}) => {
  const { taught = 0, two = 0, ...rest } = more;
  const objective = id.replace(/-Q.*$/, "");
  const [subject, grade] = objective.split("-");
  return {
    ...{ id, source: "tap", subject, grade: Number(grade[1]), objective, format: "choose_one" },
    ...{ topic: objective.replace(/-\d+$/, ""), wording: "w", marking: "m", different: 1 },
    by: { en: { kind: "rhyme", lesson: taught ? "rhyme" : null, taught, two } },
    ...rest,
  } as Question;
};
const snapshot = (questions: Question[], more: Partial<Snapshot> = {}): Snapshot => ({
  ...{ format: "content-snapshot-1", name: "made up", notRead: [], retired: [], reviewed: [] },
  enough: { lesson: 3, alone: 5, later: 3 },
  questions,
  objectives: [...new Set(questions.map((x) => x.objective))].map((id) => ({
    ...{ id, subject: id.split("-")[0], grade: Number(id.split("-")[1][1]) },
  })),
  gate: { preview: null, production: null },
  ...more,
});
const list = (n: number, objective: string, more?: Parameters<typeof q>[1], from = 1) =>
  Array.from({ length: n }, (_, i) => q(`${objective}-Q${from + i}`, more));
const entry = (more: Partial<Entry>): Entry => ({
  ...{ ids: ["A-G4-T1-01-01-Q1"], lost: ["teaching"], why: "The lesson did not fit." },
  ...{ plan: "Write one that does.", state: "open", recorded: "2027-01-01", ...more },
});
const register = (...entries: Entry[]): Register => ({ note: "", entries });
const check = (a: Snapshot, b: Snapshot, ...entries: Entry[]) =>
  problems(compare(a, b), b, register(...entries));

const ONE = "A-G4-T1-01-01";
const OTHER = "A-G4-T1-02-01";

describe("content before and after", () => {
  it("finds nothing where nothing changed", () => {
    const s = snapshot(list(12, ONE, { taught: 1, two: 1 }));
    expect(compare(s, s).losses).toEqual([]);
    expect(check(s, s)).toEqual([]);
    expect(report(s, s, register())).toContain("**No reductions.**");
  });

  it("flags a loss behind a bigger gain, in the subject, the grade and the objective", () => {
    const before = snapshot([q(`${ONE}-Q1`, { taught: 1 }), ...list(5, OTHER)]);
    const after = snapshot([q(`${ONE}-Q1`), ...list(5, OTHER, { taught: 1 })]);
    const c = compare(before, after);
    for (const key of [
      (p: { subject: string }) => p.subject,
      (p: { grade: number }) => `${p.grade}`,
    ]) {
      const [row] = rows(before, after, c, key).filter((r) => r.measure === "teaching");
      expect(row).toMatchObject({ before: 1, after: 5, lost: 1, gained: 5 });
      expect(reduced(row)).toBe(true);
    }
    expect(rows(before, after, c, (p) => p.objective).filter(reduced)).toMatchObject([
      { key: ONE, measure: "teaching", before: 1, after: 0 },
    ]);
    const text = report(before, after, register());
    expect(text).toContain("**hidden behind a gain**");
    expect(text).toMatch(/Every loss by id[\s\S]*A-G4-T1-01-01-Q1[\s\S]*Retired questions/);
    expect(check(before, after)).toHaveLength(1);
  });

  it("flags a question lost while more are added to the same objective", () => {
    const before = snapshot(list(3, ONE));
    const after = snapshot(list(6, ONE, {}, 2));
    const c = compare(before, after);
    expect(c.gone.map((g) => g.id)).toEqual([`${ONE}-Q1`]);
    expect(c.added).toHaveLength(4);
    expect(check(before, after)[0]).toContain("no longer in the files");
  });

  it("keeps one language's loss apart from the other's gain", () => {
    const has = { kind: "rhyme", lesson: "rhyme", taught: 1, two: 0 };
    const none = { ...has, lesson: null, taught: 0 };
    const before = snapshot([q(`${ONE}-Q1`, { by: { en: has, af: none } })]);
    const after = snapshot([q(`${ONE}-Q1`, { by: { en: none, af: has } })]);
    expect(compare(before, after).losses).toMatchObject([{ lang: "en", measure: "teaching" }]);
    // An entry for Afrikaans says nothing about English.
    expect(check(before, after, entry({ lang: "af" }))).toHaveLength(1);
    expect(check(before, after, entry({ lang: "en" }))).toEqual([]);
  });

  it("calls a corrected key a changed marking, and a new word a changed wording", () => {
    const before = snapshot(list(2, ONE));
    const after = snapshot([
      q(`${ONE}-Q1`, { marking: "another key" }),
      q(`${ONE}-Q2`, { wording: "another word" }),
    ]);
    const c = compare(before, after);
    expect(c.corrected).toMatchObject([
      { id: `${ONE}-Q1`, marking: true, wording: false },
      { id: `${ONE}-Q2`, marking: false, wording: true },
    ]);
    expect(report(before, after, register())).toMatch(
      /the marking changed\*\* \([^)]*\) \| 1 \| A-G4-T1-01-01-Q1 \|/,
    );
  });

  it("fails on a retired question without a replacement, unless an open entry says so", () => {
    const before = snapshot(list(2, ONE));
    const retired = [{ id: `${ONE}-Q1`, by: null, why: "The key was wrong." }];
    const after = snapshot([q(`${ONE}-Q2`)], { retired });
    expect(check(before, after).join()).toContain("no open entry says so");
    expect(check(before, after, entry({ lost: ["question"] }))).toEqual([]);
    // Also when it was retired long ago: it stays a gap.
    expect(check(after, after)).toHaveLength(1);
    expect(check(after, after, entry({ lost: ["question"], state: "restored" })).length).toBe(2);
  });

  it("compares a replaced question with its replacement", () => {
    const before = snapshot([q(`${ONE}-Q1`, { taught: 1 })]);
    const retired = [{ id: `${ONE}-Q1`, by: `${ONE}-Q1v2`, why: "The key was wrong." }];
    const good = snapshot([q(`${ONE}-Q1v2`, { taught: 1 })], { retired });
    expect(compare(before, good)).toMatchObject({
      losses: [],
      added: [],
      replaced: [{ id: `${ONE}-Q1`, by: `${ONE}-Q1v2` }],
    });
    expect(check(before, good)).toEqual([]);
    const bare = snapshot([q(`${ONE}-Q1v2`)], { retired });
    expect(check(before, bare)[0]).toContain(`lost "teaching": replaced by ${ONE}-Q1v2`);
    // Held back is no replacement that a child can be asked.
    const held = snapshot([q(`${ONE}-Q1v2`, { taught: 1, held: true })], { retired });
    expect(check(before, held).join()).toContain("no open entry says so");
  });

  it("does not let an older question stand in for a retired one", () => {
    const before = snapshot(list(2, ONE));
    const retired = [{ id: `${ONE}-Q1`, by: `${ONE}-Q2`, why: "The same question twice." }];
    const c = compare(before, snapshot([q(`${ONE}-Q2`)], { retired }));
    expect(c.gone).toHaveLength(1);
    expect(c.losses[0].note).toContain("was there already");
  });

  it("still shows a loss that is explained", () => {
    const before = snapshot([q(`${ONE}-Q1`, { taught: 1 })]);
    const after = snapshot([q(`${ONE}-Q1`)]);
    expect(check(before, after, entry({}))).toEqual([]);
    const text = report(before, after, register(entry({})));
    expect(text).toContain("**Reductions found.**");
    expect(text).toContain("**went down**");
    expect(text).toMatch(/\| teaching \| 1 \|[^|]*\| yes \| A-G4-T1-01-01-Q1 \|/);
    // "Restored" explains nothing, and is refused while it is not true.
    expect(check(before, after, entry({ state: "restored" })).join()).toContain("and is not");
    expect(check(before, after, entry({ why: " " })).join()).toContain("say why");
  });

  it("counts a held or retired question as a real loss, below 5 alone and 3 later", () => {
    const before = snapshot(list(8, ONE));
    const held = snapshot([...list(7, ONE), q(`${ONE}-Q8`, { held: true })]);
    const retired = [{ id: `${ONE}-Q8`, by: null, why: "The key was wrong." }];
    for (const after of [held, snapshot(list(7, ONE), { retired })]) {
      const { losses } = compare(before, after);
      expect(losses.map((l) => l.measure)).toEqual(["question", "enough alone", "enough in topic"]);
      expect(losses[1].note).toBe("8 before, 7 after");
      expect(atRisk(after).objectives).toEqual([]);
      expect(check(before, after).length).toBeGreaterThanOrEqual(3);
    }
  });

  it("shows a doubted question as at risk, never as a loss", () => {
    const before = snapshot(list(8, ONE));
    const after = snapshot([...list(7, ONE), q(`${ONE}-Q8`, { doubted: true })]);
    expect(compare(before, after).losses).toEqual([]);
    expect(check(before, after)).toEqual([]);
    expect(atRisk(after).objectives).toMatchObject([
      { id: ONE, lang: "en", measure: "enough alone", from: 8, to: 7 },
      { id: ONE, lang: "en", measure: "enough in topic", from: 8, to: 7 },
    ]);
    // An old doubt stays in sight when nothing changed.
    for (const a of [before, after]) {
      const text = report(a, after, register());
      expect(text).toContain("**No reductions.**");
      expect(text).toMatch(/## 2\. At risk, not lost[\s\S]*A-G4-T1-01-01 \(8 → 7\)[\s\S]*## 3\. /);
    }
  });

  it("does not take a way of asking for one skill", () => {
    const clue = { by: { en: { kind: "clue", lesson: "clue", taught: 1, two: 0 } } };
    expect(
      compare(snapshot(list(8, ONE, clue)), snapshot(list(7, ONE, clue))).losses.map(
        (l) => l.measure,
      ),
    ).toEqual(["question", "teaching"]);
  });

  it("sees a lesson that opens for fewer sums of one kind", () => {
    const sums = (taught: number) =>
      snapshot([q(`${ONE}-Q1`, { source: "made", taught, different: 11 })]);
    expect(check(sums(0.9), sums(0.5))).toHaveLength(1);
  });

  it("never calls a read or founder-approved question teacher-validated", () => {
    const s = snapshot(list(1, ONE), { reviewed: [{ id: `${ONE}-Q1`, source: "record.md" }] });
    expect(report(s, s, register())).toMatch(
      /\*\*Questions\*\* \| 1 \| 1 \| not recorded in files \| 1 \| 0 \|/,
    );
  });

  it("has a sound register", () => {
    const file = JSON.parse(
      readFileSync("docs/review/content/reductions.json", "utf8"),
    ) as Register;
    for (const e of file.entries) {
      expect(e.ids.length && e.lost.length && e.why && e.plan && e.recorded).toBeTruthy();
      expect(["open", "restored"]).toContain(e.state);
    }
  });
});
