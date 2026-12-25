/**
 * THE LEARNING BRAIN (Stage 49b): what Learners can reasonably conclude about one child and one
 * skill, from everything that happened in their learning.
 *
 * Proven first on Grade 6 fractions only (founder, 8 December 2026). Nothing here knows about
 * fractions: a skill is a code, a question is a key, a "form" is a kind of question. Other
 * subjects plug in later by giving the same history (spec section 4.4), not by changing this.
 *
 * Three layers, kept apart on purpose (founder, 8 December 2026):
 *
 *   1. ACTIVITY      what the child DID: questions answered, lessons read, help used.
 *   2. EVIDENCE      what the answers actually SHOW: independent answers (first try, no help,
 *                    a question new to them) apart from supported ones.
 *   3. UNDERSTANDING what Learners can reasonably CONCLUDE: a provisional level, what is still
 *                    missing, how sure we are, and slips apart from a pattern.
 *
 * "20 questions completed" is activity. It is never, on its own, understanding.
 *
 * Plus a fourth thing built on the third: the NEXT STEP (what to learn or practise next).
 *
 * The rules are FIRST GUESSES (provisional hypotheses, founder decision 4): they are to be
 * calibrated in the pilot and checked by a teacher. Every number is in BRAIN_RULES, with the date
 * it was set, so a past report can always be explained. Never "mastered" or "proven".
 */
import {
  RULES,
  misconceptionFindings,
  saDay,
  skillEvidence,
  type Category,
  type EvidenceAttempt,
  type MisconceptionFinding,
  type SkillEvidence,
} from "@/diagnosis/evidence";
import { daysBetween, type HowSure } from "@/diagnosis/progression";
import { independence, type AnswerFacts, type Support } from "./independence";

/**
 * Every number the Brain uses. Change a number only with a new dated line in `changes`.
 * Level 2 reuses the existing evidence rule (RULES.strong and RULES.strongAtLeast in
 * src/diagnosis/evidence.ts), now on independent answers only.
 */
export const BRAIN_RULES = {
  changes: [
    "2026-12-08: first version (Stage 49b, spec section 4.6)",
    "2026-12-20: MIF1.2 - a first try after teaching of the skill (a lesson, opened or " +
      "finished, hints practice or a journey sitting earlier that South African day; help " +
      "earlier in the same session) is 'after teaching' (immediate recall), never independent " +
      "evidence (window: BRAIN_RULES.afterTeaching, a Wraggies policy); patterns also read " +
      "answers whose only support is after teaching but are never cleared by them, mix-ups " +
      "read only the wrong ones " +
      "(founder approval, 20 December 2026; docs/standards/wraggies-pedagogical-framework.md " +
      "section 6.5)",
  ],
  /** Level 1 "Getting it": right on this many DIFFERENT questions, with or without help... */
  gettingIt: { differentRight: 3, days: 2 },
  /** Level 3 "Remembers it": a later check, with no teaching of the skill in between. */
  remembers: {
    afterDays: RULES.retention.earliestDays,
    questions: RULES.retention.questions,
    passRight: RULES.retention.passRight,
  },
  /** A pattern (not a slip): under half right of this many recent independent answers, over
   * 2+ days and 2+ kinds of question (spec 4.7 and 4.9). A likely mix-up is also a pattern. */
  pattern: { answers: 6, days: 2, kinds: 2, below: RULES.learningAtLeast },
  /**
   * MIF1.2: how long teaching of a skill makes later first tries "after teaching" (immediate
   * recall). A Wraggies policy, not a research value: research separates performance straight
   * after teaching from lasting learning but gives no cut-off (framework section 6.5). Teaching
   * covers the rest of that South African day, and also anything within `withinHours` of it, so
   * a lesson at 23:50 still covers an answer at 00:05. A night's sleep (more than 6 hours) and a
   * new day make the next answers the child's own work again. Change here only with founder
   * approval and a re-recorded freeze.
   */
  afterTeaching: { sameDay: true, withinHours: 6 },
} as const;

