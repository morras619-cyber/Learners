/**
 * A SKILL-GAP subject pack from a check-up content file (data/diagnostics/*.json): the shared
 * helper for the demonstration packs D1, D2 and D3. Each pack is a thin config (its file, its
 * key, its transfer tags); this helper gives it the same rules as the Grade 6 fractions pack's
 * skill-gap journeys (grade6-fractions.ts), and nothing more:
 *
 *   - SKILL-GAP BASIS ONLY (decision 268): a journey starts for a gap the check-up demonstrated,
 *     never for a mix-up. Every mix-up code is blocked, and the helper adds no mix-ups.
 *   - Engine v4.4 or later only, so only where RETEACH_V44 (or TEACHING_V45) is on, which is the
 *     default everywhere (store.ts refuses a skill gap under v4.3, kept only behind the switches).
 *   - A skill is taught only if it has a check kind, a story ("application") kind, at least
 *     minForms forms, and BOTH lessons (explanation 1 is A, 2 is B, a different way): without
 *     B the journey would stall at "another way".
 *   - The step back goes to a linked earlier skill only if it has questions AND both lessons
 *     (a second step back is explanation 2: never the same lesson a third time). Otherwise there
 *     is no step back: the journey goes A, B, then tells the parent.
 *   - Transfer (decisions 270 and 273): only kinds TAGGED as a genuinely new mathematical
 *     application, which the journey's own teaching and checks never use. None: the transfer
 *     check is "not available yet", never "shown".
 *   - A TYPED QUESTION IN EVERY CHECK (review B3): most kinds are 2 to 4 choice taps, so a child
 *     who only guessed could reach "can do it alone". Where the skill has a typed (numeric) kind,
 *     a "new" after-lesson, check or later-check question is typed whenever the last one of that
 *     purpose in this sitting was not (so the first of each sitting, and at least every other
 *     one; after-lesson questions since review N1, so guessing cannot make "the explanation
 *     worked" either). When no fresh typed question is left, the question is any fresh kind of
 *     the skill (never a repeat): chooseQuestion's own rules, stated in a test. The
 *     engine's thresholds and scoring are unchanged: only the choice of question is.
 */
import type { CheckKinds, PackQuestionKind, SubjectPack } from "@/learning/engine/pack";
import { ENGINE_RULES, ENGINE_RULES_V44 } from "@/learning/engine/rules";
import { ENGINE_RULES_V45 } from "@/learning/engine/same-day-rules";
import type { Purpose } from "@/learning/engine/types";
import { generateAny, isAnyGeneratorKey } from "@/diagnosis/registry";
import { seededRng } from "@/practice/numbers";
import { isRetiredForm } from "@/diagnosis/retired-forms";
import { messagesFor } from "@/i18n";
import {
  chooseQuestion,
  engineAnswer,
  seenKey,
  type ChosenQuestion,
} from "./grade6-fractions-questions";

/** The parts of a check-up content file a skill-gap pack reads. */
export type PackFile = {
  skills: readonly { code: string; kind: string; earlier: readonly string[] }[];
  items: readonly {
    skill: string;
    category: string;
    generator: string;
    params: Record<string, unknown>;
  }[];
  lessons: readonly { skill: string; language: string; explanation: number }[];
};

export type SkillGapConfig = {
  key: string;
  label: string;
  grades: number[];
  poolVersion: string;
  file: PackFile;
  /** Kinds tagged for the transfer check, per skill, each with the reason it is a new
   * application (DRAFT, for teacher review). */
  transferTags: Readonly<Record<string, readonly { form: string; note: string }[]>>;
};

// The check-up already shows the gap, so the engine asks no entry questions (as fractions).
const RULES_V43 = { ...ENGINE_RULES, entryQuestions: 0 };
const RULES_V44 = { ...ENGINE_RULES_V44, entryQuestions: 0 };
const RULES_V45 = { ...ENGINE_RULES_V45, entryQuestions: 0 };

export type SkillGapPack = SubjectPack & {
  /** Why a skill-gap journey for this skill cannot start, or null. */
  skillGapBlocked(skillKey: string): string | null;
  /** The skill's teaching and check kinds (its own, minus the transfer tags). */
  gapKinds(skillKey: string): CheckKinds;
  /** Every kind of a skill (for step backs). */
  skillKinds(skillKey: string): CheckKinds;
  /** The skills this pack teaches. */
  skills: readonly string[];
};

