import { describe, expect, it } from "vitest";
import { practiceExamMessagesFor } from "@/i18n/practice-exam";
import { TEMPLATES } from "@/practice/templates";
import { seededRng } from "@/practice/numbers";
import { isControlledTest, readBlueprints, type Blueprint } from "./blueprints";
import draft from "./exam-format.draft.json";
import { examFormat, ExamFormatFile } from "./exam-format";
import { assemblePaper, termsCovered, withinCapacity, type PaperQuestion } from "./exam-paper";
import { CHECK_LENGTH, MAX_PARENT_CHECKS, TEST_LENGTH } from "./limits";
import { MATHS_TEMPLATES_PLACED, thinkingLevel, thinkingMix } from "./thinking-levels";

const all = readBlueprints().blueprints;
const byId = (id: string) => all.find((b) => b.id === id)!;

describe("the draft length and format file (LE4.22)", () => {
  it("gives Grades 1-3 no exam and never more than today's short check", () => {
    for (const g of [1, 2, 3]) expect(examFormat(g)).toBeNull();
    expect(draft.groups[0].maxQuestions).toBe(CHECK_LENGTH.foundation);
  });
  it("gives Grades 4-7 a paper inside the approved practice-test limits", () => {
    for (const g of [4, 5, 6, 7]) {
      const f = examFormat(g)!;
      expect(f.maxQuestions).toBeLessThanOrEqual(TEST_LENGTH);
      expect(f.maxParentChecks).toBeLessThanOrEqual(MAX_PARENT_CHECKS);
      expect(f.maxOnPaper).toBeLessThanOrEqual(1);
    }
  });
  it("refuses a longer paper, an exam for a young child, a missing grade, or 'approved'", () => {
    const change = (i: number, more: object) => ({
      ...draft,
      groups: draft.groups.map((g, k) => (k === i ? { ...g, ...more } : g)),
    });
    const ok = (x: unknown) => ExamFormatFile.safeParse(x).success;
    expect(ok(draft)).toBe(true);
    expect(ok(change(1, { maxQuestions: 21 }))).toBe(false);
    expect(ok(change(1, { maxParentChecks: 9 }))).toBe(false);
    expect(ok(change(0, { maxQuestions: 7 }))).toBe(false);
    expect(ok(change(1, { grades: [3, 4, 5, 6] }))).toBe(false);
    expect(ok({ ...draft, groups: draft.groups.slice(1) })).toBe(false);
    expect(ok({ ...draft, status: "approved" })).toBe(false);
  });
});

describe("which work a paper covers", () => {
  it("is known for every exam pattern, and never later than the term it is written in", () => {
    for (const b of all.filter((x) => x.kind !== "test"))
      for (const term of b.writtenInTerms) {
        const covers = termsCovered(b, term);
        expect(covers, b.id).not.toBeNull();
        expect(Math.max(...covers!), b.id).toBeLessThanOrEqual(term);
      }
  });
  it("has at most one exam pattern per subject, grade and term", () => {
    const seen = new Map<string, string>();
    for (const b of all.filter((x) => x.kind !== "test"))
      for (const s of b.subjects)
        for (const term of b.writtenInTerms) {
          const key = `${s} ${b.grade} ${term}`;
          expect(seen.get(key), key).toBeUndefined();
          seen.set(key, b.id);
        }
  });
  it("the whole year in June means the year so far", () => {
    expect(termsCovered({ covers: { en: "The whole year's topics", af: "" } }, 2)).toEqual([1, 2]);
    expect(termsCovered({ covers: { en: "Something else", af: "" } }, 2)).toBeNull();
  });
});

