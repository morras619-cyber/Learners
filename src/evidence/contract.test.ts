/**
 * The evidence contract (UEI3, docs/specs/uei2-uei3-specification.md, section 4): each row of the
 * table, and the rules under it. "As now" rows are held against the rules the app uses today.
 */
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { questionFiles } from "@/db/seed";
import { MISCONCEPTIONS } from "@/diagnosis/generators";
import { readQuestionFile } from "@/questions/import";
import { computeMastery, RECENT_WINDOW } from "@/practice/mastery";
import { answersOf, FILE, FILE_2, histories } from "./__fixtures__/histories";
import { difficultyIn } from "./child";
import {
  EVIDENCE_CLASSES,
  EVIDENCE_RULES,
  isOwn,
  mayCountFor,
  newerAgainst,
  once,
  type ContractFact,
  type CountsFor,
} from "./classes";
import { CORRECTIONS, markCounts, usable } from "./corrections";
import { DOUBTED, doubted } from "./doubted-questions";

vi.mock("server-only", () => ({}));

const fact = (o: Partial<ContractFact>): ContractFact => ({
  kind: "practice",
  how: "own",
  correct: true,
  traced: true,
  seenBefore: false,
  laterCheck: false,
  skillId: null,
  mixUpOut: false,
  ...o,
});
const counts = (o: Partial<ContractFact>) => {
  const c = mayCountFor(fact(o));
  return [c.difficulty, c.reason, c.alone, c.remembered, c.brain].join(" ");
};
const checkUp = { kind: "skill", skillId: "s" } as const;
const NOTHING = "no no no no no";
const TAUGHT = "no no no no teaching_only";

describe("what an answer may count for: the table", () => {
  it("a check-up, the child's own work", () => {
    for (const correct of [true, false])
      expect(counts({ ...checkUp, correct })).toBe("yes yes yes no yes");
    expect(counts({ ...checkUp, laterCheck: true })).toBe("yes yes yes yes yes");
  });
  it("practice, the child's own work: never a reason, never remembered, never the Brain", () => {
    for (const how of ["own", "after_break"] as const)
      for (const correct of [true, false])
        expect(counts({ how, correct, skillId: "s", laterCheck: true })).toBe("yes no yes no no");
  });
  it("after help or a lesson: wrong shows a difficulty, right shows nothing", () => {
    for (const how of ["supported", "after_teaching"] as const) {
      expect(counts({ how, correct: false })).toBe("yes no no no teaching_only");
      expect(counts({ how })).toBe(TAUGHT);
      expect(counts({ ...checkUp, how, laterCheck: true })).toBe(TAUGHT);
    }
    expect(counts({ ...checkUp, how: "after_teaching", correct: false })).toBe(
      "yes no no no teaching_only",
    );
    // Practice with hints of one skill: no rule reads it today.
    expect(counts({ ...checkUp, how: "supported", correct: false })).toBe(TAUGHT);
  });
  it("a question seen before, and a practice test, whoever marked it", () => {
    for (const correct of [true, false]) {
      expect(counts({ ...checkUp, seenBefore: true, how: "supported", correct })).toBe(NOTHING);
      expect(counts({ seenBefore: true, how: "supported", correct })).toBe(NOTHING);
      for (const how of EVIDENCE_CLASSES)
        expect(counts({ kind: "test", how, correct })).toBe(NOTHING);
    }
  });
  it("a journey: only the journey itself decides", () => {
    for (const how of EVIDENCE_CLASSES)
      for (const correct of [true, false])
        expect(counts({ ...checkUp, kind: "journey", how, correct })).toBe(
          "its_journey its_journey its_journey its_journey its_journey",
        );
  });
  it("waiting, not markable or corrected: not known, and nothing else", () => {
    for (const kind of ["practice", "skill", "journey", "test"] as const)
      for (const how of EVIDENCE_CLASSES)
        expect(counts({ kind, how, correct: null, skillId: "s", laterCheck: true })).toBe(
          "not_known no no no no",
        );
  });
  it("what the records do not say stays not known", () => {
    expect(counts({ how: "not_known", traced: false })).toBe("not_known no not_known no no");
    expect(counts({ how: "not_known", traced: false, correct: false })).toBe(
      "not_known no not_known no no",
    );
    // No help record, but wrong: in practice that shows a difficulty with help and without.
    expect(counts({ how: "not_known", correct: false })).toBe("yes no not_known no no");
    expect(counts({ ...checkUp, how: "not_known", correct: false, laterCheck: true })).toBe(
      "not_known not_known not_known not_known not_known",
    );
    // No skill: then nobody knows what the reason would be about.
    expect(counts({ ...checkUp, skillId: null })).toBe("yes not_known yes no yes");
  });
  it("changes only together with its version", () => {
    const rows: string[] = [];
    for (const kind of ["practice", "skill", "journey", "test"] as const)
      for (const how of EVIDENCE_CLASSES)
        for (const correct of [true, false, null])
          for (const bits of Array.from({ length: 32 }, (_, i) => i))
            rows.push(
              counts({
                kind,
                how,
                correct,
                traced: !(bits & 1),
                seenBefore: !!(bits & 2),
                laterCheck: !!(bits & 4),
                skillId: bits & 8 ? "s" : null,
                mixUpOut: !!(bits & 16),
              }),
            );
    const hash = createHash("sha256").update(rows.join("\n")).digest("hex").slice(0, 16);
    expect([EVIDENCE_RULES, rows.length, hash]).toEqual([
      "evidence-contract-1",
      2688,
      "05b3583b6d64ed2e",
    ]);
  });
});