// ---------------------------------------------------------------------------------------
// The learning history: what the Brain reads (spec 4.3)

export type ActivityKind = "checkup" | "guided" | "independent" | "retest";

/** A first try at a question. */
export type HistoryAnswer = {
  at: Date;
  activity: ActivityKind;
  /** The exact question (same words, numbers and choices). Same key = the same question. */
  questionKey: string;
  /** The kind of question (in fractions: the question form). */
  form: string;
  category: Category;
  correct: boolean;
  notSure: boolean;
  misconception: string | null;
  couldShow: readonly string[];
  multipleChoice: boolean;
  hintBefore: boolean;
  exampleBefore: boolean;
  /** The session the answer was given in (MIF1.2: help counts as teaching within it). */
  sessionId?: string;
};

/** A try after help (49a): the same question again, a twin, or "Show me the answer". */
export type HistoryHelpTry = {
  at: Date;
  step: "again" | "twin";
  /** The question tried (for "again" the first try's own question). */
  questionKey: string;
  correct: boolean;
  gaveUp: boolean;
  /** The session of the question the help was for. */
  sessionId?: string;
};

/** A session: a lesson read, a practice, a check-up or a "show what you learnt". */
export type HistorySession = {
  /**
   * "journey": a guided teaching sitting (I3) that taught (a lesson, scene, example or help
   * level; the loader leaves out sittings that only checked, such as memory checks). Its own
   * answers are not read here.
   */
  kind: "lesson" | "journey" | ActivityKind;
  startedAt: Date;
  completedAt: Date | null;
  /**
   * The app closed it at a request; the child did not finish it (question 351). Its end is no
   * sign the child was here, but still counts as teaching time: the careful side for evidence.
   */
  closedByApp?: true;
};

export type SkillHistory = {
  answers: readonly HistoryAnswer[];
  helpTries: readonly HistoryHelpTry[];
  sessions: readonly HistorySession[];
};

/**
 * Which first tries were on a FAMILIAR question: one the child had already been shown, as a
 * question or with its answer (spec 4.5). Pass the child's whole history (every skill), since a
 * question seen in one skill's practice is just as familiar elsewhere. Returns, for each answer
 * in order, whether it was familiar.
 */
export function familiarFlags(
  answers: readonly Pick<HistoryAnswer, "at" | "questionKey">[],
  helpTries: readonly Pick<HistoryHelpTry, "at" | "questionKey">[],
): boolean[] {
  const seen = [
    ...answers.map((a) => ({ at: a.at.getTime(), key: a.questionKey })),
    ...helpTries.map((h) => ({ at: h.at.getTime(), key: h.questionKey })),
  ];
  return answers.map((a) => seen.some((s) => s.key === a.questionKey && s.at < a.at.getTime()));
}

/**
 * MIF1.2: which first tries came AFTER TEACHING of this skill. Such an answer shows immediate
 * recall, not that the child can do it alone: performance during or straight after teaching is
 * an unreliable sign of lasting learning (Soderstrom & Bjork 2015). Teaching is:
 *  - a lesson (opened, finished or not), hints practice or a journey sitting that taught: it
 *    covers the window (BRAIN_RULES.afterTeaching: the rest of that South African day, and
 *    anything within 6 hours) after its start, its finish and, for hints practice, each of its
 *    answers, so a session resumed on a later day teaches that day too; in any session and on
 *    any device;
 *  - help after a wrong answer: it covers the same window, in that session only (it is help with
 *    one question, triggered by a wrong answer, so a whole day would hide the right answers that
 *    follow it). Without session ids it covers the window.
 * The window is a Wraggies policy (the Brain already counts evidence in days), not a research
 * value. Returns, for each answer in order, whether it came after teaching.
 */
