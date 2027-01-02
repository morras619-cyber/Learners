/**
 * I4: what a parent reads about a child's teaching journey (founder, 10 December 2026: "do I4").
 *
 * Pure: it turns the stored journey (parentJourneys in store.ts) into plain sentences. DRAFT
 * wording, for the founder's approval (integration map, section 5.4). Rules, checked by
 * parent-words.test.ts for every conclusion the engine can reach:
 *   - plain words, no percentages, no "forgot", "struggling", "mastered", "failed", "proven" or
 *     "diagnosed";
 *   - every claim comes from a stored conclusion (LearningDecision) and the answers it rests on;
 *   - "we don't know yet" when the evidence is thin;
 *   - the parent is asked to act only when the engine suggested it (parent_suggested).
 */
import type { LearningDecisionKind } from "@/generated/prisma/client";
import { addDays, dateToDay, daysBetween, formatStoredDay, todayInSA } from "@/lib/calendar";
import {
  b51NotYetWords,
  oneKindWords,
  transferCutShortWords,
  whyUnknownWords,
} from "./b51/parent-update-words";
import {
  B51_NOT_YET_NOTES,
  B51_WHY_UNKNOWN,
  PRACTISED_ELSEWHERE,
  TRANSFER_CUT_SHORT,
} from "./b51/review";
import type { EngineRequest } from "./types";
import { PARENT_WORDS_AF } from "./parent-words-af";

export type ParentDecision = {
  kind: LearningDecisionKind;
  decidedOn: Date;
  evidence: number[];
  note: string;
  laterCheck: number | null;
  mixUpShown: boolean | null;
  practiceSessions: number | null;
  /** The journey day of the decision (stored with it; absent in older test inputs). */
  day?: number;
};

export type ParentJourneyInput = {
  /** Decision 268: null for a skill-gap journey (no confirmed mix-up). */
  mixUp: string | null;
  /** Why the journey started; absent means "misconception" (journeys before 22 Dec 2026). */
  basis?: "misconception" | "skill_gap";
  episode: number;
  /** Shown alone, but something since was wrong (taught-skills.ts, `doubted`; #167). */
  doubted?: boolean;
  phase:
    | "starting"
    | "explaining"
    | "practising"
    | "checking"
    | "waiting_for_later_check"
    | "revising"
    | "finished";
  startedOn: Date;
  nextDueOn: Date | null;
  finished: boolean;
  /** "questions_changed": closed unfinished because the questions or rules changed;
   * "closed_at_request" (A-B51-3, D3): closed because another journey on the skill asked for
   * help. */
  closedReason?: string | null;
  decisions: ParentDecision[];
  answers: { day: number; correct: boolean; helped: boolean; purpose?: string }[];
  observations: { seenOn: Date }[];
  /** A-B51-3: what a "v4.3-b51" journey asks for next. */
  b51?: { next: EngineRequest | null };
  /** v4.5: the rules version and what was observed when the journey started. */
  rulesVersion?: string;
  observed?: {
    answers: number;
    right: number;
    notSure?: number;
    /** First and last check-up answer counted (South African dates, "YYYY-MM-DD"). */
    from?: string | null;
    to?: string | null;
  } | null;
  /** v4.5: the lessons given (journey day and explanation), from the engine's own record. */
  lessons?: { day: number; method: "A" | "B" }[];
};

export type ParentJourneyView = {
  /** One line: where the journey is now. */
  status: string;
  /** A short label for the status: a fixed key, the same in every language (the page shows it in
   * the parent's language; in English the key is the words). */
  label:
    | "Learning"
    | "Practising"
    | "Checking"
    | "Waiting"
    | "Going over it"
    | "Finished"
    | "Stopped early";
  /** What happens next, in plain words. */
  next: string;
  /** Whether the parent is asked to help, and why (null: nothing for the parent to do). */
  parentAsked: string | null;
  /** "Practised on 4 days since 12 Mar; last on 18 Mar." */
  practice: string;
  timeline: { on: string; text: string }[];
  /** This mix-up seen while working on something else: history only, never evidence. */
  seenElsewhere: string[];
  /** v4.5 journeys: four separate lines (null where nothing has happened yet). */
  steps?: SameDaySteps | null;
};

