/**
 * PHASE 3: the runner. The calendar is the FROZEN one, unchanged (dx/run.ts runCalendar): the
 * same questions, marking and Learning Brain, and the same learner. Only the confirmation step
 * after each day changes, through three choices:
 *   - the question bank (frozen, or phase 3's),
 *   - the judge (frozen per-question, or pattern), chosen per mix-up,
 *   - the rules' numbers (frozen DX_MODEL by default).
 * With the frozen bank and the frozen judge this reproduces the frozen system exactly (tested).
 * Simulation only.
 */
import { misconceptionFindings, type EvidenceAttempt } from "@/diagnosis/evidence";
import { CALENDAR, type LoggedAnswer } from "../sut/fractions";
import { formatOf, type Calendar, type DayView, type DxRun } from "../dx/run";
import {
  DX_MODEL,
  markProbe,
  newCodeState,
  observe,
  shouldInvestigate,
  type CalendarObservation,
  type CodeState,
  type DxRules,
} from "../dx/system/model";
import { answer3 } from "./learner/reader3";
import {
  chooseNext,
  reachable,
  verdict,
  weights,
  type AdaptiveRules,
  type Answered,
} from "./system/adaptive";
import { patternGuessChance, guessProfile } from "./system/guessing";
import {
  readPattern,
  type ErrorPattern,
  type PatternRules,
  type SkillAnswer,
} from "./system/patterns";

/** A question with this many words or more counts as wordy (the simulated learner's own
 * threshold for wording trouble; the system side uses the same plain word count). */
const WORDY_FROM = 10;
const wordCount = (prompt: string) => prompt.split(/\s+/).filter((w) => /[A-Za-z]/.test(w)).length;
/** Patterns on which `pauseOnPattern` (measurement only) stops opening mix-ups. */
const PAUSE_PATTERNS = new Set(["varied wrong answers", "mostly not sure"]);
import { judge3, recheck3, type Judge } from "./system/model3";
import {
  BANK_FROZEN,
  SHARED_EVIDENCE,
  questionsFor,
  type Bank,
  type Question,
} from "./system/questions";

export type Options3 = {
  bank?: Bank;
  /** Which judge each mix-up uses (default: frozen for all). */
  judgeFor?: (code: string) => Judge;
  rules?: DxRules;
  /** Phase 3 priority 2: adaptive follow-up (one question at a time, evidence pooled across
   * rounds and days). Absent: fixed rounds, as frozen. */
  adaptive?: AdaptiveRules;
  /** Priority 4 investigation: the pattern reader's numbers (default PATTERN_RULES). */
  patternRules?: PatternRules;
  /** Priority 5 INVESTIGATION (simulation only, not proposed): open a mix-up when the WEIGHED
   * practice matches reach a threshold, instead of the frozen rule (one typed match, or taps on
   * two kinds of question). Adaptive follow-up only. */
  openRule?: OpenRule;
};

/** How much one practice match is worth (a likelihood ratio: how many times more often a child
 * who holds the mix-up gives that answer than a child who does not), by format and by whether
 * the child has said "not sure" before (children who never do are more often guessers). */
export type OpenRule = {
  weights: Record<"seen not sure" | "never not sure", Record<MatchFormat, number>>;
  /** Open when the product of the weights of distinct matching questions reaches this. */
  threshold: number;
};
export type MatchFormat = "typed" | "yesno" | "tap-2" | "tap-3" | "tap-4";
export function matchFormat(a: LoggedAnswer): MatchFormat {
  const f = formatOf(a);
  if (f !== "tap") return f;
  const n = (JSON.parse(a.questionKey) as unknown[])[2] as unknown[] | null;
  return n && n.length <= 2 ? "tap-2" : n && n.length === 3 ? "tap-3" : "tap-4";
}

const DAYS = CALENDAR.map((c) => c.day);
const RETEST_DAYS = new Set(CALENDAR.filter((c) => c.activity === "retest").map((c) => c.day));
/** Days with guided practice: help after a wrong answer. */
const HELP_DAYS = new Set(CALENDAR.filter((c) => c.activity === "guided").map((c) => c.day));

