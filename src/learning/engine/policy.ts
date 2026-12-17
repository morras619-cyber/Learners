/**
 * The shared teaching engine's DECISIONS, step by step (founder, 10 December 2026: integrate
 * version 4 into the actual app).
 *
 * Version 4 (the frozen simulation engine, engine-v4.ts) runs a whole three-week journey in one
 * go against a made-up learner. A real child comes back on different days, so here the same
 * logic is written as a GENERATOR: it yields one request at a time (wait for a visit, start a
 * lesson or practice session, ask a question, give help) and receives what happened. Replaying
 * the recorded events (replay.ts) always rebuilds the same position, so a child's journey
 * survives between sessions, devices and server restarts.
 *
 * It is pure: no database, no clock, no randomness, no learner model. It never sees who the
 * child is or the subject; a subject pack turns its requests into real questions.
 *
 * Practice is teaching, never proof. Only answers to "check" and "later-check" questions, given
 * with no hint, example or correction, can confirm independence or retention.
 *
 * EXTRA PRACTICE (founder decision D, 10 December 2026). A child may come back as often as they
 * like; no sitting is refused or thrown away:
 *   - In daily practice, every session teaches: passing it moves the child to less help, even
 *     twice on one day. The short checks alone are asked at most once per calendar day, so
 *     answers from repeated sittings never count as evidence from different days.
 *   - Progress through the teaching window and the earliest referral count distinct practice
 *     days, never sessions; "stuck" counts at most once per day.
 *   - Any other sitting the engine cannot use for its next step (the same day again during the
 *     explanations, or before a later check is due) is an "extra practice" session: teaching
 *     only, its answers are recorded but never evidence.
 *   - Memory checks are fixed by the "can do it alone" milestone (founder approval, 10 December
 *     2026): due 7 and 21 days after it, each with a window. Practice in between never moves
 *     them. A check is the first thing the child does in that sitting, with no help or feedback.
 *     A missed window is "insufficient recent evidence", never forgetting; a catch-up check
 *     follows and is never shown as memory at one or three weeks. Each memory-check decision
 *     records the practice since the milestone: "remembered" only with no practice in the
 *     7 days before; otherwise "alone-while-practising".
 *   - "B helped" is not credited if extra practice happened after the A rounds: B would not be
 *     shown to be the cause.
 *
 * VERSION v4.3 (NOT INDEPENDENTLY VALIDATED; see rules.ts):
 *   - A memory check failed by a child who practised in the 7 days before is
 *     "not-shown-while-practising", never "forgotten". If the mix-up showed, teach again
 *     (version 4); if not, no new lesson: practice at the lightest help, then "can do it alone"
 *     again under version 4's full standard. There is no shorter confirmation check.
 *   - "Practised elsewhere" events (a sitting on the same skill in another open journey) count
 *     in the practice history and block "B helped"; they are never evidence.
 * With FROZEN_V4's rules (version 4's own memory-check timing) and a child who comes at most
 * once a day, the decisions are exactly version 4's (policy.equivalence.test.ts). With the
 * current rules (v4.2) the second memory check can fall on a different day from version 4, so
 * equivalence is not claimed there (policy.retention.test.ts).

 */
import type { EngineRules } from "./rules";
import {
  SUPPORTS,
  type EngineAnswer,
  type EngineDecision,
  type EngineEvent,
  type EngineOutcome,
  type EngineRequest,
  type Method,
  type Purpose,
  type QuestionKind,
  type Activity,
  type Step,
  type Support,
} from "./types";

/** What the generator writes as it goes (rebuilt on every replay). */
export type Trace = {
  steps: Step[];
  decisions: EngineDecision[];
  /** Every answer, in order, with the day it was given (indexes match decision evidence). */
  answers: (EngineAnswer & { day: number; purpose: Purpose; helped: boolean })[];
  /** Live position, for the app to show (what phase, which help level). */
  phase:
    | "starting"
    | "explaining"
    | "practising"
    | "checking"
    | "waiting-for-later-check"
    | "revising"
    | "finished";
  rung: Support | null;
  /** Days of sittings on this skill in other open journeys ("elsewhere" events), in order. */
  elsewhere: number[];
};

export function newTrace(): Trace {
  return { steps: [], decisions: [], answers: [], phase: "starting", rung: null, elsewhere: [] };
}

type Gen<T> = Generator<EngineRequest, T, EngineEvent>;

