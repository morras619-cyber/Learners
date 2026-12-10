/**
 * T2: the TEACHING ENGINE loop, deterministic and simulation only (founder, 10 December 2026:
 * "Keep this deterministic and simulation-only for now. Don't change the live teaching
 * experience."). Nothing in the app imports this.
 *
 * For a learner whose mix-up has been identified, the engine:
 *   1. explains the idea (explanation A) and checks ALONE on new numbers, on question kinds the
 *      question-quality check rates "supporting" or better for that mix-up (questions.ts);
 *   2. if A did not work, never repeats it: explains differently (B) and checks again;
 *   3. if B did not work either, gives guided practice with help that FADES: a worked example,
 *      then a hint on request, then a hint only after a wrong answer, then no help. It notices a
 *      learner who can redo the example but not a new question (copying), and fades help anyway
 *      to test whether understanding carries over;
 *   4. verifies INDEPENDENT understanding with the locked improvement tracker
 *      (src/learning/next/outcomes.ts, unchanged) plus questions in an unfamiliar story;
 *   5. checks again a week or more after the last teaching (delayed retention); if forgotten,
 *      teaches again once and checks again later;
 *   6. calls in a parent or teacher when explanations A and B and the practice ladder did not
 *      help enough, when understanding cannot be verified, or when it is forgotten twice.
 *
 * The engine sees only what a teacher would: the identified mix-up and the learner's answers. It
 * never sees the learner's hidden response type (learner.ts).
 *
 * The BASELINE is today's simpler idea, "help, then try again": one explanation, then daily
 * practice where a wrong answer gets a hint and another try, until the same tracker says
 * "independent", then one later check. It never switches explanation and never refers.
 *
 * Every number is a declared, provisional setting (ENGINE_RULES). Internal development and
 * testing only. Made-up learners; no real child.
 */
import type { Category } from "@/diagnosis/evidence";
import {
  familiarFlags,
  understandSkill,
  type Level,
  type ActivityKind,
  type HistoryAnswer,
  type HistoryHelpTry,
  type HistorySession,
  type SkillHistory,
} from "@/learning/brain";
import { checkImprovement, type ImprovementCheck } from "@/learning/next/outcomes";
import {
  SUPPORTS,
  type Method,
  type Support,
  type TeachLearner,
  type TeachQuestion,
} from "./learner";
import { allKinds, checkPool, skillPool, type CheckKind, type CheckPool } from "./questions";

export const ENGINE_RULES = {
  changes: [
    "2026-12-10: first version (T2, founder approval 10 December 2026)",
    "2026-12-10: version 2, more patient (founder: 'Make the engine more patient'): practice continues while the learner improves; steps back to more help before giving up; failed verification leads to more practice within the teaching window, not a referral; forgotten work is re-taught and practised before referring; an unclear week-later check is repeated once before concluding 'forgotten'. Tuned on the development set only; judged once on hidden set teach-2.",
  ],
  /** Questions answered at the check-up that identified the mix-up. */
  checkup: 3,
  /** After an explanation: alone answers per day, for 2 days; "worked" = at least `rightOf` right
   * and the mix-up not seen. */
  afterExplain: { perDay: 2, days: 2, right: 3 },
  /** Practice ladder: questions per session; move down a rung after `pass` right. A session
   * that beats the learner's best on that rung counts as progress; `stuck` sessions in a row
   * without progress end the ladder. Stuck below the top rung: step back once to more help. */
  ladder: { perSession: 3, pass: 2, stuck: 4, stepBack: true },
  /** Verifying: alone, per day for 2 days: new questions and one unfamiliar story. At most 2
   * answers alone on the last day: the locked tracker needs its latest 3 answers on 2 days. */
  verify: {
    newPerDay: 1,
    days: 2,
    maxDays: 5,
    applicationRight: 1,
    /** Verification attempts; between attempts, more practice (within the teaching window). */
    attempts: 4,
    /** A clear failure: the mix-up seen this many times, or fewer than half right. */
    clearMixUp: 2,
  },
  /** Later check: at least this many days after the last teaching (the app's week-later rule). */
  laterCheck: {
    afterDays: 7,
    questions: 3,
    /** Failed, but this many right and the mix-up not clearly seen: check once more. */
    unclearFrom: 2,
    /** The second look passes with this many right of `questions` and no mix-up. */
    passRight: 2,
  },
  /** No more teaching after this day; refer if not verified by then. */
  lastTeachingDay: 21,
  /** Baseline: questions per daily practice. */
  baselinePerDay: 4,
} as const;