/**
 * v4.5 (founder, 22 December 2026): "Parent reports should distinguish between difficulties
 * observed today, teaching provided, initial improvement and independently verified lasting
 * understanding." Four separate lines, each only from what actually happened: never a label for
 * the child, never "struggling", and same-day success after teaching is never "learnt".
 */
export type SameDaySteps = {
  observed: string | null;
  taught: string | null;
  initial: string | null;
  lasting: string;
};

export function sameDaySteps(
  j: ParentJourneyInput,
  name: string,
  language: "en" | "af" = "en",
): SameDaySteps | null {
  if (j.rulesVersion !== "v4.5") return null;
  const af = language === "af";
  const start = dateToDay(j.startedOn);
  const fmt = (day: string) => fmtYmd(day, language);
  const on = (d: number) => fmt(addDays(start, d));
  const o = j.observed;
  // The real dates of the check-up answers; "not sure" counted apart from wrong answers.
  const from = o?.from ? fmt(o.from) : on(0);
  const to = o?.to ? fmt(o.to) : from;
  const unsure = o?.notSure ?? 0;
  const wrong = o ? o.answers - o.right - unsure : 0;
  const observed =
    o && o.answers > 0
      ? af
        ? `${from === to ? `Gesien op ${from}: in die kykie het ${name}` : `Gesien in die kykies tussen ${from} en ${to}: ${name} het`} ${o.right} uit ${o.answers} vrae hieroor reg gehad (${wrong} verkeerd${unsure ? `, ${unsure} "nie seker nie"` : ""}). Dit is net wat ons gesien het, nie 'n oordeel oor u kind nie.`
        : `${from === to ? `Seen on ${from}: in the check-up,` : `Seen in check-ups between ${from} and ${to}:`} ${name} got ${o.right} of ${o.answers} questions on this right (${wrong} wrong${unsure ? `, ${unsure} "not sure"` : ""}). This is what we saw, not a label.`
      : null;
  const lessons = j.lessons ?? [];
  const byDay = [...new Set(lessons.map((l) => l.day))];
  const taught = lessons.length
    ? byDay
        .map((d) => {
          const n = lessons.filter((l) => l.day === d).length;
          return af
            ? `Onderrig gegee op ${on(d)}: ${n > 1 ? "'n kort les, en daarna 'n tweede, ander verduideliking" : "'n kort les"}, met oefening met hulp.`
            : `Teaching given on ${on(d)}: ${n > 1 ? "a short lesson, then a second, different explanation" : "a short lesson"}, with practice with help.`;
        })
        .join(" ")
    : null;
  // The first conclusion after teaching: improved, or not yet (only what the engine recorded).
  const first = j.decisions.find((d) =>
    [
      "explanation_worked",
      "b_helped",
      "b_not_shown",
      "switched_method",
      "parent_suggested",
    ].includes(d.kind),
  );
  const improved = j.decisions.find((d) =>
    ["explanation_worked", "b_helped", "b_not_shown"].includes(d.kind),
  );
  // The latest lesson on or before a journey day (the date the teaching was given).
  const lessonBy = (d: number) =>
    lessons.filter((l) => l.day <= d).reduce((a, l) => Math.max(a, l.day), lessons[0]?.day ?? 0);
  let initial: string | null = null;
  if (improved) {
    const ev = improved.evidence.map((i) => j.answers[i]).filter(Boolean);
    const right = ev.filter((a) => a.correct).length;
    const last = Math.max(...ev.map((a) => a.day));
    const taughtOn = lessonBy(last);
    // "Still fresh" only when the questions came the same day as the lesson.
    const sameDay = ev.every((a) => a.day === taughtOn);
    initial = af
      ? `Eerste teken van verbetering ná die les op ${on(taughtOn)}: ${name} het ${right} uit ${ev.length} vrae reg beantwoord${sameDay ? ". Die les was nog vars, dus is dit nog nie geleer nie." : ` op ${on(last)}. Dit is nog nie "kan dit alleen doen" nie.`}`
      : `First sign of improvement after the teaching on ${on(taughtOn)}: ${name} got ${right} of ${ev.length} questions right${sameDay ? ". The lesson was still fresh, so this is not yet learnt." : ` on ${on(last)}. This is not yet "can do it alone".`}`;
  } else if (first) {
    const taughtOn = on(lessonBy(first.day ?? daysBetween(start, dateToDay(first.decidedOn))));
    initial =
      first.kind === "switched_method" && first.note.startsWith("child unsure")
        ? af
          ? `Ná die les op ${taughtOn} was ${name} nog nie seker nie, dus weet ons nog nie of dit gehelp het nie.`
          : `After the teaching on ${taughtOn}, ${name} wasn't sure yet, so we don't know yet whether it helped.`
        : af
          ? `Ná die les op ${taughtOn} was dit nog nie duidelik nie.`
          : `Straight after the teaching on ${taughtOn}, it hadn't clicked yet.`;
  }
  const alone = j.decisions.find((d) => d.kind === "independent_confirmed");
  const kept = j.decisions.find((d) => d.kind === "remembered");
  let lasting: string;
  if (alone) {
    const ev = alone.evidence.map((i) => j.answers[i]).filter(Boolean);
    const right = ev.filter((a) => a.correct).length;
    const days = new Set(ev.map((a) => a.day)).size;
    lasting = af
      ? `Sonder hulp gewys op latere dae: ${right} uit ${ev.length} nuwe vrae reg, op ${days} dae.${kept ? " Dit was ook ná 'n week nog daar." : " Ons kyk ná een en drie weke weer of dit bly."}`
      : `Shown without help on later days: ${right} of ${ev.length} new questions right, on ${days} days.${kept ? " It was still there at the later check." : " We check again after one and three weeks to see if it stays."}`;
  } else
    lasting = af
      ? "Of dit bly, weet ons nog nie. Ons vra dit op 'n latere dag sonder hulp, en weer ná een en drie weke."
      : "Lasting understanding: not checked yet. We check on later days without help, and again after one and three weeks.";
  return { observed, taught, initial, lasting };
}

