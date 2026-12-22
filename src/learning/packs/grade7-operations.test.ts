/**
 * The Grade 7 calculations skill-gap pack (D3, DRAFT) and its content file: skill-gap only,
 * enough forms and questions for a whole journey, a story kind, no transfer kind, no step back,
 * and lesson rows built from the library's show and together frames only. Made-up requests
 * only; nothing here says children learn.
 */
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { checkDiagnosticFile } from "@/diagnosis/import";
import { JOURNEY_FILES } from "@/db/seed";
import { ENGINE_RULES } from "@/learning/engine/rules";
import type { Purpose } from "@/learning/engine/types";
import { engineOf } from "@/learning/engine/store";
import { QUESTIONS_NEEDED } from "./grade6-fractions";
import { packByKey, packFor } from "./index";
import { journeyByKey, transferTags } from "@/learning/journeys/load";

const diagnostics = journeyByKey("grade7-operations").diagnostics;
const grade7Operations = journeyByKey("grade7-operations").pack;
const OPERATIONS_TRANSFER_TAGS = transferTags(journeyByKey("grade7-operations").file);

const SKILL = "OPS7-ORDER";
const p = grade7Operations;
type Scene = { id: string; phase: string; say: { en: string; af: string } };

describe("the D3 content file", () => {
  it("imports (draft, real ATP objective, no mix-up) and is seeded", () => {
    const file = checkDiagnosticFile(diagnostics);
    expect(JOURNEY_FILES).toContain("data/journeys/grade7-operations.json");
    expect(file.topicCode).toBe("G7-T1-01");
    expect(file.misconceptions).toEqual([]);
    expect(file.skills.map((s) => [s.code, s.objectiveCodes])).toEqual([[SKILL, ["G7-T1-01-01"]]]);
    // The open teacher-review items stay open, in the file itself.
    expect(file.note).toMatch(/TEACHER REVIEW[\s\S]*without brackets[\s\S]*Afrikaans/);
  });

  it("its lessons are built from the D3 draft's show and together frames only", () => {
    execFileSync("node", ["scripts/teaching/build-d-lessons.cjs", "--check"]);
    const { lessons } = createRequire(import.meta.url)(
      "../../../docs/specs/master-teaching-library/mif3/d3-operations.cjs",
    ) as { lessons: () => { scenes: Scene[]; tasks: { id: string }[] }[] };
    const text = JSON.stringify(diagnostics.lessons);
    for (const lesson of lessons().slice(0, 2)) {
      for (const t of lesson.tasks) expect(text).not.toContain(t.id);
      for (const s of lesson.scenes.filter((x) => x.phase === "try")) {
        expect(text).not.toContain(s.say.en);
        expect(text).not.toContain(s.say.af);
      }
    }
    expect(text).not.toMatch(/\b(Tap|Tik)\b/);
    expect(diagnostics.lessons.map((l) => `${l.skill} ${l.language} ${l.explanation}`)).toEqual([
      `${SKILL} en 1`,
      `${SKILL} af 1`,
      `${SKILL} en 2`,
      `${SKILL} af 2`,
    ]);
  });

  it("lesson B is a different method from lesson A (terms, not a story with packets)", () => {
    const steps = (e: number) =>
      diagnostics.lessons.find((l) => l.language === "en" && l.explanation === e)!.steps as {
        text: string;
        visual?: { kind: string };
      }[];
    const kinds = (e: number) =>
      new Set(steps(e).flatMap((s) => (s.visual ? [s.visual.kind] : [])));
    expect([...kinds(1)]).toEqual(["dots"]);
    // B's own picture: each term boxed, then worked out to one number (review B4).
    expect([...kinds(2)]).toEqual(["table"]);
    expect(steps(2).every((s) => s.visual?.kind === "table")).toBe(true);
    const words = (e: number) =>
      steps(e)
        .map((s) => s.text)
        .join(" ");
    expect(words(1)).toMatch(/packets/);
    expect(words(2)).toMatch(/terms/);
    expect(words(2)).not.toMatch(/packet/);
  });
});

describe("the D3 skill-gap pack", () => {
  it("is registered, teaches the target skill only, and never a mix-up", () => {
    expect(packFor(SKILL)).toBe(p);
    expect(packByKey("grade7-operations")).toBe(p);
    expect(p.grades).toEqual([7]);
    expect(p.blocked(SKILL, null)).toBeNull();
    expect(p.blocked(SKILL, "WRONG_OPERATION")).toMatch(/skill gaps only/);
    expect(p.draftRules?.version).toBe("v4.4");
  });

  it("has 2+ forms, story kinds, no step back and no transfer kind", () => {
    const k = p.gapKinds(SKILL);
    expect(new Set([...k.kinds, ...k.application].map((x) => x.form)).size).toBeGreaterThanOrEqual(
      ENGINE_RULES.verify.minForms,
    );
    expect(k.application.map((x) => x.form).sort()).toEqual(["ops-story", "ops-story-calc"]);
    expect(p.earlierSkill(SKILL)).toBeNull();
    expect(OPERATIONS_TRANSFER_TAGS).toEqual({});
    expect(p.transferKinds(SKILL, null).kinds).toEqual([]);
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
  });

  it("marks the learner's answer as the engine reads it", () => {
    const q = p.choose({
      code: null,
      skill: SKILL,
      request: { kind: "new", purpose: "check" },
      asked: [],
      seed: 7,
      language: "af",
    });
    const dq = q.question as { answer: string };
    expect(p.answer(q, dq.answer)).toMatchObject({ correct: true, misconception: null });
    expect(p.answer(q, null)).toMatchObject({ correct: false, notSure: true });
  });
});

describe("the D3 lesson screens (review B1, B2)", () => {
  // There is no calculation picture in the app: a screen that talks about a calculation, its
  // terms or "left to right" must write the calculation itself.
  const TALKS = /\bterms?\b|\bterme?\b|calculation|berekening|left to right|links na regs/i;
  const CALC = /\d\)?\s*[+−×÷]\s*\(?\d/;
  it("every step about terms, a calculation or left to right shows the calculation", () => {
    let checked = 0;
    for (const l of diagnostics.lessons)
      for (const s of l.steps)
        if (TALKS.test(s.text)) {
          checked++;
          expect(s.text, `${l.language} ${l.explanation}`).toMatch(CALC);
        }
    expect(checked).toBeGreaterThan(10);
  });
  it("says WHICH term comes first, never 'that term'", () => {
    const text = diagnostics.lessons.flatMap((l) => l.steps.map((s) => s.text)).join(" ");
    expect(text).not.toMatch(/That term|Daardie term/);
    expect(text).toContain("So 6 × 7 is worked out first.");
    expect(text).toContain("Dus word 6 × 7 eerste uitgewerk.");
  });
});
