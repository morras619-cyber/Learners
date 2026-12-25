/**
 * The study planner (Stage 31c). A plain function: the same calendar, study times, progress and
 * parent changes always give the same plan. Nothing here reads the database.
 *
 * - A plan exists for each test or exam with at least one topic, from at most 21 days before it
 *   (PLAN_DAYS) to the day before it.
 * - Study days: the child's usual study weekdays, minus days with sport or other events (unless
 *   the parent says those days are fine), minus days the parent skipped, plus extra days the
 *   parent added. Never on a test's own day, nor in a school holiday (LE5.18) unless the parent
 *   added that day.
 * - Each test has a review day: all its topics, with the practice test (the "dress rehearsal",
 *   Stage 31d), two days before the test where possible (Stage 47), else its last study day.
 *   On the test's own day only an optional short warm-up.
 * - When tests are close together they share the days, so every test gets some (no day ever has
 *   more than one session, so nothing piles up).
 * - Topics share the remaining days by how sure we are: a topic with a real difficulty (the
 *   existing cautious rule: several answers over at least two sessions) gets 3 shares, a topic
 *   not practised yet or still in progress 2, a topic shown as strong 1 (a short refresher).
 *   Topics practised least recently come first.
 * - A topic the Educational Brain holds is left out until it is let go (`held`): the plan never
 *   sends a child to work the Brain says must wait. The planner of #38 asks the same Brain.
 * - Missed days (LE5.13): the plan is always worked out from today, with what is left. A missed
 *   session is never carried over, added to another day or counted; a day still has one session
 *   of the same length.
 * - A topic with no practice questions in the app yet is still planned, marked "revise from
 *   your school book".
 */
import { addDays, daysBetween, weekdayOf } from "./calendar";

export const PLAN_DAYS = 21;
/** Stage 47: the dress rehearsal is at least this many days before the test, when it can be. */
export const REHEARSAL_DAYS_BEFORE = 2;
export const DEFAULT_AVAILABILITY = { weekdays: [1, 2, 3, 4], minutes: 20, busyDaysOff: true };
export const SESSION_MINUTES = [10, 15, 20, 25] as const;

export type Evidence = "difficult" | "new" | "in_progress" | "strong";
const SHARES: Record<Evidence, number> = { difficult: 3, new: 2, in_progress: 2, strong: 1 };
const ORDER: Record<Evidence, number> = { difficult: 0, new: 1, in_progress: 2, strong: 3 };

export type PlanTopic = {
  id: string;
  title: string;
  /** False: no practice questions yet, so "revise from your school book". */
  practise: boolean;
  evidence: Evidence;
  /** "YYYY-MM-DD" of the last practice, if any. */
  lastPractised: string | null;
  /**
   * Stage 47: the "Where are we?" check went poorly on this topic, so it gets one more share of
   * the days and comes first among topics with the same evidence. Planning only: it never
   * changes what the topic is called.
   */
  checkLow?: boolean;
  /**
   * The Educational Brain holds this topic now (it rests after a grown-up was asked to help), so
   * no session, review or warm-up includes it (planner decision 1, #38; LE5 section 4). It stays
   * on the test and comes back by itself when the Brain lets it go.
   */
  held?: boolean;
  /** `evidence` is the Educational Brain's own reading of the topic (Grade 6 fractions). */
  brain?: boolean;
};
export type PlanTest = {
  eventId: string;
  title: string;
  kind: "test" | "exam";
  day: string;
  subject: { code: string; name: string };
  topics: PlanTopic[];
};
export type Availability = { weekdays: number[]; minutes: number; busyDaysOff: boolean };
export type PlanInput = {
  today: string;
  tests: PlanTest[];
  availability: Availability;
  /** Days with sport, school events or "other" on the calendar. */
  busyDays: Set<string>;
  /** School and public holidays (verified dates only): no study is asked for on them. */
  holidays?: Set<string>;
  skipped: Set<string>;
  extra: Set<string>;
};
export type PlanDay = {
  day: string;
  test: Omit<PlanTest, "topics">;
  /** study: one or two topics; review: all the test's topics; test_day: optional warm-up. */
  kind: "study" | "review" | "test_day";
  topics: PlanTopic[];
};

/** Practice rounds (10 questions, about 10 minutes each) in a session of this length. */
export const roundsFor = (minutes: number) => Math.max(1, Math.floor(minutes / 10));

const shares = (t: PlanTopic) => SHARES[t.evidence] + (t.checkLow ? 1 : 0);

const byNeed = (a: PlanTopic, b: PlanTopic) =>
  ORDER[a.evidence] - ORDER[b.evidence] ||
  Number(!!b.checkLow) - Number(!!a.checkLow) ||
  (a.lastPractised ?? "").localeCompare(b.lastPractised ?? "") ||
  a.title.localeCompare(b.title);