/** The English words (AF: parent-words-af.ts, checked by TypeScript to have the same parts). */
export const PARENT_WORDS_EN = {
  months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  check: { later: "later check", oneWeek: "one-week check", threeWeeks: "three-week check" },

  /** The engine's referral reasons (policy.ts `refer`), in plain words. */
  referral: {
    followsExample: (n: string) =>
      `${n} can follow a worked example, but can't yet do a new question without help.`,
    notWithHints: (n: string) => `After many sessions, ${n} can't yet manage this even with hints.`,
    noProgress: (n: string) =>
      `After many sessions, ${n} isn't yet making progress on the questions done without help.`,
    twoLaterChecks: (n: string) =>
      `Twice now, ${n} couldn't yet do this without help at a later check. Regular revision with you or the teacher can help.`,
    // v4.4: two different explanations and a step back to an earlier skill have not worked.
    // v4.4's pause: the words name only the teaching that was actually given.
    abThenStepBack: (n: string) =>
      `We've explained this two different ways and gone back to an earlier step, and ${n} can't yet do it without help. We're pausing here rather than repeating the same lessons. A chat with the teacher, or doing it together, could help.`,
    stepBackThenAb: (n: string) =>
      `We've gone back to an earlier step and explained this two different ways, and ${n} can't yet do it without help. We're pausing here rather than repeating the same lessons. A chat with the teacher, or doing it together, could help.`,
    ab: (n: string) =>
      `We've explained this two different ways, and ${n} can't yet do it without help. We're pausing here rather than repeating the same lessons. A chat with the teacher, or doing it together, could help.`,
    stillAfterRevision: (n: string) =>
      `Even after going over it again with extra support, ${n} can't yet do this without help at a later check. Regular revision with you or the teacher can help.`,
    other: (n: string) => `Wraggies can't help ${n} enough with this on its own yet.`,
  },

  /** One stored conclusion, in a sentence. */
  decision: {
    explanationWorked: (n: string) =>
      `After the lesson, ${n} got the next few questions right alone. A good start; we'll check again over the coming days.`,
    // The outcome only: the switch itself is its own entry (switched_method), so this one
    // does not repeat it (review B3, 22 December 2026).
    bHelped: (n: string) =>
      `After the second explanation, ${n} got more of the next questions right.`,
    bNotShown: (n: string) => `${n} improved. We can't say which explanation made the difference.`,
    alone: (n: string, right: number, of: number, days: number) =>
      `${n} did this without help: ${right} of ${of} new questions right, on ${days} ${days === 1 ? "day" : "days"}, including a story question.`,
    remembered: (n: string, check: string) =>
      `At the ${check}, after a break with no practice, ${n} could still do it without help.`,
    aloneWhilePractising: (n: string, check: string) =>
      `At the ${check}, ${n} did it without help. ${n} had also practised in the days before, so this shows it is still there with practice, not yet that it stays without practice.`,
    forgotten: (n: string, check: string) =>
      `At the ${check}, ${n} couldn't yet do this without help after a break. That is normal; we will teach it again.`,
    notShownWhilePractising: (n: string, check: string) =>
      `At the ${check}, ${n} couldn't yet do this without help, even though ${n} has been practising. That can happen when practice still has help. We'll practise it a bit more, then check again without help before deciding what's next.`,
    // The same first sentence, and no promise of practice: a short lesson comes next.
    notShownPractisedElsewhere: (n: string, check: string) =>
      `At the ${check}, ${n} couldn't yet do this without help, even though ${n} has been practising.`,
    practiseAgain: (n: string) =>
      `${n} still does this best with a little help. We're practising it with less and less help, then checking again without help.`,
    revisionPractice: (n: string) =>
      `${n} couldn't yet do this alone at the check, so we're going over it again with practice, then checking again without help.`,
    revisionLesson: (n: string) =>
      `${n} couldn't yet do this alone at the check, so we're going over it again with a short lesson and practice, then checking again without help.`,
    retaughtMixUp: () =>
      "The same mix-up came back, so we're teaching it again, starting with the explanation that helped before.",
    retaught: () => "We're teaching it again, starting with the explanation that helped before.",
    lateCheckPassed: (n: string) =>
      `${n} did it without help at a later check that was done late. Because it was late, we don't know yet whether ${n} remembers it over time.`,
    lateCheckFailed: () => `A later check, done late, didn't go well yet. We're teaching it again.`,
    notYetConfirmed: (n: string) =>
      `${n} is still improving. We don't know yet whether ${n} can do this without help, so practice continues.`,
    notEnoughRecent: () =>
      "There hasn't been enough recent practice to say anything about this. We don't know yet.",
    copying: (n: string) =>
      `${n} follows the worked example closely, but can't yet do new questions without it.`,
    // v4.5 (decision 275): the child said "not sure": nothing is known about the first
    // explanation yet, so nothing says it failed.
    switchedUnsure: (n: string) =>
      `${n} wasn't sure yet after the first explanation, which is fine. We don't know yet whether it helped; next time we'll also explain it a different way.`,
    // Factual: explanation B comes at the next sitting, not "straight away" (review B3).
    switchedConfused: (n: string) =>
      `The first explanation wasn't working for ${n}, so we moved on to a different way of explaining it without waiting for more practice.`,
    // The first explanation did help before: never "didn't help enough" (v4.3-b51).
    switchedMixUpBack: () =>
      `The same mix-up came back, so we're now explaining it a different way.`,
    switched: () =>
      `The first explanation didn't help enough, so we're teaching it a different way.`,
    steppedBack: (n: string) =>
      `${n} seemed to find an earlier step hard too, so we went back to practise that first.`,
    stepBackNotNeeded: () =>
      `We checked an earlier step, and it doesn't look like the reason this is hard, so the work stays on this skill.`,
    // Decision 273: readiness to carry on, never mastery or a fixed difficulty.
    readyToResume: (n: string) =>
      `After going back to the earlier step, ${n} was ready to carry on with this skill. That doesn't yet mean the earlier step is fully learnt; we keep watching how it goes.`,
    transferNotAvailable: (n: string) =>
      `We don't have questions of a new kind for this yet, so we can't yet say whether ${n} can use it in a new situation.`,
    transferShown: (n: string) =>
      `${n} also used this without help on questions of a new kind, in a new situation.`,
    transferNotEnough: (n: string) =>
      `We tried ${n} on questions of a new kind, but too few of them were really new to ${n} to tell yet. We don't know yet whether ${n} can use this in a new situation.`,
    transferNotShown: (n: string) =>
      `On questions of a new kind, in a new situation, ${n} couldn't yet use this without help. That is a harder step; it doesn't undo what ${n} can do.`,
    /** A kind of conclusion these words do not know (newer than this file): says nothing. */
    unknown: (n: string) =>
      `Wraggies noted a step in ${n}'s learning here. We can't describe it in this report yet.`,
  },

  skillGapFocus: (skill: string) => `Practising ${skill}; the exact cause is not known yet.`,

  journey: {
    closed: {
      status: (n: string) =>
        `We updated the questions for this, so this round stopped before it reached an answer. Nothing ${n} did is lost.`,
      next: (n: string) => `${n} starts again with the new questions, from the first lesson.`,
    },
    learning: {
      status: (n: string) =>
        `${n} is learning this: a short lesson, then a few questions to try alone. If one way doesn't help, we try another.`,
      next: "More questions over the next few days, to see what has been learnt.",
    },
    practising: {
      status: (n: string) => `${n} is practising this with help, a little less help each time.`,
      next: "When the help is no longer needed, a few new questions without help.",
    },
    checking: {
      status: (n: string) =>
        `${n} is answering new questions without help, so we can see what ${n} can do alone.`,
      next: "If they go well over a few days, we'll say so here. If not, more practice first.",
    },
    waiting: {
      status: (n: string) =>
        `${n} has shown this without help. Now we wait, to see whether it stays.`,
      doubted: (n: string) =>
        `${n} has shown this without help, but not every answer was right. So it is not settled yet.`,
      nextFrom: (due: string) => `A short check from ${due}, done without hints.`,
      nextNow: "A short check is due now, done without hints.",
    },
    revising: {
      status: (n: string) => `We're going over this again with ${n}.`,
      next: "Then a few new questions without help.",
    },
    closedAtRequest: {
      status: (n: string) =>
        `We've paused this part for now: a grown-up has been asked to help with this skill (see the other note on it). Nothing ${n} did here is lost.`,
      next: "No new lessons on this part for now.",
    },
    finished: {
      pausedAfterAb: `We've paused this for now, rather than repeating the same lessons.`,
      asked: `Wraggies has done what it can on this for now.`,
      remembered: (n: string) =>
        `${n} can do this without help, and it was still there at the later checks.`,
      aloneWhilePractising: (n: string) =>
        `${n} can do this without help while practising it. We don't know yet whether it stays without practice.`,
      lateCheckPassed: (n: string) =>
        `${n} did it without help at a late check. We don't know yet whether it stays.`,
      doubted: (n: string) =>
        `${n} did this without help, but a later answer was not right. So it is not settled any more.`,
      nextDoubted: "If it stays hard, we'll start again from what helped.",
      notEnoughRecent: "We don't know yet: there wasn't enough recent practice to tell.",
      notYetConfirmed: (n: string) =>
        `${n} is improving, but we don't know yet whether ${n} can do this without help.`,
      ended: `This journey has ended.`,
      nextAsked: "See below for how you can help.",
      nextNotYet: "More practice will help; we'll start again from what helped.",
      nextSkillGap:
        "Nothing more for now. If this gets hard again, we'll start again from what helped.",
      nextMixUp:
        "Nothing more for now. If the mix-up shows again, we'll start again from what helped.",
    },
  },

  practiceNone: "No questions answered in this journey yet.",
  practice: (days: number, from: string, last: string) =>
    `Worked on this on ${days} ${days === 1 ? "day" : "days"} since ${from}; last on ${last}.`,
  seenElsewhere: (on: string, n: string) =>
    `${on}: this mix-up also showed while ${n} was working on another mix-up. Noted, but it doesn't change anything here.`,

  headsUp: {
    // Founder, 20 December 2026 (second message): improvement with help is good news, but it is
    // not yet doing it alone. Say so plainly, and keep the note until it is shown alone.
    withHelp: {
      title: "Getting better, with help",
      text: (n: string, thing: string) =>
        `${n} has been doing better at ${thing} with a hint, an example or a new explanation to lean on. That is real progress.`,
      doing: (n: string) =>
        `Next, Wraggies will ask some questions with no help, to see whether ${n} can now do it alone.`,
      after: (n: string) =>
        `This note goes away once ${n} does well on questions without help in two sittings, or once Wraggies sees ${n} can do it alone.`,
    },
    gentle: {
      title: "A gentle heads-up",
      text: (n: string, thing: string) =>
        `${n} has had several tries at ${thing} on different days, and it hasn't clicked yet. That is a normal part of learning.`,
      doingAnotherWay:
        "Wraggies is now explaining it in a different way, with new pictures, and is watching how the next questions go.",
      doingAgain:
        "Wraggies is going over it again in small steps, and is watching how the next questions go.",
      optional: (n: string) =>
        `If you like, ask ${n} to show you the pictures from the new explanation.`,
      after: "We'll update this note as the next sittings go.",
    },
  },
};
export type ParentWords = typeof PARENT_WORDS_EN;