export function skillGapPack(c: SkillGapConfig): SkillGapPack {
  const { file } = c;
  const hasLessons = (skill: string) =>
    [1, 2].every((e) =>
      file.lessons.some((l) => l.skill === skill && l.language === "en" && l.explanation === e),
    );

  function skillKinds(skillKey: string): CheckKinds {
    const kinds: PackQuestionKind[] = [];
    for (const it of file.items) {
      if (it.skill !== skillKey || !isAnyGeneratorKey(it.generator) || isRetiredForm(it.generator))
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
    return {
      kinds,
      weakOnly: false,
      application: kinds.filter((k) => k.category === "application"),
    };
  }

  const tagged = (skillKey: string) => new Set((c.transferTags[skillKey] ?? []).map((t) => t.form));

  function gapKinds(skillKey: string): CheckKinds {
    const k = skillKinds(skillKey);
    const t = tagged(skillKey);
    return {
      ...k,
      kinds: k.kinds.filter((x) => !t.has(x.form)),
      application: k.application.filter((x) => !t.has(x.form)),
    };
  }

  function transferKinds(skillKey: string): CheckKinds {
    const base = gapKinds(skillKey);
    const used = new Set([...base.kinds, ...base.application].map((k) => k.form));
    const t = tagged(skillKey);
    const kinds = skillKinds(skillKey).kinds.filter((k) => t.has(k.form) && !used.has(k.form));
    return { kinds, weakOnly: false, application: [] };
  }

  const targets = file.skills.filter((s) => s.kind === "target").map((s) => s.code);
  const TARGETS = new Set(targets);

  function skillGapBlocked(skillKey: string): string | null {
    if (!TARGETS.has(skillKey)) return `${skillKey} is not a skill of ${c.key}.`;
    const k = gapKinds(skillKey);
    if (!k.kinds.length) return `No check question for ${skillKey} yet.`;
    if (!k.application.length) return `No story question for ${skillKey} yet.`;
    const forms = new Set([...k.kinds, ...k.application].map((x) => x.form)).size;
    if (forms < ENGINE_RULES.verify.minForms)
      return `Only ${forms} question form for ${skillKey}: "can do it alone" needs ${ENGINE_RULES.verify.minForms}.`;
    if (!hasLessons(skillKey))
      return `${skillKey} needs both lessons (explanation 1 and a different explanation 2).`;
    return null;
  }

  function earlierSkill(skillKey: string, prefer?: string | null): string | null {
    const skill = file.skills.find((s) => s.code === skillKey);
    const linked = (skill?.earlier ?? []).filter(
      (e) => skillKinds(e).kinds.length > 0 && hasLessons(e),
    );
    if (prefer && linked.includes(prefer)) return prefer;
    return linked[0] ?? null;
  }

  function poolFor(
    skill: string | undefined,
    purpose: Purpose,
    stepBackSkill: string | null | undefined,
  ): CheckKinds {
    if (purpose === "earlier-check") {
      if (!stepBackSkill) throw new Error("an earlier-skill question needs the earlier skill");
      return skillKinds(stepBackSkill);
    }
    if (!skill) throw new Error("a skill-gap question needs the journey's skill");
    return purpose === "transfer" ? transferKinds(skill) : gapKinds(skill);
  }

  /** Whether a kind's answer is typed (a numeric question), not tapped. Fixed per kind. */
  const typed = new Map<string, boolean>();
  function isTyped(form: string): boolean {
    let v = typed.get(form);
    if (v === undefined) {
      const it = file.items.find((i) => i.generator === form);
      v =
        !!it &&
        isAnyGeneratorKey(form) &&
        generateAny(form, it.params, seededRng(1), messagesFor("en")).type === "numeric";
      typed.set(form, v);
    }
    return v;
  }
  // The questions alone after a lesson ("did the explanation work?") too (review N1): the
  // choice of question only; "worked" still needs the same 3 of 4 right.
  const EVIDENCE: readonly Purpose[] = ["after-explain", "check", "later-check"];

  return {
    key: c.key,
    label: c.label,
    grades: c.grades,
    poolVersion: c.poolVersion,
    rules: RULES_V43,
    draftRules: RULES_V44,
    sameDayRules: RULES_V45,
    ruleVersions: [RULES_V43, RULES_V44, RULES_V45],
    skills: targets,
    skillGapBlocked,
    gapKinds,
    skillKinds,
    earlierSkill,
    covers: (skillKey) => TARGETS.has(skillKey),
    checkKinds: (skillKey) => gapKinds(skillKey),
    transferKinds: (skillKey) => transferKinds(skillKey),
    blocked: (skillKey, code) =>
      code === null
        ? skillGapBlocked(skillKey)
        : `${c.key} teaches skill gaps only: no mix-up (${code}) is taught by this pack.`,
    choose: ({ language, skill, stepBackSkill, ...rest }) => {
      if (rest.code !== null) throw new Error(`${c.key} has no mix-up journeys`);
      const { purpose, kind } = rest.request;
      const input = {
        ...rest,
        pool: poolFor(skill, purpose, stepBackSkill),
        messages: messagesFor(language),
        items: file.items,
      };
      if (EVIDENCE.includes(purpose) && kind === "new") {
        const kinds = input.pool.kinds.filter((k) => isTyped(k.form));
        const last = [...rest.asked].reverse().find((a) => a.purpose === purpose);
        if (kinds.length && !(last && isTyped(last.form))) {
          try {
            return chooseQuestion({ ...input, pool: { ...input.pool, kinds } });
          } catch {
            // No fresh typed question left: any kind of the skill (never a repeat).
          }
        }
      }
      return chooseQuestion(input);
    },
    seenKey: (prompt: string, answer: string) => seenKey(prompt, answer),
    answer: (q, raw) => engineAnswer(q as ChosenQuestion, raw),
  };
}
