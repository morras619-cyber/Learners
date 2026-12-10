/**
 * Teaching engine VERSION 3 (simulation only; nothing in the app imports it). Founder,
 * 10 December 2026, after version 2 wrongly said "can do it alone" for 15% of hidden learners:
 *   - keep practising while the child is improving: slow progress is not a reason to refer;
 *   - each independent check must give NEW evidence, and repeated checks must be STRICTER, so
 *     that more chances do not make a false "can do it alone" more likely;
 *   - separate teaching from assessment: enough practice before any measuring;
 *   - allow uncertainty: if independence is not established, say "not yet confirmed";
 *   - keep the three-week limit, but running out of time must never become a success.
 *
 * How it differs from version 2 (engine.ts, kept for comparison):
 *   1. Every teaching day starts with a PRACTICE session (teaching). Help fades from a worked
 *      example to a hint on request to a hint only after a wrong answer, and stays there: there
 *      is no practice with no help at all, so a child who needs guided practice keeps getting it.
 *   2. Evidence of working alone comes only from a few CHECK questions answered alone after the
 *      practice (at most 2 a day; the locked tracker needs its latest answers on 2 days).
 *   3. VERIFYING uses non-overlapping blocks of check answers: the first block needs 5 answers
 *      alone, all right, without the mix-up, with an unfamiliar story among them, and the locked
 *      tracker's "independent" shown. A block that fails is never reused; the next block needs
 *      one more answer (6, then 7 ...).
 *   4. At the end of the window, a child whose checks are still improving is "not yet
 *      confirmed, keep practising". A parent or teacher is called in only when there is no
 *      clear progress, or the child cannot manage even with hints.
 *
 * The engine sees only the identified mix-up and the answers, never the hidden learner type.
 * Every number is a provisional setting (ENGINE_V3_RULES). Internal development and testing
 * only. Made-up learners; no real child.
 */
import type { HistoryAnswer } from "@/learning/brain";
import { SUPPORTS, type Method } from "./learner";
import { checkPool } from "./questions";
import { Run, lastTeaching, type Taught, type TeachResult } from "./engine";

export const ENGINE_V3_RULES = {
  changes: [
    "2026-12-10: version 3 (founder: Option 1 with safeguards): daily practice first, separate short checks alone, fresh and stricter evidence for each repeated check, 'not yet confirmed' instead of guessing, referral only without clear progress.",
  ],
  checkup: 3,
  /** After an explanation: alone answers per day for 2 days; worked = at least `right` right
   * and the mix-up not seen. */
  afterExplain: { perDay: 2, days: 2, right: 3 },
  /** Practice: questions per session; move to less help after `pass` right. The lowest rung
   * used is "hint after a wrong answer" (index 2). */
  practice: { perSession: 3, pass: 2, lowestRung: 2 },
  /** Check questions alone per day, once practice is at the lowest rung; every second day one
   * of them is an unfamiliar story. */
  checks: { perDay: 2 },
  /** Verifying: the first block of fresh check answers, all right; each later block one more. */
  verify: { firstBlock: 5, growBy: 1 },
  /** Teaching window in days (the founder's three weeks; a test constraint). */
  window: 21,
  /** Progress: compare the share right in the latest `recent` check answers with the earlier
   * ones. Improving: up by at least `gain`, or at least `goodShare`. Refer only when not
   * improving and below `lowShare`. Early referral (from `earliestDay`): unable to reach the
   * lowest rung even with hints, or `recent` checks with at most `flatShare` right. */
  progress: {
    recent: 6,
    gain: 0.15,
    goodShare: 0.6,
    lowShare: 0.5,
    earliestDay: 12,
    flatShare: 0.25,
  },
  /** Later check, as version 2 (with one repeat when unclear). */
  laterCheck: { afterDays: 7, questions: 3, unclearFrom: 2, passRight: 2, clearMixUp: 2 },
} as const;

export type V3Options = { window?: number };

