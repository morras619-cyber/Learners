/**
 * A SKILL-GAP subject pack from a check-up content file (data/diagnostics/*.json): the shared
 * helper for the demonstration packs D1, D2 and D3. Each pack is a thin config (its file, its
 * key, its transfer tags); this helper gives it the same rules as the Grade 6 fractions pack's
 * skill-gap journeys (grade6-fractions.ts), and nothing more:
 *
 *   - SKILL-GAP BASIS ONLY (decision 268): a journey starts for a gap the check-up demonstrated,
 *     never for a mix-up. Every mix-up code is blocked, and the helper adds no mix-ups.
 *   - Engine v4.4 only, so only where draft content is allowed and RETEACH_V44 is on (store.ts
 *     refuses a skill gap under v4.3, which is what production uses).
 *   - A skill is taught only if it has a check kind, a story ("application") kind, at least
 *     minForms forms, and BOTH lessons (explanation 1 is A, 2 is B, a different way): without
 *     B the journey would stall at "another way".
 *   - The step back goes to a linked earlier skill only if it has questions AND both lessons
 *     (a second step back is explanation 2: never the same lesson a third time). Otherwise there
 *     is no step back: the journey goes A, B, then tells the parent.
 *   - Transfer (decisions 270 and 273): only kinds TAGGED as a genuinely new mathematical
 *     application, which the journey's own teaching and checks never use. None: the transfer
 *     check is "not available yet", never "shown".
 */
import type { CheckKinds, PackQuestionKind, SubjectPack } from "@/learning/engine/pack";
import { ENGINE_RULES, ENGINE_RULES_V44 } from "@/learning/engine/rules";
import type { Purpose } from "@/learning/engine/types";
import { isAnyGeneratorKey } from "@/diagnosis/registry";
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

  return {
    key: c.key,
    label: c.label,
    grades: c.grades,
    poolVersion: c.poolVersion,
    rules: RULES_V43,
    draftRules: RULES_V44,
    ruleVersions: [RULES_V43, RULES_V44],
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
      return chooseQuestion({
        ...rest,
        pool: poolFor(skill, rest.request.purpose, stepBackSkill),
        messages: messagesFor(language),
        items: file.items,
      });
    },
    seenKey: (prompt: string, answer: string) => seenKey(prompt, answer),
    answer: (q, raw) => engineAnswer(q as ChosenQuestion, raw),
  };
}