/** The parent's language on the learning page. */
export type ParentLanguage = "en" | "af";
const wordsIn = (language: ParentLanguage): ParentWords =>
  language === "af" ? PARENT_WORDS_AF : PARENT_WORDS_EN;

/** "4 Mar" ("4 Mrt") for a "YYYY-MM-DD" day (fixed format, the same on every machine). */
const fmtYmd = (day: string, language: ParentLanguage) =>
  `${Number(day.slice(8, 10))} ${wordsIn(language).months[Number(day.slice(5, 7)) - 1]}`;
/** A stored @db.Date (midnight UTC of the South African day). */
const fmtDay = (d: Date, language: ParentLanguage) => fmtYmd(dateToDay(d), language);
/** A moment (answeredAt), shown as its South African date. */
const fmtMoment = (d: Date, language: ParentLanguage) => fmtYmd(todayInSA(d), language);

/** Which of the engine's referral reasons (policy.ts `refer`) a stored note is. The note itself
 * is English and internal: it chooses the words and is never shown. */
function referralKey(note: string): keyof ParentWords["referral"] {
  if (note.startsWith("can follow a worked example")) return "followsExample";
  if (note.startsWith("cannot yet manage even with hints")) return "notWithHints";
  if (note.startsWith("no progress") || note.startsWith("no clear progress")) return "noProgress";
  if (note.includes("two later checks") || note.startsWith("forgotten twice"))
    return "twoLaterChecks";
  if (note.startsWith("explanations A and B and the step back have not worked"))
    return "abThenStepBack";
  if (note.startsWith("after a step back, explanations A and B have not worked"))
    return "stepBackThenAb";
  if (note.startsWith("explanations A and B have not worked")) return "ab";
  if (note.startsWith("still")) return "stillAfterRevision";
  return "other";
}

