/**
 * Teaching engine VERSION 4 (simulation only; nothing in the app imports it). Founder,
 * 10 December 2026: "Proceed with Option 3", after version 3 (engine-v3.ts, preserved unchanged).
 * Version 3's principles stay: practice is teaching, never proof; independent evidence comes
 * only from short checks alone; every check uses fresh answers; repeated checks need more;
 * "not yet confirmed" instead of guessing; slow progress is not a reason to refer.
 *
 * What version 4 changes, one founder priority each:
 *   1. FORGETTING. Version 3 looked once, a week after teaching. A child who forgets after more
 *      than a week was never caught, and a lucky 2 of 3 hid some who had. Version 4 looks twice,
 *      spaced (a week after teaching, then two weeks after that), with 4 questions: 3 right and
 *      no mix-up is "remembers", 1 or fewer right (or the mix-up twice) is "forgotten", and
 *      anything between gets 3 more questions on another day.
 *   2. NEEDLESS "NOT YET". Most capable learners left unconfirmed failed a block of 5 to 7
 *      answers by ONE careless slip. Version 4 does not throw such a block away: a block with one
 *      wrong answer that is not the mix-up is EXTENDED with fresh answers, which must all be
 *      right (for example 9 of 10, never a slip plus the mix-up). Independence still needs a
 *      story question right, answers on at least 2 days and in at least 2 question forms.
 *   3. EXPLANATION B. When A does not work, A is taught ONCE MORE before B (a comparison: does
 *      more of the same help?). B is credited only when neither round of A showed learning (at
 *      most 1 of 4 right each time) and the answers after B did. When the child was already
 *      improving with A, the result says "improved, but B is not shown to be the cause".
 *   4. QUESTION BURDEN. Once help is at its lightest, a practice session has 2 questions instead
 *      of 3 (the checks alone that follow still run every day).
 *
 * The engine sees only the identified mix-up and the answers, never the hidden learner type.
 * Every number is provisional (ENGINE_V4_RULES). Internal development and testing only.
 */
import type { HistoryAnswer } from "@/learning/brain";
import { SUPPORTS, type Method } from "./learner";
import { checkPool } from "./questions";
import { Run, lastTeaching, type Taught, type TeachResult } from "./engine";

export const ENGINE_V4_RULES = {
  changes: [
    "2026-12-10: version 4 (founder: Option 3, teach-4 stage): spaced later checks with clearer pass and fail; a block with one careless slip is extended with fresh answers instead of discarded; A taught twice before B, and B credited only when neither round of A showed learning; shorter practice at the lightest help.",
  ],
  checkup: 3,
  afterExplain: { perDay: 2, days: 2, right: 3 },
  /** B is credited only if at most this many were right after A (of 4). */
  bCredit: { aMaxRight: 1, repeatA: true },
  /** Practice questions per session; fewer once help is at its lightest. */
  practice: { perSession: 3, perSessionLightest: 2, pass: 2, lowestRung: 2 },
  checks: { perDay: 2 },
  /** Blocks of fresh answers alone: all right, or one slip (not the mix-up) then `extendBy`
   * more fresh answers all right. Each new block needs `growBy` more. */
  verify: { firstBlock: 5, growBy: 1, extendBy: 4, minDays: 2, minForms: 2 },
  window: 21,
  progress: {
    recent: 6,
    gain: 0.15,
    goodShare: 0.6,
    lowShare: 0.5,
    earliestDay: 12,
    flatShare: 0.25,
  },
  /** Later checks: after `afterDays`, then `secondAfterDays` after the first. */
  laterCheck: {
    afterDays: 7,
    secondAfterDays: 14,
    questions: 4,
    passRight: 3,
    failAtMost: 1,
    clearMixUp: 2,
    moreQuestions: 4,
    morePassRight: 3,
  },
};

export type V4Rules = typeof ENGINE_V4_RULES;
export type V4Options = { window?: number; rules?: V4Rules };

export type V4Result = TeachResult & {
  /** What the answers say about explanation B, when it was tried and the child then improved. */
  bEffect: "B helped" | "improved, B not shown to be the cause" | null;
  /** Each "can do it alone" decision (day), first and after re-teaching. */
  decisions: number[];
};