export function afterTeachingFlags(
  answers: readonly Pick<HistoryAnswer, "at" | "sessionId" | "activity">[],
  h: Pick<SkillHistory, "sessions" | "helpTries">,
): boolean[] {
  // A teaching session can be resumed on a later day: its start, its finish and the child's
  // answers inside hints practice all mark a day of teaching (review pass 2, finding 2).
  const daylong = [
    ...h.sessions
      .filter((s) => s.kind === "lesson" || s.kind === "guided" || s.kind === "journey")
      .flatMap((s) => (s.completedAt ? [s.startedAt, s.completedAt] : [s.startedAt])),
    ...answers.filter((a) => a.activity === "guided").map((a) => a.at),
  ];
  const covers = (t: Date, a: Date) =>
    t <= a &&
    ((BRAIN_RULES.afterTeaching.sameDay && saDay(t) === saDay(a)) ||
      a.getTime() - t.getTime() < BRAIN_RULES.afterTeaching.withinHours * 3600_000);
  return answers.map(
    (a) =>
      daylong.some((t) => covers(t, a.at)) ||
      // Help: the rest of that session, within the same window only (a session resumed days
      // later is the child's own work again; review pass 2, finding 1). No session ids: the
      // window alone.
      h.helpTries.some(
        (t) => covers(t.at, a.at) && (!t.sessionId || !a.sessionId || t.sessionId === a.sessionId),
      ),
  );
}

/** The one rule (src/learning/independence.ts), for a first try in the history. */
export function answerIndependence(a: HistoryAnswer, familiar: boolean, afterTeaching = false) {
  const facts: AnswerFacts = {
    attempt: "first",
    hintBefore: a.hintBefore,
    exampleBefore: a.exampleBefore,
    supportedActivity: a.activity === "guided",
    familiar,
    afterTeaching,
  };
  return independence(facts);
}

// ---------------------------------------------------------------------------------------
// Layer 1: ACTIVITY (what the child did)

export type Activity = {
  /** First tries, all kinds (with and without help). */
  questionsAnswered: number;
  /** Tries after help (the same question again or a twin), not counting "Show me the answer". */
  triesAfterHelp: number;
  answersShown: number;
  hintsOpened: number;
  examplesWatched: number;
  lessonsRead: number;
  /** Finished practice, check-up and "show what you learnt" sessions. */
  sessionsFinished: number;
  days: number;
  lastActive: Date | null;
};

export function activity(h: SkillHistory): Activity {
  const times = [
    ...h.answers.map((a) => a.at),
    ...h.helpTries.map((t) => t.at),
    ...h.sessions.flatMap((s) => (s.completedAt && !s.closedByApp ? [s.completedAt] : [])),
  ];
  const last = times.reduce<Date | null>((m, t) => (!m || t > m ? t : m), null);
  return {
    questionsAnswered: h.answers.length,
    triesAfterHelp: h.helpTries.filter((t) => !t.gaveUp).length,
    answersShown: h.helpTries.filter((t) => t.gaveUp).length,
    hintsOpened: h.answers.filter((a) => a.hintBefore).length,
    examplesWatched: h.answers.filter((a) => a.exampleBefore).length,
    lessonsRead: h.sessions.filter((s) => s.kind === "lesson" && s.completedAt).length,
    sessionsFinished: h.sessions.filter(
      (s) => s.kind !== "lesson" && s.kind !== "journey" && s.completedAt,
    ).length,
    days: new Set(times.map(saDay)).size,
    lastActive: last,
  };
}

// ---------------------------------------------------------------------------------------
// Layer 2: EVIDENCE (what the answers show)