/** One stored conclusion, in a sentence. */
export function decisionWords(
  d: ParentDecision,
  name: string,
  answers: ParentJourneyInput["answers"],
  language: ParentLanguage = "en",
): string {
  const w = wordsIn(language);
  const say = w.decision;
  const ev = d.evidence.map((i) => answers[i]).filter(Boolean);
  const right = ev.filter((a) => a.correct).length;
  const days = new Set(ev.map((a) => a.day)).size;
  const check =
    d.laterCheck === 2 ? w.check.threeWeeks : d.laterCheck === 1 ? w.check.oneWeek : w.check.later;
  switch (d.kind) {
    case "explanation_worked":
      return say.explanationWorked(name);
    case "b_helped":
      return say.bHelped(name);
    case "b_not_shown":
      return say.bNotShown(name);
    case "independent_confirmed":
      return say.alone(name, right, ev.length, days);
    case "remembered":
      return say.remembered(name, check);
    case "alone_while_practising":
      return say.aloneWhilePractising(name, check);
    case "forgotten":
      return d.note === B51_WHY_UNKNOWN
        ? whyUnknownWords(name, check, language)
        : say.forgotten(name, check);
    case "not_shown_while_practising":
      return d.note.endsWith(PRACTISED_ELSEWHERE)
        ? say.notShownPractisedElsewhere(name, check)
        : say.notShownWhilePractising(name, check);
    case "practise_again":
      return say.practiseAgain(name);
    case "revision_needed":
      return d.note.includes("no new lesson")
        ? say.revisionPractice(name)
        : say.revisionLesson(name);
    case "retaught":
      // policy.ts writes this note only when the mix-up showed again at the check.
      return d.note.startsWith("the mix-up showed again") ? say.retaughtMixUp() : say.retaught();
    case "late_check_passed":
      return say.lateCheckPassed(name);
    case "late_check_failed":
      return say.lateCheckFailed();
    case "not_yet_confirmed":
      // A-B51-3 (review F3): a "v4.3-b51" checkpoint review's own note, in its own words.
      return b51NotYetWords(d.note, language)?.decision(name) ?? say.notYetConfirmed(name);
    case "insufficient_recent_evidence":
      return say.notEnoughRecent();
    case "copying_noticed":
      return say.copying(name);
    case "parent_suggested":
      return oneKindWords(d.note, language) ?? w.referral[referralKey(d.note)](name);
    // v4.4 (founder decisions 268-270).
    case "switched_method":
      if (oneKindWords(d.note, language)) return oneKindWords(d.note, language)!;
      if (d.note.startsWith("child unsure")) return say.switchedUnsure(name);
      if (d.note.startsWith("the mix-up showed again")) return say.switchedMixUpBack();
      return d.note.startsWith("clearly confused") ? say.switchedConfused(name) : say.switched();
    case "stepped_back":
      return say.steppedBack(name);
    case "step_back_not_needed":
      return say.stepBackNotNeeded();
    case "ready_to_resume":
      return say.readyToResume(name);
    case "transfer_not_available":
      return say.transferNotAvailable(name);
    case "transfer_shown":
      return say.transferShown(name);
    case "transfer_not_enough_evidence":
      return d.note.startsWith(TRANSFER_CUT_SHORT)
        ? transferCutShortWords(name, language)
        : say.transferNotEnough(name);
    case "transfer_not_shown":
      return say.transferNotShown(name);
    default:
      return say.unknown(name);
  }
}

