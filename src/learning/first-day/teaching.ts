/**
 * FD2: same-session support using FD1 and the existing Grade 6 fraction lessons.
 * Synthetic/isolated preview only; never opens a persistent teaching journey, awards
 * mastery, changes curriculum eligibility, or writes to the database.
 */
import diagnostics from "../../../data/diagnostics/grade6_fractions.json";
import { generateDx, markDx, type DxQuestion } from "@/diagnosis/generators";
import { RETIRED_FORMS } from "@/diagnosis/retired-forms";
import { messagesFor } from "@/i18n";
import { seededRng } from "@/practice/numbers";
import { readIdeaContent } from "@/learning/idea-content";
import type { Idea } from "@/learning/fractions-ideas";
import { createFirstDayDiagnostic, publicQuestion, type Scope, type Skill } from "./diagnostic";

export const FD2_VERSION = "fd2-preview-1";
const LESSON: Record<Skill, Idea> = {
  "FR6-ADDSUB": "I3",
  "FR6-EQUIV": "I2",
  "FR6-COMPARE": "I1",
};
const FORMS = {
  "FR6-ADDSUB": ["add-sub", "add-concept", "add-story", "add-missing"],
  "FR6-EQUIV": ["equiv-missing", "equiv-choose", "equiv-story", "equiv-odd-one-out"],
  "FR6-COMPARE": ["compare-unit", "compare-symbol", "compare-story", "biggest-of-three"],
} as const;
const GUIDED_PER_ROUND = 2;
const CHECK_PER_ROUND = 2;
type Method = "A" | "B";
type Phase = "diagnostic" | "lesson" | "guided" | "check" | "complete";
type Question = { id: string; skill: Skill; form: string; fingerprint: string; content: DxQuestion };
type Observation = {
  id: string;
  method: Method;
  phase: "guided" | "check";
  form: string;
  correct: boolean;
  notSure: boolean;
};
type Outcome = "no-support-indicated" | "early-independent-success" | "needs-more-support" | "incomplete" | "question-pool-unavailable";

function makeQuestion(skill: Skill, form: string, seed: number, scope: Scope): DxQuestion {
  if (form in RETIRED_FORMS) throw new Error("Retired question form");
  const item = diagnostics.items.find((x) => x.skill === skill && x.generator === form);
  if (!item) throw new Error("Missing fraction question form");
  // Use the existing generator parameters, narrowed to numbers not used in the fixed A/B
  // lesson examples. Still provisional scope; no independent CAPS authorisation is claimed.
  const params = skill === "FR6-ADDSUB"
    ? { ...item.params, pairs: [[3,9],[5,10],[3,12],[4,12],[6,12]] }
    : skill === "FR6-EQUIV"
      ? { ...item.params, fractions: ["1/3","2/3","2/5","3/5","3/10"], maxMultiplier: 4 }
      : form === "compare-symbol" || form === "compare-story"
        ? { ...item.params, pairs: [[3,6],[3,9],[5,10],[4,12]] }
        : { ...item.params, denominators: [3,5,6,8,10,12] };
  return generateDx(form, params, seededRng(seed), messagesFor(scope.language));
}

