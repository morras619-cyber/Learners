import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { checkedMarks, waitingWords } from "@/i18n/waiting-answers";
import { parentWords } from "@/i18n/parent";
import { onlyChecked } from "./checked-answers";

const answer = (topicId: string, marks: number, marksAwarded: number | null) => ({
  topicId,
  marks,
  marksAwarded,
});
/** The report as practice-test.ts makes it: waiting answers count there as "answered". */
const run = (answers: ReturnType<typeof answer>[]) =>
  onlyChecked({ perTopic: [{ id: "t" }], workOnNext: [{ id: "t" }], answers });

describe("only checked answers count (audit WMI3, B1 and T4)", () => {
  it("one wrong tap and one answer that waits: no advice, and it is said", () => {
    const r = run([answer("t", 1, 0), answer("t", 2, null)]);
    expect(r.workOnNext).toEqual([]);
    expect(r.notKnownYet).toMatchObject([{ id: "t", checked: 1, waiting: 1 }]);
    expect(r.marksChecked).toBe(1);
  });
  it("two checked answers: the advice stays, also while a third waits", () => {
    const r = run([answer("t", 1, 0), answer("t", 2, 0), answer("t", 2, null)]);
    expect(r.workOnNext).toEqual([{ id: "t" }]);
    expect(r.notKnownYet).toEqual([]);
    expect(r.marksChecked).toBe(3);
  });
  it("never adds advice the report did not have", () => {
    const answers = [answer("t", 1, 0), answer("t", 1, 0)];
    expect(onlyChecked({ perTopic: [{ id: "t" }], workOnNext: [], answers }).workOnNext).toEqual(
      [],
    );
  });
  it("only wrong answers and nothing waiting: nothing is 'not known yet' because of us", () => {
    expect(run([answer("t", 1, 0)])).toMatchObject({ workOnNext: [], notKnownYet: [] });
  });
  it("says 'no marks yet' instead of '0 out of 0'", () => {
    const marks = (got: number, of: number) => `${got}/${of}`;
    expect(checkedMarks("en", marks, 0, 0, 3)).toBe("No marks yet");
    expect(checkedMarks("af", marks, 0, 0, 3)).toBe("Nog geen punte nie");
    expect(checkedMarks("en", marks, 0, 4, 3)).toBe("0/4");
    expect(checkedMarks("en", marks, 0, 0, 0)).toBe("0/0");
    for (const l of ["en", "af"]) {
      const w = waitingWords(l);
      for (const text of [w.waiting(1), w.waiting(4), w.restsOn, w.notKnown("Matter")])
        expect(text).not.toMatch(/%|wrong|struggl|verkeerd|sukkel/i);
    }
  });
});

describe("the lines around waiting answers (review C5)", () => {
  it("'Ready for the test?' counts answers, and never says 0 out of 0 while all wait", () => {
    const en = parentWords("en").ready;
    const af = parentWords("af").ready;
    expect(en.marks(0, 0, 1)).toBe("No marks yet (1 answer still to check)");
    expect(en.marks(3, 5, 2)).toBe("3 out of 5 (2 answers still to check)");
    expect(en.marks(3, 5, 0)).toBe("3 out of 5");
    expect(af.marks(0, 0, 2)).toBe("Nog geen punte nie (2 antwoorde moet nog nagegaan word)");
  });
  it("one mark is '1 mark'", () => {
    expect(parentWords("en").report.waiting(1, 1)).toMatch(/\(worth 1 mark, not/);
    expect(parentWords("en").report.waiting(1, 3)).toMatch(/\(worth 3 marks, not/);
    expect(parentWords("af").report.waiting(1, 1)).toMatch(/\(1 punt werd, nog/);
  });
});

it("no page, phone reply or dashboard reads the stored report past this door", () => {
  const files = ["src/app", "src/lib", "src/dashboard", "src/notifications"].flatMap((d) =>
    readdirSync(d, { recursive: true, encoding: "utf8" })
      .filter((f) => /\.tsx?$/.test(f) && !/\.test\./.test(f))
      .map((f) => `${d}/${f}`),
  );
  expect(files.length).toBeGreaterThan(200);
  const past =
    /\b(practiceTestReport|practiceTestsForParent|testResult|submitTestAnswer|sameStoredTestAnswer)\s*\(/;
  expect(files.filter((f) => past.test(readFileSync(f, "utf8")))).toEqual([]);
});