describe("never a reason", () => {
  const named = (question: string, misconceptionCode: string) =>
    !usable(
      {
        questionId: "q",
        shown: { authoredKey: question },
        answeredAt: new Date(),
        misconceptionCode,
      },
      { authoredKey: question },
    ).mixUp;
  const reason = (question: string, code: string) =>
    mayCountFor(fact({ ...checkUp, correct: false, mixUpOut: named(question, code) })).reason;

  it("a label about the person (FD-0124), a doubted question or a corrected one", () => {
    expect(reason("ENGHL-G4-T1-01-01-Q1", "UNKIND_CHOICE")).toBe("no");
    expect(reason("LS-G1-T1-01-01-Q1", "ANY_LABEL")).toBe("no");
    expect(reason("AFRFAL-G3-T2-06-09-Q3", "ANY_LABEL")).toBe("no");
    expect(reason("AFRFAL-G3-T1-07-01-Q2", "ANY_LABEL")).toBe("no");
    expect(reason("NST-G6-T2-03-02-Q2", "ANY_LABEL")).toBe("no");
    expect(reason("ENGHL-G4-T1-01-01-Q1", "ANY_LABEL")).toBe("yes");
  });
  it("takes away nothing else", () => {
    for (const how of EVIDENCE_CLASSES)
      for (const correct of [true, false]) {
        const [a, b] = [true, false].map((mixUpOut) =>
          mayCountFor(fact({ ...checkUp, how, correct, mixUpOut })),
        );
        expect({ ...a, reason: "" }).toEqual({ ...b, reason: "" });
      }
  });
  it("a doubted question: 89 by name and all 24 of 4 objectives; only its reason goes", () => {
    // The two written ones are in files of their own; they name no mix-up.
    const written = [...DOUBTED].filter((id) => /-W\d+$/.test(id));
    const all = questionFiles().flatMap((f) => readQuestionFile(f).questions);
    const out = all.filter((q) => doubted(q.id));
    const byName = out.filter((q) => DOUBTED.has(q.id));
    const named = out.filter((q) => q.mixUps);
    const objectives = [...DOUBTED].filter((id) => !/-[QW]\d+$/.test(id));
    expect([DOUBTED.size, byName.length + written.length, objectives.length]).toEqual([93, 89, 4]);
    expect([out.length + written.length, written.length, named.length]).toEqual([113, 2, 65]);
    for (const q of out) {
      const answer = { questionId: "q", shown: { authoredKey: q.id }, answeredAt: new Date() };
      const may = usable(answer, { authoredKey: q.id });
      expect(may.mixUp, q.id).toBe(false);
      expect(may.mark, q.id).toBe(markCounts(q.id, answer.answeredAt));
    }
    // No check-up, journey or Brain skill uses one of these names: nothing there can change.
    const codes = named.flatMap((q) => Object.values(q.mixUps!));
    expect(codes.filter((c) => c in MISCONCEPTIONS)).toEqual([]);
  });
  it("the doubted questions are those of the findings, and they exist", () => {
    const findings = readFileSync("docs/review/uei1/content-findings.md", "utf8");
    const files = readdirSync("data/questions", { recursive: true, encoding: "utf8" });
    const bank = files
      .filter((f) => f.endsWith(".json") && f.includes("/"))
      .map((f) => readFileSync(`data/questions/${f}`, "utf8"))
      .join();
    expect([...DOUBTED].filter((id) => !bank.includes(`"${id}"`))).toEqual([]);
    const ids = findings.match(/[A-Z]+-G\d-T\d-\d\d-\d\d(-[QW]\d+)?/g)!;
    // Settled since, by a replacement (FD-0129): they are corrected questions now, not doubted ones.
    const settled = CORRECTIONS.filter((c) => c.recorded === "2027-01-01").map((c) => c.key);
    expect(settled.filter(doubted)).toEqual([]);
    expect(settled.filter((id) => ids.includes(id))).toHaveLength(11);
    // Named there, but not doubted: possible duplicates, a good example, mistakes already put right.
    // An objective whose doubted questions are listed one by one, as it has sound ones too, is covered.
    const listed = (id: string) => doubted(id) || [...DOUBTED].some((d) => d.startsWith(`${id}-Q`));
    const open = [...new Set(ids)].filter((id) => !listed(id) && !settled.includes(id));
    // Two found on 2 January 2027 wait for the next content version: ENGHL-G2-T3-02-06-Q8 is to be
    // replaced, ENGHL-G3-T1-04-02-Q2 to join the doubted ones.
    expect(open.sort()).toEqual([
      "AFRFAL-G3-T2-06-05",
      "AFRHL-G1-T2-03-09-Q1",
      "AFRHL-G2-T1-03-01",
      "CAMUSIC-G7-T3-01-03-Q3",
      "ENGFAL-G3-T2-07-02-Q6",
      "ENGFAL-G3-T4-07-03-Q7",
      "ENGFAL-G4-T4-04-02-Q8",
      "ENGHL-G2-T2-04-04-Q1",
      "ENGHL-G2-T3-02-06-Q8",
      "ENGHL-G3-T1-04-02-Q2",
      "ENGHL-G4-T1-04-02-Q1",
      "ENGHL-G7-T2-04-03-Q2",
      "LS-G1-T2-04-04-Q3",
      "LS-G1-T4-03-04-Q3",
      "LS-G2-T1-04-02-Q1",
      "LS-G3-T3-01-05-Q3",
      "LS-G3-T4-01-02-Q3",
      "LS-G4-T3-01-04",
      "LS-G5-T3-01-01",
      "NS-G7-T1-02-07-W1",
      "NS-G7-T4-01-01-Q8",
      "SSG-G6-T3-01-04",
      "SSG-G7-T4-01-07-W2",
      "SSH-G6-T3-01-04-W1",
      "TECH-G7-T2-02-01-W2",
    ]);
  });
});