/** One in-process synthetic session. Keep server accessors out of any client/HTTP adapter. */
export function createFirstDayTeaching(input: Scope) {
  const diagnostic = createFirstDayDiagnostic(input);
  const scope: Scope = { ...input, eligibleSkills: [...input.eligibleSkills], avoid: new Set(input.avoid) };
  const content = readIdeaContent();
  let phase: Phase = "diagnostic";
  let method: Method = "A";
  let skill: Skill | null = null;
  let lessonIndex = 0;
  let outcome: Outcome = "incomplete";
  let pending: Question | null = null;
  const seen = new Set(scope.avoid);
  const attempts: Observation[] = [];
  const completedLessons: Method[] = [];
  const lesson = () => content.ideas.find((x) => x.code === (skill ? LESSON[skill] : null));
  function finish(value: Outcome) {
    outcome = value;
    phase = "complete";
    pending = null;
  }
  function beginSupport() {
    if (phase !== "diagnostic") return false;
    const report = diagnostic.report();
    diagnostic.stop();
    for (const key of diagnostic.seenForServer()) seen.add(key);
    if (report.next.action !== "offer-support") {
      finish(report.answered ? "no-support-indicated" : "incomplete");
      return true;
    }
    skill = report.next.skill;
    if (!scope.eligibleSkills.includes(skill) || !lesson()) {
      finish("question-pool-unavailable");
      return true;
    }
    // Choose the skill's foundational explanation, not an unverified inferred root cause.
    // If FD1 points to equivalence, teach that prerequisite before returning to addition.
    phase = "lesson";
    return true;
  }
  function nextQuestion(): Question | null {
    if (phase === "diagnostic") return diagnostic.nextForServer();
    if ((phase !== "guided" && phase !== "check") || !skill) return null;
    if (pending) return pending;
    const forms = FORMS[skill];
    const mine = attempts.filter((a) => a.method === method && a.phase === phase);
    // Independent check uses two different forms, not the two guided forms in this round.
    const index = phase === "guided" ? mine.length : GUIDED_PER_ROUND + mine.length;
    const form = forms[index];
    if (!form) return null;
    for (let i = 0; i < 120; i++) {
      const q = makeQuestion(skill, form, scope.seed * 1009 + 900001 + attempts.length * 127 + i, scope);
      const fingerprint = JSON.stringify([q.prompt, q.answer]);
      if (seen.has(fingerprint) || seen.has(q.prompt + "|" + q.answer)) continue;
      pending = { id: "fd2-" + (attempts.length + 1), skill, form, fingerprint, content: q };
      seen.add(fingerprint);
      return pending;
    }
    finish("question-pool-unavailable");
    return null;
  }
  return {
    beginSupport,
    /** Server/test access only. Never serialise the full question to the learner. */
    nextForServer: nextQuestion,
    next() {
      if (phase === "lesson") {
        const l = lesson()!;
        const screen = l[method].screens[lessonIndex];
        return { type: "lesson" as const, method, idea: l.code, index: lessonIndex,
          total: l[method].screens.length, title: l.name[scope.language],
          text: screen.text[scope.language], picture: structuredClone(screen.picture) };
      }
      if (phase === "complete") return { type: "complete" as const };
      const q = nextQuestion();
      if (!q) return phase === "diagnostic"
        ? { type: "ready-for-support" as const }
        : { type: "complete" as const };
      return { type: "question" as const, phase, question: structuredClone(publicQuestion(q)),
        ...(phase === "guided" ? { hint: q.content.hint } : {}) };
    },
    advanceLesson(index: number) {
      if (phase !== "lesson" || index !== lessonIndex) return false;
      lessonIndex++;
      if (lessonIndex === lesson()![method].screens.length) {
        completedLessons.push(method);
        phase = "guided";
      }
      return true;
    },
    submit(id: string, raw: string | null) {
      if (phase === "diagnostic") return diagnostic.submit(id, raw);
      if ((phase !== "guided" && phase !== "check") || !pending || id !== pending.id)
        return { accepted: false as const, reason: "no-pending-question" };
      const q = pending;
      const mode = phase;
      const marked = raw === null ? null : markDx(q.content, raw);
      if (marked && !marked.ok) return { accepted: false as const, reason: "invalid-answer" };
      const correct = marked?.ok ? marked.correct : false;
      attempts.push({ id: q.id, phase: mode, method, form: q.form, correct, notSure: raw === null });
      pending = null;
      const round = attempts.filter((a) => a.method === method && a.phase === mode);
      if (mode === "guided" && round.length === GUIDED_PER_ROUND) phase = "check";
      if (mode === "check" && round.length === CHECK_PER_ROUND) {
        if (round.every((a) => a.correct)) finish("early-independent-success");
        else if (method === "A" && !round.every((a) => a.notSure)) {
          method = "B"; lessonIndex = 0; phase = "lesson";
        } else finish("needs-more-support");
      }
      // Never disclose marking during the independent check, including its final answer.
      return { accepted: true as const, ...(mode === "guided"
        ? { feedback: { correct, workedStep: q.content.workedStep } } : {}) };
    },
    stop() { diagnostic.stop(); if (phase !== "complete") finish("incomplete"); },
    report() {
      const stats = (mode: "guided" | "check", m: Method) => {
        const rows = attempts.filter((a) => a.phase === mode && a.method === m);
        return { answered: rows.length, right: rows.filter((a) => a.correct).length,
          notSure: rows.filter((a) => a.notSure).length, evidenceIds: rows.map((a) => a.id) };
      };
      return { version: FD2_VERSION, phase, outcome, diagnostic: diagnostic.report(),
        skill, idea: skill ? LESSON[skill] : null, lessonContentVersion: content.version,
        lessonContentStatus: content.status, completedLessons: [...completedLessons],
        rounds: (["A","B"] as const).map((m) => ({ method: m, guided: stats("guided",m), independent: stats("check",m) })),
        next: outcome === "early-independent-success" ? "recheck-on-another-day"
          : outcome === "no-support-indicated" ? "continue-observing"
            : outcome === "needs-more-support" ? "continue-targeted-support" : "resume-or-review",
        // A good first session is not durable mastery, causal teaching efficacy or retention.
        persistentMisconceptionConfirmed: false as const, masteryConfirmed: false as const,
        retentionConfirmed: false as const, releaseAllowed: false as const };
    },
  };
}
