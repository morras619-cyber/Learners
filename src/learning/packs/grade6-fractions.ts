/**
 * The Grade 6 fractions pack for the shared teaching engine (the first and only pack).
 *
 * Skills: the Grade 6 fraction skills in data/diagnostics/grade6_fractions.json (DRAFT, for
 * teacher review). The Grade 5 skills in that file are used only to see where a gap starts and
 * as review kinds when no Grade 6 kind can show a mix-up, exactly as version 4 did.
 *
 * Check kinds for each mix-up come from data/engine/grade6-fractions-check-kinds.json, written
 * by scripts/engine/build-check-kinds.ts from version 4's own check pool: kinds whose answers can
 * show the mix-up and that the locked question-quality check rates "supporting" or "strong" in
 * at least half of 24 sample number choices. The app only reads the file; it never runs the
 * quality check. grade6-fractions.test.ts fails if the file is out of date.
 *
 * QUESTION POOL VERSIONS (founder decision A, 10 December 2026). The data file is version 4's
 * pool, kept exactly as it was ("v4-pool"). The pack applies a stated, tested correction on top:
 *
 *   "g6-pool-2": two question kinds are left out because they are beyond Grade 6
 *   (phase 3 priority 1 percentage review, p1-percentages.md, section 2):
 *     - percent-story: a DISCOUNT story ("The shop takes 25% off"). Discount is Grade 7
 *       (2023-24 ATP Grade 7, Term 1, p.1: "profit, loss and discount").
 *     - percent-missing-whole: finding the whole from a part ("20% of a number is 16"). Not
 *       found in any Grade 6 document.
 *   Grade 6 asks to "Find percentages of whole numbers" (2023-24 ATP Grade 6, Term 2, p.2;
 *   CAPS p.267).
 *
 * Because of this, the two percentage mix-ups have no Grade 6 story question to check with, so
 * the pack BLOCKS them: no teaching journey starts for them until a reviewed Grade 6 percentage
 * story question exists (a draft is in docs/review/integration/g6-percentage-story-draft.md, not
 * in the app). The other mix-ups that used percent-story keep their of-story questions. Nothing
 * claims the corrected pool behaves exactly like version 4: grade6-fractions.test.ts lists every
 * difference.
 */
import { RETIRED_FORMS } from "@/diagnosis/retired-forms";
import diagnostics from "../../../data/diagnostics/grade6_fractions.json";
import checkKindsFile from "../../../data/engine/grade6-fractions-check-kinds.json";
import type { CheckKinds, PackQuestionKind, SubjectPack } from "@/learning/engine/pack";
import { ENGINE_RULES } from "@/learning/engine/rules";
import { GENERATORS, isGeneratorKey } from "@/diagnosis/generators";
import { messagesFor } from "@/i18n";
import {
  chooseQuestion,
  engineAnswer,
  seenKey,
  type ChosenQuestion,
} from "./grade6-fractions-questions";

const isG6 = (skill: string) => skill.startsWith("FR6");
const MIX_UPS = checkKindsFile.mixUps as Record<string, CheckKinds>;

/** The question pool this pack uses (stored with every journey; see the header). */
export const POOL_VERSION = "g6-pool-3";

/** Question kinds left out of the pool, with the reason (see the header). */
export const LEFT_OUT: Readonly<Record<string, string>> = RETIRED_FORMS;
const keep = (k: PackQuestionKind) => !(k.form in LEFT_OUT);

/** Version 4's own kinds for a mix-up, unchanged ("v4-pool"). Unknown codes have none. */
export function v4MixUpKinds(code: string): CheckKinds {
  return MIX_UPS[code] ?? { kinds: [], weakOnly: true, application: [] };
}

/** The kinds this pack uses for a mix-up ("g6-pool-2"): version 4's, minus the kinds left out. */
export function mixUpKinds(code: string): CheckKinds {
  const v4 = v4MixUpKinds(code);
  return {
    ...v4,
    kinds: v4.kinds.filter(keep),
    // g6-pool-3: a story question confirms "can do it alone" only if its own wrong answers can
    // show this mix-up (CAPS review A7). Version 4 sometimes borrowed a story from the skill.
    application: v4.application.filter((k) => keep(k) && storyCanShow(k.form, code)),
  };
}