function attempts(answers: LoggedAnswer[]): EvidenceAttempt[] {
  return answers
    .filter((a) => a.activity !== "guided")
    .map((a) => ({
      skillCode: a.skill,
      itemId: a.itemId,
      category: a.category,
      correct: a.correct,
      notSure: a.notSure,
      misconception: a.misconception,
      couldShow: a.couldShow,
      multipleChoice: a.multipleChoice,
      at: a.at,
    }));
}
const likelyCodes = (xs: { code: string; status: string }[]) =>
  [...new Set(xs.filter((x) => x.status === "likely").map((x) => x.code))].sort();

function hashOf(...parts: (string | number)[]): number {
  let h = 2166136261;
  for (const ch of parts.join("#")) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

/** One entry in the append-only record of a mix-up's conclusions (founder, 10 December 2026:
 * a later re-check must never overwrite the reasoning available when a conclusion was drawn). */
export type ConclusionRecord = {
  day: number;
  event:
    | "concluded likely"
    | "kept on re-check"
    | "no longer seen on re-check"
    | "unclear on re-check"
    | "not supported";
  before: string;
  after: string;
  /** Re-check reason (after help, re-check day), when there is one. */
  reason?: string;
  /** The evidence at that moment: answers by kind (counted, never the answers themselves). */
  evidence: { predicted: number; right: number; otherWrong: number; notSure: number };
  hits?: string[];
  chance?: number;
  twins?: string[];
  rivals?: string[];
  /** The alternative explanations as they stood at that moment (a copy). */
  alternatives: CodeState["alternatives"];
};
export type DxRun3 = DxRun & {
  history?: Record<string, ConclusionRecord[]>;
  /** Priority 4 investigation: the pattern of answers on each skill, each day (before that day's
   * confirmation questions). Read only by the evaluation, and by `pauseOnPattern` if switched on. */
  patterns?: Record<number, Record<string, ErrorPattern>>;
};

export function diagnose3(cal: Calendar, opts: Options3 = {}): DxRun3 {
  if (opts.adaptive) return diagnoseAdaptive(cal, opts, opts.adaptive);
  const { profile, traits, seed, system, forks } = cal;
  const bank = opts.bank ?? BANK_FROZEN;
  const judgeFor = opts.judgeFor ?? (() => "frozen");
  const rules = opts.rules ?? DX_MODEL;
  const all = system.skills.flatMap((s) => s.answers);
  const helped = new Set(system.skills.filter((s) => s.helpTries.length).map((s) => s.skill));
  const codes: Record<string, CodeState> = {};
  const state = (c: string) => (codes[c] ??= newCodeState(c));
  const days: DayView[] = [];

  for (const day of DAYS) {
    const fork = forks.get(day)!;
    const today = all.filter((a) => a.day === day);
    const byCode = new Map<string, CalendarObservation[]>();
    for (const a of today) {
      if (!a.misconception || a.activity === "guided" || a.familiar) continue;
      const list = byCode.get(a.misconception) ?? [];
      list.push({ day, itemId: a.itemId, format: formatOf(a), familiar: a.familiar });
      byCode.set(a.misconception, list);
    }
    for (const [code, obs] of byCode) observe(state(code), obs);

    let asked = 0;
    for (const s of Object.values(codes)) {
      const hasQuestions = code3Has(bank, s.code);
      const how = judgeFor(s.code);
      const ask = () => {
        const qs = questionsFor(
          bank,
          s.code,
          hashOf(seed, profile.id, s.code, day, s.rounds, s.probes.length),
        );
        asked += qs.length;
        const copy = fork.fork();
        const results = qs.map((q) => {
          const r = answer3(copy, q.view, {
            skill: q.skill,
            category: q.category,
            day,
            activity: "independent",
            hint: false,
            attempt: 0,
          });
          return markProbe(q, r.raw, day);
        });
        return { qs, results };
      };
      if (s.outcome === "likely" && hasQuestions) {
        const skill = questionsFor(bank, s.code, 0)[0].skill;
        const afterHelp = day === 1 && helped.has(skill);
        if (afterHelp || RETEST_DAYS.has(day)) {
          const { qs, results } = ask();
          recheck3(
            s,
            qs,
            results,
            day,
            afterHelp ? "after help on this skill" : "re-check day",
            rules,
            how,
          );
        }
        continue;
      }
      if (shouldInvestigate(s, hasQuestions, rules)) {
        const { qs, results } = ask();
        judge3(s, qs, results, day, rules, how);
      }
    }

    const upTo = all.filter((a) => a.day <= day);
    days.push({
      day,
      held: fork.heldBeliefs(),
      forgotten: fork.forgottenSkills(),
      r0Brain: likelyCodes(
        system.skills.flatMap((s) => s.snapshots.find((x) => x.day === day)?.mixUps ?? []),
      ),
      r0Topic: likelyCodes(misconceptionFindings(attempts(upTo))),
      r0TopicNoFamiliar: likelyCodes(
        misconceptionFindings(attempts(upTo.filter((a) => !a.familiar))),
      ),
      dx: Object.fromEntries(
        Object.values(codes)
          .filter((s) => s.outcome !== "none")
          .map((s) => [s.code, s.outcome]),
      ),
      probesAsked: asked,
    });
  }
  return { profile, traits, seed, system, days, codes };
}

function code3Has(bank: Bank, code: string): boolean {
  return code in bank;
}

// ------------------------------------------------------------------ priority 2: adaptive

/** Should this mix-up be investigated (the frozen trigger: a typed match, or taps on two
 * question kinds; yes/no answers never alone)? Marks "worth investigating" as the frozen model
 * does. */
function triggered(s: CodeState, rules: DxRules): boolean {
  const typed = s.observations.filter((o) => o.format === "typed");
  const tapKinds = new Set(s.observations.filter((o) => o.format === "tap").map((o) => o.itemId));
  const yesno = s.observations.filter((o) => o.format === "yesno").length;
  const trigger =
    typed.length >= 1 ||
    (tapKinds.size >= 1 && tapKinds.size + Math.min(yesno, 1) >= rules.tapsToInvestigate);
  if (trigger && s.outcome === "observed") {
    s.outcome = "worth_investigating";
    s.trace.push(
      typed.length
        ? `worth investigating: a typed answer matched (${typed.map((o) => o.itemId.split(":")[2]).join(", ")})`
        : `worth investigating: taps on ${tapKinds.size} question kinds${yesno ? " and a yes/no" : ""} matched`,
    );
  }
  return trigger;
}

type Pool = {
  key: string;
  evidence: Answered[];
  askDays: number[];
  /** Why asking stopped last time. */
  lastStop: string | null;
};

type Task = {
  pool: Pool;
  members: CodeState[];
  how: Judge;
  kind: "investigate" | "recheck";
  reason: string;
  copy: ReturnType<Calendar["forks"]["get"]> & object;
  asked: number;
  today: Answered[];
  streak: number;
  done: boolean;
  /** A conclusion (likely, or not supported) was reached today. */
  concluded: boolean;
};

function diagnoseAdaptive(cal: Calendar, opts: Options3, ar: AdaptiveRules): DxRun3 {
  const { profile, traits, seed, system, forks } = cal;
  const bank = opts.bank ?? BANK_FROZEN;
  const judgeFor = opts.judgeFor ?? (() => "frozen");
  const rules = opts.rules ?? DX_MODEL;
  const all = system.skills.flatMap((s) => s.answers);
  const helped = new Set(system.skills.filter((s) => s.helpTries.length).map((s) => s.skill));
  const codes: Record<string, CodeState> = {};
  const history: Record<string, ConclusionRecord[]> = {};
  const patterns: Record<number, Record<string, ErrorPattern>> = {};
  const matchWeights: Record<string, Map<string, number>> = {};
  /** The investigation rule: weighed matches (distinct questions) against a threshold. */
  function weighedOpen(s: CodeState, rule: OpenRule): boolean {
    // Only matches still in the record count (it is cleared after "not supported" and after a
    // re-check, exactly as for the frozen rule); one weight per distinct question.
    const byItem = new Map<string, number>();
    for (const o of s.observations) {
      const w = matchWeights[s.code]?.get(`${o.day}|${o.itemId}`) ?? 1;
      byItem.set(o.itemId, Math.max(byItem.get(o.itemId) ?? 1, w));
    }
    const ws = [...byItem.values()];
    const total = ws.reduce((p, w) => p * w, 1);
    const open = ws.length > 0 && total >= rule.threshold;
    if (open && s.outcome === "observed") {
      s.outcome = "worth_investigating";
      s.trace.push(
        `worth investigating: ${ws.length} matching question(s) weigh ${total.toFixed(1)} (at least ${rule.threshold} needed)`,
      );
    }
    return open;
  }
  const state = (c: string) => (codes[c] ??= newCodeState(c));
  const pools = new Map<string, Pool>();
  const poolKey = (code: string) =>
    SHARED_EVIDENCE[code] && SHARED_EVIDENCE[code] in bank ? SHARED_EVIDENCE[code] : code;
  const poolOf = (key: string) => {
    let p = pools.get(key);
    if (!p) pools.set(key, (p = { key, evidence: [], askDays: [], lastStop: null }));
    return p;
  };
  const days: DayView[] = [];
  let runAsked = 0;

  for (const day of DAYS) {
    const fork = forks.get(day)!;
    const today = all.filter((a) => a.day === day);
    const byCode = new Map<string, CalendarObservation[]>();
    for (const a of today) {
      if (!a.misconception || a.activity === "guided" || a.familiar) continue;
      const list = byCode.get(a.misconception) ?? [];
      list.push({ day, itemId: a.itemId, format: formatOf(a), familiar: a.familiar });
      byCode.set(a.misconception, list);
    }
    for (const [code, obs] of byCode) observe(state(code), obs);
    if (opts.openRule) {
      const said = all.some((a) => a.notSure && a.day <= day && a.activity !== "guided");
      const w = opts.openRule.weights[said ? "seen not sure" : "never not sure"];
      for (const a of today) {
        if (!a.misconception || a.activity === "guided" || a.familiar) continue;
        const m = (matchWeights[a.misconception] ??= new Map());
        m.set(`${a.day}|${a.itemId}`, Math.max(1, w[matchFormat(a)]));
      }
    }

    // Old answers no longer describe the child's thinking; nor do answers given before help on
    // the skill (the help may have changed it).
    for (const p of pools.values()) {
      const skill = questionsFor(bank, p.key, 0)[0]?.skill;
      const helpedToday =
        (ar.clearOnHelp ?? true) && HELP_DAYS.has(day) && skill !== undefined && helped.has(skill);
      const from = helpedToday ? day : day - ar.evidenceDays + 1;
      if (helpedToday && p.evidence.some((a) => a.r.day < day))
        Object.values(codes)
          .filter((s) => poolKey(s.code) === p.key && s.outcome !== "none")
          .forEach((s) =>
            s.trace.push(`day ${day}: help given on this skill: earlier answers set aside`),
          );
      p.evidence = p.evidence.filter((a) => a.r.day >= from);
      p.askDays = p.askDays.filter((d) => d >= from);
    }

    // The pattern on each skill so far (investigation; read by the evaluation).
    const todayPatterns: Record<string, ErrorPattern> = {};
    for (const sk of system.skills)
      todayPatterns[sk.skill] = readPattern(skillAnswers(sk.skill, day), opts.patternRules);
    patterns[day] = todayPatterns;

    // Which mix-ups want questions today?
    const tasks: Task[] = [];
    const byPool = new Map<string, CodeState[]>();
    for (const s of Object.values(codes)) {
      if (s.outcome === "none" || !(poolKey(s.code) in bank)) {
        if (s.outcome !== "none" && !(poolKey(s.code) in bank)) shouldInvestigate(s, false, rules);
        continue;
      }
      byPool.set(poolKey(s.code), [...(byPool.get(poolKey(s.code)) ?? []), s]);
    }
    for (const [key, members] of byPool) {
      const pool = poolOf(key);
      const how = judgeFor(key);
      const skill = questionsFor(bank, key, 0)[0]?.skill;
      const make = (kind: Task["kind"], reason: string): Task => ({
        pool,
        members,
        how,
        kind,
        reason,
        copy: fork.fork(),
        asked: 0,
        today: [],
        streak: 0,
        done: false,
        concluded: false,
      });
      if (members.some((m) => m.outcome === "likely")) {
        const afterHelp = day === 1 && skill !== undefined && helped.has(skill);
        if (afterHelp || RETEST_DAYS.has(day))
          tasks.push(make("recheck", afterHelp ? "after help on this skill" : "re-check day"));
        continue;
      }
      const fired = members
        .map((m) => (opts.openRule ? weighedOpen(m, opts.openRule) : triggered(m, rules)))
        .some(Boolean);
      if (!fired) continue;
      const lastAsk = pool.askDays[pool.askDays.length - 1] ?? -1;
      const newObs = members.some((m) => m.observations.some((o) => o.day > lastAsk));
      const budgetStop = pool.lastStop?.includes("budget") ?? false;
      if (pool.askDays.length && (pool.askDays.length >= ar.maxAskDays || !(newObs || budgetStop)))
        continue;
      const pat = skill === undefined ? undefined : todayPatterns[skill];
      if (
        ar.pauseOnPattern &&
        pat &&
        PAUSE_PATTERNS.has(pat.pattern) &&
        !pool.evidence.some((a) => a.r.result === "predicted")
      ) {
        for (const m of members)
          m.trace.push(
            `day ${day}: not asked: answers on this skill show "${pat.pattern}" (a pattern seen, not a reason); teaching the skill comes first`,
          );
        continue;
      }
      if (
        ar.reopenBelow !== undefined &&
        pool.askDays.length &&
        !budgetStop &&
        weights(pool.evidence)["the mix-up"] < ar.reopenBelow
      ) {
        for (const m of members)
          if (!m.trace.at(-1)?.startsWith(`day ${day}: not asked again`))
            m.trace.push(
              `day ${day}: not asked again: the answers so far point to a different difficulty, not this mix-up`,
            );
        continue;
      }
      tasks.push(make("investigate", "investigate"));
    }

    // Ask one question at a time, to the mix-up where the next question tells us most;
    // re-checks first.
    let asked = 0;
    const candidatesOf = (t: Task): Question[] => {
      const out: Question[] = [];
      for (let k = 0; k < 3; k++)
        out.push(
          ...questionsFor(
            bank,
            t.pool.key,
            hashOf(seed, profile.id, t.pool.key, day, t.pool.evidence.length + t.today.length, k),
          ),
        );
      return out;
    };
    // Every code that shares this pool's questions (whether or not it has been seen yet).
    const groupOf = (t: Task) => [
      t.pool.key,
      ...Object.keys(SHARED_EVIDENCE).filter((c) => poolKey(c) === t.pool.key),
    ];
    const controlExists = (t: Task) =>
      questionsFor(bank, t.pool.key, 0).some((q) => q.role === "control");
    const finish = (t: Task, why: string) => {
      t.done = true;
      t.pool.lastStop = why;
      if (t.asked) t.members.forEach((m) => m.trace.push(`day ${day}: stopped asking: ${why}`));
    };
    while (asked < ar.perDay && runAsked < ar.perRun) {
      const open = tasks.filter((t) => !t.done);
      if (!open.length) break;
      let pickT: Task | null = null;
      let pickQ: Question | null = null;
      let pickGain = -1;
      for (const t of open) {
        if (t.asked >= ar.perCodePerDay) {
          finish(t, "question budget");
          continue;
        }
        const ev = t.kind === "recheck" ? t.today : [...t.pool.evidence, ...t.today];
        const cands = candidatesOf(t);
        const v = verdict(
          ev,
          t.how,
          rules,
          controlExists(t),
          ar.needShownToday ?? true,
          groupOf(t),
        );
        if (t.kind === "investigate") {
          // Evidence carries over, so count the questions still allowed on later days too.
          const laterDays = Math.max(
            0,
            ar.maxAskDays - t.pool.askDays.filter((d) => d !== day).length - 1,
          );
          const budget = ar.perCodePerDay - t.asked + ar.perCodePerDay * laterDays;
          if (
            !reachable(
              ev,
              cands,
              t.how,
              rules,
              controlExists(t),
              budget,
              ar.needShownToday ?? true,
              groupOf(t),
            )
          ) {
            finish(t, "a conclusion cannot be reached, even if every answer showed the mix-up");
            continue;
          }
        }
        const next = chooseNext(ev, cands, v, t.how, rules, ar.minChance);
        if (!next) {
          finish(t, "no question left that is likely to change the conclusion");
          continue;
        }
        const g = next.gain + (t.kind === "recheck" ? 10 : 0);
        if (g > pickGain) {
          pickGain = g;
          pickT = t;
          pickQ = next.q;
        }
      }
      if (!pickT || !pickQ) continue;
      const t = pickT;
      const q = pickQ;
      const res = answer3(t.copy, q.view, {
        skill: q.skill,
        category: q.category,
        day,
        activity: "independent",
        hint: false,
        attempt: 0,
      });
      const r = markProbe(q, res.raw, day);
      asked++;
      runAsked++;
      t.asked++;
      if (!t.pool.askDays.includes(day)) t.pool.askDays.push(day);
      t.today.push({ q, r });
      t.members.forEach((m) => m.probes.push(r));
      t.streak = r.result === "not_sure" || r.result === "other_wrong" ? t.streak + 1 : 0;
      const line = `day ${day}: ${t.kind === "recheck" ? "re-check" : "asked"} ${q.structure}${r.role === "control" ? " (control)" : ""}: ${r.result.replace("_", " ")}${r.raw !== null ? ` "${r.raw}"` : ""}`;
      t.members.forEach((m) => m.trace.push(line));
      if (t.kind === "recheck") {
        if (recheckDecided(t, day, rules)) t.done = true;
        else if (t.streak >= ar.maxUninformative)
          finish(t, `${t.streak} answers in a row that tell us little`);
        continue;
      }
      const v = verdict(
        [...t.pool.evidence, ...t.today],
        t.how,
        rules,
        controlExists(t),
        ar.needShownToday ?? true,
        groupOf(t),
      );
      if (v.conclusion !== "insufficient") {
        apply(t, v, day);
        t.done = true;
        t.concluded = true;
      } else if (t.streak >= ar.maxUninformative)
        finish(t, `${t.streak} answers in a row that tell us little (try another day)`);
    }
    for (const t of tasks) {
      if (!t.done) finish(t, asked >= ar.perDay ? "daily question budget" : "run question budget");
      if (t.kind === "recheck") {
        if (!t.asked || !t.members.some((m) => m.outcome === "likely") || recheckKept(t, rules))
          continue;
        // Not kept: the conclusion no longer stands.
        endRecheck(t, day, rules);
        continue;
      }
      if (!t.concluded || t.members.some((m) => m.outcome === "likely"))
        t.pool.evidence.push(...t.today);
      if (t.asked && !t.concluded) {
        const v = verdict(
          t.pool.evidence,
          t.how,
          rules,
          controlExists(t),
          ar.needShownToday ?? true,
          groupOf(t),
        );
        apply(t, v, day);
      }
    }

    const upTo = all.filter((a) => a.day <= day);
    days.push({
      day,
      held: fork.heldBeliefs(),
      forgotten: fork.forgottenSkills(),
      r0Brain: likelyCodes(
        system.skills.flatMap((s) => s.snapshots.find((x) => x.day === day)?.mixUps ?? []),
      ),
      r0Topic: likelyCodes(misconceptionFindings(attempts(upTo))),
      r0TopicNoFamiliar: likelyCodes(
        misconceptionFindings(attempts(upTo.filter((a) => !a.familiar))),
      ),
      dx: Object.fromEntries(
        Object.values(codes)
          .filter((s) => s.outcome !== "none")
          .map((s) => [s.code, s.outcome]),
      ),
      probesAsked: asked,
    });
  }
  return { profile, traits, seed, system, days, codes, history, patterns };

  /** Everything the system has seen on one skill in the evidence window: practice answers (not
   * guided, not seen before) and confirmation answers to that skill's mix-ups. */
  function skillAnswers(skill: string, day: number): SkillAnswer[] {
    let from = day - ar.evidenceDays + 1;
    if ((ar.clearOnHelp ?? true) && helped.has(skill) && day >= 1) from = Math.max(from, 1);
    const out: SkillAnswer[] = all
      .filter(
        (a) =>
          a.skill === skill &&
          a.day >= from &&
          a.day <= day &&
          a.activity !== "guided" &&
          !a.familiar,
      )
      .map((a) => ({
        day: a.day,
        correct: a.correct,
        notSure: a.notSure,
        matched: a.correct ? null : a.misconception,
        form: a.form,
        wordy: wordCount(a.prompt) >= WORDY_FROM,
        tap: a.multipleChoice,
        source: "practice" as const,
      }));
    for (const p of pools.values()) {
      if (questionsFor(bank, p.key, 0)[0]?.skill !== skill) continue;
      for (const e of p.evidence)
        if (e.r.day >= from)
          out.push({
            day: e.r.day,
            correct: e.r.result === "right",
            notSure: e.r.result === "not_sure",
            matched: e.r.result === "predicted" ? p.key : null,
            form: e.r.structure,
            wordy: e.r.story,
            tap: false,
            source: "confirmation",
          });
    }
    return out;
  }

  function record(
    t: Task,
    m: CodeState,
    d: number,
    event: ConclusionRecord["event"],
    before: string,
    v?: ReturnType<typeof verdict>,
    evidence: Answered[] = t.pool.evidence,
  ) {
    const count = (r: string) => evidence.filter((a) => a.r.result === r).length;
    (history[m.code] ??= []).push({
      day: d,
      event,
      before,
      after: m.outcome,
      ...(t.kind === "recheck" ? { reason: t.reason } : {}),
      evidence: {
        predicted: count("predicted"),
        right: count("right"),
        otherWrong: count("other_wrong"),
        notSure: count("not_sure"),
      },
      ...(v
        ? { hits: [...v.hits], chance: v.chance, twins: [...v.twins], rivals: [...v.rivals] }
        : {}),
      alternatives: m.alternatives.map((a) => ({ ...a })),
    });
  }

  function apply(t: Task, v: ReturnType<typeof verdict>, d: number) {
    for (const m of t.members) {
      if (m.outcome === "none") continue;
      m.rounds = t.pool.askDays.length;
      m.alternatives = [
        {
          name: "guessing",
          status: v.conclusion === "likely" ? "ruled_out" : "not_ruled_out",
          why: `${v.hits.length} question kind(s) show the mix-up; guessing explains them with chance about ${v.chance.toPrecision(2)} (most likely way: ${v.worst})`,
        },
        {
          name: "a slip",
          status: v.hits.length >= 2 ? "ruled_out" : "not_ruled_out",
          why: "each question kind counts only when most answers to it show the mix-up",
        },
        {
          name: "reading the question",
          status: v.bareMatch ? "ruled_out" : v.hits.length ? "not_ruled_out" : "not_checked",
          why: v.bareMatch
            ? "matched on a question with almost no words"
            : "matches only on word problems",
        },
        {
          name: "not knowing the skill at all",
          status: v.controlExists ? (v.controlOk ? "ruled_out" : "not_ruled_out") : "not_checked",
          why: v.controlExists
            ? "control question (the mix-up gives the right answer)"
            : "no control question for this mix-up",
        },
        {
          name: "another mix-up",
          status:
            v.rivals.length || v.twins.length
              ? "not_ruled_out"
              : v.hits.length
                ? "ruled_out"
                : "not_checked",
          why: v.rivals.length
            ? `${v.rivals.join(", ")} would give the same answers: the questions cannot tell them apart`
            : v.twins.length
              ? `${v.twins.join(", ")} predicts the same answer on every question asked: the two cannot be told apart with these questions (treated as one idea until a teacher decides)`
              : v.hits.length
                ? "no other mix-up in the catalogue predicts these answers"
                : "no answers matched this mix-up on the latest check, so there was nothing to compare",
        },
      ];
      const before = m.outcome;
      if (v.conclusion === "likely") {
        m.outcome = "likely";
        if (before !== "likely") record(t, m, d, "concluded likely", before, v);
        m.trace.push(
          `day ${d}: LIKELY: ${v.hits.length} question kinds show the mix-up (${v.hits.join(", ")}), over ${t.pool.askDays.length} day(s); guessing explains them with chance about ${v.chance.toPrecision(2)}${v.twins.length ? `; cannot be told apart from ${v.twins.join(", ")} with these questions` : ""}`,
        );
      } else if (v.conclusion === "not_supported") {
        m.outcome = "observed";
        m.rounds = 0;
        m.observations = [];
        record(t, m, d, "not supported", before, v);
        m.trace.push(
          `day ${d}: not supported: confirmation questions right, none predicted (kept as an observation)`,
        );
      } else {
        m.outcome = "insufficient";
        m.trace.push(`day ${d}: insufficient evidence so far (${v.reasons.join(", ")})`);
      }
    }
    if (v.conclusion === "not_supported") {
      t.pool.evidence = [];
      t.pool.askDays = [];
    }
  }

  /** After a "likely": today's predicted answers that guessing rarely gives keep it. */
  function recheckKept(t: Task, rules: DxRules): boolean {
    const pred = t.today.filter((a) => a.r.role === "sensitive" && a.r.result === "predicted");
    if (!pred.length) return false;
    if (t.how === "pattern") {
      const byStructure = new Map<string, Answered>();
      for (const a of pred) byStructure.set(a.r.structure, a);
      return (
        patternGuessChance([...byStructure.values()].map((a) => guessProfile(a.q))).chance <=
        rules.strongGuess
      );
    }
    return pred.some((a) => a.q.guessChance <= rules.strongGuess);
  }
  function recheckDecided(t: Task, d: number, rules: DxRules): boolean {
    if (recheckKept(t, rules)) {
      t.members.forEach((m) => {
        m.trace.push(`day ${d}: re-check (${t.reason}): the mix-up still shows; kept`);
        if (m.outcome === "likely")
          record(t, m, d, "kept on re-check", "likely", undefined, t.today);
      });
      return true;
    }
    const sens = t.today.filter((a) => a.r.role === "sensitive");
    const right = sens.filter((a) => a.r.result === "right").length;
    const predicted = sens.filter((a) => a.r.result === "predicted").length;
    if (right >= rules.rightToClear && predicted === 0) {
      endRecheck(t, d, rules);
      return true;
    }
    return false;
  }
  function endRecheck(t: Task, d: number, rules: DxRules) {
    const sens = t.today.filter((a) => a.r.role === "sensitive");
    const right = sens.filter((a) => a.r.result === "right").length;
    const today = t.today;
    t.pool.evidence = [];
    t.pool.askDays = [];
    for (const m of t.members) {
      if (m.outcome !== "likely") continue;
      m.rounds = 0;
      m.observations = [];
      if (right >= rules.rightToClear) {
        m.outcome = "observed";
        m.trace.push(
          `day ${d}: re-check (${t.reason}): no longer seen: kept only as an observation in the record`,
        );
        record(t, m, d, "no longer seen on re-check", "likely", undefined, today);
      } else {
        m.outcome = "insufficient";
        m.trace.push(
          `day ${d}: re-check (${t.reason}): the mix-up no longer shows clearly, and the skill is not shown either: we don't know yet`,
        );
        record(t, m, d, "unclear on re-check", "likely", undefined, today);
      }
    }
  }
}
