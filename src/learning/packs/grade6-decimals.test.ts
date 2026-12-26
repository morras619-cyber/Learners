/**
 * The Grade 6 decimals skill-gap pack (D2, DRAFT) and its content file: skill-gap only, enough
 * forms and questions for a whole journey, a story kind, transfer kinds that nothing else uses,
 * no step back without two lessons, and lesson rows that hold no later tasks. Made-up requests
 * only; nothing here says children learn.
 */
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { checkDiagnosticFile } from "@/diagnosis/import";
import { JOURNEY_FILES } from "@/db/seed";
import { ENGINE_RULES } from "@/learning/engine/rules";
import type { Purpose } from "@/learning/engine/types";
import { grade6Fractions } from "./grade6-fractions";
import { engineOf } from "@/learning/engine/store";
import { packByKey, packFor, PACKS } from "./index";
import { QUESTIONS_NEEDED } from "./grade6-fractions";
import { journeyByKey, transferTags } from "@/learning/journeys/load";

const diagnostics = journeyByKey("grade6-decimals").diagnostics;
const DECIMALS_TRANSFER_TAGS = transferTags(journeyByKey("grade6-decimals").file);
const grade6Decimals = journeyByKey("grade6-decimals").pack;

const SKILL = "DEC6-COMPARE";
const p = grade6Decimals;

describe("the D2 content file", () => {
  it("imports (draft content, real ATP objectives, nothing invented) and is seeded", () => {
    const file = checkDiagnosticFile(diagnostics);
    expect(JOURNEY_FILES).toContain("data/journeys/grade6-decimals.json");
    expect(file.topicCode).toBe("G6-T2-06");
    expect(file.misconceptions).toEqual([]);
    expect(file.skills.find((s) => s.code === SKILL)!.objectiveCodes).toEqual([
      "G6-T2-06-02",
      "G6-T2-06-03",
      "G6-T2-06-06",
    ]);
    // A mix-up a kind could show would have to be described; none is.
    expect(() =>
      checkDiagnosticFile({
        ...diagnostics,
        items: [...diagnostics.items, { ...diagnostics.items[0], skill: "NOPE" }],
      }),
    ).toThrow(/unknown skill/);
  });

  it("its lessons are built from the D2 draft's show and together frames only", () => {
    execFileSync("node", ["scripts/teaching/build-d-lessons.cjs", "--check"]);
    const { lessons } = createRequire(import.meta.url)(
      "../../../docs/specs/master-teaching-library/mif3/d2-decimals.cjs",
    ) as {
      lessons: () => {
        scenes: { phase: string; say: { en: string; af: string } }[];
        tasks: { id: string; say: { en: string; af: string } }[];
      }[];
    };
    const text = JSON.stringify(diagnostics.lessons);
    for (const lesson of lessons()) {
      // No later, independent or transfer task, and no task id.
      for (const t of lesson.tasks) expect(text).not.toContain(t.id);
      // No "you try" frame (the child's own tries stay for the journey's questions).
      for (const s of lesson.scenes.filter((x) => x.phase === "try")) {
        expect(text).not.toContain(s.say.en);
        expect(text).not.toContain(s.say.af);
      }
    }
    expect(text).not.toMatch(/"(answer|correctOptionId|onCorrect|route|independent)"/);
    expect(text).not.toMatch(/\d\.\d/); // decimal comma only
    const rows = diagnostics.lessons.map((l) => `${l.skill} ${l.language} ${l.explanation}`);
    expect(rows.sort()).toEqual(
      [
        "DEC6-COMPARE af 1",
        "DEC6-COMPARE af 2",
        "DEC6-COMPARE en 1",
        "DEC6-COMPARE en 2",
        "DEC6-TENTHS af 1",
        "DEC6-TENTHS en 1",
      ].sort(),
    );
  });
});