export function makePlan(input: PlanInput): PlanDay[] {
  const { today, availability } = input;
  const tests = input.tests
    .map((t) => ({ ...t, topics: t.topics.filter((x) => !x.held) }))
    .filter((t) => t.topics.length > 0 && t.day >= today)
    .sort((a, b) => a.day.localeCompare(b.day) || a.eventId.localeCompare(b.eventId));
  if (tests.length === 0) return [];
  const testDays = new Set(tests.map((t) => t.day));
  const windowOf = (t: PlanTest) => {
    const start = addDays(t.day, -PLAN_DAYS);
    return { from: start > today ? start : today, to: addDays(t.day, -1) };
  };

  // Every day that can hold a session.
  const last = tests[tests.length - 1].day;
  const free: string[] = [];
  for (let d = today; d < last; d = addDays(d, 1)) {
    if (testDays.has(d) || input.skipped.has(d)) continue;
    const usual =
      !input.holidays?.has(d) &&
      availability.weekdays.includes(weekdayOf(d)) &&
      !(availability.busyDaysOff && input.busyDays.has(d));
    if (usual || input.extra.has(d)) free.push(d);
  }

  const owner = new Map<string, { test: PlanTest; review: boolean }>();
  const inWindow = (t: PlanTest, d: string) => {
    const w = windowOf(t);
    return d >= w.from && d <= w.to;
  };
  // 1. Each test's review day (the dress rehearsal, Stage 47): the last free day at least
  //    REHEARSAL_DAYS_BEFORE before the test, so a day or two is left to work on what it shows,
  //    when there is a study day before it; otherwise its last free day (earliest test first).
  for (const t of tests) {
    const open = [...free].reverse().filter((x) => inWindow(t, x) && !owner.has(x));
    // Early only when a study day is still left before it (a test added late: the last day).
    const early = open.find(
      (x) => x <= addDays(t.day, -REHEARSAL_DAYS_BEFORE) && open.some((y) => y < x),
    );
    const d = early ?? open[0];
    if (d) owner.set(d, { test: t, review: true });
  }
  // 2. The other days go to the test with the fewest days so far for its topics.
  const given = new Map<string, number>(tests.map((t) => [t.eventId, 0]));
  const need = (t: PlanTest) => t.topics.reduce((s, x) => s + shares(x), 0);
  for (const d of free) {
    if (owner.has(d)) continue;
    const candidates = tests.filter((t) => inWindow(t, d));
    if (candidates.length === 0) continue;
    const t = candidates.reduce((best, c) =>
      given.get(c.eventId)! / need(c) < given.get(best.eventId)! / need(best) ? c : best,
    );
    given.set(t.eventId, given.get(t.eventId)! + 1);
    owner.set(d, { test: t, review: false });
  }

  // 3. Topics for each test's study days.
  const plan: PlanDay[] = [];
  for (const t of tests) {
    const { topics, ...test } = t;
    const sorted = [...topics].sort(byNeed);
    const days = free.filter((d) => owner.get(d)?.test === t && !owner.get(d)!.review);
    const sessions = shareTopics(sorted, days.length);
    days.forEach((day, i) => plan.push({ day, test, kind: "study", topics: sessions[i] }));
    const review = free.find((d) => owner.get(d)?.test === t && owner.get(d)!.review);
    if (review) plan.push({ day: review, test, kind: "review", topics: sorted });
    // Test day: a light warm-up on the topic the child knows best (optional).
    const warmUp = [...sorted].reverse().find((x) => x.practise);
    plan.push({ day: t.day, test, kind: "test_day", topics: warmUp ? [warmUp] : [] });
  }
  return plan.sort((a, b) => a.day.localeCompare(b.day) || a.test.day.localeCompare(b.test.day));
}

/**
 * Share topics (most needed first) over `days` sessions. Enough days: each topic gets sessions in
 * proportion to its shares (at least one), spread out so a topic is not repeated on the next day
 * when another can go there. Too few days: two topics a session, the rest left for the review.
 */
export function shareTopics(topics: PlanTopic[], days: number): PlanTopic[][] {
  if (days <= 0 || topics.length === 0) return [];
  if (days < topics.length) {
    // Every day gets a session: two topics on the first days, one on the rest (at most two a
    // session; with twice as many topics as days the rest is left for the review). Before
    // 12 December 2026 the last days could be left empty, which broke the parent's page.
    const doubles = Math.min(days, topics.length - days);
    const out: PlanTopic[][] = [];
    let next = 0;
    for (let i = 0; i < days; i++) {
      const size = i < doubles ? 2 : 1;
      out.push(topics.slice(next, next + size));
      next += size;
    }
    return out;
  }
  // At least one session each; the rest go where the share is furthest ahead of the count.
  const total = topics.reduce((s, t) => s + shares(t), 0);
  const target = topics.map((t) => (shares(t) / total) * days);
  const counts = topics.map(() => 1);
  for (let left = days - topics.length; left > 0; left--) {
    let best = 0;
    for (let i = 1; i < topics.length; i++) {
      if (target[i] - counts[i] > target[best] - counts[best]) best = i;
    }
    counts[best]++;
  }
  // Spread out: never the same topic two days running if another is left; the topic with the
  // most sessions still to place goes first (ties: the most needed).
  const out: PlanTopic[][] = [];
  let previous = -1;
  for (let d = 0; d < days; d++) {
    const open = counts.map((c, i) => i).filter((i) => counts[i] > 0);
    const choices = open.filter((i) => i !== previous);
    const pool = choices.length > 0 ? choices : open;
    const pick = pool.reduce((a, b) => (counts[b] > counts[a] ? b : a));
    counts[pick]--;
    previous = pick;
    out.push([topics[pick]]);
  }
  return out;
}

/** How many days until the test, for the parent's list. */
export const daysUntil = (today: string, day: string) => daysBetween(today, day);