/** For a mix-up without words of its own (parent-content-af.ts has the Afrikaans): never its code. */
export const MIX_UP_UNKNOWN = "A mix-up in this work (we have no description of it yet).";

/**
 * Decision 268: what a journey is about, for the parent, in English and Afrikaans. A journey
 * for a "likely" mix-up names it (`mixUpText`, the parent wording of that mix-up); a skill-gap
 * journey says honestly that the exact cause is not known yet. Never a made-up mix-up.
 */
export function journeyFocusWords(
  basis: "misconception" | "skill_gap" | undefined,
  skillName: string,
  mixUpText: string | null,
  language: "en" | "af" = "en",
): string {
  if (basis === "skill_gap" || mixUpText === null)
    return wordsIn(language).skillGapFocus(skillName);
  return mixUpText;
}

/** The whole parent view of one journey, in the parent's language. */
export function journeyForParent(
  j: ParentJourneyInput,
  name: string,
  today: string,
  language: ParentLanguage = "en",
): ParentJourneyView {
  const w = wordsIn(language);
  const say = w.journey;
  const last = j.decisions.at(-1);
  // A-B51-3 (review F3): a "v4.3-b51" review's "not yet confirmed" never says "improving".
  const b51NotYet = last?.kind === "not_yet_confirmed" ? b51NotYetWords(last.note, language) : null;
  const asked = [...j.decisions].reverse().find((d) => d.kind === "parent_suggested");
  // The same words for the day as the child's screen (formatStoredDay), so they agree (B2).
  const due = j.nextDueOn ? formatStoredDay(j.nextDueOn, language) : null;
  const dueLater = j.nextDueOn && dateToDay(j.nextDueOn) > today;

  let label: ParentJourneyView["label"];
  let status: string;
  let next: string;
  // Founder, 11 December 2026 (option 2): when the questions or rules change, an unfinished
  // journey is closed and the child starts afresh. It reached no conclusion, so none is claimed.
  const closed = j.closedReason === "questions_changed";
  // FD-0067 3a ("v4.3-b51"): this skill waits until the earlier idea is taught and checked.
  const waits =
    !closed && j.b51?.next?.type === "visit" && j.b51.next.reason === "earlier-first"
      ? b51NotYetWords(B51_NOT_YET_NOTES.earlierFirst, language)
      : null;
  switch (closed ? "closed" : waits ? "earlier-first" : j.phase) {
    case "earlier-first":
      label = "Waiting";
      status = waits!.status(name);
      next = waits!.next;
      break;
    case "closed":
      label = "Stopped early";
      status = say.closed.status(name);
      next = say.closed.next(name);
      break;
    case "starting":
    case "explaining":
      label = "Learning";
      status = say.learning.status(name);
      next = say.learning.next;
      break;
    case "practising":
      label = "Practising";
      status = say.practising.status(name);
      next = say.practising.next;
      break;
    case "checking":
      label = "Checking";
      status = say.checking.status(name);
      next = say.checking.next;
      break;
    case "waiting_for_later_check":
      label = "Waiting";
      status = j.doubted ? say.waiting.doubted(name) : say.waiting.status(name);
      next = dueLater ? say.waiting.nextFrom(due!) : say.waiting.nextNow;
      break;
    case "revising":
      label = "Going over it";
      status = say.revising.status(name);
      next = say.revising.next;
      break;
    case "finished":
      label = "Finished";
      // A-B51-3 (D3): closed because another part of this skill asked for help. It reached no
      // conclusion of its own, so none is claimed (never "stopped early", never "completed").
      if (j.closedReason === "closed_at_request") {
        status = say.closedAtRequest.status(name);
        next = say.closedAtRequest.next;
        break;
      }
      // It ended well, and something since was wrong: the page no longer says "on their own" (#167).
      const aloneBefore =
        j.doubted &&
        ["remembered", "alone_while_practising", "late_check_passed"].includes(last?.kind ?? "");
      // v4.4's early pause (after explanations A and B) names what happened; it never claims
      // that every kind of help was tried (adversarial review, 23 December 2026).
      status = asked
        ? /explanations A and B/.test(asked.note)
          ? say.finished.pausedAfterAb
          : say.finished.asked
        : aloneBefore
          ? say.finished.doubted(name)
          : last?.kind === "remembered"
            ? say.finished.remembered(name)
            : last?.kind === "alone_while_practising"
              ? say.finished.aloneWhilePractising(name)
              : last?.kind === "late_check_passed"
                ? say.finished.lateCheckPassed(name)
                : last?.kind === "insufficient_recent_evidence"
                  ? say.finished.notEnoughRecent
                  : last?.kind === "not_yet_confirmed"
                    ? (b51NotYet?.status(name) ?? say.finished.notYetConfirmed(name))
                    : say.finished.ended;
      next = asked
        ? say.finished.nextAsked
        : aloneBefore
          ? say.finished.nextDoubted
          : last?.kind === "not_yet_confirmed"
            ? (b51NotYet?.next ?? say.finished.nextNotYet)
            : j.basis === "skill_gap"
              ? say.finished.nextSkillGap
              : say.finished.nextMixUp;
      break;
  }

  const days = [...new Set(j.answers.map((a) => a.day))].sort((a, b) => a - b);
  const start = dateToDay(j.startedOn);
  const dayName = (d: number) => fmtYmd(addDays(start, d), language);
  const practice =
    days.length === 0 ? w.practiceNone : w.practice(days.length, dayName(0), dayName(days.at(-1)!));

  return {
    label,
    status,
    next,
    parentAsked: asked && !closed ? decisionWords(asked, name, j.answers, language) : null,
    practice,
    timeline: j.decisions.map((d) => ({
      on: fmtDay(d.decidedOn, language),
      text: decisionWords(d, name, j.answers, language),
    })),
    steps: sameDaySteps(j, name, language),
    seenElsewhere: j.observations.map((o) => w.seenElsewhere(fmtMoment(o.seenOn, language), name)),
  };
}

