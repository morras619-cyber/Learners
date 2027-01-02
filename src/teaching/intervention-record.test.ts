/**
 * WPF validation requirements (MIF1): the intervention record rules. Fixtures only: no real
 * intervention record exists yet, and none is created by MIF1. The registry is the real one.
 */
import { describe, expect, it } from "vitest";
import { readDifficultyRegistry } from "@/curriculum/maths-skill-map";
import {
  approvalProblems,
  demonstrationProblems,
  CHECK_EVIDENCE,
  checkIsIndependent,
  InterventionRecordSchema,
  interventionProblems,
  REVIEW_PASSES,
  type InterventionRecord,
  type Review,
} from "./intervention-record";

const registry = new Map(readDifficultyRegistry().difficulties.map((d) => [d.id, d.mixUpCodes]));

const base = (): InterventionRecord => ({
  understanding: "Equal fractions name the same amount of the same whole with different pieces.",
  strategyId: null,
  prerequisites: [],
  curriculum: {
    objectiveIds: ["G5-T1-05-01"],
    source: "Wraggies default",
    page: null,
    checked: { by: "curriculum-researcher", date: "2026-12-21", result: "fits", note: "fixture" },
  },
  highlighting: [{ target: "1/2", role: "focus", why: "the amount that stays the same" }],
  participation: [{ action: "splitParts", onModel: true, purpose: "cut every piece in two" }],
  guidedChecks: [{ ask: "Is 2/4 more, less or the same?", kind: "predict", revealsMixUps: [] }],
  id: "INT-FR-004-A",
  recordVersion: 1,
  writtenBy: "learning-designer",
  difficultyId: "FR-004",
  mtlLessonId: "LESSON-FR-004-A",
  grades: [5, 6],
  role: "first-teaching",
  alternativeTo: null,
  approach: {
    mode: ["picture", "symbol"],
    model: "area",
    context: "none",
    strategy: "Cut the same bar into more pieces.",
    changes: [],
    whyFirstMayHaveFailed: null,
  },
  shows: {
    kind: "operation",
    numbers: "1/2 and 2/4",
    operation: "multiply top and bottom by 2",
    whyThisOperation: "Cutting every piece in two doubles the pieces and the pieces taken.",
    relationship: "Same amount of the whole, different number of equal pieces.",
  },
  rationale: {
    learnerThinking: "The top and bottom are two separate numbers, so adding 1 to each is fair.",
    whyThisConfrontsIt:
      "Re-cutting one bar keeps the shaded amount fixed while both numbers change.",
    mixUpCodes: ["EQUIV_ADDS_SAME_NUMBER"],
    notFor: ["slip", "language"],
  },
  evidence: {
    basis: "research-supported",
    citations: [
      {
        reference: "Siegler et al. (2010), Developing Effective Fractions Instruction, IES",
        page: null,
        supports: "Area models help learners see equivalent fractions as the same amount.",
        verified: false,
      },
    ],
    experimentPlan: null,
  },
  fading: [
    { step: "Watch the bar being re-cut", support: "full" },
    { step: "Re-cut it with a hint", support: "partial" },
    { step: "Answer with no picture", support: "unprompted-practice" },
  ],
  immediateCheck: {
    what: "Shade a bar to show a fraction equal to 1/3.",
    differsBy: ["numbers", "form"],
    revealsMixUps: ["EQUIV_ADDS_SAME_NUMBER"],
    recordedIn: "teaching-session",
  },
  laterIndependentCheck: {
    when: "later-sitting",
    what: "Make an equivalent fraction for 2/3.",
    differsBy: ["numbers", "picture", "form"],
    revealsMixUps: ["EQUIV_ADDS_SAME_NUMBER"],
  },
  transfer: {
    what: "Two same-size pizzas: Thabo eats 3/6 of one, Lerato eats 1/2 of the other. Who eats more, or is it the same?",
    differsBy: ["context", "wording"],
    revealsMixUps: ["EQUIV_ADDS_SAME_NUMBER"],
    unfamiliarBecause: "A story about sharing food, and the answer is 'the same'.",
  },
  retention: { laterCheck: "Which fractions are equal to 3/4?" },
  developmentalFit: {
    band: "intermediate",
    readingLoad: "short sentences",
    why: "Grades 5-6 read short instructions.",
  },
  reviews: [],
  status: "draft",
});

