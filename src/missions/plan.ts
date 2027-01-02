/**
 * Daily missions (Stage 32): which steps make up a child's "Today's adventure".
 *
 * A pure function: it gets the facts about the child (gathered elsewhere from the study plan,
 * the check-ups, mastery, "in class now" and the curriculum order) and returns the steps. All
 * the numbers are in RULES so they can be changed after a teacher's review. The plan, in short
 * (docs/specs/stage-32-daily-missions.md, section 2):
 *
 * - Skipped day: no mission. Test day: the study plan's warm-up only. Not a study day: a light
 *   mission of one short revision step, if one is due.
 * - Study day: steps are added in order of importance until the parent's minutes are used,
 *   at about a minute a question for every child, however fast or slowly they answer (#115,
 *   #116: speed never decides what a child is offered): Get ready / Book revision (the study plan's work), Fix a
 *   mix-up, Remember, Keep it strong, In class now, Something new.
 * - Tests take at most about two-thirds of the time; a subject without a test soon keeps a
 *   place; several tests share Get ready nearest first, at most 2 steps per test.
 * - Remember is only for topics still being learned, Keep it strong only for mastered ones; a
 *   topic is never in a mission twice.
 */

export const RULES = {
  /** Test work (Get ready, Book revision) takes at most this share of the time. */
  testShare: 2 / 3,
  /** The last step may go over the minutes by at most this. */
  overrunMinutes: 3,
  maxSteps: 4,
  /** Get ready steps per test per day. */
  maxPerTest: 2,
  /** A day that is not a study day: about 5 minutes. */
  lightMinutes: 5,
  /** Every question counts as this long, for every child: never from how fast they answer. */
  secondsPerQuestion: 60,
  /** A check-up step (a lesson or a few questions with hints). */
  fixMinutes: 6,
  /** "Revise this from your school book". */
  bookMinutes: 10,
  /** A test "soon" for the balance rule. */
  testSoonDays: 7,
  /** Days after the last practice before a topic is due again. */
  dueAfterDays: { flagged: 2, learning: 4, mastered: 14, masteredKept: 30 },
  roundSize: 10,
  shortRoundSize: 5,
} as const;

export type StepKind =
  "get_ready" | "book" | "fix" | "remember" | "keep_strong" | "in_class" | "new";

export type TopicRef = { id: string; subjectCode: string; title: string };

/** How well a practised topic is known (from its objectives' mastery). */
export type TopicState = "flagged" | "learning" | "mastered";

export type TopicFact = TopicRef & {
  state: TopicState;
  /** The South African day it was last practised, "YYYY-MM-DD". */
  lastPractised: string;
  /** Already brought back once as "Keep it strong" since it was mastered. */
  keptStrong: boolean;
};

/** One test's work for today from the study plan (Stage 31c). */
export type PlanToday = {
  eventId: string;
  title: string;
  testDay: string;
  kind: "study" | "review" | "test_day";
  topics: (TopicRef & { practise: boolean })[];
};

export type MissionInput = {
  day: string;
  /** From the study times: a study day, an extra day, a skipped day or another day. */
  studyDay: "study" | "extra" | "skipped" | "off";
  minutes: number;
  planToday: PlanToday[];
  /** Check-up skills with a next step, most important first. */
  fixTopics: TopicRef[];
  /** Topics the child has practised. */
  topics: TopicFact[];
  /** Subjects with a test or exam in the next 7 days. */
  testSubjects: string[];
  inClass: TopicRef[];
  /** The next topics not started yet, in the curriculum's order. */
  nextNew: TopicRef[];
  /** Topics finished already today (not suggested again, except the study plan's own). */
  practisedToday: string[];
};

export type Reason =
  | { code: "test"; eventId: string; testTitle: string; testDay: string }
  | { code: "warm_up"; eventId: string; testTitle: string; testDay: string }
  | { code: "fix" }
  | { code: "revision"; lastPractised: string; daysAgo: number }
  | { code: "keep_strong"; lastPractised: string; daysAgo: number }
  | { code: "in_class" }
  | { code: "new" };

export type MissionStep = {
  kind: StepKind;
  topic: TopicRef;
  /** Questions in the round; null for a check-up step or school-book revision. */
  size: 5 | 10 | null;
  /** Estimated minutes, the same for every child. */
  minutes: number;
  reason: Reason;
  /** Chosen to keep a subject without a test going during test time. */
  balance?: true;
};

export type Mission = { steps: MissionStep[]; minutes: number; budget: number };

const DAY_MS = 86_400_000;
const daysBetween = (from: string, to: string) =>
  Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS);

/**
 * A topic's state from its objectives' mastery; null if none has been practised. Flagged (the
 * existing cautious "needs practice" rule) and not-yet-strong objectives count as still
 * learning; only a topic whose practised objectives are all strong is mastered.
 */