export type Taught = Pick<TeachLearner, "answer" | "explain" | "practise">;

export type Step = { day: number; what: string };

export type TeachResult = {
  /** Explanation that worked, "practice" (the ladder), or null. */
  worked: Method | "practice" | null;
  explanationsTried: Method[];
  copyingNoticed: boolean;
  lowestRung: Support | null;
  /** Day independent understanding was verified (null: never). */
  verifiedDay: number | null;
  /** Later checks: day and result. */
  laterChecks: { day: number; shown: boolean }[];
  retaught: boolean;
  /** Day a parent or teacher was called in, and why. */
  referred: { day: number; why: string } | null;
  /** Last day of teaching (explanation or practice). */
  lastTeachingDay: number;
  questions: number;
  steps: Step[];
  /** The tracker's last reading (for the report). */
  tracker: ImprovementCheck;
  /** Check questions were weak (no good kind exists for this mix-up). */
  weakChecks: boolean;
  /** Version 3: the teaching window ended with the learner still improving: "not yet
   * confirmed, keep practising" (neither a success nor a referral). */
  notYetConfirmed?: boolean;
};

export const at = (day: number, n: number) => new Date(Date.UTC(2027, 2, 1 + day, 6, n));

/** Records a learner's history in the app's own shapes, so the locked tracker can read it. */
export class Run {
  answers: HistoryAnswer[] = [];
  helpTries: HistoryHelpTry[] = [];
  sessions: HistorySession[] = [];
  private n = 0;
  private turn = 0;
  steps: Step[] = [];
  constructor(
    readonly id: string,
    readonly code: string,
    readonly learner: Taught,
    readonly pool: CheckPool,
  ) {}

  private kind(application: boolean): CheckKind {
    const xs = application ? this.pool.application : this.pool.kinds;
    return xs[this.turn++ % xs.length];
  }

  private question(kind: TeachQuestion["kind"]): { q: TeachQuestion; k: CheckKind } {
    const k = this.kind(kind === "application");
    const shows = (allKinds()[this.code] ?? []).some(
      (x) => x.form === k.form && x.skill === k.skill,
    );
    return {
      k,
      q: {
        key: `${this.id}-q${this.n++}`,
        form: k.form,
        category: k.category as Category,
        multipleChoice: k.multipleChoice,
        choices: k.choices,
        couldShow: shows ? [this.code] : [],
        kind,
      },
    };
  }

  session(kind: HistorySession["kind"], day: number) {
    this.sessions.push({ kind, startedAt: at(day, 0), completedAt: at(day, 0) });
  }

  /** One first try. `helped`: a hint or the worked example was shown before it. */
  ask(
    day: number,
    o: {
      kind?: TeachQuestion["kind"];
      activity: ActivityKind;
      hintBefore?: boolean;
      exampleBefore?: boolean;
      /** The example was seen this session but is hidden now: recorded as supported (the app's
       * rule), but the learner works without it in view. */
      exampleHidden?: boolean;
    },
  ) {
    const { q } = this.question(o.kind ?? "new");
    const helped = Boolean(o.hintBefore || (o.exampleBefore && !o.exampleHidden));
    const a = this.learner.answer(q, day, helped);
    const minute = 1 + this.answers.length + this.helpTries.length;
    const rec: HistoryAnswer = {
      at: at(day, minute % 1400),
      activity: o.activity,
      questionKey: q.key,
      form: q.form,
      category: q.category,
      correct: a.correct,
      notSure: a.notSure,
      misconception: a.misconception,
      couldShow: q.couldShow,
      multipleChoice: q.multipleChoice,
      hintBefore: Boolean(o.hintBefore),
      exampleBefore: Boolean(o.exampleBefore),
    };
    this.answers.push(rec);
    return { q, rec };
  }

