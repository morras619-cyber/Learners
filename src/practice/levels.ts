/**
 * Difficulty levels: "start small, climb".
 *
 * Every question template has 3 levels. LEVEL 3 USES EXACTLY THE ATP SETTINGS stored for the
 * question (data/curriculum/grade4_maths_question_templates.json). Levels 1 and 2 use smaller
 * numbers, worked out here, and never go past the ATP settings. How small to start is OUR
 * choice, not the ATP's, and is on the teacher's checklist.
 *
 * During a session, a child moves up a level after 2 right answers in a row, and down one level
 * after a wrong answer. Each objective remembers the level it was last answered at
 * (mastery.difficultyLevel); a session starts at the lowest of these for the topic.
 */
import { formatNumber, randomInt, shuffle, type Rng } from "./numbers";
import { generateQuestion, isTemplateKey, TEMPLATES, type GeneratedQuestion } from "./templates";
import type { Template } from "./template-kit";
import { MORE_TEMPLATES } from "./maths";
import type { z } from "zod";
import { en, type Messages } from "@/i18n/en";

export const LEVELS = [1, 2, 3] as const;
export type Level = (typeof LEVELS)[number];
export const TOP_LEVEL: Level = 3;
export const RIGHT_IN_A_ROW_TO_CLIMB = 2;

type Range = { min: number; max: number };

/** A smaller range for levels 1 and 2. Big numbers drop to 2 and then 3 digits. */
export function rangeForLevel(r: Range, level: Level): Range {
  if (level === 3) return r;
  let out: Range;
  if (r.max >= 1000) {
    out =
      level === 1 ? { min: Math.min(r.min, 10), max: 99 } : { min: Math.min(r.min, 100), max: 999 };
  } else if (r.max >= 100 && r.min >= 100) {
    out = level === 1 ? { min: 10, max: 99 } : { min: r.min, max: Math.floor((r.min + r.max) / 2) };
  } else {
    const span = r.max - r.min;
    out = { min: r.min, max: r.min + Math.ceil((span * level) / 3) };
  }
  if (out.max <= out.min) out = { min: r.min, max: Math.min(r.max, r.min + 1) };
  return out;
}

/** The first third / two thirds of a list (at least one item). */
const partOf = <T>(items: T[], level: Level) =>
  level === 3 ? items : items.slice(0, Math.max(1, Math.ceil((items.length * level) / 3)));

const scaleMax = (max: number, level: Level) =>
  level === 3
    ? max
    : max >= 1000
      ? level === 1
        ? 100
        : 1000
      : Math.max(4, Math.ceil((max * level) / 3));

type Params = Record<string, unknown>;

/** The settings for one level. Level 3 returns the ATP settings unchanged. */
export function paramsForLevel(templateKey: string, params: unknown, level: Level): unknown {
  if (level === 3) return params;
  const p = params as Params;
  // Stage 23 templates say how to make themselves easier.
  if (isTemplateKey(templateKey)) {
    const t = TEMPLATES[templateKey] as Template<z.ZodType>;
    if (t.easier) return t.easier(t.params.parse(params), level);
    // Stage 23 templates with nothing to shrink (naming shapes, reading clocks...) stay as they are.
    if (templateKey in MORE_TEMPLATES) return params;
  }
  switch (templateKey) {
    case "count-on": {
      const steps = p.steps as number[];
      const easy = level === 1 ? [2, 5, 10] : [2, 3, 5, 10, 25, 50];
      const allowed = steps.filter((s) => easy.includes(s));
      const chosen = allowed.length ? allowed : steps.slice(0, 1);
      // Room for at least three steps of the biggest count, so the answer is never below 0.
      return {
        ...p,
        steps: chosen,
        max: Math.min(
          p.max as number,
          Math.max(scaleMax(p.max as number, level), 3 * Math.max(...chosen)),
        ),
      };
    }
    case "round-off": {
      const r = rangeForLevel(p as Range, level);
      const to = (p.to as number[]).filter((u) => u * 10 <= r.max + 1);
      return { to: to.length ? to : (p.to as number[]).slice(0, 1), ...r };
    }
    case "missing-addend":
    case "add-zero":
      return { max: scaleMax(p.max as number, level) };
    case "multiply":
      return { a: rangeForLevel(p.a as Range, level), b: rangeForLevel(p.b as Range, level) };
    case "multiple-of":
      return {
        divisor: rangeForLevel(p.divisor as Range, level),
        max: scaleMax(p.max as number, level),
      };
    case "divide":
      return {
        dividend: rangeForLevel(p.dividend as Range, level),
        divisor: rangeForLevel(p.divisor as Range, level),
      };
    case "add-fractions":
      return { denominators: partOf(p.denominators as number[], level) };
    default:
      // Templates that take a plain number range: compare, odd/even, place value, add, ...
      // Other settings (such as words-only explanations) are kept.
      return { ...p, ...rangeForLevel(p as Range, level) };
  }
}

/**
 * At level 1, typed-number questions become "tap one of 3 answers", so children can start
 * without typing. The wrong answers are near misses.
 */
export function asTapChoices(q: GeneratedQuestion, rng: Rng): GeneratedQuestion {
  if (q.type !== "numeric") return q;
  const a = q.answer;
  const near = [a + 1, a - 1, a + 10, a - 10, a + 2, a - 2, a * 10, a + randomInt(rng, 3, 9)];
  const wrong = shuffle(rng, [...new Set(near.filter((n) => n >= 0 && n !== a))]).slice(0, 2);
  return {
    type: "multiple_choice",
    prompt: q.prompt,
    choices: shuffle(rng, [a, ...wrong]).map(formatNumber),
    answer: formatNumber(a),
    workedStep: q.workedStep,
    visual: q.visual,
    facts: q.facts,
    board: q.board,
  };
}

/** One question at one level. */
export function questionAtLevel(
  templateKey: string,
  params: unknown,
  level: Level,
  rng: Rng,
  m: Messages = en,
): GeneratedQuestion {
  const q = generateQuestion(templateKey, paramsForLevel(templateKey, params, level), rng, m);
  return level === 1 ? asTapChoices(q, rng) : q;
}

/** After an answer: climb after enough right in a row, step down after a mistake. */
export function nextLevel(
  state: { level: Level; streak: number },
  correct: boolean,
): { level: Level; streak: number } {
  if (!correct) return { level: Math.max(1, state.level - 1) as Level, streak: 0 };
  const streak = state.streak + 1;
  if (streak >= RIGHT_IN_A_ROW_TO_CLIMB && state.level < TOP_LEVEL) {
    return { level: (state.level + 1) as Level, streak: 0 };
  }
  return { level: state.level, streak };
}

export function toLevel(n: number | null | undefined): Level {
  return n === 2 || n === 3 ? n : 1;
}