export function topicState(
  objectives: { level: string; needsPractice: boolean }[],
): TopicState | null {
  // First: difficulty can be known where nothing was done without help yet (#117, WP01).
  if (objectives.some((o) => o.needsPractice)) return "flagged";
  const practised = objectives.filter((o) => o.level !== "not_started");
  if (practised.length === 0) return null;
  if (practised.some((o) => o.level !== "strong")) return "learning";
  return "mastered";
}

/** Days after the last practice before the topic is due again. */
export function dueAfter(t: Pick<TopicFact, "state" | "keptStrong">) {
  const d = RULES.dueAfterDays;
  if (t.state === "flagged") return d.flagged;
  if (t.state === "learning") return d.learning;
  return t.keptStrong ? d.masteredKept : d.mastered;
}

/** Minutes for a step (at least 1). */
function stepMinutes(kind: StepKind, size: number | null) {
  if (kind === "fix") return RULES.fixMinutes;
  if (kind === "book" || size === null) return RULES.bookMinutes;
  return Math.max(1, Math.round((size * RULES.secondsPerQuestion) / 60));
}

type Candidate = Omit<MissionStep, "minutes">;

/** Revision due today, most overdue first: Remember (still learning) and Keep it strong. */
function revisionDue(input: MissionInput, skip: Set<string>) {
  const due = input.topics
    .filter((t) => !skip.has(t.id))
    .map((t) => ({ t, ago: daysBetween(t.lastPractised, input.day) }))
    .filter(({ t, ago }) => ago >= dueAfter(t))
    .sort((a, b) => b.ago - dueAfter(b.t) - (a.ago - dueAfter(a.t)));
  const step = ({ t, ago }: (typeof due)[number]): Candidate => {
    const topic = { id: t.id, subjectCode: t.subjectCode, title: t.title };
    return t.state === "mastered"
      ? {
          kind: "keep_strong",
          topic,
          size: RULES.shortRoundSize,
          reason: { code: "keep_strong", lastPractised: t.lastPractised, daysAgo: ago },
        }
      : {
          kind: "remember",
          topic,
          size: RULES.shortRoundSize,
          reason: { code: "revision", lastPractised: t.lastPractised, daysAgo: ago },
        };
  };
  return {
    remember: due.filter(({ t }) => t.state !== "mastered").map(step),
    keepStrong: due.filter(({ t }) => t.state === "mastered").map(step),
  };
}

/**
 * The steps that are not the study plan's, in order of importance (Fix a mix-up, Remember, Keep
 * it strong, In class now, Something new), each topic once, leaving out the topics in `skip`.
 */
function otherChoices(input: MissionInput, skip: Set<string>): Candidate[] {
  const fix: Candidate[] = input.fixTopics
    .filter((t) => !skip.has(t.id))
    .slice(0, 1)
    .map((topic) => ({ kind: "fix", topic, size: null, reason: { code: "fix" } }));
  const { remember, keepStrong } = revisionDue(
    input,
    new Set([...skip, ...fix.map((f) => f.topic.id)]),
  );
  const plain = (kind: "in_class" | "new", list: TopicRef[]): Candidate[] =>
    list
      .filter((t) => !skip.has(t.id))
      .map((topic) => ({ kind, topic, size: RULES.roundSize, reason: { code: kind } }));
  const seen = new Set<string>();
  return [
    ...fix,
    ...remember,
    ...keepStrong,
    ...plain("in_class", input.inClass),
    ...plain("new", input.nextNew),
  ].filter((c) => !seen.has(c.topic.id) && seen.add(c.topic.id));
}

/**
 * "Something else" for a step: the next choice of the same kind, or else the most important
 * other choice. Never a topic in `exclude` (the mission's own topics, and ones already swapped
 * away), never the study plan's Get ready. Null when there is nothing else.
 */
export function swapChoice(
  input: MissionInput,
  step: Pick<MissionStep, "kind">,
  exclude: Set<string>,
): MissionStep | null {
  if (step.kind === "get_ready") return null;
  const skip = new Set([...exclude, ...input.practisedToday]);
  // Fix a mix-up is limited to one a day in a mission, but a swap may offer the next one.
  const fixes: Candidate[] = input.fixTopics
    .filter((t) => !skip.has(t.id))
    .map((topic) => ({ kind: "fix", topic, size: null, reason: { code: "fix" } }));
  const choices = [...fixes, ...otherChoices(input, skip)];
  const pick = choices.find((c) => c.kind === step.kind) ?? choices[0];
  return pick ? { ...pick, minutes: stepMinutes(pick.kind, pick.size) } : null;
}