/** Options for one journey. */
export type JourneyOptions = {
  /**
   * Episode 2 or later of a recurring mix-up (founder approval, 10 December 2026): start with
   * the explanation that worked last time. It is checked afresh like any explanation; nothing
   * from the earlier episode counts as evidence.
   */
  start?: Method | null;
};

/** The journey for one skill. `code` is the suspected mix-up (null if none was seen). */
export function* journey(
  code: string | null,
  R: EngineRules,
  t: Trace,
  opts: JourneyOptions = {},
): Gen<EngineOutcome> {
  const start = opts.start ?? null;
  let day = 0;
  /** Sessions started (lessons, guided and extra practice), for the practice history. */
  let sessions = 0;
  /** The latest "can do it alone" day and the sessions up to it (the memory-check schedule). */
  let milestone = 0;
  let sessionsAtMilestone = 0;
  let elsewhereAtMilestone = 0;
  /** The last memory check not passed: was it after recent practice, did the mix-up show? */
  let lastFailed: { practised: boolean; mixUpShown: boolean; late: boolean } | null = null;
  let practisedAgain = false;
  /** The latest day of practice on this skill, here or in another open journey. */
  const lastPractice = () =>
    Math.max(lastTeach, ...t.elsewhere.filter((d) => d <= day), Number.NEGATIVE_INFINITY);
  /** Days the child actually came (learning days). Teaching progress counts these. */
  let learn = 0;
  let lastTeach = 0;
  const log = (what: string) => t.steps.push({ day, what });
  const decide = (kind: EngineDecision["kind"], evidence: number[], note: string) =>
    t.decisions.push({ kind, day, evidence, note });

  /** The child's next sitting: the same day or later (time never goes backwards). */
  const visit = function* (
    reason: "start" | "teaching" | "later-check",
    notBefore: number | null = null,
  ): Gen<number> {
    const ev = yield { type: "visit", notBefore, reason };
    if (ev.type !== "visit") throw new Error(`expected a visit, got ${ev.type}`);
    if (ev.day < day) throw new Error(`visit day ${ev.day} is before ${day}`);
    return ev.day;
  };
  const session = function* (
    req:
      { kind: "lesson"; method: Method } | { kind: "guided"; support: Support } | { kind: "extra" },
  ): Gen<void> {
    const ev = yield { type: "session", day, ...req } as EngineRequest;
    if (ev.type !== "session") throw new Error(`expected a session, got ${ev.type}`);
    lastTeach = Math.max(lastTeach, day);
    sessions++;
  };
  const ask = function* (
    purpose: Purpose,
    activity: Activity,
    o: {
      kind?: QuestionKind;
      hintBefore?: boolean;
      exampleBefore?: boolean;
      exampleHidden?: boolean;
      helpAfterWrong?: boolean;
    } = {},
  ): Gen<{ a: EngineAnswer; i: number }> {
    const ev = yield {
      type: "ask",
      day,
      purpose,
      activity,
      kind: o.kind ?? "new",
      hintBefore: !!o.hintBefore,
      exampleBefore: !!o.exampleBefore,
      exampleHidden: !!o.exampleHidden,
      helpAfterWrong: !!o.helpAfterWrong,
    };
    if (ev.type !== "ask") throw new Error(`expected an answer, got ${ev.type}`);
    const helped = !!(o.hintBefore || o.exampleBefore);
    t.answers.push({ ...ev.answer, day, purpose, helped });
    return { a: ev.answer, i: t.answers.length - 1 };
  };
  const helpAgain = function* (): Gen<void> {
    const ev = yield { type: "help-again", day };
    if (ev.type !== "help-again") throw new Error(`expected help, got ${ev.type}`);
    lastTeach = Math.max(lastTeach, day);
  };

  /** Extra practice sessions so far (decision D). */
  let extras = 0;
  /** A sitting the next step cannot use: extra practice (teaching only, never evidence). */
  const extra = function* (): Gen<void> {
    extras++;
    log("extra practice (teaching, not evidence)");
    yield* session({ kind: "extra" });
    for (let i = 0; i < R.extraPractice.questions; i++) {
      const { a } = yield* ask("extra-practice", "guided", { helpAfterWrong: true });
      if (!a.correct) yield* helpAgain();
    }
  };
  /** The first sitting on a later calendar day; same-day sittings before it are extra practice. */
  const nextDay = function* (): Gen<number> {
    for (;;) {
      const d = yield* visit("teaching");
      if (d > day) return d;
      yield* extra();
    }
  };
  /**
   * The sitting for a memory check due on day `due`. Coming earlier is practice (teaching only);
   * it never moves the date (founder approval, 10 December 2026).
   */
  const checkVisit = function* (due: number): Gen<number> {
    for (;;) {
      const d = yield* visit("later-check", due);
      if (d >= due) return d;
      day = d;
      yield* extra();
    }
  };

  const explanationsTried: Method[] = [];
  let worked: EngineOutcome["worked"] = null;
  let bEffect: EngineOutcome["bEffect"] = null;
  let improvedAfterExplaining = false;
  let copySign = false;
  let copyingNoticed = false;
  let verifiedDay: number | null = null;
  const decisions: number[] = [];
  let referred: EngineOutcome["referred"] = null;
  let notYetConfirmed = false;
  let insufficientRecentEvidence = false;
  const laterChecks: EngineOutcome["laterChecks"] = [];
  let missedChecks = 0;
  let retaught = false;
  let revised = false;
  let lowestRung: Support | null = null;

  const refer = (why: string, evidence: number[] = []) => {
    referred = { day, why };
    log(`call in a parent or teacher: ${why}`);
    decide("parent-suggested", evidence, why);
  };

  // 0. Start.
  day = yield* visit("start");
  for (let i = 0; i < R.entryQuestions; i++) yield* ask("entry", "checkup");
  log(`mix-up ${code ?? "none seen"} identified`);
  if (start) log(`a later episode: starting with explanation ${start}, which worked last time`);

  // 1. Explanations A (twice, as a comparison) and then B. A later episode starts with the
  // explanation that worked before (A is already first; B first means B, then A).
  t.phase = "explaining";
  const order: Method[] =
    start === "B" ? ["B", "A"] : R.bCredit.repeatA ? ["A", "A", "B"] : ["A", "B"];
  const aRounds: number[] = [];
  /** Extra practice sessions before the B round started (B is credited only with none since). */
  let extrasBeforeB = 0;
  let elsewhereBeforeB = 0;
  for (const [r, m] of order.entries()) {
    if (m === "B") {
      extrasBeforeB = extras;
      elsewhereBeforeB = t.elsewhere.length;
    }
    // The first lesson may be on the day the journey starts; each round after that on a new day.
    day = r === 0 ? yield* visit("teaching") : yield* nextDay();
    learn++;
    yield* session({ kind: "lesson", method: m });
    if (!explanationsTried.includes(m)) explanationsTried.push(m);
    const got: { a: EngineAnswer; i: number }[] = [];
    for (let d = 0; d < R.afterExplain.days; d++) {
      if (d > 0) {
        day = yield* nextDay();
        learn++;
      }
      for (let i = 0; i < R.afterExplain.perDay; i++)
        got.push(yield* ask("after-explain", "independent"));
    }
    const right = got.filter((g) => g.a.correct).length;
    if (m === "A") aRounds.push(right);
    const seen = got.filter((g) => code !== null && g.a.misconception === code).length;
    const ok = right >= R.afterExplain.right && seen === 0;
    log(
      `explanation ${m}: ${right} of ${got.length} right alone, mix-up seen ${seen}: ${ok ? "worked" : "did not work"}`,
    );
    if (ok) {
      improvedAfterExplaining = true;
      const ev = got.map((g) => g.i);
      if (m === "A") {
        worked = "A";
        decide(
          "explanation-worked",
          ev,
          start === "A" ? "explanation A worked again, checked afresh" : "explanation A worked",
        );
      } else if (start === "B") {
        worked = "B";
        decide("explanation-worked", ev, "explanation B worked again, checked afresh");
      } else if (
        aRounds.every((x) => x <= R.bCredit.aMaxRight) &&
        extras === extrasBeforeB &&
        t.elsewhere.length === elsewhereBeforeB
      ) {
        worked = "B";
        bEffect = "B helped";
        decide("b-helped", ev, "A twice showed no learning; B did");
      } else if (t.elsewhere.length !== elsewhereBeforeB) {
        bEffect = "improved, B not shown to be the cause";
        log("practice on this skill in another journey during the B round: B is not credited");
        decide(
          "b-not-shown",
          ev,
          "practice on this skill elsewhere alongside B; B is not shown to be the cause",
        );
      } else if (extras !== extrasBeforeB) {
        bEffect = "improved, B not shown to be the cause";
        log("extra practice during the B round: B is not credited");
        decide("b-not-shown", ev, "extra practice alongside B; B is not shown to be the cause");
      } else {
        bEffect = "improved, B not shown to be the cause";
        log(`already ${aRounds.join(" then ")} of 4 right after A: B is not credited`);
        decide("b-not-shown", ev, "improving already with A; B is not shown to be the cause");
      }
      break;
    }
  }

  /** Daily practice with short checks alone, until verified, referred, or the window ends. */
  const teachDaily = function* (
    startRung: number,
    until: number,
  ): Gen<"verified" | "referred" | "not yet"> {
    let rung = startRung;
    let stuck = 0;
    let best = -1;
    const checks: { a: EngineAnswer; i: number; day: number }[] = [];
    let blockStart = 0;
    let need: number = R.verify.firstBlock;
    let extending = 0;
    let checkDays = 0;
    const startLearn = learn;
    const startDay = day;
    let capped = false;
    /** The day the checks alone were last asked, and the last day "stuck" was counted. */
    let checkedOn = -1;
    let stuckOn = -1;
    while (learn < until) {
      const d = yield* visit("teaching");
      if (d - startDay > R.calendarCapDays) {
        day = d;
        capped = true;
        break;
      }
      // Another session on the same day still teaches, but it is not another practice day.
      if (d > day) learn++;
      day = d;
      const support = SUPPORTS[rung];
      if (lowestRung === null || SUPPORTS.indexOf(lowestRung) < rung) lowestRung = support;
      t.rung = support;
      t.phase = rung >= R.practice.lowestRung ? "checking" : "practising";
      yield* session({ kind: "guided", support });
      let score = 0;
      let pass = false;
      if (support === "example") {
        const twin = (yield* ask("practice", "guided", {
          kind: "same-as-example",
          exampleBefore: true,
        })).a;
        const shown = (yield* ask("practice", "guided", { exampleBefore: true })).a;
        const hidden = (yield* ask("practice", "guided", {
          exampleBefore: true,
          exampleHidden: true,
        })).a;
        score = [twin, shown, hidden].filter((a) => a.correct).length;
        pass = twin.correct && shown.correct;
        if (twin.correct && shown.correct && !hidden.correct) copySign = true;
      } else {
        const n =
          rung >= R.practice.lowestRung ? R.practice.perSessionLightest : R.practice.perSession;
        for (let i = 0; i < n; i++) {
          if (support === "hint-on-request") {
            if ((yield* ask("practice", "guided", { hintBefore: true })).a.correct) score++;
          } else {
            const { a } = yield* ask("practice", "guided", { helpAfterWrong: true });
            if (a.correct) score++;
            else yield* helpAgain();
          }
        }
        pass = score >= R.practice.pass;
      }
      if (rung < R.practice.lowestRung) {
        if (pass) {
          rung++;
          best = -1;
          stuck = 0;
        } else if (score > best) {
          best = score;
          stuck = 0;
        } else if (stuckOn !== day) {
          stuck++;
          stuckOn = day;
        }
        log(`practice with ${support}: ${pass ? "passed, less help next" : "not yet"}`);
      }

      if (rung >= R.practice.lowestRung && checkedOn !== day) {
        checkedOn = day;
        checkDays++;
        const story = checkDays % 2 === 0;
        for (let i = 0; i < R.checks.perDay; i++) {
          const g = yield* ask("check", "independent", {
            kind: story && i === R.checks.perDay - 1 ? "application" : "new",
          });
          checks.push({ ...g, day });
        }
        const size = need + extending;
        if (checks.length - blockStart >= size) {
          const block = checks.slice(blockStart, blockStart + size);
          const wrong = block.filter((c) => !c.a.correct);
          const mixUp = block.some((c) => code !== null && c.a.misconception === code);
          const spread =
            new Set(block.map((c) => c.day)).size >= R.verify.minDays &&
            new Set(block.map((c) => c.a.form)).size >= R.verify.minForms &&
            block.some((c) => c.a.category === "application" && c.a.correct);
          const slipThenClean =
            extending > 0 &&
            block.slice(0, need).filter((c) => !c.a.correct).length === 1 &&
            block.slice(need).every((c) => c.a.correct);
          const ok = !mixUp && spread && (wrong.length === 0 || slipThenClean);
          log(
            `check block of ${size} answers alone: ${size - wrong.length} right: ${ok ? "verified" : "not yet"}`,
          );
          if (ok) {
            decide(
              "independent-confirmed",
              block.map((c) => c.i),
              `${size - wrong.length} of ${size} new questions right alone, on ${new Set(block.map((c) => c.day)).size} days, with a story question`,
            );
            return "verified";
          }
          if (extending === 0 && wrong.length === 1 && !mixUp && !wrong[0].a.notSure) {
            extending = R.verify.extendBy;
            log(`one careless slip: ${extending} more fresh answers, all must be right`);
          } else {
            blockStart = checks.length;
            need += R.verify.growBy;
            extending = 0;
          }
        }
      }

      if (learn - startLearn >= R.progress.earliestDay) {
        const cannotWithHints = rung < R.practice.lowestRung && stuck >= 4;
        const recent = checks.slice(-R.progress.recent);
        const flat =
          recent.length >= R.progress.recent &&
          recent.filter((c) => c.a.correct).length / recent.length <= R.progress.flatShare;
        if (cannotWithHints || flat) {
          if (copySign) copyingNoticed = true;
          refer(
            copySign
              ? "can follow a worked example but not yet do a new question alone"
              : cannotWithHints
                ? "cannot yet manage even with hints, after many sessions"
                : "no progress in the checks alone after many sessions",
            recent.map((c) => c.i),
          );
          return "referred";
        }
      }
    }
    if (capped) {
      // The child did not come back often enough within six weeks: no outcome is made up.
      log("six weeks passed without enough practice: recent evidence is insufficient");
      insufficientRecentEvidence = true;
      decide("insufficient-recent-evidence", [], "not enough practice within six weeks");
      return "not yet";
    }
    const recent = checks.slice(-R.progress.recent);
    const earlier = checks.slice(0, Math.max(0, checks.length - R.progress.recent));
    const share = (xs: typeof checks) =>
      xs.length ? xs.filter((c) => c.a.correct).length / xs.length : 0;
    const improving =
      recent.length > 0 &&
      (share(recent) >= R.progress.goodShare ||
        (earlier.length > 0 && share(recent) >= share(earlier) + R.progress.gain));
    if (
      learn === startLearn ||
      improving ||
      (recent.length > 0 && share(recent) >= R.progress.lowShare)
    ) {
      log(
        `window over: still improving (${Math.round(100 * share(recent))}% right in the latest checks): not yet confirmed, keep practising`,
      );
      decide(
        "not-yet-confirmed",
        recent.map((c) => c.i),
        "still improving; not yet confirmed",
      );
      return "not yet";
    }
    if (copySign) copyingNoticed = true;
    refer(
      copySign
        ? "can follow a worked example but not yet do a new question alone"
        : "no clear progress in the teaching window",
      recent.map((c) => c.i),
    );
    return "referred";
  };

  const verified = (result: "verified" | "referred" | "not yet") => {
    if (result === "verified") {
      verifiedDay = day;
      decisions.push(day);
      // The learning milestone: it fixes the memory-check schedule.
      milestone = day;
      sessionsAtMilestone = sessions;
      elsewhereAtMilestone = t.elsewhere.length;
      return true;
    }
    if (result === "not yet") notYetConfirmed = true;
    return false;
  };

  // 2. Daily practice with checks (a light start if an explanation worked).
  t.phase = "practising";
  const firstRung = improvedAfterExplaining ? R.practice.lowestRung : 0;
  if (verified(yield* teachDaily(firstRung, R.window)) && !worked) worked = "practice";

  /**
   * One memory check: due on day `due`, on time until `windowEnd`. It is the first thing the
   * child does in that sitting (earlier sittings are practice), with no help or feedback.
   * Missing the window is "insufficient recent evidence", never forgetting; a catch-up check
   * follows, and it is never shown as memory at one or three weeks.
   */
  const memoryCheck = function* (n: 1 | 2, due: number, windowEnd: number): Gen<boolean> {
    t.phase = "waiting-for-later-check";
    const P = R.retention;
    const label = n === 1 ? "one-week" : "three-week";
    day = yield* checkVisit(due);
    learn++;
    let late = false;
    const missed = (why: string) => {
      late = true;
      missedChecks++;
      log(`${why}: recent evidence is insufficient; a catch-up check follows`);
      decide("insufficient-recent-evidence", [], `${why}; not forgetting`);
    };
    if (day > windowEnd) missed(`the ${label} check was not taken by day ${windowEnd}`);
    const L = R.laterCheck;
    for (;;) {
      const got: { a: EngineAnswer; i: number }[] = [];
      for (let i = 0; i < L.questions; i++) got.push(yield* ask("later-check", "retest"));
      const right = got.filter((g) => g.a.correct).length;
      const seen = got.filter((g) => code !== null && g.a.misconception === code).length;
      let shown: boolean;
      const ev = got.map((g) => g.i);
      if (right >= L.passRight && seen === 0) shown = true;
      else if (right <= L.failAtMost || seen >= L.clearMixUp) shown = false;
      else {
        // The follow-up questions: first thing at the next sitting on a later day, within the
        // follow-up limit (a same-day sitting in between is practice).
        const asked = day;
        let d: number;
        for (;;) {
          d = yield* visit("later-check", asked + 1);
          if (d > asked) break;
          yield* extra();
        }
        day = d;
        learn++;
        if (d - asked > P.followUpWithinDays) {
          missed(
            `the ${label} check's follow-up questions were not taken by day ${asked + P.followUpWithinDays}`,
          );
          continue; // a catch-up check, now
        }
        const more: { a: EngineAnswer; i: number }[] = [];
        for (let i = 0; i < L.moreQuestions; i++) more.push(yield* ask("later-check", "retest"));
        ev.push(...more.map((g) => g.i));
        shown =
          more.filter((g) => g.a.correct).length >= L.morePassRight &&
          !more.some((g) => code !== null && g.a.misconception === code);
      }
      const mixUpShown = ev.some((k) => code !== null && t.answers[k].misconception === code);
      const check = {
        number: n,
        late,
        practiceSessions:
          sessions - sessionsAtMilestone + (t.elsewhere.length - elsewhereAtMilestone),
        daysSincePractice: day - lastPractice(),
        mixUpShown,
      };
      const practised = check.daysSincePractice < P.withoutPracticeDays;
      if (!shown) lastFailed = { practised, mixUpShown, late };
      const notForgetting = practised && P.failedWhilePractising === "v4.3";
      if (late) {
        log(
          `catch-up check (${right} of ${L.questions} right): ${shown ? "could still do it alone" : "could not do it alone"}`,
        );
        t.decisions.push({
          kind: shown ? "late-check-passed" : "late-check-failed",
          day,
          evidence: ev,
          note: `catch-up for the ${label} check, ${day - milestone} days after "can do it alone"; not memory at ${label === "one-week" ? "one week" : "three weeks"}`,
          check,
        });
        laterChecks.push({ day, shown, late: true });
      } else {
        log(
          `later check (${right} of ${L.questions} right): ${shown ? "remembered" : notForgetting ? "not shown alone, while practising" : "forgotten"}`,
        );
        t.decisions.push({
          kind: shown
            ? practised
              ? "alone-while-practising"
              : "remembered"
            : notForgetting
              ? "not-shown-while-practising"
              : "forgotten",
          day,
          evidence: ev,
          note: shown
            ? practised
              ? `still alone at the ${label} check, while practising (${check.practiceSessions} sessions since; last ${check.daysSincePractice} days before)`
              : "remembered alone"
            : notForgetting
              ? `not shown alone at the ${label} check, while practising (${check.practiceSessions} sessions since; last ${check.daysSincePractice} days before); mix-up ${mixUpShown ? "showed" : "did not show"}; not called forgetting`
              : "forgotten",
          check,
        });
        laterChecks.push({ day, shown });
      }
      return shown;
    }
  };
  /**
   * The two memory checks, fixed by the milestone (or, with frozen version 4's timing, the second
   * 14 days after the first). Ordinary practice never moves them.
   */
  const remembers = function* (): Gen<boolean> {
    const P = R.retention;
    const M = milestone;
    const firstDue = M + R.laterCheck.afterDays;
    if (!(yield* memoryCheck(1, firstDue, firstDue + P.firstWindowDays))) return false;
    const firstLate = laterChecks.at(-1)!.late === true;
    const secondDue =
      P.schedule === "v4"
        ? day + R.laterCheck.secondAfterDays
        : Math.max(M + P.secondAfterDays, day + (firstLate ? P.afterCatchUpDays : P.minGapDays));
    const secondWindowEnd =
      P.schedule === "v4" ? Infinity : M + P.secondAfterDays + P.secondWindowDays;
    // After a late first check the second may fall after its own window: it is then a catch-up
    // too, and never shown as memory at three weeks.
    return yield* memoryCheck(2, secondDue, secondWindowEnd);
  };
  const teachAgain = function* (why: "retaught" | "revision-needed"): Gen<boolean> {
    t.phase = "revising";
    const whilePractising =
      R.retention.failedWhilePractising === "v4.3" && lastFailed?.practised === true;
    if (whilePractising && !lastFailed!.mixUpShown) {
      // v4.3: the check was not passed after recent practice and the mix-up did not show. No new
      // lesson; practice at the lightest help, then "can do it alone" must be shown again under
      // version 4's full standard (teachDaily's check blocks, unchanged). Founder decision of
      // 10 December 2026: the same at the second failure (question 107's revision): a revision
      // lesson only when the mix-up is still demonstrated.
      practisedAgain = true;
      log(
        why === "retaught"
          ? "not shown alone while practising, mix-up not seen: practise again, then check alone"
          : "not shown alone again while practising, mix-up not seen: revision by practice, then check alone",
      );
      if (why === "revision-needed")
        decide(
          "revision-needed",
          [],
          "revision needed: practising with less help, then checking alone again; no new lesson (the mix-up did not show)",
        );
      else
        decide(
          "practise-again",
          [],
          "practising with less help, then checking alone again; no new lesson (the mix-up did not show)",
        );
      verifiedDay = null;
      return verified(yield* teachDaily(R.practice.lowestRung, learn + R.window));
    }
    if (why === "retaught") retaught = true;
    // v4.3: "forgetting" is said only after an on-time check without recent practice; a failed
    // catch-up check is not memory (frozen version 4 keeps its own wording).
    const forgot =
      R.retention.failedWhilePractising !== "v4.3" ||
      (lastFailed !== null && !lastFailed.late && !lastFailed.practised);
    const d = yield* visit("teaching");
    if (d > day) learn++;
    day = d;
    yield* session({
      kind: "lesson",
      method: worked === "A" || worked === "B" ? worked : explanationsTried.at(-1)!,
    });
    log(
      why === "retaught"
        ? whilePractising
          ? "mix-up showed again while practising: taught again, then daily practice and checks"
          : forgot
            ? "forgotten: taught again, then daily practice and checks"
            : "catch-up check not passed: taught again, then daily practice and checks"
        : whilePractising
          ? "not shown alone again: revision and teaching again, then checks alone"
          : forgot
            ? "forgotten again: revision and teaching again, then checks alone"
            : "catch-up check not passed again: revision and teaching again, then checks alone",
    );
    decide(
      why,
      [],
      why === "revision-needed"
        ? "revision needed"
        : whilePractising
          ? "the mix-up showed again at the check: taught again with the explanation that worked"
          : forgot
            ? "taught again after forgetting"
            : "taught again after a catch-up check was not passed",
    );
    verifiedDay = null;
    return verified(yield* teachDaily(R.practice.lowestRung, learn + R.window));
  };

  /** v4.3: the referral says "forgets" only if the last failed check was called forgetting. */
  const calledForgetting = () =>
    R.retention.failedWhilePractising !== "v4.3" ||
    (lastFailed !== null && !lastFailed.late && !lastFailed.practised);
  if (verifiedDay !== null && !(yield* remembers())) {
    if ((yield* teachAgain("retaught")) && !(yield* remembers())) {
      if (R.forgottenTwice === "refer") {
        refer(
          calledForgetting()
            ? "forgotten twice: needs regular revision with a parent or teacher"
            : "not shown alone at two later checks: needs regular revision with a parent or teacher",
        );
      } else {
        // Question 107: revise first; a parent only if it is still not remembered after that.
        revised = true;
        if ((yield* teachAgain("revision-needed")) && !(yield* remembers()))
          refer(
            calledForgetting()
              ? "still forgets after revision and support: regular revision with a parent helps"
              : "still not shown alone after revision and support: regular revision with a parent helps",
          );
      }
    }
  }

  if (copyingNoticed) decide("copying-noticed", [], "follows the worked example; not yet alone");
  t.phase = "finished";
  return {
    worked,
    bEffect,
    explanationsTried,
    copyingNoticed,
    lowestRung,
    verifiedDay,
    decisions,
    laterChecks,
    retaught,
    practisedAgain,
    revised,
    referred,
    notYetConfirmed,
    insufficientRecentEvidence,
    missedChecks,
    lastTeachingDay: lastTeach,
  };
}