const alt = (over: Partial<InterventionRecord["approach"]> = {}): InterventionRecord => ({
  ...base(),
  id: "INT-FR-004-B",
  role: "alternative",
  alternativeTo: "INT-FR-004-A",
  approach: {
    mode: ["picture", "symbol"],
    model: "number-line",
    context: "none",
    strategy: "Mark 1/2 and 2/4 on one number line and see they land on the same point.",
    changes: ["model", "strategy"],
    whyFirstMayHaveFailed:
      "Some children count shaded pieces in an area model without seeing size.",
    ...over,
  },
});

const problems = (r: InterventionRecord, others: InterventionRecord[] = []) =>
  interventionProblems(InterventionRecordSchema.parse(r), { difficulties: registry, others });

const review = (pass: Review["pass"], over: Partial<Review> = {}): Review => ({
  pass,
  by: "ai-agent",
  reviewer: "subject-specialist",
  role: null,
  firstLanguageAfrikaans: null,
  recordVersion: 1,
  date: "2026-12-20",
  result: "pass",
  notes: "AI review",
  ...over,
});
const teacher = (pass: Review["pass"]): Review =>
  review(pass, {
    by: "human-teacher",
    reviewer: "A. Teacher",
    role: "Intermediate Phase mathematics teacher",
    firstLanguageAfrikaans: pass === "language-af" ? true : null,
    date: "2026-12-21",
    notes: "Checked",
  });

