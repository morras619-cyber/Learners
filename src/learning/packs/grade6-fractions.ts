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
 * QUESTION POOL VERSIONS. The data file is version 4's pool, kept exactly as it was ("v4-pool").
 * The pack applies stated, tested corrections on top:
 *
 *   "g6-pool-2" (founder decision A, 10 December 2026): percent-story (a discount story, Grade 7)
 *   and percent-missing-whole (finding the whole, in no Grade 6 document) are left out.
 *
 *   "g6-pool-3" (curriculum corrections, founder approval 10 December 2026; CAPS review in
 *   docs/review/integration/i3-teacher-review.md):
 *     - Every question kind in src/diagnosis/retired-forms.ts is left out, each with its CAPS or
 *       ATP reason: the two above, plus simplify, mixed-to-improper, improper-to-mixed and
 *       of-missing-whole. Simplifying and converting are Grade 7 (CAPS p.227); Grade 6 is taught
 *       them only as recognising equal forms, not assessed as separate methods.
 *     - A story question counts as "can do it alone" for a mix-up only if its own wrong answers
 *       can show that mix-up (review A7). Version 4 sometimes borrowed an unrelated story.
 *
 * Because of this, some mix-ups have no Grade 6 check or story question that can show them, so
 * the pack BLOCKS them: no teaching journey starts for them until reviewed Grade 6 questions
 * exist. Nothing claims the corrected pool behaves exactly like version 4:
 * grade6-fractions.test.ts lists every difference.
 */
import { RETIRED_FORMS } from "@/diagnosis/retired-forms";
import diagnostics from "../../../data/diagnostics/grade6_fractions.json";
import checkKindsFile from "../../../data/engine/grade6-fractions-check-kinds.json";
import type { CheckKinds, PackQuestionKind, SubjectPack } from "@/learning/engine/pack";
import { ENGINE_RULES, ENGINE_RULES_V44 } from "@/learning/engine/rules";
import { ENGINE_RULES_V45 } from "@/learning/engine/same-day-rules";
import { ENGINE_RULES_V43_B51_JOINED } from "@/learning/engine/b51/joined";
import {
  ENGINE_RULES_V43_B51,
  ENGINE_RULES_V43_B51_KIND,
  ENGINE_RULES_V43_B51_TRANSFER,
} from "@/learning/engine/b51/rules";
import type { Purpose } from "@/learning/engine/types";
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

/** The kinds this pack uses for a mix-up ("g6-pool-3"): version 4's, minus the kinds left out. */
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
  // g6-pool-3: 36 check questions (equiv-choose only; simplify is Grade 7). It was 81.
  EQUIV_CHANGES_ONE_PART: 36,
  // MIXED_CONVERSION (144 in g6-pool-2) has no check question left in g6-pool-3.
};

