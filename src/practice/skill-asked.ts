/**
 * Which skill one sum made by code asks, and which ones a setting can ask (issue #6). Two sums of one
 * setting can need another lesson: 14 ÷ 7 comes from the tables, 85 ÷ 5 by tens of groups. So the
 * lesson is really made for that very sum, and the way it ends names the skill (skill-methods.ts).
 * Only what is kept with an answer is needed, so an old answer gets the same name as a new question.
 */
import "@/practice/fair-draw";
import { messagesFor } from "@/i18n";
import { howToMessagesFor } from "@/i18n/how-to";
import type { Language } from "@/i18n/languages";
import { howToLesson } from "./how-to";
import type { Setting } from "./how-to/kit";
import { LEVELS, questionAtLevel, type Level } from "./levels";
import { seededRng } from "./numbers";
import { hasMethods, taughtSkill } from "./skill-kinds";

/** The question in the curriculum, for this child. */
export type Made = {
  subject: string;
  templateKey: string;
  params: unknown;
  grade: number;
  language: Language;
};
/** One sum, as it is kept in a round's plan (session.ts, `Variant`). */
export type Sum = Pick<Setting["own"], "prompt" | "choices" | "answer" | "visual"> & {
  facts?: { kind: string; steps?: unknown };
};

/** A lesson has other numbers each time: two of them must say the same. */
const TRIES = [1, 2];

/** What was worked out lately, by the text of the sum: no child is in it. */
const sums = new Map<string, string | null>();

/** The skill this sum asks. Null: no lesson for it, no known way, or a short cut for its numbers. */
export function skillOfSum(made: Made, sum: Sum): string | null {
  const key = JSON.stringify([made, sum.prompt, sum.answer, sum.choices, sum.visual]);
  let skill = sums.get(key);
  if (skill === undefined) {
    if (sums.size >= 5000) sums.clear();
    sums.set(key, (skill = workedOut(made, sum)));
  }
  return skill;
}

function workedOut(made: Made, sum: Sum): string | null {
  const { subject, templateKey, params, grade, language } = made;
  const facts = sum.facts?.kind === "steps" ? (sum.facts.steps as { say: string }[]) : [];
  const own = {
    prompt: sum.prompt,
    choices: sum.choices,
    answer: sum.answer,
    says: facts.map((x) => x.say),
    visual: sum.visual,
  };
  const names = new Set<string | null>();
  for (const seed of TRIES) {
    const m = messagesFor(language);
    const h = howToMessagesFor(language);
    const rng = seededRng(seed);
    const lesson = howToLesson(templateKey, { own, params, grade, rng, m, h });
    if (lesson) names.add(taughtSkill(subject, templateKey, params, { lesson, own }));
  }
  return names.size === 1 ? [...names][0] : null;
}

/** So many sums show what a setting can ask. What is rarer is not found, and then not asked. */
const SUMS = 20;
const known = new Map<string, ReadonlySet<string>>();

/** The skills this setting can ask at a level. Always the same answer, so it is worked out once. */
export function skillsAt(made: Made, level: Level): ReadonlySet<string> {
  const key = JSON.stringify([made, level]);
  let skills = known.get(key);
  if (!skills) {
    const found = new Set<string>();
    for (let seed = 1; seed <= SUMS; seed++) {
      const { templateKey, params, language } = made;
      const g = questionAtLevel(templateKey, params, level, seededRng(seed), messagesFor(language));
      const skill = skillOfSum(made, {
        ...g,
        choices: g.type === "multiple_choice" ? g.choices : undefined,
        answer: String(g.answer),
      });
      if (skill) found.add(skill);
    }
    known.set(key, (skills = found));
  }
  return skills;
}

/** The one skill of this setting at every level, where it has only one. */
export function onlySkill(made: Made): string | null {
  if (!hasMethods(made.subject, made.templateKey)) return null;
  const all = new Set(LEVELS.flatMap((level) => [...skillsAt(made, level)]));
  return all.size === 1 ? [...all][0] : null;
}