describe("intervention record (WPF section 7)", () => {
  it("a complete draft passes", () => {
    expect(problems(base())).toEqual([]);
  });

  it("must show numbers, operation, why and relationship, or the concept and why it matters", () => {
    const r = base();
    if (r.shows.kind === "operation") r.shows.whyThisOperation = "";
    expect(() => InterventionRecordSchema.parse(r)).toThrow();
    r.shows = {
      kind: "concept",
      whatToNotice: "The denominator says how many equal pieces make the whole.",
      relationship: "More pieces in the same whole means smaller pieces.",
      whyItMatters: "Comparing fractions depends on piece size.",
    };
    expect(problems(r)).toEqual([]);
  });

  it("rationale says what the child thinks and names registered mix-up codes", () => {
    const r = base();
    r.rationale.learnerThinking = "Helps them.";
    expect(() => InterventionRecordSchema.parse(r)).toThrow();
    const q = base();
    q.rationale.mixUpCodes = ["ADDS_TOPS_AND_BOTTOMS"];
    expect(problems(q)).toContain("mix-up code ADDS_TOPS_AND_BOTTOMS does not belong to FR-004");
  });

  it("research-supported needs a citation; curriculum-guided needs CAPS/ATP/DBE with a page", () => {
    const r = base();
    r.evidence.citations = [];
    expect(problems(r)).toContain("research-supported needs at least one citation");
    r.evidence.basis = "curriculum-guided";
    r.evidence.citations = [
      { reference: "DBE website page", page: null, supports: "Something general", verified: false },
    ];
    expect(problems(r)).toContain(
      "curriculum-guided needs a CAPS, ATP or DBE citation with a page",
    );
    r.evidence.citations[0].page = "IP p.71";
    expect(problems(r)).toEqual([]);
  });

  it("experimental needs a plan, and can never go to the founder before real-child evidence", () => {
    const r = base();
    r.evidence = { basis: "experimental", citations: [], experimentPlan: null };
    expect(problems(r)).toContain(
      "experimental needs an experimentPlan saying what learner evidence would show it works or not",
    );
    r.evidence.experimentPlan = "Compare independent later-check results with lesson A.";
    expect(approvalProblems(r, { difficulties: registry, others: [] })).toContain(
      "an experimental intervention cannot be approved before real-child evidence",
    );
  });

  it("help is withdrawn step by step, with a real middle step, ending in unprompted practice", () => {
    const r = base();
    r.fading = [
      { step: "Watch it", support: "full" },
      { step: "Do it with the picture", support: "partial" },
    ];
    expect(problems(r)).toContain("fading must end with unprompted practice");
    r.fading = [
      { step: "Watch it", support: "partial" },
      { step: "Full help again", support: "full" },
      { step: "Alone", support: "unprompted-practice" },
    ];
    expect(problems(r)).toContain("fading step 2 adds help back: withdraw it gradually");
    r.fading = [
      { step: "Watch it", support: "full" },
      { step: "Alone", support: "unprompted-practice" },
    ];
    expect(problems(r)).toContain(
      "fading needs a partial or prompt step: never jump from watching to working alone",
    );
    // A child who already has some of the skill may start at a prompt (expertise reversal).
    r.fading = [
      { step: "A reminder", support: "prompt" },
      { step: "Alone", support: "unprompted-practice" },
    ];
    expect(problems(r)).toEqual([]);
  });

  it("guided, immediate, later independent, retention and transfer are kept apart", () => {
    // Only checks in a later sitting can be independent evidence under the frozen rule.
    expect(checkIsIndependent("guided")).toBe(false);
    expect(checkIsIndependent("immediate")).toBe(false);
    expect(checkIsIndependent("laterIndependent")).toBe(true);
    expect(checkIsIndependent("retention")).toBe(true);
    expect(checkIsIndependent("transfer")).toBe(true);
    expect(CHECK_EVIDENCE.immediate.countsTowards).toMatch(/Getting it at most/);
  });

  it("an immediate check is allowed, optional, and never replaces the later one", () => {
    expect(problems({ ...base(), immediateCheck: null })).toEqual([]);
    const r = base();
    r.immediateCheck!.what = r.laterIndependentCheck.what;
    expect(problems(r)).toContain(
      "the later independent check repeats the immediate check: use a new question",
    );
    // The immediate check is asked inside the teaching session, never as a separate session.
    const t = { ...base(), immediateCheck: { ...base().immediateCheck!, recordedIn: "checkup" } };
    expect(() => InterventionRecordSchema.parse(t)).toThrow();
    const s = {
      ...base(),
      laterIndependentCheck: { ...base().laterIndependentCheck, when: "same-sitting" },
    };
    expect(() => InterventionRecordSchema.parse(s)).toThrow();
  });

  it("the later check differs by more than numbers; a numbers-only immediate twin is allowed", () => {
    const r = base();
    r.laterIndependentCheck.differsBy = ["numbers"];
    r.immediateCheck!.differsBy = ["numbers"];
    expect(problems(r)).toEqual([
      "the later independent check must differ by more than new numbers",
    ]);
  });

  it("no two checks are the same question, even with punctuation or case changed", () => {
    const pairs: [string, (r: InterventionRecord, t: string) => void, string][] = [
      [
        "later",
        (r, t) => (r.laterIndependentCheck.what = t),
        "the later independent check repeats the immediate check: use a new question",
      ],
      [
        "transfer",
        (r, t) => (r.transfer.what = t),
        "the transfer task repeats the immediate check: use a new question",
      ],
      [
        "retention",
        (r, t) => (r.retention.laterCheck = t),
        "the retention check repeats the immediate check: use a new question",
      ],
    ];
    for (const [, set, message] of pairs) {
      const r = base();
      set(r, r.immediateCheck!.what.replace(/\.$/, "").toUpperCase());
      expect(problems(r)).toContain(message);
    }
    const r = base();
    r.transfer.what = r.laterIndependentCheck.what + "!";
    r.retention.laterCheck = r.laterIndependentCheck.what;
    expect(problems(r)).toEqual(
      expect.arrayContaining([
        "the transfer task repeats the later independent check: use a new question",
        "the retention check repeats the later independent check: use a new question",
      ]),
    );
  });

  it("transfer needs a new context, and checks reveal only the record's own mix-ups", () => {
    const r = base();
    r.transfer.differsBy = ["numbers"];
    r.laterIndependentCheck.revealsMixUps = ["NOT_A_REAL_CODE"];
    expect(problems(r)).toEqual(
      expect.arrayContaining([
        "the transfer task must put the idea in a new context (differsBy includes context)",
        "check reveals NOT_A_REAL_CODE, which is not in rationale.mixUpCodes",
      ]),
    );
  });

  it("the record does not set retention timing: the Brain does", () => {
    const r = { ...base(), retention: { laterCheck: "x".repeat(12), laterCheckAfterDays: 1 } };
    const parsed = InterventionRecordSchema.parse(r);
    expect("laterCheckAfterDays" in parsed.retention).toBe(false);
  });

  it("an alternative is a genuinely different way, against the whole chain", () => {
    const first = base();
    expect(problems(alt(), [first])).toEqual([]);
    // Same strategy as the first teaching: refused.
    expect(problems(alt({ strategy: first.approach.strategy }), [first])).toContain(
      "alternative repeats the strategy of INT-FR-004-A: the teaching method must change",
    );
    // Only adding words: not a new way.
    const words = alt({
      model: "area",
      mode: ["picture", "symbol", "words"],
      changes: ["mode"],
      strategy: "Say the rule aloud while looking at the bar.",
    });
    expect(problems(words, [first])).toContain(
      "a mode change must add concrete or picture work, not only words or symbols",
    );
    // Same model with a declared change of strategy is allowed (the pedagogy pass judges it).
    const sameModel = alt({
      model: "area",
      changes: ["strategy"],
      strategy: "Fold paper strips to show halves becoming quarters.",
    });
    expect(problems(sameModel, [first])).toEqual([]);
    // C returns to A's model after B: refused.
    const b = alt();
    const c: InterventionRecord = {
      ...alt({ model: "area", strategy: "Shade a square two ways and compare the shading." }),
      id: "INT-FR-004-C",
      alternativeTo: "INT-FR-004-B",
    };
    expect(problems(c, [first, b])).toContain(
      "alternative returns to the area model already used in INT-FR-004-A",
    );
    // Must say what changed and why.
    expect(problems(alt({ changes: [], whyFirstMayHaveFailed: null }), [first])).toEqual(
      expect.arrayContaining([
        "an alternative must say what it changes (model, mode, strategy, context, ...)",
        "an alternative must say why the first way may not have reached the child",
      ]),
    );
    const orphan = { ...alt(), alternativeTo: null };
    expect(problems(orphan, [first])).toContain(
      "an alternative must set alternativeTo to the intervention it replaces",
    );
  });

  it("grades stay in one band; Foundation uses pictures and no fraction symbols", () => {
    const r = base();
    r.grades = [1, 7];
    expect(problems(r)).toContain("grade 1 is outside the intermediate band");
    const f = base();
    f.grades = [3];
    f.developmentalFit.band = "foundation";
    f.approach.mode = ["symbol"];
    expect(problems(f)).toEqual(
      expect.arrayContaining([
        "Foundation teaching needs concrete or picture work",
        "no fraction symbols for Grade 1-3 learners: fraction names in words with a picture (CAPS FP p.9; framework 9.3)",
      ]),
    );
  });

  it("a record file can never say approved", () => {
    expect(() => InterventionRecordSchema.parse({ ...base(), status: "approved" })).toThrow();
  });

  it("AI review never counts as teacher review, and only the founder approves", () => {
    const r = base();
    r.status = "in_review";
    r.evidence.citations[0].verified = true;
    r.reviews = REVIEW_PASSES.map((pass) => review(pass));
    const ctx = { difficulties: registry, others: [] };
    expect(problems(r)).toEqual([]);
    const p = approvalProblems(r, ctx);
    for (const pass of REVIEW_PASSES)
      expect(p).toContain(`needs a human teacher pass for ${pass} on version 1`);
    r.reviews.push(...REVIEW_PASSES.map(teacher));
    expect(approvalProblems(r, ctx)).toEqual([]);
    r.evidence.citations[0].verified = false;
    expect(approvalProblems(r, ctx)).toContain("has an unverified citation");
  });

  it("teacher reviews are named with a role; Afrikaans needs a first-language teacher", () => {
    const r = base();
    r.reviews = [
      { ...teacher("language-en"), role: null },
      { ...teacher("language-af"), firstLanguageAfrikaans: false },
    ];
    expect(problems(r)).toEqual(
      expect.arrayContaining([
        "human language-en review has no role",
        "the human language-af review must be by a first-language Afrikaans teacher",
      ]),
    );
  });

  it("nobody reviews their own work", () => {
    const r = base();
    r.reviews = [review("pedagogical-suitability", { reviewer: "learning-designer" })];
    expect(problems(r)).toContain("pedagogical-suitability was reviewed by its own writer");
  });

  it("in_review needs every AI pass of the current version; a re-review clears an old one", () => {
    const r = base();
    r.status = "in_review";
    expect(problems(r)).toContain("in_review needs an AI language-af review of version 1 first");
    r.reviews = REVIEW_PASSES.map((pass) =>
      review(pass, { result: pass === "language-af" ? "changes-needed" : "pass" }),
    );
    expect(problems(r)).toContain(
      "language-af review by subject-specialist is changes-needed: set status to draft until it passes",
    );
    r.reviews.push(
      review("language-af", { reviewer: "language-accessibility", date: "2026-12-21" }),
    );
    expect(problems(r)).toEqual([]);
    // An edit makes every earlier review stale.
    r.recordVersion = 2;
    expect(problems(r)).toContain("in_review needs an AI language-af review of version 2 first");
  });

  it("the id belongs to its difficulty, and the difficulty must be registered", () => {
    expect(problems({ ...base(), id: "INT-FR-005-A" })).toContain("id does not match difficultyId");
    const r = { ...base(), id: "INT-FR-099-A", difficultyId: "FR-099" };
    expect(problems(r)).toContain("difficulty FR-099 is not in the registry");
  });
});