/** The 88 stored histories, as answers of everyday practice. */
const stored = [FILE, FILE_2]
  .flatMap((f) => histories(f))
  .map((h) => {
    const met = new Set(
      h.rounds.flatMap((r) =>
        [...r.answers].flatMap((c, i) => ("rx".includes(c) ? [`${r.id}:${i}`] : [])),
      ),
    );
    return answersOf(h).map((a) => ({ ...a, ...fact({}), ...a, seenBefore: met.has(a.id) }));
  });

describe("“as now” is what the app does today", () => {
  it("alone: exactly the child's own answers, in all stored histories", () => {
    expect(stored).toHaveLength(88);
    for (const a of stored.flat()) expect(mayCountFor(a).alone === "yes").toBe(isOwn(a.how));
  });
  it("difficulty: an answer that is not known changes no verdict, as today", () => {
    for (const xs of stored)
      expect(
        difficultyIn(
          xs.filter((a) => mayCountFor(a).difficulty !== "not_known"),
          false,
        ),
      ).toBe(difficultyIn(xs, false));
  });
});

describe("the rules under the table", () => {
  it("one answer read twice is one piece of evidence", () => {
    const xs = stored[0];
    expect(once([...xs, ...xs, ...xs.slice(2)])).toEqual(xs);
  });
  const work = (rounds: string[]) =>
    rounds.flatMap((r, n) =>
      [...r].map((c, i) => ({
        ...fact({
          correct: c.toLowerCase() === "c",
          how: c === c.toUpperCase() ? "own" : "supported",
        }),
        id: `${n}:${i}`,
        session: `${n}`,
        unaided: true,
        level: null,
      })),
    );
  it("newer own work against “still hard” is kept beside it", () => {
    const hard = (xs: readonly ReturnType<typeof work>[number][]) =>
      difficultyIn(xs, false) === "established";
    const xs = work(["WWWW", "WWWW", "CcW"]);
    expect(newerAgainst(xs, hard, true).map((a) => a.id)).toEqual(["2:0"]);
    expect(newerAgainst(xs.slice(0, 8), hard, true)).toEqual([]);
  });
  it("newer own work against “can do it alone” is kept beside it", () => {
    const strong = (xs: readonly ReturnType<typeof work>[number][]) =>
      computeMastery({
        attempts: xs.length,
        sessions: new Set(xs.map((a) => a.session)).size,
        recent: xs.slice(-RECENT_WINDOW).map((a) => a.correct === true),
      }).level === "strong";
    const xs = work(["CCCCC", "CCCCC", "CWwC"]);
    // Eight of the newest ten are right, so the average alone would hide the wrong one.
    expect(strong(xs)).toBe(true);
    expect(newerAgainst(xs, strong, false).map((a) => a.id)).toEqual(["2:1"]);
  });
  it("names no subject and no grade", () => {
    for (const f of ["classes", "practised-skill", "mix-up"]) {
      const code = readFileSync(`src/evidence/${f}.ts`, "utf8");
      expect(code, f).not.toMatch(/AFR|ENGHL|ENGFAL|MATH|\bG[1-7]\b|[Gg]rade \d|-G\d/);
    }
  });
  it("reads no time taken", () => {
    const keys: (keyof ContractFact)[] = Object.keys(fact({})) as (keyof ContractFact)[];
    expect(keys.filter((k) => /time|sec|ms|took/i.test(k))).toEqual([]);
    expect(Object.keys(mayCountFor(fact({})) satisfies CountsFor)).toHaveLength(5);
  });
});
