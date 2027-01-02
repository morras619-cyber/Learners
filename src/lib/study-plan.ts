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
 * - Several papers close together (`examWeeks`; founder, 31 December 2026, #176):
 *   - what a paper already had counts: days still go to the papers that had least, and of those
 *     to the one left longest. Only work that was done counts, never a day that was missed;
 *   - the review days found above are handed out in the order of the papers, so no paper waits
 *     longest for no reason;
 *   - where there are fewer study days than papers, two papers share one session: one round each,
 *     in the same minutes. Never more than two, and never a longer session;
 *   - on a paper's own day, one round at most (optional) for the NEXT paper, only when no ordinary
 *     study day lies between them. It counts inside the day's minutes, and a day that is busy,
 *     skipped, a holiday or not a study day gets none. Where nothing fits, nothing is planned:
 *     the parent's page says so.
 * - A topic with no practice questions is still planned, marked "revise from
 *   your school book".
 * - Prescribed works (#176, step 6): the child reads on in the book, story, play or poem at every
 *   study session of that paper, one round's time of the SAME minutes, the works turn by turn. In a
 *   session of one round, reading and a topic take turns by day. The review has them all.
 */
import { addDays, daysBetween, weekdayOf, type Scope, type Work } from "./calendar";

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
   * The Brain waits for the later check, but ordinary practice here is still established as hard
   * (#167): the days and the order stay those of a hard topic. Planning only, like `checkLow`.
   */
  practiceHard?: boolean;
  /**
   * The Educational Brain holds this topic now (it rests after a grown-up was asked to help), so
   * no session, review or warm-up includes it (planner decision 1, #38; LE5 section 4). It stays
   * on the test and comes back by itself when the Brain lets it go.
   */
  held?: boolean;
  /** `evidence` is the Educational Brain's own reading of the topic (Grade 6 fractions). */
  brain?: boolean;
  /** Only these parts (objectives) of the topic are in the test, as the parent ticked. */
  parts?: string[];
  /** Not in the test as far as we know: general revision, and named so. */
  general?: true;
  /** Not a topic but a prescribed work: `id` is the work's own, and it is only ever read. */
  work?: Work;
};
export type PlanTest = {
  eventId: string;
  title: string;
  kind: "test" | "exam";
  day: string;
  subject: { code: string; name: string };
  topics: PlanTopic[];
  /** The prescribed works, in the parent's order. */
  works?: PlanTopic[];
  /** How sure the parent is of what it covers. Null: not answered, never read as confirmed. */
  scope?: Scope | null;
  /**
   * Days before today with finished work on its topics, in this paper's own weeks, and the last of
   * them. The plan is made again every day: without this, a paper that had its days would ask for
   * them again and the others would never get theirs (`examWeeks`).
   */
  had?: { days: number; last: string };
};
export type Availability = { weekdays: number[]; minutes: number; busyDaysOff: boolean };
export type PlanInput = {
  today: string;
  tests: PlanTest[];
  availability: Availability;
  /** Papers close together share days and get a last look (#176). Off: the plan of Stage 31/47. */
  examWeeks?: boolean;
  /** Days with sport, school events or "other" on the calendar. */
  busyDays: Set<string>;
  /** School and public holidays (verified dates only): no study is asked for on them. */
  holidays?: Set<string>;
  skipped: Set<string>;
  extra: Set<string>;
};
export type PlanDay = {
  day: string;
  test: Omit<PlanTest, "topics" | "works" | "had">;
  /**
   * study: one or two topics; review: all the test's topics; test_day: optional warm-up;
   * next_paper: on another paper's day, one optional round for this one.
   */
  kind: "study" | "review" | "test_day" | "next_paper";
  topics: PlanTopic[];
  /** Two papers share this day's session: practice rounds for this one. Absent: all of them. */
  rounds?: number;
};
/** Something the child may do, never something to be asked, reminded or counted for. */
export const isOptional = (d: Pick<PlanDay, "kind">) =>
  d.kind === "test_day" || d.kind === "next_paper";

/** One practice round, in minutes. */
export const ROUND_MINUTES = 10;
/** Practice rounds (10 questions, about 10 minutes each) in a session of this length. */
export const roundsFor = (minutes: number) => Math.max(1, Math.floor(minutes / ROUND_MINUTES));
/** This paper's own part of the day: a shared day is never told as the whole day for each paper. */
export const minutesOf = (d: { rounds?: number }, minutes: number) =>
  d.rounds === undefined ? minutes : d.rounds * ROUND_MINUTES;

const need = (t: PlanTopic): Evidence => (t.practiceHard ? "difficult" : t.evidence);
const shares = (t: PlanTopic) => SHARES[need(t)] + (t.checkLow ? 1 : 0);

const byNeed = (a: PlanTopic, b: PlanTopic) =>
  ORDER[need(a)] - ORDER[need(b)] ||
  Number(!!b.checkLow) - Number(!!a.checkLow) ||
  (a.lastPractised ?? "").localeCompare(b.lastPractised ?? "") ||
  a.title.localeCompare(b.title);

const paperOf = ({ eventId, title, kind, day, subject, scope }: PlanTest) => ({
  eventId,
  title,
  kind,
  day,
  subject,
  ...(scope !== undefined && { scope }),
});

/** Does this day hold reading beside a round? Then the round's own part is one round less. */
export const readsToo = (d: Pick<PlanDay, "topics">) =>
  d.topics.some((t) => t.work) && d.topics.some((t) => t.practise);

export function makePlan(input: PlanInput): PlanDay[] {
  const { today, availability } = input;
  const tests = input.tests
    .map((t) => ({ ...t, topics: t.topics.filter((x) => !x.held) }))
    .filter((t) => t.topics.length + (t.works?.length ?? 0) > 0 && t.day >= today)
    .sort((a, b) => a.day.localeCompare(b.day) || a.eventId.localeCompare(b.eventId));
  if (tests.length === 0) return [];
  const testDays = new Set(tests.map((t) => t.day));
  const windowOf = (t: PlanTest) => {
    const start = addDays(t.day, -PLAN_DAYS);
    return { from: start > today ? start : today, to: addDays(t.day, -1) };
  };

  const mayStudy = (d: string) =>
    !input.skipped.has(d) &&
    (input.extra.has(d) ||
      (!input.holidays?.has(d) &&
        availability.weekdays.includes(weekdayOf(d)) &&
        !(availability.busyDaysOff && input.busyDays.has(d))));

  // Every day that can hold a session.
  const last = tests[tests.length - 1].day;
  const free: string[] = [];
  for (let d = today; d < last; d = addDays(d, 1)) {
    if (testDays.has(d) || !mayStudy(d)) continue;
    free.push(d);
  }

  // A paper's own day leads to the next paper day, where no ordinary study day lies between them.
  const paperDays = [...testDays].sort();
  const lastLook = new Map<string, string>();
  if (input.examWeeks)
    paperDays.forEach((d, i) => {
      const next = paperDays[i + 1];
      if (next && mayStudy(d) && !free.some((x) => x > d && x < next)) lastLook.set(next, d);
    });
  const had = (t: PlanTest) => (input.examWeeks && t.had) || { days: 0, last: "" };

  const owner = new Map<string, { test: PlanTest; review: boolean }>();
  const inWindow = (t: PlanTest, d: string) => {
    const w = windowOf(t);
    return d >= w.from && d <= w.to;
  };
  // 1. Each test's review day (the dress rehearsal, Stage 47): the last free day at least
  //    REHEARSAL_DAYS_BEFORE before the test, so a day or two is left to work on what it shows,
  //    when there is a study day before it; otherwise its last free day (earliest test first).
  //    In exam weeks a paper without a last look comes first, then the paper that had least.
  const claims = [...tests].sort(
    (a, b) =>
      Number(lastLook.has(a.day)) - Number(lastLook.has(b.day)) ||
      had(a).days - had(b).days ||
      had(a).last.localeCompare(had(b).last) ||
      tests.indexOf(a) - tests.indexOf(b),
  );
  for (const t of input.examWeeks ? claims : tests) {
    const open = [...free].reverse().filter((x) => inWindow(t, x) && !owner.has(x));
    // Early only when a study day is still left before it (a test added late: the last day).
    const early = open.find(
      (x) => x <= addDays(t.day, -REHEARSAL_DAYS_BEFORE) && open.some((y) => y < x),
    );
    const d = early ?? open[0];
    if (d) owner.set(d, { test: t, review: true });
  }
  if (input.examWeeks) {
    // Papers with such a last look can wait a little longer than those without: each group shares
    // its own days, earliest paper first. Every day stays inside its paper's window that way.
    const days = (looked: boolean) =>
      [...owner].filter(([, o]) => lastLook.has(o.test.day) === looked);
    for (const group of [days(false), days(true)]) {
      const mine = group.map(([d]) => d).sort();
      const papers = group
        .map(([, o]) => o.test)
        .sort((a, b) => tests.indexOf(a) - tests.indexOf(b));
      mine.forEach((d, i) => owner.set(d, { test: papers[i], review: true }));
    }
  }
  // 2. The other days go to the test with the fewest days so far for its topics.
  const given = new Map<string, number>(tests.map((t) => [t.eventId, had(t).days]));
  const need = (t: PlanTest) =>
    [...t.topics, ...(t.works ?? [])].reduce((s, x) => s + shares(x), 0);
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

  // Fewer days than papers: two papers share a session, one round each (examWeeks).
  const second = new Map<string, PlanTest>();
  if (input.examWeeks && roundsFor(availability.minutes) >= 2) {
    const daysOf = (t: PlanTest) => [...owner].filter(([, o]) => o.test === t);
    for (const t of tests) {
      if (given.get(t.eventId)! > 0) continue;
      const reviewed = daysOf(t).length > 0;
      const open = free.filter((d) => inWindow(t, d) && owner.has(d) && !second.has(d));
      const mostDays = (ds: string[]) =>
        ds.reduce<string | undefined>(
          (best, d) =>
            !best || daysOf(owner.get(d)!.test).length >= daysOf(owner.get(best)!.test).length
              ? d
              : best,
          undefined,
        );
      // A review day is only shared for a paper that would otherwise get no day at all.
      const day =
        mostDays(open.filter((d) => !owner.get(d)!.review)) ??
        (reviewed ? undefined : mostDays(open.filter((d) => owner.get(d)!.test !== t)));
      if (!day || owner.get(day)!.test === t) continue;
      second.set(day, t);
      owner.set(day, { ...owner.get(day)!, review: false });
    }
  }

  // 3. Topics for each test's study days.
  const plan: PlanDay[] = [];
  for (const t of tests) {
    const { topics, works = [] } = t;
    const test = paperOf(t);
    const sorted = [...topics].sort(byNeed);
    const days = free.filter(
      (d) => (owner.get(d)?.test === t && !owner.get(d)!.review) || second.get(d) === t,
    );
    const oneRound = (day: string) => second.has(day) || roundsFor(availability.minutes) < 2;
    /** What is read on this day: turn by turn, the same however often the plan is made again. */
    const reading = (day: string) => {
      const n = daysBetween(day, t.day);
      if (works.length === 0 || (sorted.length > 0 && oneRound(day) && n % 2 === 0)) return null;
      return works[(sorted.length > 0 && oneRound(day) ? (n - 1) / 2 : n) % works.length];
    };
    /** Only reading: there is no topic, or this one round is the book's turn. */
    const onlyReads = (day: string) => !!reading(day) && (sorted.length === 0 || oneRound(day));
    const sessions = shareTopics(sorted, days.filter((d) => !onlyReads(d)).length);
    // Half a session holds one topic; what it cannot hold goes to a later session with room.
    let over: PlanTopic[] = [];
    let i = 0;
    days.forEach((day) => {
      const shared = second.has(day);
      const work = reading(day);
      const rounds = shared && { rounds: 1 };
      if (work && onlyReads(day)) {
        plan.push({ day, test, kind: "study", topics: [work], ...rounds });
        return;
      }
      const all = [...over, ...sessions[i++].filter((x) => !over.includes(x))];
      const room = shared || work ? 1 : 2;
      over = all.slice(room);
      plan.push({
        day,
        test,
        kind: "study",
        topics: [...all.slice(0, room), ...(work ? [work] : [])],
        ...rounds,
      });
    });
    const review = free.find((d) => owner.get(d)?.test === t && owner.get(d)!.review);
    if (review) plan.push({ day: review, test, kind: "review", topics: [...sorted, ...works] });
    // Test day: a light warm-up on the topic the child knows best (optional).
    const warmUp = [...sorted].reverse().find((x) => x.practise);
    plan.push({ day: t.day, test, kind: "test_day", topics: warmUp ? [warmUp] : [] });
  }
  // 4. The last look: one paper of the next paper day, the one with the least so far.
  for (const [next, day] of lastLook) {
    const planned = (t: PlanTest) =>
      plan.filter((d) => d.test.eventId === t.eventId && !isOptional(d)).length;
    const t = tests
      .filter((x) => x.day === next && inWindow(x, day))
      .reduce<PlanTest | null>((a, b) => (!a || planned(b) < planned(a) ? b : a), null);
    // Something already met before something new: this is the evening before a paper.
    const topic = t && [...t.topics].sort(byNeed).filter((x) => x.practise);
    const pick = topic && (topic.find((x) => x.evidence !== "new") ?? topic[0]);
    if (!t || !pick) continue;
    plan.push({ day, test: paperOf(t), kind: "next_paper", topics: [pick], rounds: 1 });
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