export type HeadsUpNote = "heads-up" | "progress-with-help";
export type HeadsUpWords = {
  title: string;
  text: string;
  doing: string;
  optional: string | null;
  after: string;
};

/**
 * The gentle heads-up on the parent's learning page (founder decisions 1 and 2, 20 December
 * 2026): after several hard sittings over more than one day, say what Wraggies is doing
 * differently, without a label for the child. Never "struggling", never from one session. When
 * later sittings go better only with help it becomes a progress note; it is withdrawn once the
 * child does it alone (src/learning/early-help.ts). The parent is not
 * asked to do anything; the suggestion is optional.
 */
export function headsUpWords(
  name: string,
  skill: string,
  anotherWay: boolean,
  note: HeadsUpNote = "heads-up",
  language: ParentLanguage = "en",
): HeadsUpWords {
  const thing = skill.toLowerCase();
  const w = wordsIn(language).headsUp;
  if (note === "progress-with-help")
    return {
      title: w.withHelp.title,
      text: w.withHelp.text(name, thing),
      doing: w.withHelp.doing(name),
      optional: null,
      after: w.withHelp.after(name),
    };
  return {
    title: w.gentle.title,
    text: w.gentle.text(name, thing),
    doing: anotherWay ? w.gentle.doingAnotherWay : w.gentle.doingAgain,
    optional: anotherWay ? w.gentle.optional(name) : null,
    after: w.gentle.after,
  };
}