export function teachV3(
  id: string,
  code: string,
  learner: Taught,
  opts: V3Options = {},
): TeachResult {
  const R = ENGINE_V3_RULES;
  const window = opts.window ?? R.window;
  const pool = checkPool(code);
  const r = new Run(id, code, learner, pool);
  let day = 0;
  for (let i = 0; i < R.checkup; i++) r.ask(day, { activity: "checkup" });
  r.log(0, `mix-up ${code} identified${pool.weakOnly ? "; check questions are WEAK" : ""}`);

  const explanationsTried: Method[] = [];
  let worked: TeachResult["worked"] = null;
  let copySign = false;
  let copyingNoticed = false;
  let verifiedDay: number | null = null;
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
  for (const m of ["A", "B"] as const) {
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
      `explanation ${m}: ${right} of ${got.length} right alone, mix-up seen ${seen}: ${ok ? "worked" : "did not work"}`,
    );
    if (ok) {
      worked = m;
      break;
    }
  }

  /**
   * Daily practice with short checks until verified, referred, or the window ends. Returns
   * "verified", "referred" or "not yet".
   */
  const teachDaily = (startRung: number, until: number): "verified" | "referred" | "not yet" => {
    let rung = startRung;
    let stuck = 0;
    let best = -1;
    const checks: HistoryAnswer[] = [];
    let blockStart = 0;
    let need: number = R.verify.firstBlock;
    let checkDays = 0;
    const startDay = day;
    while (day < until) {
      day++;
      // Teaching: a practice session.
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
        for (let i = 0; i < R.practice.perSession; i++) {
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

      // Assessment: short checks alone, only once practice is at the lowest rung.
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
        // A fresh block of check answers, never reused.
        if (checks.length - blockStart >= need) {
          const block = checks.slice(blockStart, blockStart + need);
          const t = r.track(day);
          const ok =
            block.every((a) => a.correct && a.misconception !== code) &&
            block.some((a) => a.category === "application") &&
            t.independent.status === "shown";
          r.log(
            day,
            `check block of ${need} answers alone: ${block.filter((a) => a.correct).length} right; tracker independent=${t.independent.status}: ${ok ? "verified" : "not yet"}`,
          );
          if (ok) return "verified";
          blockStart = checks.length;
          need += R.verify.growBy;
        }
      }

      // Early referral: no progress at all.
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
    // Window over: never a success by default.
    const recent = checks.slice(-R.progress.recent);
    const earlier = checks.slice(0, Math.max(0, checks.length - R.progress.recent));
    const share = (xs: HistoryAnswer[]) =>
      xs.length ? xs.filter((a) => a.correct).length / xs.length : 0;
    const improving =
      recent.length > 0 &&
      (share(recent) >= R.progress.goodShare ||
        (earlier.length > 0 && share(recent) >= share(earlier) + R.progress.gain));
    if (improving || (recent.length > 0 && share(recent) >= R.progress.lowShare)) {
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

  // 2. Daily practice with checks (a light start if an explanation worked).
  const start = worked ? R.practice.lowestRung : 0;
  const result = teachDaily(start, window);
  if (result === "verified") {
    verifiedDay = day;
    if (!worked) worked = "practice";
  } else if (result === "not yet") notYetConfirmed = true;

  // 3. Later check; re-teach once if forgotten.
  const later = () => {
    day = Math.max(day + 1, lastTeaching(r) + R.laterCheck.afterDays);
    const got: HistoryAnswer[] = [];
    for (let i = 0; i < R.laterCheck.questions; i++)
      got.push(r.ask(day, { activity: "retest" }).rec);
    const t = r.track(day);
    let shown = t.retention.status === "shown";
    r.log(day, `later check: retention=${t.retention.status}`);
    const right = got.filter((a) => a.correct).length;
    const seen = got.filter((a) => a.misconception === code).length;
    if (!shown && seen < R.laterCheck.clearMixUp && right >= R.laterCheck.unclearFrom) {
      day++;
      const more: HistoryAnswer[] = [];
      for (let i = 0; i < R.laterCheck.questions; i++)
        more.push(r.ask(day, { activity: "retest" }).rec);
      shown =
        more.filter((a) => a.correct).length >= R.laterCheck.passRight &&
        !more.some((a) => a.misconception === code);
      r.log(day, `second later check: ${shown ? "remembered" : "forgotten"}`);
    }
    laterChecks.push({ day, shown });
    return shown;
  };
  if (verifiedDay !== null && !later()) {
    retaught = true;
    day++;
    r.session("lesson", day);
    learner.explain(worked === "A" || worked === "B" ? worked : "B", day);
    r.log(day, "forgotten: taught again, then daily practice and checks");
    verifiedDay = null;
    const again = teachDaily(R.practice.lowestRung, day + window);
    if (again === "verified") {
      verifiedDay = day;
      if (!later()) refer("forgotten twice: needs regular revision with a parent or teacher");
    } else if (again === "not yet") notYetConfirmed = true;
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
  };
}