describe("the D2 skill-gap pack", () => {
  it("is registered, teaches the target skill only, and never a mix-up", () => {
    expect(PACKS.map((x) => x.key)).toEqual([
      "grade6-fractions",
      "grade6-decimals",
      "grade7-operations",
      "grade2-place-value",
      // Term 1 batch 1 data-driven journeys (data/journeys, 22 December 2026), tested in
      // src/learning/journeys.
      "grade1-add-subtract-to-5",
      "grade2-add-subtract-to-20",
      "grade3-multiply-2-3-4-5",
      "grade4-add-subtract-4-digit",
      "grade5-multiply-3-by-2-digit",
      // Term 1 batch 2 (22 December 2026).
      "grade6-add-subtract-6-digit",
      "grade7-percentages",
      // Batch 3, Term 2 (25 December 2026).
      "grade3-add-subtract-to-400",
      "grade4-divide-2-by-1-digit",
      "grade5-fractions-of-numbers",
      "grade7-input-output-rules",
      // Batch 4 (26 December 2026).
      "grade1-add-subtract-to-15",
      "grade2-multiply-2-4-5",
      "grade4-multiply-2-by-2-digit",
      "grade6-number-sentences",
    ]);
    expect(packFor(SKILL)).toBe(p);
    expect(packByKey("grade6-decimals")).toBe(p);
    expect(packFor("DEC6-TENTHS")).toBeNull();
    expect(p.blocked(SKILL, null)).toBeNull();
    expect(p.blocked(SKILL, "WHOLE_NUMBER_THINKING")).toMatch(/skill gaps only/);
    expect(p.blocked("FR6-COMPARE", null)).toMatch(/not a skill/);
    // The fractions pack is unchanged and does not claim the decimals skill.
    expect(grade6Fractions.covers(SKILL)).toBe(false);
    expect(p.covers("FR6-COMPARE")).toBe(false);
    // Engine v4.4 for new journeys; v4.3 (production) refuses a skill gap (store.ts).
    expect(p.draftRules?.version).toBe("v4.4");
    expect(p.rules.reteach).toBeUndefined();
  });

  it("has 2+ forms, a story kind and a check kind for the skill", () => {
    const k = p.gapKinds(SKILL);
    const forms = new Set([...k.kinds, ...k.application].map((x) => x.form));
    expect(forms.size).toBeGreaterThanOrEqual(ENGINE_RULES.verify.minForms);
    expect(k.application.map((x) => x.form)).toEqual(["dec-compare-story"]);
    expect(k.kinds.length).toBeGreaterThanOrEqual(2);
  });

  it("has no step back yet: the earlier skill has one lesson, and a second step back needs two", () => {
    expect(p.skillKinds("DEC6-TENTHS").kinds.length).toBeGreaterThanOrEqual(2);
    expect(p.earlierSkill(SKILL, "DEC6-TENTHS")).toBeNull();
    expect(p.earlierSkill(SKILL)).toBeNull();
  });

  it('tags no transfer kind yet, so the transfer check is "not available yet"', () => {
    // "Which number is between" is not unfamiliar: the MIF3 number-line lesson teaches it.
    expect(DECIMALS_TRANSFER_TAGS).toEqual({});
    expect(p.transferKinds(SKILL, null).kinds).toEqual([]);
    expect(p.gapKinds(SKILL).kinds.map((k) => k.form)).toContain("dec-between");
    // The engine gets no transfer forms: it records "transfer_not_available", never "shown".
    const row = {
      packKey: p.key,
      rulesVersion: "v4.4",
      poolVersion: p.poolVersion,
      mixUp: null,
      stepBackSkill: null,
      startMethod: null,
      observed: { skill: SKILL },
    };
    expect(engineOf(row as never).opts).toMatchObject({ transferForms: [] });
  });

  it("no tagged transfer form appears in any lesson's worked examples", () => {
    // Tagged forms (none today) must not be taught: each one's prompt never appears in a lesson.
    const text = JSON.stringify(diagnostics.lessons);
    for (const tags of Object.values(DECIMALS_TRANSFER_TAGS))
      for (const t of tags)
        for (let seed = 1; seed <= 50; seed++) {
          const q = p.choose({
            code: null,
            skill: SKILL,
            request: { kind: "new", purpose: "transfer" },
            asked: [],
            seed,
            language: "en",
          });
          expect(text).not.toContain((q.question as { prompt: string }).prompt);
          expect(q.form).toBe(t.form);
        }
  });

  it("lesson B is a different method with different pictures from lesson A", () => {
    const steps = (e: number) =>
      diagnostics.lessons.find(
        (l) => l.skill === SKILL && l.language === "en" && l.explanation === e,
      )!.steps as { text: string; visual?: { kind: string } }[];
    const kinds = (e: number) =>
      new Set(steps(e).flatMap((s) => (s.visual ? [s.visual.kind] : [])));
    expect([...kinds(1)].sort()).toEqual(["decimalBars", "hundredGrid"]);
    expect([...kinds(2)]).toEqual(["placeValue"]);
    expect(
      steps(2)
        .map((s) => s.text)
        .join(" "),
    ).toMatch(/like whole numbers/);
    // Nothing to tap on a lesson screen; the grid is not "cut".
    for (const l of diagnostics.lessons)
      for (const s of l.steps) expect(s.text).not.toMatch(/\b(Tap|Tik|split|cut|Zoem|Zoom)\b/i);
  });

  it("gives a long journey's worth of fresh questions, reproducibly, never a repeat", () => {
    const asked: { form: string; key: string }[] = [];
    const want: { kind: "new" | "application"; purpose: Purpose }[] = [
      { kind: "new", purpose: "practice" },
      { kind: "new", purpose: "check" },
      { kind: "application", purpose: "check" },
    ];
    for (let i = 0; i < QUESTIONS_NEEDED; i++) {
      const request = want[i % want.length];
      const input = { code: null, skill: SKILL, request, asked, seed: i + 1, language: "en" };
      const q = p.choose(input);
      expect(p.choose(input).key).toBe(q.key);
      expect(asked.some((a) => a.key === q.key)).toBe(false);
      expect(q.showsMixUp).toBe(false);
      if (request.kind === "application") expect(q.category).toBe("application");
      asked.push({ form: q.form, key: q.key });
    }
    expect(new Set(asked.map((a) => a.form)).size).toBeGreaterThanOrEqual(5);
    expect(() =>
      p.choose({
        code: "WHOLE_NUMBER_THINKING",
        skill: SKILL,
        request: { kind: "new", purpose: "check" },
        asked: [],
        seed: 1,
        language: "en",
      }),
    ).toThrow(/no mix-up/);
  });

  it("marks the child's tap as the engine reads it", () => {
    const q = p.choose({
      code: null,
      skill: SKILL,
      request: { kind: "new", purpose: "check" },
      asked: [],
      seed: 7,
      language: "en",
    });
    const dq = q.question as { answer: string };
    expect(p.answer(q, dq.answer)).toMatchObject({ correct: true, misconception: null });
    expect(p.answer(q, null)).toMatchObject({ correct: false, notSure: true });
  });
});