describe("MIF3.2 additions: the founder's eleven elements", () => {
  it("needs a focus highlight and the child acting on the model", () => {
    const r = base();
    r.highlighting = [{ target: "2/4", role: "hold", why: "keep the bar in view" }];
    r.participation = [{ action: "continue", onModel: false, purpose: "move to the next step" }];
    const p = problems(r);
    expect(p).toContain("highlighting needs a focus: what the child must look at, and why");
    expect(p).toContain(
      "the child must act on the model at least once, not only watch or tap Continue",
    );
  });
  it("needs a page for a CAPS source, or the Wraggies default label", () => {
    const r = base();
    r.curriculum = { ...r.curriculum, source: "CAPS FP (DBE, 2011)", page: null };
    expect(problems(r)).toContain("a CAPS, ATP or DBE curriculum source needs a page");
    r.curriculum = { ...r.curriculum, source: "a textbook", page: null };
    expect(problems(r)).toContain(
      'a curriculum source is CAPS, ATP or DBE with a page, or "Wraggies default"',
    );
  });
  it("keeps guided checks to the record's own mix-ups", () => {
    const r = base();
    r.guidedChecks = [{ ask: "Which is bigger, 1/3 or 1/4?", kind: "why", revealsMixUps: ["X_Y"] }];
    expect(problems(r)).toContain("guided check reveals X_Y, which is not in rationale.mixUpCodes");
  });
  it("checks prerequisites against the taxonomy and the step back against its prerequisite", () => {
    const r = base();
    r.prerequisites = [{ id: "FR-001", skillMapPath: ["G4-T1-05-01"], stepBack: "INT-FR-002-A" }];
    const p = interventionProblems(r, {
      difficulties: registry,
      others: [],
      prerequisites: new Map([["FR-004", ["FR-002"]]]),
    });
    expect(p).toContain("prerequisite FR-001 is not a prerequisite of FR-004 in the taxonomy");
    expect(p).toContain("step back INT-FR-002-A does not teach the prerequisite FR-001");
  });
  it("refuses a demonstration until curriculum placement is checked", () => {
    const r = base();
    expect(demonstrationProblems(r)).toEqual([]);
    r.curriculum = { ...r.curriculum, checked: null };
    expect(demonstrationProblems(r)).toEqual([
      "curriculum placement has not been checked: required before a demonstration",
    ]);
    expect(approvalProblems(r, { difficulties: registry, others: [] })).toContain(
      "curriculum placement has not been checked: required before a demonstration",
    );
  });
});