describe("draft thinking levels (LE4.07)", () => {
  const maths = byId("MATH-G6-EXAM");
  const social = all.find((b) => b.subjects.includes("SSH") && b.grade === 6 && b.cognitiveLevels)!;
  const sum = (templateKey: string) =>
    thinkingLevel({ type: "numeric", templateKey, content: null }, maths);
  const ask = (prompt: string, type = "multiple_choice") =>
    thinkingLevel({ type, templateKey: null, content: { en: { prompt } } }, social);

  it("the maths table names only templates that exist", () => {
    for (const key of MATHS_TEMPLATES_PLACED) expect(TEMPLATES, key).toHaveProperty([key]);
  });
  it("follows the CAPS table's own examples", () => {
    expect(maths.cognitiveLevels!.map((l) => l.label.en)).toEqual([
      "Knowledge",
      "Routine procedures",
      "Complex procedures",
      "Problem solving",
    ]);
    expect(sum("prime-factors")).toBe(0);
    expect(sum("missing-number")).toBe(1);
    expect(sum("geometric-pattern")).toBe(2);
    expect(sum("puzzle.code-breaker")).toBe(3);
  });
  it("three templates wait for a teacher (question 411)", () => {
    for (const key of ["shape-property-problem", "puzzle.balance", "ratio-rate"])
      expect(sum(key), key).toBeNull();
  });
  it("Social Sciences: from the first word, and nothing where the word can mean two levels", () => {
    expect(ask("Name the river.")).toBe(0);
    expect(ask("Where did the San live?")).toBe(0);
    expect(ask("Explain why traders came.")).toBe(1);
    expect(ask("Justify your choice.")).toBe(2);
    for (const p of ["Match each word.", "Which one is a map?", "What is trade?", "Define trade."])
      expect(ask(p)).toBeNull();
    expect(ask("Name the river.", "true_false")).toBeNull();
    expect(ask("constructor")).toBeNull();
  });
  it("gives no level where it cannot be worked out honestly", () => {
    expect(sum("not-a-template")).toBeNull();
    const ems = all.find((b) => b.subjects.includes("EMS") && b.cognitiveLevels)!;
    const q = {
      type: "written",
      templateKey: null,
      content: { en: { prompt: "Name two needs." } },
    };
    expect(thinkingLevel(q, ems)).toBeNull();
    expect(
      thinkingLevel(
        q,
        all.find((b) => b.subjects.includes("NST"))!,
      ),
    ).toBeNull();
    expect(thinkingLevel(q, null)).toBeNull();
  });
  it("counts marks, and says how many are not sorted; no shares in the pattern: no mix", () => {
    const mix = thinkingMix(
      [
        { marks: 2, level: 0 },
        { marks: 1, level: 1 },
        { marks: 3, level: null },
      ],
      maths,
    )!;
    expect(mix.levels.map((l) => l.marks)).toEqual([2, 1, 0, 0]);
    expect(mix).toMatchObject({ notPlaced: 3, total: 6 });
    expect(
      thinkingMix(
        [],
        all.find((b) => b.subjects.includes("NST"))!,
      ),
    ).toBeNull();
  });
});

describe("putting a paper together", () => {
  const format = examFormat(6)!;
  const q = (id: string, topicId: string, more: Partial<PaperQuestion> = {}): PaperQuestion => ({
    id,
    topicId,
    type: "multiple_choice",
    source: "authored",
    templateKey: null,
    content: {},
    ...more,
  });
  const make = (
    blueprint: Blueprint,
    subject: string,
    topics: { id: string; title: string; term: number }[],
    questions: PaperQuestion[],
    met: string[] = [],
    seed = 1,
  ) =>
    assemblePaper({
      blueprint,
      subject,
      term: 4,
      topics,
      questions,
      met: new Set(met),
      format,
      rng: seededRng(seed),
    });

  it("gives what a part cannot hold to the others", () => {
    expect(withinCapacity([10, 6, 4], [3, 20, 20])).toEqual([3, 10, 7]);
    expect(withinCapacity([10, 10], [2, 3])).toEqual([2, 3]);
  });

  const nst = all.find((b) => b.subjects.includes("NST") && b.grade === 6 && b.kind === "exam")!;
  const topics = [1, 2, 3].map((n) => ({ id: `t${n}`, title: `Topic ${n}`, term: 4 }));
  const bank = topics.flatMap((t) =>
    Array.from({ length: 20 }, (_, i) =>
      q(`${t.id}-${i}`, t.id, { type: i % 2 ? "type_short" : "multiple_choice" }),
    ),
  );

  it("20 different questions over every topic; new ones before met ones", () => {
    const first = make(nst, "NST", topics, bank);
    const ids = first.picked.map((p) => p.question.id);
    expect(new Set(ids).size).toBe(20);
    expect(new Set(first.picked.map((p) => p.question.topicId)).size).toBe(3);
    const second = make(nst, "NST", topics, bank, ids, 2).picked.map((p) => p.question.id);
    expect(second.filter((id) => ids.includes(id))).toEqual([]);
    // Too few new ones left: the paper is still whole, with met questions.
    const third = make(nst, "NST", topics, bank, [...ids, ...second], 3).picked;
    expect(third).toHaveLength(20);
    expect(new Set(third.map((p) => p.question.id)).size).toBe(20);
  });

  it("keeps the limits on parent checks and paper answers", () => {
    const written = bank.map((x, i) => ({ ...x, type: i % 5 === 0 ? "on_paper" : "written" }));
    const picked = make(nst, "NST", topics, written).picked;
    const types = picked.map((p) => p.question.type);
    expect(types.length).toBeLessThanOrEqual(format.maxParentChecks);
    expect(types.filter((t) => t === "on_paper").length).toBeLessThanOrEqual(1);
  });

  it("a language paper: each part from its own work, texts kept together", () => {
    const eng = byId("ENGHL-G6-YEAR-END");
    const t = [
      { id: "read", title: "READING AND VIEWING", term: 3 },
      { id: "lang", title: "LANGUAGE STRUCTURES AND CONVENTIONS", term: 4 },
    ];
    const text = (p: string) =>
      Array.from({ length: 4 }, (_, i) => q(`${p}-${i}`, "read", { content: { passage: p } }));
    const questions = [
      ...["t3-story", "t4-story", "t4-farm", "t3-advert", "t4-poster"].flatMap(text),
      ...Array.from({ length: 15 }, (_, i) => q(`l${i}`, "lang")),
    ];
    const paper = make(eng, "ENGHL", t, questions);
    for (const p of paper.picked) {
      const pool = eng.sections.find((s) => s.key === p.section)!.pool;
      const passage = (p.question.content as { passage?: string }).passage ?? "";
      if (pool === "language") expect(p.question.topicId).toBe("lang");
      if (pool === "reading") expect(passage).toMatch(/story|farm/);
      if (pool === "visual") expect(passage).toMatch(/advert|poster/);
    }
    // A text never comes back once the next one is open.
    const passages = paper.picked.map(
      (p) => (p.question.content as { passage?: string }).passage ?? "-",
    );
    const runs = passages.filter((p, i) => p !== passages[i - 1]);
    expect(new Set(runs).size).toBe(runs.length);
  });

  it("names a part it has no questions for; never fills it from another part", () => {
    const eng = byId("ENGHL-G6-YEAR-END");
    const paper = make(
      eng,
      "ENGHL",
      [{ id: "lang", title: "LANGUAGE STRUCTURES", term: 4 }],
      Array.from({ length: 30 }, (_, i) => q(`l${i}`, "lang")),
    );
    expect(
      paper.picked.every((p) => p.section === "language" || p.question.topicId === "lang"),
    ).toBe(true);
    expect(paper.missing.length + paper.onPaper.length).toBe(eng.sections.length - 1);
  });
});