export function makeMission(input: MissionInput): Mission {
  const est = (c: Candidate) => stepMinutes(c.kind, c.size);
  const done = new Set(input.practisedToday);
  const withMinutes = (c: Candidate): MissionStep => ({ ...c, minutes: est(c) });
  const result = (steps: MissionStep[], budget: number): Mission => ({
    steps,
    minutes: steps.reduce((s, x) => s + x.minutes, 0),
    budget,
  });

  if (input.studyDay === "skipped") return result([], 0);

  // Test day: only the study plan's warm-up (one short round), nothing else.
  const testDay = input.planToday.find((p) => p.kind === "test_day");
  if (testDay) {
    const first = testDay.topics.find((t) => t.practise);
    if (!first) return result([], 0);
    const topic = { id: first.id, subjectCode: first.subjectCode, title: first.title };
    return result(
      [
        withMinutes({
          kind: "get_ready",
          topic,
          size: RULES.shortRoundSize,
          reason: {
            code: "warm_up",
            eventId: testDay.eventId,
            testTitle: testDay.title,
            testDay: testDay.testDay,
          },
        }),
      ],
      RULES.lightMinutes,
    );
  }

  // Not a study day: one short revision step, if one is due.
  if (input.studyDay === "off") {
    const { remember, keepStrong } = revisionDue(input, done);
    const pick = remember[0] ?? keepStrong[0];
    return result(pick ? [withMinutes(pick)] : [], RULES.lightMinutes);
  }

  const budget = input.minutes;
  const steps: MissionStep[] = [];
  const used = new Set<string>();
  const total = () => steps.reduce((s, x) => s + x.minutes, 0);
  const fits = (m: number) =>
    steps.length < RULES.maxSteps && total() + m <= budget + RULES.overrunMinutes;
  const add = (c: Candidate, extra?: { balance: true }) => {
    steps.push({ ...withMinutes(c), ...extra });
    used.add(c.topic.id);
  };

  // 1. The study plan's work for today, nearest test first, taking turns between tests.
  const tests = input.planToday
    .filter((p) => p.kind !== "test_day")
    .sort((a, b) => a.testDay.localeCompare(b.testDay) || a.eventId.localeCompare(b.eventId));
  const testQueue: Candidate[] = [];
  for (let i = 0; i < RULES.maxPerTest; i++) {
    for (const p of tests) {
      const t = p.topics[i];
      if (!t) continue;
      const { practise, ...topic } = t;
      testQueue.push({
        kind: practise ? "get_ready" : "book",
        topic,
        size: practise ? RULES.roundSize : null,
        reason: { code: "test", eventId: p.eventId, testTitle: p.title, testDay: p.testDay },
      });
    }
  }
  const testCap = budget * RULES.testShare;
  let testMinutes = 0;
  for (const c of testQueue) {
    if (used.has(c.topic.id)) continue;
    const m = est(c);
    // The first one always has a place; after that, at most about two-thirds of the time.
    if ((steps.length === 0 || testMinutes + m <= testCap) && fits(m)) {
      add(c);
      testMinutes += m;
    }
  }

  // 2. Everything else, in order of importance; each topic once.
  const others = otherChoices(input, new Set([...used, ...done]));

  // Balance: during test time, a subject without a test soon keeps a place - the one practised
  // least recently, so no subject is left out for long.
  const testSubjects = new Set(input.testSubjects);
  if (testSubjects.size > 0 && steps.length > 0) {
    const lastBySubject = new Map<string, string>();
    for (const t of input.topics) {
      const was = lastBySubject.get(t.subjectCode);
      if (!was || t.lastPractised > was) lastBySubject.set(t.subjectCode, t.lastPractised);
    }
    const choice = others
      .map((c, order) => ({ c, order, last: lastBySubject.get(c.topic.subjectCode) ?? "" }))
      .filter(({ c }) => !testSubjects.has(c.topic.subjectCode) && fits(est(c)))
      .sort((a, b) => a.last.localeCompare(b.last) || a.order - b.order)[0];
    if (choice) add(choice.c, { balance: true });
  }

  // Fill the rest of the time; where there is a choice, not the same subject twice in a row.
  for (;;) {
    const left = others.filter((c) => !used.has(c.topic.id) && fits(est(c)));
    if (left.length === 0) break;
    // `others` is in order of importance, so left[0] is of the most important kind left.
    const prev = steps.at(-1)?.topic.subjectCode;
    const sameKind = left.filter((c) => c.kind === left[0].kind);
    add(sameKind.find((c) => c.topic.subjectCode !== prev) ?? sameKind[0]);
  }

  // Always at least one step, if there is anything at all to do.
  if (steps.length === 0) {
    const first = testQueue[0] ?? others[0];
    if (first) add(first);
  }
  return result(steps, budget);
}