export function teachV4(id: string, code: string, learner: Taught, opts: V4Options = {}): V4Result {
  const R = opts.rules ?? ENGINE_V4_RULES;
  const window = opts.window ?? R.window;
  const pool = checkPool(code);
  const r = new Run(id, code, learner, pool);
  let day = 0;
  for (let i = 0; i < R.checkup; i++) r.ask(day, { activity: "checkup" });
  r.log(0, `mix-up ${code} identified${pool.weakOnly ? "; check questions are WEAK" : ""}`);

  const explanationsTried: Method[] = [];
  let worked: TeachResult["worked"] = null;
  let bEffect: V4Result["bEffect"] = null;
  let improvedAfterExplaining = false;
  let copySign = false;
  let copyingNoticed = false;
  let verifiedDay: number | null = null;
  const decisions: number[] = [];
  let referred: TeachResult["referred"] = null;
  let notYetConfirmed = false;
  const laterChecks: TeachResult["laterChecks"] = [];
  let retaught = false;
  let lowestRung: (typeof SUPPORTS)[number] | null = null;

  const refer = (why: string) => {
    referred = { day, why };
    r.log(day, `call in a parent or teacher: ${why}`);
  };

  // 1. Explanations A, then B.
  const rightAfter: Partial<Record<Method, number>> = {};
  const order: Method[] = R.bCredit.repeatA ? ["A", "A", "B"] : ["A", "B"];
  const aRounds: number[] = [];
  for (const m of order) {
    day++;
    r.session("lesson", day);
    learner.explain(m, day);
    if (!explanationsTried.includes(m)) explanationsTried.push(m);
    const got: HistoryAnswer[] = [];
    for (let d = 0; d < R.afterExplain.days; d++) {
      if (d > 0) day++;
      for (let i = 0; i < R.afterExplain.perDay; i++)
        got.push(r.ask(day, { activity: "independent" }).rec);
    }
    const right = got.filter((a) => a.correct).length;
    rightAfter[m] = right;
    if (m === "A") aRounds.push(right);
    const seen = got.filter((a) => a.misconception === code).length;
    const ok = right >= R.afterExplain.right && seen === 0;
    r.log(
      day,
      `explanation ${m}: ${right} of ${got.length} right alone, mix-up seen ${seen}: ${ok ? "worked" : "did not work"}`,
    );
    if (ok) {
      improvedAfterExplaining = true;
      if (m === "A") worked = "A";
      else if (aRounds.every((x) => x <= R.bCredit.aMaxRight)) {
        worked = "B";
        bEffect = "B helped";
      } else {
        bEffect = "improved, B not shown to be the cause";
        r.log(day, `already ${aRounds.join(" then ")} of 4 right after A: B is not credited`);
      }
      break;
    }
  }

  const teachDaily = (startRung: number, until: number): "verified" | "referred" | "not yet" => {
    let rung = startRung;
    let stuck = 0;
    let best = -1;
    const checks: HistoryAnswer[] = [];
    let blockStart = 0;
    let need: number = R.verify.firstBlock;
    let extending = 0;
    let checkDays = 0;
    const startDay = day;
    while (day < until) {
      day++;
      const support = SUPPORTS[rung];
      if (lowestRung === null || SUPPORTS.indexOf(lowestRung) < rung) lowestRung = support;
      r.session("guided", day);
      learner.practise(support, day);
      let score = 0;
      let pass = false;
      if (support === "example") {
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
        score = [twin, shown, hidden].filter((a) => a.correct).length;
        pass = twin.correct && shown.correct;
        if (twin.correct && shown.correct && !hidden.correct) copySign = true;
      } else {
        const n =
          rung >= R.practice.lowestRung ? R.practice.perSessionLightest : R.practice.perSession;
        for (let i = 0; i < n; i++) {
          if (support === "hint-on-request") {
            if (r.ask(day, { activity: "guided", hintBefore: true }).rec.correct) score++;
          } else {
            const { q, rec } = r.ask(day, { activity: "guided" });
            if (rec.correct) score++;
            else r.helpAgain(day, q);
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
        } else stuck++;
        r.log(day, `practice with ${support}: ${pass ? "passed, less help next" : "not yet"}`);
      }

      if (rung >= R.practice.lowestRung) {
        checkDays++;
        const story = checkDays % 2 === 0;
        for (let i = 0; i < R.checks.perDay; i++)
          checks.push(
            r.ask(day, {
              kind: story && i === R.checks.perDay - 1 ? "application" : "new",
              activity: "independent",
            }).rec,
          );
        const size = need + extending;
        if (checks.length - blockStart >= size) {
          const block = checks.slice(blockStart, blockStart + size);
          const wrong = block.filter((a) => !a.correct);
          const mixUp = block.some((a) => a.misconception === code);
          const spread =
            new Set(block.map((a) => a.at.toISOString().slice(0, 10))).size >= R.verify.minDays &&
            new Set(block.map((a) => a.form)).size >= R.verify.minForms &&
            block.some((a) => a.category === "application" && a.correct);
          const firstPart = block.slice(0, need);
          const slipThenClean =
            extending > 0 &&
            firstPart.filter((a) => !a.correct).length === 1 &&
            block.slice(need).every((a) => a.correct);
          const ok = !mixUp && spread && (wrong.length === 0 || slipThenClean);
          r.log(
            day,
            `check block of ${size} answers alone: ${size - wrong.length} right: ${ok ? "verified" : "not yet"}`,
          );
          if (ok) return "verified";
          if (extending === 0 && wrong.length === 1 && !mixUp && !wrong[0].notSure) {
            extending = R.verify.extendBy;
            r.log(day, `one careless slip: ${extending} more fresh answers, all must be right`);
          } else {
            blockStart = checks.length;
            need += R.verify.growBy;
            extending = 0;
          }
        }
      }

      if (day - startDay >= R.progress.earliestDay) {
        const cannotWithHints = rung < R.practice.lowestRung && stuck >= 4;
        const recent = checks.slice(-R.progress.recent);
        const flat =
          recent.length >= R.progress.recent &&
          recent.filter((a) => a.correct).length / recent.length <= R.progress.flatShare;
        if (cannotWithHints || flat) {
          if (copySign) copyingNoticed = true;
          refer(
            copySign
              ? "can follow a worked example but not yet do a new question alone"
              : cannotWithHints
                ? "cannot yet manage even with hints, after many sessions"
                : "no progress in the checks alone after many sessions",
          );
          return "referred";
        }
      }
    }
    const recent = checks.slice(-R.progress.recent);
    const earlier = checks.slice(0, Math.max(0, checks.length - R.progress.recent));
    const share = (xs: HistoryAnswer[]) =>
      xs.length ? xs.filter((a) => a.correct).length / xs.length : 0;
    const improving =
      recent.length > 0 &&
      (share(recent) >= R.progress.goodShare ||
        (earlier.length > 0 && share(recent) >= share(earlier) + R.progress.gain));
    // Time ran out before any practice: no evidence either way, so "not yet", never a referral
    // without evidence. (Practice that never got past heavy help IS evidence.)
    if (
      day === startDay ||
      improving ||
      (recent.length > 0 && share(recent) >= R.progress.lowShare)
    ) {
      r.log(
        day,
        `window over: still improving (${Math.round(100 * share(recent))}% right in the latest checks): not yet confirmed, keep practising`,
      );
      return "not yet";
    }
    if (copySign) copyingNoticed = true;
    refer(
      copySign
        ? "can follow a worked example but not yet do a new question alone"
        : "no clear progress in the teaching window",
    );
    return "referred";
  };

  const start = improvedAfterExplaining ? R.practice.lowestRung : 0;
  const verified = (result: ReturnType<typeof teachDaily>) => {
    if (result === "verified") {
      verifiedDay = day;
      decisions.push(day);
      return true;
    }
    if (result === "not yet") notYetConfirmed = true;
    return false;
  };
  if (verified(teachDaily(start, window)) && !worked) worked = "practice";

  /** One later check `wait` days after the last teaching (or the previous check). */
  const later = (from: number, wait: number) => {
    day = Math.max(day + 1, from + wait);
    const L = R.laterCheck;
    const got: HistoryAnswer[] = [];
    for (let i = 0; i < L.questions; i++) got.push(r.ask(day, { activity: "retest" }).rec);
    const right = got.filter((a) => a.correct).length;
    const seen = got.filter((a) => a.misconception === code).length;
    let shown: boolean;
    if (right >= L.passRight && seen === 0) shown = true;
    else if (right <= L.failAtMost || seen >= L.clearMixUp) shown = false;
    else {
      day++;
      const more: HistoryAnswer[] = [];
      for (let i = 0; i < L.moreQuestions; i++) more.push(r.ask(day, { activity: "retest" }).rec);
      shown =
        more.filter((a) => a.correct).length >= L.morePassRight &&
        !more.some((a) => a.misconception === code);
    }
    r.log(
      day,
      `later check (${right} of ${L.questions} right): ${shown ? "remembered" : "forgotten"}`,
    );
    laterChecks.push({ day, shown });
    return shown;
  };
  /** The spaced pair of later checks; true if remembered both times. */
  const remembers = () => {
    if (!later(lastTeaching(r), R.laterCheck.afterDays)) return false;
    return later(day, R.laterCheck.secondAfterDays);
  };

  if (verifiedDay !== null && !remembers()) {
    retaught = true;
    day++;
    r.session("lesson", day);
    learner.explain(worked === "A" || worked === "B" ? worked : explanationsTried.at(-1)!, day);
    r.log(day, "forgotten: taught again, then daily practice and checks");
    verifiedDay = null;
    if (verified(teachDaily(R.practice.lowestRung, day + window)) && !remembers())
      refer("forgotten twice: needs regular revision with a parent or teacher");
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
    notYetConfirmed,
    bEffect,
    decisions,
  };
}