  /** A hint after a wrong first try, and another try (49a's "help, then try again"). */
  helpAgain(day: number, q: TeachQuestion) {
    const a = this.learner.answer({ ...q, key: `${q.key}-again` }, day, true);
    const minute = 1 + this.answers.length + this.helpTries.length;
    this.helpTries.push({
      at: at(day, minute % 1400),
      step: "again",
      questionKey: q.key,
      correct: a.correct,
      gaveUp: false,
    });
  }

  history(): SkillHistory {
    return { answers: this.answers, helpTries: this.helpTries, sessions: this.sessions };
  }

  track(day: number): ImprovementCheck {
    const h = this.history();
    return checkImprovement(
      h,
      familiarFlags(h.answers, h.helpTries),
      this.code,
      at(0, 0),
      at(day, 1439),
    );
  }

  /** The live Learning Brain's level (read only; used to judge the baseline as the app does). */
  brain(day: number): Level {
    const h = this.history();
    return understandSkill(h, familiarFlags(h.answers, h.helpTries), at(day, 1439)).understanding
      .level;
  }

  log(day: number, what: string) {
    this.steps.push({ day, what });
  }
}

export function lastTeaching(r: Run): number {
  const days = [
    ...r.sessions.filter((s) => s.kind === "lesson" || s.kind === "guided").map((s) => s.startedAt),
    ...r.helpTries.map((t) => t.at),
  ].map((d) => Math.round((d.getTime() - at(0, 0).getTime()) / 86_400_000));
  return days.length ? Math.max(...days) : 0;
}

