/**
 * Review B3: no "can do it alone" from guessing. Most D1/D2/D3 kinds are 2 to 4 choice taps, so
 * the skill-gap packs put a TYPED question in every check (skill-gap-pack.ts). Driven through the
 * real engine journey (v4.4 rules) with the packs' own choose and answer, as the review's
 * simulation did; `purpose` is passed for this sitting's questions, as the app does (sitting.ts).
 * The engine's thresholds and scoring are not touched.
 */
import { describe, expect, it } from "vitest";
import { journey, newTrace } from "@/learning/engine/policy";
import type { EngineAnswer, Purpose } from "@/learning/engine/types";
import type { ChosenQuestion } from "./grade6-fractions-questions";
import type { SkillGapPack } from "./skill-gap-pack";
import { grade2PlaceValue } from "./grade2-place-value";
import { grade6Decimals } from "./grade6-decimals";
import { grade7Operations } from "./grade7-operations";

type Chosen = ChosenQuestion;
type Learner = (c: Chosen, rng: () => number) => string;

function mulberry(a: number) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One whole journey; returns the trace and every evidence question with its day. */
function run(pack: SkillGapPack, skill: string, learner: Learner, seed: number) {
  const t = newTrace();
  const g = journey(null, pack.draftRules!, t, { stepBack: false, transferForms: [] });
  const asked: { form: string; key: string; purpose: Purpose; day: number }[] = [];
  const evidence: { purpose: Purpose; day: number; typed: boolean; kind: string }[] = [];
  const rng = mulberry(seed);
  let day = -1;
  let n = 0;
  let r = g.next(undefined as never);
  while (!r.done && day < 200) {
    const q = r.value;
    if (q.type === "visit") {
      day = Math.max(day + 1, q.notBefore ?? 0);
      r = g.next({ type: "visit", day });
    } else if (q.type === "session") r = g.next({ type: "session" });
    else if (q.type === "help-again") r = g.next({ type: "help-again", correct: true });
    else {
      const c = pack.choose({
        code: null,
        skill,
        request: q,
        // Only this sitting's questions carry their purpose (as sitting.ts passes them).
        asked: asked.map((a) => (a.day === day ? a : { form: a.form, key: a.key })),
        seed: seed * 7919 + n++,
        language: "en",
      }) as Chosen;
      asked.push({ form: c.form, key: c.key, purpose: q.purpose, day });
      const typed = c.question.type === "numeric";
      if (q.purpose === "check" || q.purpose === "later-check")
        evidence.push({ purpose: q.purpose, day, typed, kind: q.kind });
      const a = pack.answer(c, learner(c, rng)) as EngineAnswer;
      r = g.next({ type: "ask", answer: a });
    }
  }
  return { t, evidence };
}

/** Taps a random option; types a guess ("0") when it must type. */
const tapper: Learner = (c, rng) =>
  c.question.type === "multiple_choice"
    ? c.question.choices[Math.floor(rng() * c.question.choices.length)].key
    : "0";
/** Gets every tap right and every typed answer wrong (the review's second case). */
const tapsOnly: Learner = (c) => (c.question.type === "multiple_choice" ? c.question.answer : "0");
/** Right 85% of the time: reaches later checks, so their blocks are seen too. */
const strong: Learner = (c, rng) => {
  const q = c.question;
  if (rng() < 0.85) return q.answer;
  return q.type === "multiple_choice" ? q.choices.find((x) => x.key !== q.answer)!.key : "0";
};

const PACKS = [
  ["D2", grade6Decimals, "DEC6-COMPARE"],
  ["D3", grade7Operations, "OPS7-ORDER"],
  ["D1", grade2PlaceValue, "PV2-TENS"],
] as const;

describe("skill-gap packs: a typed question in every check (review B3)", () => {
  for (const [name, pack, skill] of PACKS) {
    it(`${name}: every check block and every later-check sitting has a typed question`, () => {
      let laterSittings = 0;
      for (let seed = 1; seed <= 150; seed++) {
        const { evidence } = run(pack, skill, strong, seed);
        const checks = evidence.filter((e) => e.purpose === "check");
        // Every day's checks, and any 5 checks in a row (the smallest block), include one.
        for (const d of new Set(checks.map((c) => c.day)))
          expect(checks.some((c) => c.day === d && c.typed)).toBe(true);
        for (let i = 0; i + 5 <= checks.length; i++)
          expect(checks.slice(i, i + 5).some((c) => c.typed)).toBe(true);
        const later = evidence.filter((e) => e.purpose === "later-check");
        for (const d of new Set(later.map((c) => c.day))) {
          laterSittings++;
          const got = later.filter((c) => c.day === d);
          // Typed at least every other question: a tapper cannot get 3 of 4 right.
          expect(got.filter((c) => c.typed).length).toBeGreaterThanOrEqual(got.length / 2);
        }
      }
      expect(laterSittings).toBeGreaterThan(0);
    });

    it(`${name}: a pure random tapper never reaches "can do it alone" (3000 journeys)`, () => {
      for (let seed = 1; seed <= 3000; seed++) {
        const { t } = run(pack, skill, tapper, seed);
        expect(t.decisions.some((d) => d.kind === "independent-confirmed")).toBe(false);
      }
    });

    it(`${name}: right on every tap, wrong on every typed answer: never "can do it alone"`, () => {
      for (let seed = 1; seed <= 200; seed++) {
        const { t } = run(pack, skill, tapsOnly, seed);
        expect(t.decisions.some((d) => d.kind === "independent-confirmed")).toBe(false);
      }
    });
  }
});
