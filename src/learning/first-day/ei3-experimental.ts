/**
 * EI3 experimental candidate: separate from the frozen first-day engine.
 * Hypothesis selection is heuristic, not validated cognitive inference.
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

export const FD_VERSION = "ei3-experimental-1";
export const FD_SKILLS = ["FR6-ADDSUB", "FR6-EQUIV", "FR6-COMPARE"] as const;
export type Skill = (typeof FD_SKILLS)[number];
export const MAX_QUESTIONS = 8;
const MAX_PER_SKILL = 5;
const TARGET: Record<Skill, Misconception> = {"FR6-ADDSUB":"ADDS_TOPS_AND_BOTTOMS","FR6-EQUIV":"EQUIV_ADDS_SAME_NUMBER","FR6-COMPARE":"WHOLE_NUMBER_THINKING"};
const FORMS: Record<Skill, readonly string[]> = {
  "FR6-ADDSUB": ["add-sub", "add-story", "add-missing", "add-estimate", "difference-story", "add-concept"],
  "FR6-EQUIV": ["equiv-missing", "equiv-story", "equiv-choose", "equiv-odd-one-out", "claim"],
  "FR6-COMPARE": ["compare-unit", "compare-symbol", "order-fractions", "compare-story", "biggest-of-three", "compare-related", "claim"],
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
  budget: 8 | 12;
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
  hypotheses: {code: string; supporting: number; contradicting: number; distinctForms: number; typedHits: number}[];
  assistance: "none" | "investigate" | "reassure-or-check" | "targeted-support";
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
    // Explicit competing mathematical hypotheses. Counts are observations, NOT probabilities.
    const hypotheses = [...new Set([TARGET[skill], ...codes])].map(code => {
      const hits=wrong.filter(x=>x.misconception===code);
      return {code,supporting:hits.length,contradicting:right.filter(x=>x.couldShow.includes(code)).length,
        distinctForms:new Set(hits.map(x=>x.form)).size,typedHits:hits.filter(x=>x.typed).length};
    });
    // Do not relax the old gates. Stronger protection against guessed typed+tap pairs:
    // two typed hits across forms, or at least three matches incl. a typed hit; for
    // all-tap patterns require four distinct forms. No ignoring sensitive correct answers.
    const patterns=hypotheses.filter(h=>h.distinctForms>=2&&h.contradicting===0&&
      (h.typedHits>=2||(h.typedHits>=1&&h.supporting>=3)||(h.typedHits===0&&h.distinctForms>=4)));
    const possibleMixUp=patterns.length===1&&codes.length===1?patterns[0].code as Misconception:null;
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
      supportIdeas: trouble.length ? [...new Set(ideas)] : [], hypotheses,
      assistance: possibleMixUp || (wrong.length>=2&&new Set(wrong.map(x=>x.form)).size>=2) ? "targeted-support"
        : trouble.length && wrong.length===0 ? "reassure-or-check"
        : trouble.length ? "investigate" : "none" };
  });
}
function validateScope(scope: Scope) {
  if (scope.purpose !== "isolated-preview" || scope.grade !== 6 || !["en","af"].includes(scope.language)
      || ![8,12].includes(scope.budget)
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
  const suspects = [...new Set(mine.flatMap(x=>x.misconception?[x.misconception]:[]))];
  const target=suspects.length===1?suspects[0]:TARGET[skill];
  const used=(f:string)=>mine.filter(x=>x.form===f).length;
  const matched=mine.filter(x=>x.misconception===target);
  const contradictions=mine.filter(x=>x.correct&&x.couldShow.includes(target));
  // A question can be sensitive to a hypothesis or a contrast (no coded prediction).
  // Do not equate a contrast with proof of the rival; record only what was actually asked.
  const candidates:{q:DxQuestion;form:string;key:string;score:number}[]=[];
  const forms=mine.length===0?[FORMS[skill][0]]:FORMS[skill];
  for(const form of forms){
    if(form in RETIRED_FORMS||!isGeneratorKey(form))continue;
    const item=diagnostics.items.find(x=>x.skill===skill&&x.generator===form);
    if(!item)continue;
    for(let i=0;i<16;i++){
      const q=generateDx(form,item.params,seededRng(scope.seed*1009+history.length*127+i+forms.indexOf(form)*311),messagesFor(scope.language));
      const key=fingerprint(q);
      if(seen.has(key)||scope.avoid?.has(key)||scope.avoid?.has(q.prompt+"|"+q.answer))continue;
      const predicted=Object.values(q.wrong);
      const sensitive=predicted.includes(target);
      const typed=q.type!=="multiple_choice";
      const knownTrouble=mine.some(x=>!x.correct);
      // First question is selected for a unique actual prediction, not generator metadata.
      // Later, prefer unused structures that can test the leading hypothesis, distinguish
      // rival predictions, or provide a contrast after repeated matches.
      let score=(used(form)===0?8:0)-used(form)*4;
      score+=sensitive?(knownTrouble?12:6):0;
      if(knownTrouble&&sensitive&&typed&&matched.filter(x=>x.typed).length<2)score+=5;
      if(sensitive&&suspects.length>1)score+=suspects.filter(c=>predicted.includes(c)).length*2;
      if(matched.length>=2&&contradictions.length===0&&!sensitive&&used(form)===0)score+=5;
      if(!knownTrouble&&mine.length>0&&item.category==="application")score+=3;
      candidates.push({q,form,key,score});
    }
  }
  candidates.sort((x,y)=>y.score-x.score);
  const best=candidates[0];
  if(best)return {id:"fd1-"+(history.length+1),skill,form:best.form,fingerprint:best.key,content:best.q};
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
  const rank = (f: Finding) => {
    if(f.skill===prereq)return -2;
    if(f.answered===0)return -1;
    if(f.possibleMixUp)return 99;
    if(f.status==="early-success")return 99;
    if(f.status==="limited-evidence")return 3;
    if(f.status==="check-further"||f.status==="support-suggested"){
      // Give the unresolved suspected pattern priority over a third generic question.
      const strongest=Math.max(0,...f.hypotheses.map(h=>h.supporting));
      return strongest>=1?0:f.wrong>=1?1:2;
    }
    return 99;
  };
  return summary.filter(f=>f.answered<Math.min(MAX_PER_SKILL,scope.budget===8?4:5)&&rank(f)<99)
    .sort((a,b)=>rank(a)-rank(b)||a.answered-b.answered).map(f=>f.skill);
}
/** Only this explicit projection is safe to send to a client. No answer, key, hint or prediction. */
export function publicQuestion(q: Question) {
  const c = q.content;
  return { id:q.id, skill:q.skill, prompt:c.prompt, type:c.type, visual:c.visual,
    ...(c.type === "multiple_choice" ? {choices:c.choices.map(x => ({key:x.key,label:x.label}))} : {}),
    ...(c.type === "fraction" ? {allowWhole:c.allowWhole} : {}) };
}
/** Server-side/in-process only. No request handlers or real learner data in FD1. */
export function createExperimentalDiagnostic(input: Scope) {
  validateScope(input);
  const scope: Scope = { ...input, eligibleSkills: [...input.eligibleSkills], avoid: new Set(input.avoid) };
  const history: Observation[] = [];
  const exposed = new Set<string>();
  let pending: Question | null = null;
  let stopped = false;
  function nextForServer(): Question | null {
    if (stopped || history.length >= scope.budget) return null;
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
          || Number(!!b.possibleMixUp)-Number(!!a.possibleMixUp)
          || Number(b.assistance==="targeted-support")-Number(a.assistance==="targeted-support")
          || b.wrong-a.wrong
          || Number(b.skill==="FR6-EQUIV")-Number(a.skill==="FR6-EQUIV"));
      return { version:FD_VERSION, scope:"isolated-preview" as const, grade:6 as const,
        language:scope.language, answered:history.length, findings:results,
        assessedSkills:results.filter(f=>f.answered>0).length,
        investigationComplete: history.length>=scope.budget || skillOrder(scope,history).length===0 || (history.length>=3&&history.slice(-3).every(x=>x.notSure)),
        alternativeExplanations: ["guessing","careless-slip","reading-or-notation","uncertainty","missing-prerequisite"] as const,
        next:recommended.length ? { action:"offer-support" as const, skill:recommended[0].skill,
          ideas:recommended[0].supportIdeas, evidenceIds:recommended[0].evidenceIds } :
          { action:"continue-observing" as const },
        // These fields are deliberately immutable; FD1 cannot issue long-term claims.
        persistentMisconceptionConfirmed:false as const, masteryConfirmed:false as const,
        retentionConfirmed:false as const, releaseAllowed:false as const };
    }
  };
}