/** Teach one learner with the new engine. */
export function teach(id: string, code: string, learner: Taught): TeachResult {
  const R = ENGINE_RULES;
  const pool = checkPool(code);
  const r = new Run(id, code, learner, pool);
  let day = 0;
  for (let i = 0; i < R.checkup; i++) r.ask(day, { activity: "checkup" });
  r.log(
    0,
    `mix-up ${code} identified; check questions: ${pool.weakOnly ? "WEAK (no good kind)" : pool.kinds.map((k) => k.form).join(", ")}`,
  );

  const explanationsTried: Method[] = [];
  let worked: TeachResult["worked"] = null;
  let copyingNoticed = false;
  let copySign = false;
  let lowestRung: Support | null = null;
  let verifiedDay: number | null = null;
  const laterChecks: TeachResult["laterChecks"] = [];
  let retaught = false;
  let referred: TeachResult["referred"] = null;

  const explain = (m: Method): boolean => {
    day++;
    r.session("lesson", day);
    learner.explain(m, day);
    explanationsTried.push(m);
    const got: HistoryAnswer[] = [];
    for (let d = 0; d < R.afterExplain.days; d++) {
      if (d > 0) day++;
      for (let i = 0; i < R.afterExplain.perDay; i++)
        got.push(r.ask(day, { activity: "independent" }).rec);
    }
    const right = got.filter((a) => a.correct).length;
    const seen = got.filter((a) => a.misconception === code).length;
    const ok = right >= R.afterExplain.right && seen === 0;
    r.log(
      day,
      `explanation ${m}: ${right} of ${got.length} right alone, mix-up seen ${seen} times: ${ok ? "worked" : "did not work"}`,
    );
    return ok;
  };

  /** The fading ladder from `start`. True when the learner passes the last rung (no help). */
  const ladder = (start: number): boolean => {
    let rung = start;
    let stuck = 0;
    let best = -1;
    const steppedBack = new Set<number>();
    while (day < R.lastTeachingDay) {
      day++;
      const support = SUPPORTS[rung];
      if (lowestRung === null || SUPPORTS.indexOf(lowestRung) < rung) lowestRung = support;
      r.session(support === "none" ? "independent" : "guided", day);
      learner.practise(support, day);
      let pass = false;
      let score = 0;
      if (support === "example") {
        // The example's twin and a new question with the example in view, then a new question
        // with the example hidden. Right with the example but wrong without it: a sign of copying.
        const twin = r.ask(day, {
          kind: "same-as-example",
          activity: "guided",
          exampleBefore: true,
        }).rec;
        const shown = r.ask(day, { activity: "guided", exampleBefore: true }).rec;
        const hidden = r.ask(day, {
          activity: "guided",
          exampleBefore: true,
          exampleHidden: true,
        }).rec;
        pass = twin.correct && shown.correct;
        score = [twin, shown, hidden].filter((a) => a.correct).length;
        if (twin.correct && shown.correct && !hidden.correct) {
          copySign = true;
          r.log(
            day,
            "right with the worked example in view, wrong without it: watching for copying",
          );
        }
      } else {
        let right = 0;
        for (let i = 0; i < R.ladder.perSession; i++) {
          if (support === "hint-on-request") {
            if (r.ask(day, { activity: "guided", hintBefore: true }).rec.correct) right++;
          } else if (support === "hint-after-wrong") {
            const { q, rec } = r.ask(day, { activity: "guided" });
            if (rec.correct) right++;
            else r.helpAgain(day, q);
          } else if (r.ask(day, { activity: "independent" }).rec.correct) right++;
        }
        pass = right >= R.ladder.pass;
        score = right;
      }
      r.log(day, `practice with ${support}: ${pass ? "passed" : "not yet"}`);
      if (pass) {
        if (rung === SUPPORTS.length - 1) return true;
        rung++;
        stuck = 0;
        best = -1;
      } else if (score > best) {
        best = score; // still improving: keep going
        stuck = 0;
      } else if (++stuck >= R.ladder.stuck) {
        if (R.ladder.stepBack && rung > 0 && !steppedBack.has(rung)) {
          steppedBack.add(rung);
          r.log(day, `no progress with ${support}: stepping back to more help`);
          rung--;
          stuck = 0;
          best = -1;
          continue;
        }
        r.log(day, `no progress at ${support} for ${stuck} sessions`);
        return false;
      }
    }
    return false;
  };

  /** Verify independent understanding: the tracker says "shown", and unfamiliar stories go right. */
  /** Verify independent understanding: the tracker says "shown", and unfamiliar stories go right.
   * Unclear evidence (not enough yet, or a wrong answer without the mix-up) means "we don't
   * know yet": check again another day. Only a clear failure ends it. */
  const verify = (): boolean => {
    const stories: HistoryAnswer[] = [];
    const mine: HistoryAnswer[] = [];
    for (let d = 0; d < R.verify.maxDays; d++) {
      day++;
      for (let i = 0; i < R.verify.newPerDay; i++)
        mine.push(r.ask(day, { activity: "independent" }).rec);
      const story = r.ask(day, { kind: "application", activity: "independent" }).rec;
      stories.push(story);
      mine.push(story);
      if (d + 1 < R.verify.days) continue;
      const t = r.track(day);
      const storyRight = stories.filter((a) => a.correct).length;
      const right = mine.filter((a) => a.correct).length;
      const seen = mine.filter((a) => a.misconception === code).length;
      if (t.independent.status === "shown" && storyRight >= R.verify.applicationRight) {
        r.log(
          day,
          `verified alone: tracker independent=shown; stories ${storyRight} of ${stories.length}`,
        );
        return true;
      }
      if (seen >= R.verify.clearMixUp || right < mine.length / 2) {
        r.log(
          day,
          `not verified: ${right} of ${mine.length} right alone, mix-up seen ${seen} times`,
        );
        return false;
      }
      r.log(
        day,
        `not sure yet (tracker independent=${t.independent.status}; stories ${storyRight} of ${stories.length}): check again another day`,
      );
    }
    r.log(day, "still not sure after the most checking days: not verified");
    return false;
  };

  const refer = (why: string) => {
    referred = { day, why };
    r.log(day, `call in a parent or teacher: ${why}`);
  };

  // 1-2. Explanations A, then B (never repeat one that did not work).
  for (const m of ["A", "B"] as const) {
    if (explain(m)) {
      worked = m;
      break;
    }
  }
  // 3. Guided practice with fading help.
  let reachedAlone = worked !== null;
  if (!reachedAlone) {
    reachedAlone = ladder(0);
    if (reachedAlone) worked = "practice";
  }
  // 4. Verify (a second attempt after practice without much help).
  if (reachedAlone) {
    for (let attempt = 1; attempt <= R.verify.attempts && verifiedDay === null; attempt++) {
      if (verify()) verifiedDay = day;
      else if (attempt < R.verify.attempts && (day >= R.lastTeachingDay || !ladder(2))) break;
    }
    if (verifiedDay === null) refer("understanding alone could not be verified");
  } else if (copySign) {
    copyingNoticed = true;
    refer("can follow a worked example but not yet do a new question alone, even as help faded");
  } else {
    refer("explanations A and B and guided practice did not help enough");
  }

  // 5. Later check, re-teach once if forgotten.
  if (verifiedDay !== null) {
    const later = () => {
      day = Math.max(day + 1, lastTeaching(r) + R.laterCheck.afterDays);
      const got: HistoryAnswer[] = [];
      for (let i = 0; i < R.laterCheck.questions; i++)
        got.push(r.ask(day, { activity: "retest" }).rec);
      const t = r.track(day);
      let shown = t.retention.status === "shown";
      r.log(day, `later check: retention=${t.retention.status} (${t.retention.why})`);
      const right = got.filter((a) => a.correct).length;
      const seen = got.filter((a) => a.misconception === code).length;
      if (!shown && seen < R.verify.clearMixUp && right >= R.laterCheck.unclearFrom) {
        // Not clearly forgotten: one more look on another day, judged on those answers alone.
        day++;
        const more: HistoryAnswer[] = [];
        for (let i = 0; i < R.laterCheck.questions; i++)
          more.push(r.ask(day, { activity: "retest" }).rec);
        const ok =
          more.filter((a) => a.correct).length >= R.laterCheck.passRight &&
          !more.some((a) => a.misconception === code);
        r.log(
          day,
          `second later check (not sure after the first): ${ok ? "remembered" : "forgotten"}`,
        );
        shown = ok;
      }
      laterChecks.push({ day, shown });
      return shown;
    };
    if (!later()) {
      retaught = true;
      day++;
      r.session("lesson", day);
      learner.explain(worked === "A" || worked === "B" ? worked : "B", day);
      r.log(day, "forgotten: taught again");
      if (worked === "practice") ladder(2);
      let again = verify();
      if (!again && ladder(2)) again = verify();
      if (!again) refer("forgotten, and not verified after teaching again and more practice");
      else if (!later()) refer("forgotten twice: needs regular revision with a parent or teacher");
    }
  }

  return {
    worked,
    explanationsTried,
    copyingNoticed,
    lowestRung,
    verifiedDay,
    laterChecks,
    retaught,
    referred,
    lastTeachingDay: lastTeaching(r),
    questions: r.answers.length + r.helpTries.length,
    steps: r.steps,
    tracker: r.track(day),
    weakChecks: pool.weakOnly,
  };
}

