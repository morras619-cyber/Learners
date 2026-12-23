/**
 * NEXT ENGINE: the SHADOW COMPARISON (founder, 10 December 2026): "run the new engine alongside
 * the old one in a controlled test environment; compare their decisions on the same learner
 * answers."
 *
 * `compareEngines` gives one skill's history to the Learning Brain (brain.ts, unchanged) and to
 * the next engine (pattern reader, four learning outcomes, improvement tracking), and lists where
 * their decisions differ, in words. It is pure: no database, no logging, nothing stored or sent.
 *
 * `runShadow` is the only entry point for the app: it returns null unless NEXT_ENGINE_SHADOW is
 * on (on in development, test and preview; refused in production). The founder switched it on
 * for testing in the app (10 December 2026): its only app caller is the labelled Test view on
 * the parent learning page (EngineTestView.tsx). Its result is never stored, never shown to a
 * child, and changes no conclusion.
 */
import { getConfig, type AppConfig } from "@/lib/config";
import {
  afterTeachingFlags,
  answerIndependence,
  understandSkill,
  type SkillHistory,
} from "../brain";
import { mayRun } from "./capabilities";
import { checkImprovement, learningOutcomes, type ImprovementCheck } from "./outcomes";
import { PATTERN_RULES, readPattern, type ErrorPattern, type SkillAnswer } from "./patterns";

export type ShadowResult = {
  live: {
    level: string;
    pattern: string;
    likely: string[];
    next: string;
  };
  next: {
    pattern: ErrorPattern;
    outcomes: ReturnType<typeof learningOutcomes>;
    improvement: ImprovementCheck[];
  };
  /** Where the two engines' decisions differ, in words (empty when they agree). */
  differences: string[];
};

const DAY_MS = 24 * 3600_000;

/** The child's own work, as the pattern reader reads it (same filter as the simulation). */
function patternAnswers(h: SkillHistory, familiar: readonly boolean[], now: Date): SkillAnswer[] {
  // MIF1.2: the same "after teaching" flags as the Brain, but only the child's own answers:
  // the Brain's patterns also read answers straight after teaching, so after a same-day lesson
  // the two can differ (and outcomes.ts, behaviour-locked, still reads the earlier rule).
  const taught = afterTeachingFlags(h.answers, h);
  const own = h.answers
    .map((a, i) => ({ a, f: familiar[i] ?? false, t: taught[i] }))
    .filter(({ a, f, t }) => a.at <= now && answerIndependence(a, f, t).independent)
    .map(({ a }) => a);
  const first = own.length ? Math.min(...own.map((a) => a.at.getTime())) : 0;
  return own.map((a) => ({
    day: Math.floor((a.at.getTime() - first) / DAY_MS),
    correct: a.correct,
    notSure: a.notSure,
    matched: a.misconception,
    form: a.form,
    // Word problems carry the reading load in the app's fraction questions.
    wordy: a.category === "application",
    tap: a.multipleChoice,
    source: "practice",
  }));
}

/** Both engines on the same answers. Pure. */
export function compareEngines(
  h: SkillHistory,
  familiar: readonly boolean[],
  now: Date,
): ShadowResult {
  const brain = understandSkill(h, familiar, now);
  const likely = brain.evidence.mixUps.filter((m) => m.status === "likely").map((m) => m.code);
  const pattern = readPattern(patternAnswers(h, familiar, now), {
    ...PATTERN_RULES,
    tapsWeak: true,
  });
  const outcomes = learningOutcomes(h, familiar, now);
  // Improvement is only tracked for mix-ups the diagnosis concluded likely (q2-improvement.md,
  // finding 5), from the first independent answer that showed them.
  const improvement = brain.evidence.mixUps
    .filter((m) => m.status === "likely" || m.status === "grown_out_of")
    .map((m) => {
      const first = h.answers.find((a) => a.misconception === m.code && a.at <= now);
      return checkImprovement(h, familiar, m.code, first?.at ?? now, now);
    });

  const differences: string[] = [];
  const level = brain.understanding.level;
  const alone = outcomes["independent ability"].status;
  if ((level === "can_do_alone" || level === "remembers_it") && alone === "not shown")
    differences.push(
      "The Brain says the child can do it alone; the next engine's latest procedural answers were not all right.",
    );
  if (level !== "can_do_alone" && level !== "remembers_it" && alone === "shown")
    differences.push(
      "The next engine shows independent ability on procedural questions; the Brain does not yet say 'can do it alone' (it needs more answers, days and kinds).",
    );
  if (level === "remembers_it" && outcomes.retention.status === "not shown")
    differences.push("The Brain says 'remembers it'; the next engine's later check did not pass.");
  if (level !== "remembers_it" && outcomes.retention.status === "shown")
    differences.push(
      "The next engine's later check passed; the Brain does not say 'remembers it'.",
    );
  if (brain.understanding.pattern === "pattern" && pattern.pattern === "mostly right")
    differences.push(
      "The Brain sees a pattern of wrong answers; the pattern reader sees mostly right.",
    );
  if (brain.understanding.pattern !== "pattern" && pattern.pattern === "one mix-up")
    differences.push(
      `The pattern reader sees one mix-up (${pattern.topMixUp}); the Brain sees no pattern.`,
    );
  for (const c of improvement) {
    if (likely.includes(c.code) && c.improvement.status === "shown")
      differences.push(
        `The Brain still lists ${c.code} as likely; the next engine shows improvement since teaching.`,
      );
    if (!likely.includes(c.code) && c.improvement.status === "not shown")
      differences.push(
        `The Brain says ${c.code} was grown out of; the next engine still sees it in the latest answers.`,
      );
    if (!likely.includes(c.code) && c.improvement.status === "not enough evidence yet")
      differences.push(
        `The Brain says ${c.code} was grown out of; the next engine does not have enough answers since teaching to say so yet.`,
      );
  }
  return {
    live: {
      level,
      pattern: brain.understanding.pattern,
      likely,
      next: brain.next.step,
    },
    next: { pattern, outcomes, improvement },
    differences,
  };
}

/** The app's entry point: null unless the shadow switch is on (never in production). */
export function runShadow(
  h: SkillHistory,
  familiar: readonly boolean[],
  now: Date,
  config: Pick<AppConfig, "nextEngineShadow"> = getConfig(),
): ShadowResult | null {
  if (!mayRun("pattern reader", config)) return null;
  return compareEngines(h, familiar, now);
}
