/**
 * The questions the teaching engine may use to CHECK whether teaching worked (T2). For each
 * mix-up: the app's own Grade 6 fraction question kinds whose answers can show that mix-up and
 * that the question-quality check (src/diagnosis/quality.ts, unchanged and locked) rates
 * "supporting" or "strong" for it in at least half of its number choices.
 *
 * The taught learner (learner.ts) does not work out fraction answers; it only reads a question's
 * kind, category, format and which mix-ups it can show. So only that is kept here.
 * Simulation only.
 */
import diagnostics from "../../../data/diagnostics/grade6_fractions.json";
import type { Category } from "@/diagnosis/evidence";
import { GENERATORS, MISCONCEPTIONS, generateDx, isGeneratorKey } from "@/diagnosis/generators";
import { assessQuestion, fromDxQuestion } from "@/diagnosis/quality";
import { messagesFor } from "@/i18n";
import { seededRng } from "@/practice/numbers";

export type CheckKind = {
  form: string;
  skill: string;
  category: Category;
  multipleChoice: boolean;
  choices: number;
  /** Share of number choices rated supporting or strong for this mix-up. */
  good: number;
};

const SAMPLES = 24;

function build(): Record<string, CheckKind[]> {
  const m = messagesFor("en");
  const out: Record<string, CheckKind[]> = Object.fromEntries(MISCONCEPTIONS.map((c) => [c, []]));
  diagnostics.items.forEach((it, idx) => {
    if (!isGeneratorKey(it.generator)) return;
    const tally: Record<string, { good: number; n: number }> = {};
    let mc = false;
    let choices = 0;
    for (let s = 0; s < SAMPLES; s++) {
      const q = generateDx(it.generator, it.params as never, seededRng(7000 + s), m);
      mc = q.type === "multiple_choice";
      choices = q.type === "multiple_choice" ? q.choices.length : 0;
      const r = assessQuestion(
        fromDxQuestion(`i${idx}`, it.skill, q, GENERATORS[it.generator].reveals),
      );
      // Per question: does any answer predicted for the mix-up rate supporting or better?
      const seen = new Map<string, boolean>();
      for (const p of r.diagnostic.predictions)
        seen.set(
          p.misconception,
          (seen.get(p.misconception) ?? false) ||
            p.rating === "strong" ||
            p.rating === "supporting",
        );
      for (const [code, good] of seen) {
        const t = (tally[code] ??= { good: 0, n: 0 });
        t.n++;
        if (good) t.good++;
      }
    }
    for (const [code, t] of Object.entries(tally)) {
      if (!out[code]) continue;
      if (out[code].some((k) => k.form === it.generator && k.skill === it.skill)) continue;
      out[code].push({
        form: it.generator,
        skill: it.skill,
        category: it.category as Category,
        multipleChoice: mc,
        choices,
        good: t.good / SAMPLES,
      });
    }
  });
  return out;
}

let cache: Record<string, CheckKind[]> | null = null;
/** Every question kind that predicts each mix-up, with its share rated supporting or better. */
export function allKinds(): Record<string, CheckKind[]> {
  return (cache ??= build());
}

/** Rated supporting or strong in at least this share of number choices. */
export const GOOD_SHARE = 0.5;

export type CheckPool = {
  /** Kinds the engine checks with. */
  kinds: CheckKind[];
  /** True when no kind is good enough, so weaker kinds are used (reported). */
  weakOnly: boolean;
  /** Unfamiliar-story kinds: the pool's application kinds, else any application kind of the
   * same skills (which may not show this mix-up). */
  application: CheckKind[];
};

export function checkPool(code: string): CheckPool {
  // Grade 6 kinds first; Grade 5 review kinds only when no Grade 6 kind shows the mix-up.
  const every = allKinds()[code] ?? [];
  const g6 = every.filter((k) => k.skill.startsWith("FR6"));
  const all = g6.length ? g6 : every;
  const good = all.filter((k) => k.good >= GOOD_SHARE);
  const kinds = good.length ? good : all;
  let application = kinds.filter((k) => k.category === "application");
  if (!application.length) {
    const skills = new Set(kinds.map((k) => k.skill));
    application = diagnostics.items
      .filter((it) => skills.has(it.skill) && it.category === "application")
      .map((it) => ({
        form: it.generator,
        skill: it.skill,
        category: "application" as Category,
        multipleChoice: false,
        choices: 0,
        good: 0,
      }));
  }
  return { kinds, weakOnly: !good.length, application };
}

/** The baseline's practice: every question kind of the skills the mix-up belongs to (as today's
 * app practises a skill), not only the quality-rated ones. */
export function skillPool(code: string): CheckPool {
  const p = checkPool(code);
  const skills = new Set(p.kinds.map((k) => k.skill));
  const kinds: CheckKind[] = [];
  diagnostics.items.forEach((it) => {
    if (!skills.has(it.skill) || !isGeneratorKey(it.generator)) return;
    if (kinds.some((k) => k.form === it.generator && k.skill === it.skill)) return;
    const known = (allKinds()[code] ?? []).find(
      (k) => k.form === it.generator && k.skill === it.skill,
    );
    kinds.push(
      known ?? {
        form: it.generator,
        skill: it.skill,
        category: it.category as Category,
        multipleChoice: false,
        choices: 0,
        good: 0,
      },
    );
  });
  return {
    kinds: kinds.filter((k) => k.category !== "application"),
    weakOnly: p.weakOnly,
    application: p.application,
  };
}