export type Evidence = {
  /** First tries with no help, not straight after teaching, on questions new to the child: the
   * only answers that can show "can do it alone" or "remembers it". */
  independent: SkillEvidence;
  /** Everything else: kept (it shows learning), never counted towards levels 2-3. */
  supported: {
    answers: number;
    right: number;
    /** How many answers had each kind of support (an answer can have more than one). */
    because: Partial<Record<Support, number>>;
  };
  /**
   * MIF1.2: the answers a PATTERN or mix-up is read from: independent answers and answers whose
   * only support is "after teaching". Straight after teaching, a right answer cannot show the
   * child can do it alone, but it still argues against a general weakness (it is never used to
   * resolve a mix-up: see `mixUps`). Levels 2-3 read `independent` only.
   */
  forPatterns: SkillEvidence;
  /** First tries whose only support was "after teaching" (immediate recall). */
  onlyAfterTeaching: number;
  /**
   * Mix-ups that meet the "likely" rule (or were grown out of), read from independent answers and
   * WRONG answers straight after teaching. Right answers straight after teaching never count
   * towards growing out of a mix-up.
   */
  mixUps: MisconceptionFinding[];
};

type Classified = { answer: HistoryAnswer; independent: boolean; support: Support[] };

function classify(h: SkillHistory, familiar: readonly boolean[]): Classified[] {
  const taught = afterTeachingFlags(h.answers, h);
  return h.answers.map((answer, i) => {
    const r = answerIndependence(answer, familiar[i] ?? false, taught[i]);
    return { answer, independent: r.independent, support: r.support };
  });
}

/** How one answer may be used as evidence: the ONE classification (MIF1.2). */
export type AnswerUse =
  /** The child's own first try at a new question, not straight after teaching. */
  | "independent"
  /** Only support: straight after teaching (immediate recall). Patterns and mix-ups read the
   * wrong ones; never "Can do it alone". */
  | "after_teaching"
  /** Any other support (hint, example, help, familiar, hints practice). */
  | "supported";

/**
 * The Brain's classification of each answer, in the order given, for any other reader of the
 * same answers (the check-up report), so no second assessment rule exists (founder, 20 December
 * 2026: the parent check-up report and the learning page use the same classification).
 */
export function classifyAnswers(h: SkillHistory, familiar: readonly boolean[]): AnswerUse[] {
  return classify(h, familiar).map((c) =>
    c.independent
      ? "independent"
      : c.support.length === 1 && c.support[0] === "after_teaching"
        ? "after_teaching"
        : "supported",
  );
}

function asEvidenceAttempt(a: HistoryAnswer): EvidenceAttempt {
  return {
    skillCode: "",
    itemId: a.form,
    category: a.category,
    correct: a.correct,
    notSure: a.notSure,
    misconception: a.misconception,
    couldShow: a.couldShow,
    multipleChoice: a.multipleChoice,
    at: a.at,
  };
}

function evidenceFrom(classified: readonly Classified[], helpTries: readonly HistoryHelpTry[]) {
  const ind = classified.filter((c) => c.independent).map((c) => asEvidenceAttempt(c.answer));
  const sup = classified.filter((c) => !c.independent);
  const recall = sup.filter((c) => c.support.length === 1 && c.support[0] === "after_teaching");
  const forPatterns = classified
    .filter((c) => c.independent || recall.includes(c))
    .map((c) => asEvidenceAttempt(c.answer));
  // Mix-ups: a wrong answer straight after teaching still counts (the mix-up survived the
  // teaching), but a RIGHT answer straight after teaching never counts towards growing out of
  // it: supported success must not resolve an underlying difficulty (founder, 20 December 2026).
  const mixUpEvidence = classified
    .filter((c) => c.independent || (recall.includes(c) && !c.answer.correct))
    .map((c) => asEvidenceAttempt(c.answer));
  const because: Partial<Record<Support, number>> = {};
  for (const c of sup) for (const s of c.support) because[s] = (because[s] ?? 0) + 1;
  const tries = helpTries.filter((t) => !t.gaveUp);
  if (tries.length) because.after_help = tries.length;
  const shown = helpTries.filter((t) => t.gaveUp).length;
  if (shown) because.shown = shown;
  return {
    independent: skillEvidence(ind),
    supported: {
      answers: sup.length + tries.length,
      right: sup.filter((c) => c.answer.correct).length + tries.filter((t) => t.correct).length,
      because,
    },
    forPatterns: skillEvidence(forPatterns),
    onlyAfterTeaching: recall.length,
    mixUps: misconceptionFindings(mixUpEvidence).filter((f) => f.status !== "possible"),
  } satisfies Evidence;
}