export type BaselineResult = {
  verifiedDay: number | null;
  laterChecks: { day: number; shown: boolean }[];
  lastTeachingDay: number;
  questions: number;
  tracker: ImprovementCheck;
};

/** Today's simpler idea: one explanation, then "help, then try again" practice, judged as the
 * app judges today: by the live Learning Brain's level (read only, unchanged). */
export function baseline(id: string, code: string, learner: Taught): BaselineResult {
  const R = ENGINE_RULES;
  const r = new Run(id, code, learner, skillPool(code));
  let day = 0;
  for (let i = 0; i < R.checkup; i++) r.ask(day, { activity: "checkup" });
  day = 1;
  r.session("lesson", day);
  learner.explain("A", day);
  let verifiedDay: number | null = null;
  while (day < R.lastTeachingDay) {
    day++;
    r.session("independent", day);
    learner.practise("hint-after-wrong", day);
    for (let i = 0; i < R.baselinePerDay; i++) {
      const { q, rec } = r.ask(day, {
        kind: i === R.baselinePerDay - 1 ? "application" : "new",
        activity: "independent",
      });
      if (!rec.correct) r.helpAgain(day, q);
    }
    if (r.brain(day) === "can_do_alone" || r.brain(day) === "remembers_it") {
      verifiedDay = day;
      break;
    }
  }
  const laterChecks: BaselineResult["laterChecks"] = [];
  if (verifiedDay !== null) {
    day = Math.max(day + 1, lastTeaching(r) + R.laterCheck.afterDays);
    for (let i = 0; i < R.laterCheck.questions; i++) r.ask(day, { activity: "retest" });
    laterChecks.push({ day, shown: r.brain(day) === "remembers_it" });
  }
  return {
    verifiedDay,
    laterChecks,
    lastTeachingDay: lastTeaching(r),
    questions: r.answers.length + r.helpTries.length,
    tracker: r.track(day),
  };
}