describe("the words", () => {
  const every = (o: object): string[] =>
    Object.values(o).flatMap((v) =>
      typeof v === "string"
        ? [v]
        : typeof v === "function"
          ? [String(v.length === 1 && /terms/.test(String(v)) ? v([1, 2]) : v(1, 2, 3))]
          : every(v),
    );
  it("exist in both languages, never predict the school's paper and never push", () => {
    for (const lang of ["en", "af"] as const) {
      const w = practiceExamMessagesFor(lang);
      const name = w.name({ term: 3, controlled: true });
      const text = every({ ...w, name, covers: w.covers([1, 2]) }).join(" ");
      expect(text).not.toMatch(
        /undefined|\bmust\b|hurry|will be in|real exam|moet jy|pass or fail/i,
      );
    }
    expect(practiceExamMessagesFor("en").covers([1, 2, 3, 4])).toBe(
      "Questions from the whole year's work",
    );
  });

  it("a paper has the school's own name: a controlled test is never called an exam (#102)", () => {
    const [en, af] = ["en", "af"].map(practiceExamMessagesFor);
    expect(en.name({ term: 2, controlled: false })).toBe("June practice exam");
    expect(af.name({ term: 2, controlled: false })).toBe("Junie-oefeneksamen");
    expect(en.name({ term: 2, controlled: true })).toBe("Practice for the June controlled test");
    expect(af.name({ term: 4, controlled: true })).toBe("Oefening vir die jaareinde-kontroletoets");
    const { blueprints } = readBlueprints();
    for (const b of blueprints.filter((x) => x.kind !== "test" || isControlledTest(x.title.en))) {
      const controlled = isControlledTest(b.title.en);
      // Both languages of the pattern agree, and so does the pattern's own kind where it says so.
      expect(/kontroletoets/i.test(b.title.af), b.id).toBe(controlled);
      if (b.kind === "controlled_test") expect(controlled, b.id).toBe(true);
      for (const m of [en, af])
        expect(/exam|eksamen/i.test(m.name({ term: 4, controlled })), b.id).toBe(!controlled);
    }
    // The other sentences are true of both kinds, so they name neither.
    for (const m of [en, af]) {
      const { name, ...rest } = m;
      void name;
      expect(every(rest).join(" ")).not.toMatch(/exam|eksamen/i);
    }
  });
});