// ---------------------------------------------------------------------------------------
// Layer 3: UNDERSTANDING (what Learners can reasonably conclude)

/**
 * The provisional levels (spec 4.6). Level 4 "Can use it" needs transfer questions, which come
 * in part 49f; until then it is never given.
 */
export type Level = "not_enough_evidence" | "getting_it" | "can_do_alone" | "remembers_it";

/** Slips are normal; a weakness needs a pattern (spec 4.9). Never "struggling". */
export type Pattern =
  /** No wrong independent answers recently. */
  | "none"
  /** Some wrong answers, but no pattern: no diagnosis, nothing told to the parent as a weakness. */
  | "slips"
  /** A pattern over days and kinds of question, or a likely mix-up. */
  | "pattern";

/** What is still needed for the next level, so "not enough evidence" always says why. */
export type Missing =
  | { need: "right_answers"; have: number; want: number }
  | { need: "days_with_right_answers"; have: number; want: number }
  | { need: "independent_answers"; have: number; want: number }
  | { need: "independent_days"; have: number; want: number }
  | { need: "kinds_of_question"; have: number; want: number }
  /** Of the most recent independent answers: how many were right, and how many are needed. */
  | { need: "more_right_alone"; right: number; of: number; wantRight: number }
  | { need: "mix_up_to_grow_out_of"; code: string }
  | { need: "later_check"; from: Date; have: number; want: number }
  | { need: "later_check_again"; from: Date }
  | { need: "transfer_questions" };

export type LevelChange = { day: string; level: Level };

export type Understanding = {
  level: Level;
  /** What the next level still needs (empty only when nothing more can be shown yet). */
  missing: Missing[];
  pattern: Pattern;
  /** From the amount of independent evidence on this skill. */
  sure: HowSure;
  /** Days the level changed, oldest first ("not enough evidence" days left out at the start). */
  history: LevelChange[];
  /** The most recent later check, if one was finished: kept for the parent's "why". */
  laterCheck: { day: string; right: number; of: number; passed: boolean } | null;
};

const RANK: Record<Level, number> = {
  not_enough_evidence: 0,
  getting_it: 1,
  can_do_alone: 2,
  remembers_it: 3,
};

function gettingIt(classified: readonly Classified[], tries: readonly HistoryHelpTry[]) {
  const right = [
    ...classified
      .filter((c) => c.answer.correct)
      .map((c) => ({ key: c.answer.questionKey, at: c.answer.at })),
    ...tries.filter((t) => t.correct && !t.gaveUp).map((t) => ({ key: t.questionKey, at: t.at })),
  ];
  const different = new Set(right.map((r) => r.key)).size;
  const days = new Set(right.map((r) => saDay(r.at))).size;
  const r = BRAIN_RULES.gettingIt;
  return { met: different >= r.differentRight && days >= r.days, different, days };
}

function canDoAlone(ev: Evidence) {
  const i = ev.independent;
  const likely = ev.mixUps.filter((m) => m.status === "likely");
  return {
    met: i.confidence === "strong" && i.state === "strong" && likely.length === 0,
    likely,
  };
}

function patternOf(ev: Evidence): Pattern {
  const i = ev.forPatterns;
  const r = BRAIN_RULES.pattern;
  if (ev.mixUps.some((m) => m.status === "likely")) return "pattern";
  const shows = (e: SkillEvidence) =>
    e.answers >= r.answers &&
    e.days >= r.days &&
    e.categories >= r.kinds &&
    e.recentShare !== null &&
    e.recentShare < r.below;
  // MIF1.2: answers straight after teaching may show a pattern, but right ones there never
  // clear a pattern the child's own answers show (supported success never resolves it).
  if (shows(i) || shows(ev.independent)) return "pattern";
  const recentWrong = i.recentShare !== null && i.recentShare < 1;
  return recentWrong ? "slips" : "none";
}