export function mixUpBlocked(code: string): string | null {
  if (!(code in MIX_UPS)) return `Unknown mix-up ${code}.`;
  const k = mixUpKinds(code);
  if (!k.kinds.length) return `No Grade 6 check question for ${code} yet.`;
  if (!k.application.length) return `No Grade 6 story question that can show ${code} yet.`;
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

/**
 * Why a general skill-gap journey (decision 268: a demonstrated gap, no confirmed mix-up) cannot
 * start for a skill, or null. The same needs as a mix-up's journey: a check kind, a Grade 6 story
 * kind, and at least minForms question forms, from the skill's own kinds (g6-pool-3).
 */
export function skillGapBlocked(skillKey: string): string | null {
  const k = gapKinds(skillKey);
  if (!k.kinds.length) return `No Grade 6 check question for ${skillKey} yet.`;
  if (!k.application.length) return `No Grade 6 story question for ${skillKey} yet.`;
  const forms = new Set([...k.kinds, ...k.application].map((x) => x.form)).size;
  if (forms < ENGINE_RULES.verify.minForms)
    return `Only ${forms} question form for ${skillKey}: "can do it alone" needs ${ENGINE_RULES.verify.minForms}.`;
  return null;
}

/**
 * v4.4: the earlier skill to step back to: `prefer` (the weakest earlier skill the check-up
 * shows below the threshold) when it is linked to this skill and has questions; otherwise the
 * first linked earlier skill with questions.
 */
export function earlierSkillOf(skillKey: string, prefer?: string | null): string | null {
  const skill = diagnostics.skills.find((s) => s.code === skillKey);
  const linked = (skill?.earlier ?? []).filter((e) => skillKinds(e).kinds.length);
  if (prefer && linked.includes(prefer)) return prefer;
  return linked[0] ?? null;
}

/**
 * v4.4: questions TAGGED for the transfer check (decisions 270 and 273: "genuinely unfamiliar in
 * its mathematical application, not simply a different question ID"). DRAFT, for teacher
 * review: each kind applies the skill in a different situation or representation from the
 * skill's teaching and check questions, with the reason. Skill-gap journeys never teach or check
 * with them (gapKinds), and a mix-up journey uses one only if its own questions never do. A
 * skill with none has no transfer check yet ("not available yet", never "shown").
 */
export const TRANSFER_TAGS: Readonly<Record<string, readonly { form: string; note: string }[]>> = {
  "FR6-COMPARE": [
    {
      form: "order-fractions",
      note: "putting several fractions in order: comparing applied to a whole set, not one pair",
    },
  ],
  "FR6-EQUIV": [
    {
      form: "equiv-same-amount",
      note: "recognising the same amount in a situation, rather than making an equal fraction",
    },
  ],
  "FR6-ADDSUB": [
    // Not "difference-story": add-story already asks subtraction stories, so it is the same
    // mathematics, not a new application (review, 22 Dec 2026).
    {
      form: "add-estimate",
      note: "judging the size of a sum without working it out (reasoning, not the procedure)",
    },
  ],
  "FR6-MIXED": [
    { form: "mixed-compare", note: "comparing mixed numbers, rather than adding or subtracting" },
  ],
  "FR6-OF": [
    { form: "of-compare", note: "comparing two fractions of amounts, rather than finding one" },
  ],
};
const tagged = (skillKey: string) => new Set((TRANSFER_TAGS[skillKey] ?? []).map((t) => t.form));

/** v4.4: a skill-gap journey's teaching and check kinds: the skill's own, minus the transfer
 * tags (so the transfer check is always unfamiliar). */
export function gapKinds(skillKey: string): CheckKinds {
  const k = skillKinds(skillKey);
  const t = tagged(skillKey);
  return {
    ...k,
    kinds: k.kinds.filter((x) => !t.has(x.form)),
    application: k.application.filter((x) => !t.has(x.form)),
  };
}

/** v4.4: the transfer check's kinds: the skill's transfer-tagged kinds that this journey's own
 * teaching and checks never use. None: "not available yet". */
export function transferKinds(skillKey: string, code: string | null): CheckKinds {
  const base = code ? mixUpKinds(code) : gapKinds(skillKey);
  const used = new Set([...base.kinds, ...base.application].map((k) => k.form));
  const t = tagged(skillKey);
  const kinds = skillKinds(skillKey).kinds.filter(
    (k) => t.has(k.form) && !used.has(k.form) && !(k.form in LEFT_OUT),
  );
  return { kinds, weakOnly: false, application: [] };
}

/** The kinds for one request: the purpose decides (earlier skill, transfer), then the basis. */
function poolFor(
  skill: string | undefined,
  code: string | null,
  purpose: Purpose,
  stepBackSkill: string | null | undefined,
): CheckKinds | undefined {
  if (purpose === "earlier-check") {
    if (!stepBackSkill) throw new Error("an earlier-skill question needs the earlier skill");
    return skillKinds(stepBackSkill);
  }
  if (purpose === "transfer") {
    if (!skill) throw new Error("a transfer question needs the journey's skill");
    return transferKinds(skill, code);
  }
  if (code === null) {
    if (!skill) throw new Error("a skill-gap question needs the journey's skill");
    return gapKinds(skill);
  }
  return undefined; // the mix-up's own kinds (unchanged)
}

// The live check-up already identifies the mix-up, so the engine asks no entry questions.
const RULES_V43 = { ...ENGINE_RULES, entryQuestions: 0 };
const RULES_V44 = { ...ENGINE_RULES_V44, entryQuestions: 0 };
const RULES_V45 = { ...ENGINE_RULES_V45, entryQuestions: 0 };
// A-B51-3: the first slice of issue #51 (off by default; config's b51Slice1).
const RULES_V43_B51 = { ...ENGINE_RULES_V43_B51, entryQuestions: 0 };
// The same with the transfer check (question 357; off by default; config's b51Transfer).
const RULES_V43_B51_TRANSFER = { ...ENGINE_RULES_V43_B51_TRANSFER, entryQuestions: 0 };
// The slice with the repeated-kind rule (question 452, proposed; off; config's b51RepeatedKind).
const RULES_V43_B51_KIND = { ...ENGINE_RULES_V43_B51_KIND, entryQuestions: 0 };
// The one consolidated line (WP05; off by default; config's b51Joined).
const RULES_V43_B51_JOINED = { ...ENGINE_RULES_V43_B51_JOINED, entryQuestions: 0 };

export const grade6Fractions: SubjectPack = {
  key: "grade6-fractions",
  label: "Grade 6 common fractions (DRAFT skills, for teacher review)",
  grades: [6],
  poolVersion: POOL_VERSION,
  rules: RULES_V43,
  draftRules: RULES_V44,
  sameDayRules: RULES_V45,
  b51Rules: RULES_V43_B51,
  b51TransferRules: RULES_V43_B51_TRANSFER,
  b51KindRules: RULES_V43_B51_KIND,
  b51JoinedRules: RULES_V43_B51_JOINED,
  ruleVersions: [
    RULES_V43,
    RULES_V44,
    RULES_V45,
    RULES_V43_B51,
    RULES_V43_B51_TRANSFER,
    RULES_V43_B51_KIND,
    RULES_V43_B51_JOINED,
  ],
  earlierSkill: earlierSkillOf,
  covers: (skillKey) => G6_SKILLS.has(skillKey),
  checkKinds: (skillKey, code) => (code ? mixUpKinds(code) : gapKinds(skillKey)),
  transferKinds,
  blocked: (skillKey, code) => {
    if (!G6_SKILLS.has(skillKey)) return `${skillKey} is not a Grade 6 fractions skill.`;
    return code === null ? skillGapBlocked(skillKey) : mixUpBlocked(code);
  },
  choose: ({ language, skill, stepBackSkill, ...rest }) =>
    chooseQuestion({
      ...rest,
      pool: poolFor(skill, rest.code, rest.request.purpose, stepBackSkill),
      messages: messagesFor(language),
    }),
  // Looked up when called: the questions module imports this one, so a copied value could be
  // missing if the decimals pack loads first.
  seenKey: (prompt, answer) => seenKey(prompt, answer),
  answer: (q, raw) => engineAnswer(q as ChosenQuestion, raw),
};
