/**
 * FD1: bounded, first-session Grade 6 fractions observation and support policy.
 * OFFLINE PREVIEW ONLY. No persistence, routes, curriculum activation, mastery or teaching
 * journey starts. Existing diagnosis and v4.3 policies remain unchanged.
 * All question content and marking come from the existing diagnostic pack.
 */
import diagnostics from "../../../data/diagnostics/grade6_fractions.json";
import { generateDx, isGeneratorKey, markDx, GENERATORS, type DxQuestion, type Misconception } from "@/diagnosis/generators";
import { RETIRED_FORMS } from "@/diagnosis/retired-forms";
import { messagesFor } from "@/i18n";
import { seededRng } from "@/practice/numbers";
import { MIX_UP_IDEAS, type Idea } from "@/learning/fractions-ideas";

export const FD_VERSION = "fd1-preview-1";
export const FD_SKILLS = ["FR6-ADDSUB", "FR6-EQUIV", "FR6-COMPARE"] as const;
export type Skill = (typeof FD_SKILLS)[number];
export const MAX_QUESTIONS = 8;
const MAX_PER_SKILL = 4;
const FORMS: Record<Skill, readonly string[]> = {
  "FR6-ADDSUB": ["add-sub", "add-concept", "add-story", "add-missing"],
  "FR6-EQUIV": ["equiv-missing", "equiv-choose", "equiv-story", "equiv-odd-one-out"],
  "FR6-COMPARE": ["compare-unit", "compare-symbol", "compare-story", "biggest-of-three"],
};
const DEFAULT_IDEA: Record<Skill, Idea> = {
  "FR6-ADDSUB": "I3", "FR6-EQUIV": "I2", "FR6-COMPARE": "I1",
};
export type Scope = {
  purpose: "isolated-preview";
  grade: 6;
  language: "en" | "af";
  /** Explicit caller-reviewed scope, NOT a live CAPS authorisation. */
  eligibleSkills: readonly Skill[];
  seed: number;
  /** Optional known same-language prompt/answer fingerprints. */
  avoid?: ReadonlySet<string>;
};
type Question = { id: string; skill: Skill; form: string; fingerprint: string; content: DxQuestion };
type Observation = {
  id: string; skill: Skill; form: string; fingerprint: string;
  correct: boolean; notSure: boolean; misconception: Misconception | null;
  typed: boolean; couldShow: readonly Misconception[];
};
export type Finding = {
  skill: Skill;
  status: "not-assessed" | "limited-evidence" | "early-success" | "check-further" | "support-suggested";
  answered: number; right: number; wrong: number; notSure: number;
  forms: number; possibleMixUp: Misconception | null;
  evidenceIds: string[];
  /** Teaching candidates, not established root causes or confirmed diagnoses. */
  supportIdeas: Idea[];
};
function findings(skills: readonly Skill[], history: readonly Observation[]): Finding[] {
  return skills.map(skill => {
    const rows = history.filter(x => x.skill === skill);
    const wrong = rows.filter(x => !x.correct && !x.notSure);
    const unsure = rows.filter(x => x.notSure);
    const right = rows.filter(x => x.correct);
    const trouble = rows.filter(x => !x.correct);
    const forms = new Set(rows.map(x => x.form)).size;
    const codes = [...new Set(wrong.flatMap(x => x.misconception ? [x.misconception] : []))];
    const patterns = codes.filter(code => {
      const hits = wrong.filter(x => x.misconception === code);
      return new Set(hits.map(x => x.form)).size >= 2
        && (hits.some(x => x.typed) ? hits.length >= 2 : hits.length >= 3)
        && !right.some(x => x.couldShow.includes(code));
    });
    const possibleMixUp = patterns.length === 1 && codes.length === 1 ? patterns[0] : null;
    const repeatedTrouble = new Set(trouble.map(x => x.form)).size >= 2;
    const status: Finding["status"] = rows.length === 0 ? "not-assessed"
      : possibleMixUp || repeatedTrouble ? "support-suggested"
      : trouble.length ? "check-further"
      : forms >= 2 ? "early-success" : "limited-evidence";
    const ideas = possibleMixUp
      ? [...MIX_UP_IDEAS[possibleMixUp].main, ...MIX_UP_IDEAS[possibleMixUp].also]
      : [DEFAULT_IDEA[skill]];
    return { skill, status, answered: rows.length, right: right.length, wrong: wrong.length,
      notSure: unsure.length, forms, possibleMixUp, evidenceIds: rows.map(x => x.id),
      supportIdeas: trouble.length ? [...new Set(ideas)] : [] };
  });
}
function validateScope(scope: Scope) {
  if (scope.purpose !== "isolated-preview" || scope.grade !== 6 || !["en","af"].includes(scope.language)
      || !Number.isSafeInteger(scope.seed) || scope.seed < 0 || scope.seed > 1_000_000
      || !Array.isArray(scope.eligibleSkills) || !scope.eligibleSkills.length
      || scope.eligibleSkills.some(s => !FD_SKILLS.includes(s))
      || new Set(scope.eligibleSkills).size !== scope.eligibleSkills.length)
    throw new Error("FD1 requires an explicit isolated Grade 6 pilot scope.");
}
/** Conservative fingerprint: existing prompt/answer convention plus same-language history. */
function fingerprint(q: DxQuestion) {
  return JSON.stringify([q.prompt, q.answer]);
}
function choose(scope: Scope, history: readonly Observation[], skill: Skill): Question | null {
  const mine = history.filter(x => x.skill === skill);
  const seen = new Set(history.map(x => x.fingerprint));
  const suspect = [...mine].reverse().find(x => x.misconception)?.misconception;
  const used = (f: string) => mine.filter(x => x.form === f).length;
  // Prefer an unasked structure; among unused structures, investigate the observed wrong pattern.
  const forms = [...FORMS[skill]].sort((a,b) => used(a)-used(b)
    || Number(!!suspect && isGeneratorKey(b) && GENERATORS[b].reveals.includes(suspect as never))
      - Number(!!suspect && isGeneratorKey(a) && GENERATORS[a].reveals.includes(suspect as never)));
  for (const form of forms) {
    if (form in RETIRED_FORMS || !isGeneratorKey(form)) continue;
    const item = diagnostics.items.find(x => x.skill === skill && x.generator === form);
    if (!item) continue;
    for (let i=0;i<120;i++) {
      const q = generateDx(form, item.params, seededRng(scope.seed * 1009 + history.length * 127 + i), messagesFor(scope.language));
      const key = fingerprint(q);
      if (seen.has(key) || scope.avoid?.has(key) || scope.avoid?.has(q.prompt+"|"+q.answer)) continue;
      if (suspect && GENERATORS[form].reveals.includes(suspect as never)
          && !Object.values(q.wrong).includes(suspect)) continue;
      return { id: "fd1-"+(history.length+1), skill, form, fingerprint: key, content: q };
    }
  }
  return null;
}
function skillOrder(scope: Scope, history: readonly Observation[]): Skill[] {
  const baselineOrder: readonly Skill[] = ["FR6-ADDSUB", "FR6-COMPARE", "FR6-EQUIV"];
  const eligible = baselineOrder.filter(s => scope.eligibleSkills.includes(s));
  const summary = findings(eligible, history);
  const last = history.at(-1);
  // Probe the prerequisite after a wrong addition answer, but only if in explicitly eligible scope.
  const prereq = last?.skill === "FR6-ADDSUB" && !last.correct &&
    eligible.includes("FR6-EQUIV") && !history.some(x => x.skill === "FR6-EQUIV") ? "FR6-EQUIV" : null;
  const rank = (f: Finding) => f.skill === prereq ? -1 : f.answered === 0 ? 0
    : f.status === "check-further" ? 1
    : f.status === "limited-evidence" ? 2
    : f.status === "support-suggested" && !f.possibleMixUp && f.answered < 3 ? 3 : 9;
  return summary.filter(f => f.answered < MAX_PER_SKILL && rank(f) < 9)
    .sort((a,b) => rank(a)-rank(b) || a.answered-b.answered).map(f => f.skill);
}
/** Only this explicit projection is safe to send to a client. No answer, key, hint or prediction. */
export function publicQuestion(q: Question) {
  const c = q.content;
  return { id:q.id, skill:q.skill, prompt:c.prompt, type:c.type, visual:c.visual,
    ...(c.type === "multiple_choice" ? {choices:c.choices.map(x => ({key:x.key,label:x.label}))} : {}),
    ...(c.type === "fraction" ? {allowWhole:c.allowWhole} : {}) };
}
/** Server-side/in-process only. No request handlers or real learner data in FD1. */
export function createFirstDayDiagnostic(input: Scope) {
  validateScope(input);
  const scope: Scope = { ...input, eligibleSkills: [...input.eligibleSkills], avoid: new Set(input.avoid) };
  const history: Observation[] = [];
  const exposed = new Set<string>();
  let pending: Question | null = null;
  let stopped = false;
  function nextForServer(): Question | null {
    if (stopped || history.length >= MAX_QUESTIONS) return null;
    if (pending) return pending;
    // Three consecutive explicit uncertainty answers: stop probing and offer support.
    if (history.length >= 3 && history.slice(-3).every(x => x.notSure)) return null;
    for (const skill of skillOrder(scope, history)) {
      const q = choose(scope, history, skill);
      if (q) { pending = q; exposed.add(q.fingerprint); return q; }
    }
    return null;
  }
  return {
    /** Test/adapter access only; never serialise this object to the child. */
    nextForServer,
    next() { const q = nextForServer(); return q ? publicQuestion(q) : null; },
    submit(id: string, raw: string | null) {
      if (stopped || !pending || id !== pending.id) return { accepted:false as const, reason:"no-pending-question" };
      const q = pending;
      const marked = raw === null ? null : markDx(q.content, raw);
      if (marked && !marked.ok) return { accepted:false as const, reason:"invalid-answer" };
      history.push({ id:q.id, skill:q.skill, form:q.form, fingerprint:q.fingerprint,
        correct:marked?.ok ? marked.correct : false, notSure:raw === null,
        misconception:marked?.ok ? marked.misconception : null,
        typed:q.content.type !== "multiple_choice",
        couldShow:Object.values(q.content.wrong).filter((v): v is Misconception => !!v) });
      pending = null;
      return { accepted:true as const }; // No feedback during diagnostic.
    },
    stop() { stopped = true; pending = null; },
    /** Internal adapter only: includes a displayed but unanswered question. */
    seenForServer() { return new Set(exposed); },
    report() {
      const results = findings(scope.eligibleSkills, history);
      const recommended = results.filter(f => f.status === "support-suggested" || f.status === "check-further")
        .sort((a,b) => Number(b.status==="support-suggested")-Number(a.status==="support-suggested")
          || Number(b.skill==="FR6-EQUIV")-Number(a.skill==="FR6-EQUIV"));
      return { version:FD_VERSION, scope:"isolated-preview" as const, grade:6 as const,
        language:scope.language, answered:history.length, findings:results,
        assessedSkills:results.filter(f=>f.answered>0).length,
        next:recommended.length ? { action:"offer-support" as const, skill:recommended[0].skill,
          ideas:recommended[0].supportIdeas, evidenceIds:recommended[0].evidenceIds } :
          { action:"continue-observing" as const },
        // These fields are deliberately immutable; FD1 cannot issue long-term claims.
        persistentMisconceptionConfirmed:false as const, masteryConfirmed:false as const,
        retentionConfirmed:false as const, releaseAllowed:false as const };
    }
  };
}