function sureOf(i: SkillEvidence): HowSure {
  if (i.confidence === "strong") return "quite_sure";
  if (i.confidence === "some") return "fairly_sure";
  return "not_sure_yet";
}

const DAY_MS = 24 * 3600_000;
const endOfDay = (day: string) => new Date(Date.parse(day) + DAY_MS - 2 * 3600_000 - 1);

/** Teaching that resets the clock for "remembers it": a lesson, hints practice, a teaching
 * journey sitting, or help. */
function teachingTimes(h: Pick<SkillHistory, "sessions" | "helpTries">): Date[] {
  return [
    ...h.sessions
      .filter((s) => s.kind === "lesson" || s.kind === "guided" || s.kind === "journey")
      .flatMap((s) => (s.completedAt ? [s.startedAt, s.completedAt] : [s.startedAt])),
    ...h.helpTries.map((t) => t.at),
  ];
}

export type SkillBrain = {
  activity: Activity;
  evidence: Evidence;
  understanding: Understanding;
  next: NextStep;
};

/**
 * Everything the Brain concludes about one skill. `familiar` comes from familiarFlags (one flag
 * per answer, in the same order); `now` decides whether a later check is due.
 */
export function understandSkill(
  h: SkillHistory,
  familiar: readonly boolean[],
  now: Date,
): SkillBrain {
  const answers = [...h.answers]
    .map((a, i) => ({ a, f: familiar[i] ?? false }))
    .sort((x, y) => x.a.at.getTime() - y.a.at.getTime());
  const sorted: SkillHistory = { ...h, answers: answers.map((x) => x.a) };
  const flags = answers.map((x) => x.f);
  const all = classify(sorted, flags);
  const teaching = teachingTimes(h);

  // Walk the days, as a report would have read them at the end of each day.
  const days = [
    ...new Set([
      ...all.map((c) => saDay(c.answer.at)),
      ...h.helpTries.map((t) => saDay(t.at)),
      ...teaching.map(saDay),
    ]),
  ].sort();
  let level2Since: Date | null = null;
  let anchor: Date | null = null;
  let window: Classified[] = [];
  let remembered: boolean | null = null;
  let laterCheck: Understanding["laterCheck"] = null;
  const history: LevelChange[] = [];
  let level: Level = "not_enough_evidence";
  for (const day of days) {
    const end = endOfDay(day);
    const upTo = all.filter((c) => c.answer.at <= end);
    const tries = h.helpTries.filter((t) => t.at <= end);
    const ev = evidenceFrom(upTo, tries);
    const two = canDoAlone(ev).met;
    if (!two) {
      level2Since = null;
      anchor = null;
      window = [];
      remembered = null;
    } else {
      if (!level2Since) {
        level2Since = end;
        anchor = end;
        window = [];
      }
      // Teaching after level 2 was reached restarts the wait for the later check.
      const taught = teaching.filter((t) => saDay(t) === day && t >= level2Since!);
      if (taught.length) {
        anchor = end;
        window = [];
      }
      // The later check: the first few independent answers 6+ days after the anchor. When it is
      // finished (passed or not), the next one can come 6+ days after it: a level can go down.
      for (const c of upTo.filter((x) => saDay(x.answer.at) === day && x.independent)) {
        if (daysBetween(anchor!, c.answer.at) < BRAIN_RULES.remembers.afterDays) continue;
        window.push(c);
        if (window.length === BRAIN_RULES.remembers.questions) {
          const right = window.filter((w) => w.answer.correct).length;
          remembered = right >= BRAIN_RULES.remembers.passRight;
          laterCheck = { day, right, of: window.length, passed: remembered };
          anchor = c.answer.at;
          window = [];
        }
      }
    }
    level = two
      ? remembered
        ? "remembers_it"
        : "can_do_alone"
      : gettingIt(upTo, tries).met
        ? "getting_it"
        : "not_enough_evidence";
    const prev = history[history.length - 1]?.level ?? "not_enough_evidence";
    if (level !== prev) history.push({ day, level });
  }

  const ev = evidenceFrom(all, h.helpTries);
  const i = ev.independent;
  const missing: Missing[] = [];
  if (RANK[level] < RANK.getting_it) {
    const g = gettingIt(all, h.helpTries);
    const r = BRAIN_RULES.gettingIt;
    if (g.different < r.differentRight) {
      missing.push({ need: "right_answers", have: g.different, want: r.differentRight });
    }
    if (g.days < r.days)
      missing.push({ need: "days_with_right_answers", have: g.days, want: r.days });
  }
  if (RANK[level] < RANK.can_do_alone) {
    const s = RULES.strong;
    if (i.answers < s.answers) {
      missing.push({ need: "independent_answers", have: i.answers, want: s.answers });
    }
    if (i.days < s.days) missing.push({ need: "independent_days", have: i.days, want: s.days });
    if (i.categories < s.categories) {
      missing.push({ need: "kinds_of_question", have: i.categories, want: s.categories });
    }
    if (i.recentShare !== null && i.recentShare < RULES.strongAtLeast) {
      missing.push({
        need: "more_right_alone",
        right: Math.round(i.recentShare * i.recentAnswers),
        of: i.recentAnswers,
        wantRight: Math.ceil(RULES.strongAtLeast * i.recentAnswers),
      });
    }
    for (const m of canDoAlone(ev).likely)
      missing.push({ need: "mix_up_to_grow_out_of", code: m.code });
  }
  if (level === "can_do_alone" && anchor) {
    const from = new Date(anchor.getTime() + BRAIN_RULES.remembers.afterDays * DAY_MS);
    if (remembered === false) missing.push({ need: "later_check_again", from });
    else {
      missing.push({
        need: "later_check",
        from,
        have: window.length,
        want: BRAIN_RULES.remembers.questions,
      });
    }
  }
  if (level === "remembers_it") missing.push({ need: "transfer_questions" });

  const understanding: Understanding = {
    level,
    missing,
    pattern: patternOf(ev),
    sure: sureOf(i),
    history,
    laterCheck,
  };
  const act = activity(h);
  return {
    activity: act,
    evidence: ev,
    understanding,
    next: nextStep(act, understanding, now),
  };
}