function storyCanShow(form: string, code: string): boolean {
  return isGeneratorKey(form) && (GENERATORS[form].reveals as readonly string[]).includes(code);
}

/**
 * Why the engine cannot teach a mix-up yet, or null when it can. A journey needs at least one
 * check kind and one Grade 6 story kind (the engine asks a story every second check day).
 */
/**
 * Mix-ups whose question kinds give too few different questions that can show them for a whole
 * journey (I3-0d review). A journey may ask up to 184 questions (the most in the 126 made-up
 * development journeys; median 59), and every question in a journey must be new, so a mix-up
 * needs at least QUESTIONS_NEEDED different questions. Counted from 20,000 seeds per kind;
 * grade6-fractions-questions.test.ts checks that the others never run out.
 */
export const QUESTIONS_NEEDED = 200;
export const TOO_FEW_QUESTIONS: Readonly<Record<string, number>> = {
  PART_TO_PART: 21,
  FRACTION_UPSIDE_DOWN: 21,
  EQUIV_CHANGES_ONE_PART: 81,
  MIXED_CONVERSION: 144,
};

export function mixUpBlocked(code: string): string | null {
  if (!(code in MIX_UPS)) return `Unknown mix-up ${code}.`;
  const k = mixUpKinds(code);
  if (!k.kinds.length) return `No Grade 6 check question for ${code} yet.`;
  if (!k.application.length)
    return `No Grade 6 story question for ${code} yet (the story kinds were beyond Grade 6).`;
  // "Can do it alone" needs answers in at least minForms different forms; with fewer, a child
  // could never show it however well they do.
  const forms = new Set([...k.kinds, ...k.application].map((x) => x.form)).size;
  if (forms < ENGINE_RULES.verify.minForms)
    return `Only ${forms} question form for ${code}: "can do it alone" needs ${ENGINE_RULES.verify.minForms}.`;
  if (code in TOO_FEW_QUESTIONS)
    return `Only ${TOO_FEW_QUESTIONS[code]} different questions can show ${code}; a journey may need ${QUESTIONS_NEEDED}.`;
  return null;
}

function applicationFor(kinds: PackQuestionKind[]): PackQuestionKind[] {
  const own = kinds.filter((k) => k.category === "application");
  if (own.length) return own;
  const skills = new Set(kinds.map((k) => k.skill));
  return diagnostics.items
    .filter(
      (it) => skills.has(it.skill) && it.category === "application" && !(it.generator in LEFT_OUT),
    )
    .map((it) => ({
      form: it.generator,
      skill: it.skill,
      category: "application",
      multipleChoice: false,
      choices: 0,
      good: 0,
    }));
}

/** Kinds for a skill when no mix-up was seen: every question kind of that skill. */
function skillKinds(skillKey: string): CheckKinds {
  const kinds: PackQuestionKind[] = [];
  for (const it of diagnostics.items) {
    if (it.skill !== skillKey || !isGeneratorKey(it.generator) || it.generator in LEFT_OUT)
      continue;
    if (kinds.some((k) => k.form === it.generator)) continue;
    kinds.push({
      form: it.generator,
      skill: it.skill,
      category: it.category,
      multipleChoice: false,
      choices: 0,
      good: 1,
    });
  }
  return { kinds, weakOnly: false, application: applicationFor(kinds) };
}

const G6_SKILLS = new Set(diagnostics.skills.map((s) => s.code).filter(isG6));

export const grade6Fractions: SubjectPack = {
  key: "grade6-fractions",
  label: "Grade 6 common fractions (DRAFT skills, for teacher review)",
  grades: [6],
  poolVersion: POOL_VERSION,
  // The live check-up already identifies the mix-up, so the engine asks no entry questions.
  rules: { ...ENGINE_RULES, entryQuestions: 0 },
  covers: (skillKey) => G6_SKILLS.has(skillKey),
  checkKinds: (skillKey, code) => (code ? mixUpKinds(code) : skillKinds(skillKey)),
  blocked: (skillKey, code) => {
    if (!G6_SKILLS.has(skillKey)) return `${skillKey} is not a Grade 6 fractions skill.`;
    return mixUpBlocked(code);
  },
  choose: ({ language, ...rest }) => chooseQuestion({ ...rest, messages: messagesFor(language) }),
  seenKey,
  answer: (q, raw) => engineAnswer(q as ChosenQuestion, raw),
};
