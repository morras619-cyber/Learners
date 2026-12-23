/**
 * Review B3: no "can do it alone" from guessing. Most D1/D2/D3 kinds are 2 to 4 choice taps, so
 * the skill-gap packs put a TYPED question in every check (skill-gap-pack.ts). Driven through the
 * real engine journey (v4.4 rules) with the packs' own choose and answer, as the review's
 * simulation did; `purpose` is passed for this sitting's questions, as the app does (sitting.ts).
 * The engine's thresholds and scoring are not touched.
 */
import { describe, expect, it } from "vitest";
import { generateAny } from "@/diagnosis/registry";
import { messagesFor } from "@/i18n";
import { seededRng } from "@/practice/numbers";
import { journey, newTrace } from "@/learning/engine/policy";
import { chooseWithReuse } from "@/learning/engine/sitting-rules";
import type { EngineAnswer, Purpose } from "@/learning/engine/types";
import { questionKey, type ChosenQuestion } from "./grade6-fractions-questions";
import type { SkillGapPack } from "./skill-gap-pack";
import { journeyByKey } from "@/learning/journeys/load";

const d1 = journeyByKey("grade2-place-value").diagnostics;
const d2 = journeyByKey("grade6-decimals").diagnostics;
const d3 = journeyByKey("grade7-operations").diagnostics;
const grade2PlaceValue = journeyByKey("grade2-place-value").pack;
const grade6Decimals = journeyByKey("grade6-decimals").pack;
const grade7Operations = journeyByKey("grade7-operations").pack;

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
  ["D2", grade6Decimals, "DEC6-COMPARE", d2],
  ["D3", grade7Operations, "OPS7-ORDER", d3],
  ["D1", grade2PlaceValue, "PV2-TENS", d1],
] as const;

describe("skill-gap packs: a typed question in every check (review B3)", () => {
  for (const [name, pack, skill] of PACKS) {
    it(`${name}: after a lesson too: a random tapper never makes "the explanation worked" (N1)`, () => {
      // Before review N1 (after-lesson questions could all be taps), 189 of these 3000 D2
      // journeys reached "explanation worked" (D1 and D3: 0). Now 0 for each pack.
      let worked = 0;
      for (let seed = 1; seed <= 3000; seed++) {
        const { t } = run(pack, skill, tapper, seed);
        if (t.decisions.some((d) => d.kind === "explanation-worked")) worked++;
      }
      expect(worked).toBe(0);
    });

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

/**
 * Review N2: what happens when the typed questions run out. The packs' typed kinds have many
 * number choices, so this is rare, but the behaviour is explicit:
 *   1. no fresh TYPED question left: the question is a fresh question of another kind of the
 *      skill (a tap), never a repeat;
 *   2. no fresh question of ANY kind left: the pack throws "no fresh question"; for questions
 *      that are evidence (after a lesson, checks, memory checks) the sitting never reuses one
 *      (chooseWithReuse rethrows: evidence is never built on a repeat); only practice may reuse
 *      a question last seen 28+ days ago, marked as a repeat.
 */
describe("skill-gap packs: when the typed questions run out (review N2)", () => {
  const en = messagesFor("en");
  // Every question chooseQuestion could make for these kinds with this seed (400 tries each).
  const every = (file: (typeof PACKS)[number][3], forms: Set<string>, seed: number) =>
    file.items
      .filter((it) => forms.has(it.generator))
      .flatMap((it) =>
        Array.from({ length: 400 }, (_, t) => ({
          form: it.generator,
          key: questionKey(generateAny(it.generator, it.params, seededRng(seed * 1009 + t), en)),
        })),
      );
  for (const [name, pack, skill, file] of PACKS) {
    const kinds = pack.gapKinds(skill).kinds;
    const isTyped = (form: string) =>
      generateAny(form, file.items.find((i) => i.generator === form)!.params, seededRng(1), en)
        .type === "numeric";
    const typed = new Set(kinds.filter((k) => isTyped(k.form)).map((k) => k.form));
    const input = (purpose: Purpose, seed: number) => ({
      code: null,
      skill,
      request: {
        type: "ask" as const,
        kind: "new" as const,
        purpose,
        help: "independent" as const,
      },
      seed,
      language: "en" as const,
    });

    it(`${name}: no fresh typed question left: a fresh tap of the skill, never a repeat`, () => {
      expect(typed.size).toBeGreaterThan(0);
      for (const purpose of ["after-explain", "check", "later-check"] as const) {
        const seed = 77;
        const asked = every(file, typed, seed);
        const c = pack.choose({ ...input(purpose, seed), asked }) as ChosenQuestion;
        expect(c.question.type).not.toBe("numeric");
        expect(asked.some((a) => a.key === c.key)).toBe(false);
      }
    });

    it(`${name}: nothing fresh at all: refused for evidence, a marked repeat for practice`, () => {
      const seed = 78;
      const all = every(file, new Set(kinds.map((k) => k.form)), seed);
      expect(() => pack.choose({ ...input("check", seed), asked: all })).toThrow(
        /no fresh question/,
      );
      const o = (purpose: Purpose) => ({
        input: input(purpose, seed),
        earlier: all.map((a) => ({ ...a, day: 0 })),
        now: [],
        seen: new Map<string, Date>(),
        today: 40,
        at: new Date("2027-03-01T08:00:00Z"),
      });
      expect(() => chooseWithReuse(pack, o("check"))).toThrow(/no fresh question/);
      expect(chooseWithReuse(pack, o("practice")).repeat).toBe(true);
    });
  }
});