// ---------------------------------------------------------------------------------------
// The next step (what to learn or practise next)

export type NextStep =
  /** Nothing yet: a check-up finds out where the child is. */
  | { step: "find_out" }
  /** A pattern: look underneath (the "needs first" check, part 49c) and teach another way. */
  | { step: "look_underneath" }
  /** Not taught yet and not right alone: a lesson first. */
  | { step: "teach" }
  /** More of the child's own work on new questions is needed (no hints). */
  | { step: "practise_alone" }
  /** Can do it alone: check again later, with no teaching in between. */
  | { step: "check_later"; from: Date; due: boolean }
  /** Remembers it: keep it strong now and then ("Can use it" comes with transfer, 49f). */
  | { step: "keep_strong" };

export function nextStep(act: Activity, u: Understanding, now: Date): NextStep {
  if (act.questionsAnswered === 0 && act.lessonsRead === 0) return { step: "find_out" };
  if (u.pattern === "pattern") return { step: "look_underneath" };
  if (u.level === "remembers_it") return { step: "keep_strong" };
  if (u.level === "can_do_alone") {
    const m = u.missing.find((x) => x.need === "later_check" || x.need === "later_check_again");
    const from = m && "from" in m ? m.from : now;
    return { step: "check_later", from, due: from <= now };
  }
  if (u.level === "not_enough_evidence" && act.lessonsRead === 0 && act.triesAfterHelp === 0) {
    const wrongAlone = u.missing.some((x) => x.need === "more_right_alone");
    if (wrongAlone) return { step: "teach" };
  }
  return { step: "practise_alone" };
}
