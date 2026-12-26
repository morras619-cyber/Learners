/**
 * The Grade 2 tens and ones skill-gap pack (D1, DRAFT) and its content file: skill-gap only,
 * enough forms and questions for a whole journey, a story kind, no transfer kind, no step back
 * (the counting skill has one lesson), lessons built from the library's show and together frames
 * only, with the app's pictures. Made-up requests only; nothing here says children learn.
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

const diagnostics = journeyByKey("grade2-place-value").diagnostics;
const grade2PlaceValue = journeyByKey("grade2-place-value").pack;
const PLACE_VALUE_TRANSFER_TAGS = transferTags(journeyByKey("grade2-place-value").file);

const SKILL = "PV2-TENS";
const p = grade2PlaceValue;
type Scene = { id: string; phase: string; say: { en: string; af: string } };
type Step = { text: string; visual?: { kind: string; numbers?: number[] } };

describe("the D1 content file", () => {
  it("imports (draft, real ATP objectives, no mix-up) and is seeded", () => {
    const file = checkDiagnosticFile(diagnostics);
    expect(JOURNEY_FILES).toContain("data/journeys/grade2-place-value.json");
    expect(file.topicCode).toBe("G2-T2-06");
    expect(file.misconceptions).toEqual([]);
    expect(file.skills.map((s) => [s.code, s.kind, s.objectiveCodes])).toEqual([
      [SKILL, "target", ["G2-T2-06-02", "G2-T2-06-04"]],
      ["CNT2-COUNT", "earlier", ["G2-T2-03-01"]],
    ]);
    expect(file.note).toMatch(/TEACHER REVIEW[\s\S]*Afrikaans/);
  });

  it("its lessons are built from the D1 draft's show and together frames only", () => {
    execFileSync("node", ["scripts/teaching/build-d-lessons.cjs", "--check"]);
    const { lessons } = createRequire(import.meta.url)(
      "../../../docs/specs/master-teaching-library/mif3/d1-place-value.cjs",
    ) as { lessons: () => { scenes: Scene[]; tasks: { id: string }[] }[] };
    const text = JSON.stringify(diagnostics.lessons);
    for (const lesson of lessons()) {
      for (const t of lesson.tasks) expect(text).not.toContain(t.id);
      for (const s of lesson.scenes.filter((x) => x.phase === "try")) {
        expect(text).not.toContain(s.say.en);
        expect(text).not.toContain(s.say.af);
      }
    }
    // Nothing to tap on a lesson screen; the pictures are sticks, so the words say sticks.
    expect(text).not.toMatch(/\b(Tap|Tik|Touch|Raak|blocks?|blokkies?)\b/);
    expect(diagnostics.lessons.map((l) => `${l.skill} ${l.language} ${l.explanation}`)).toEqual([
      `${SKILL} en 1`,
      `${SKILL} af 1`,
      `${SKILL} en 2`,
      `${SKILL} af 2`,
      "CNT2-COUNT en 1",
      "CNT2-COUNT af 1",
    ]);
  });

  it("lessons are short, with a picture on every screen, numbers to 50 only", () => {
    for (const l of diagnostics.lessons)
      for (const s of l.steps as Step[]) {
        expect(s.visual, s.text).toBeDefined();
        expect(s.text.split(" ").length, s.text).toBeLessThanOrEqual(20);
        for (const n of s.text.match(/\d+/g) ?? []) expect(Number(n)).toBeLessThanOrEqual(50);
        // A number line fits a phone: at most 5 numbers.
        if (s.visual?.kind === "numberLine")
          expect(s.visual.numbers!.length).toBeLessThanOrEqual(5);
      }
  });

  it("lesson B is a different method from lesson A (jumps on a line, not bundles)", () => {
    const steps = (e: number) =>
      diagnostics.lessons.find(
        (l) => l.skill === SKILL && l.language === "en" && l.explanation === e,
      )!.steps as Step[];
    const kinds = (e: number) =>
      new Set(steps(e).flatMap((s) => (s.visual ? [s.visual.kind] : [])));
    expect([...kinds(1)].sort()).toEqual(["bundles", "placeValue"]);
    expect([...kinds(2)]).toEqual(["numberLine"]);
    expect(
      steps(2)
        .map((s) => s.text)
        .join(" "),
    ).toMatch(/big jumps/);
  });
});

describe("the D1 skill-gap pack", () => {
  it("is registered for Grade 2, teaches the target skill only, and never a mix-up", () => {
    expect(packFor(SKILL)).toBe(p);
    expect(packFor("CNT2-COUNT")).toBeNull();
    expect(packByKey("grade2-place-value")).toBe(p);
    expect(p.grades).toEqual([2]);
    expect(p.blocked(SKILL, null)).toBeNull();
    expect(p.blocked(SKILL, "WRONG_OPERATION")).toMatch(/skill gaps only/);
    expect(p.draftRules?.version).toBe("v4.4");
  });

  it("has 2+ forms, a story kind, no step back yet and no transfer kind", () => {
    const k = p.gapKinds(SKILL);
    expect(new Set([...k.kinds, ...k.application].map((x) => x.form)).size).toBeGreaterThanOrEqual(
      ENGINE_RULES.verify.minForms,
    );
    expect(k.application.map((x) => x.form)).toEqual(["pv-story"]);
    // The counting skill has questions but one lesson: a second step back would need two.
    expect(p.skillKinds("CNT2-COUNT").kinds.length).toBeGreaterThanOrEqual(2);
    expect(p.earlierSkill(SKILL, "CNT2-COUNT")).toBeNull();
    expect(PLACE_VALUE_TRANSFER_TAGS).toEqual({});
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
      if (request.kind === "application") expect(q.category).toBe("application");
      asked.push({ form: q.form, key: q.key });
    }
    expect(new Set(asked.map((a) => a.form)).size).toBeGreaterThanOrEqual(5);
  });

  it("marks the child's answer as the engine reads it", () => {
    const q = p.choose({
      code: null,
      skill: SKILL,
      request: { kind: "new", purpose: "check" },
      asked: [],
      seed: 3,
      language: "af",
    });
    const dq = q.question as { answer: string };
    expect(p.answer(q, dq.answer)).toMatchObject({ correct: true, misconception: null });
    expect(p.answer(q, null)).toMatchObject({ correct: false, notSure: true });
  });
});

describe("the D1 lesson screens say what the picture shows (review N2, N5)", () => {
  it("a picture of one jump is never called several small jumps; the 2 in 28 is 2 tens", () => {
    for (const l of diagnostics.lessons)
      for (const s of l.steps) {
        const v = s.visual as { kind: string; numbers?: number[] } | undefined;
        if (v?.kind === "numberLine" && v.numbers?.length === 2 && v.numbers[1] % 10 !== 0)
          expect(s.text).not.toMatch(/\b[2-9] (small jumps|klein spronge)\b/);
      }
    const text = diagnostics.lessons.flatMap((l) => l.steps.map((s) => s.text)).join(" ");
    expect(text).toContain("one jump of 6 ones");
    expect(text).toContain("een sprong van 8 ene");
    expect(text).toContain("The 2 in 28 stands for 2 tens. 2 big jumps.");
    expect(text).toContain("Die 2 in 28 staan vir 2 tiene. 2 groot spronge.");
    expect(text).not.toContain("’n");
  });
  it("short screens for a Grade 2 reader: at most 11 words a screen, 8 a sentence (review N4)", () => {
    let screens = 0;
    for (const l of diagnostics.lessons)
      for (const s of l.steps as { text: string }[]) {
        screens++;
        expect(s.text.split(" ").length, s.text).toBeLessThanOrEqual(11);
        for (const sentence of s.text.split(/(?<=[.!?])\s+/))
          expect(sentence.split(" ").length, sentence).toBeLessThanOrEqual(8);
      }
    expect(screens).toBeGreaterThan(40);
  });
});
