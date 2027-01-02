/**
 * OQ346: the words of the parent's "What Wraggies knows" page itself, in English. The Afrikaans
 * (page-words-af.tsx) has the same parts; TypeScript checks it. The sentences of a teaching
 * journey are in src/learning/engine/parent-words.ts and b51/parent-update-words.ts. Numbers
 * come from the Brain's own rules, so the words cannot drift from them.
 */
import type { ReactNode } from "react";
import type { HowSure } from "@/diagnosis/progression";
import { RULES } from "@/diagnosis/evidence";
import { BRAIN_RULES, type Level, type Pattern } from "@/learning/brain";
import type { ParentJourneyView, ParentLanguage } from "@/learning/engine/parent-words";
import { pageWordsAf } from "./page-words-af";

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

const pageWordsEn = {
  title: "What Wraggies knows",
  /** Above the page in Afrikaans only: the wording is still a draft. */
  wordingNote: null as string | null,
  languageLabel: "Language",
  /** "4 Mar" in the page's own dates. */
  date: (d: Date) =>
    d.toLocaleDateString("en-ZA", {
      day: "numeric",
      month: "short",
      timeZone: "Africa/Johannesburg",
    }),

  journey: {
    /** `mixUp`: `what` names a mix-up. Without one it says what is practised. */
    heading: (episode: number, what: string, mixUp: boolean) =>
      `${episode > 1 ? `Teaching again (time ${episode})` : "Teaching"}${mixUp ? ". The mix-up" : ""}: ${what}`,
    label: {
      Learning: "Learning",
      Practising: "Practising",
      Checking: "Checking",
      Waiting: "Waiting",
      "Going over it": "Going over it",
      Finished: "Finished",
      "Stopped early": "Stopped early",
    } satisfies Record<ParentJourneyView["label"], string> as Record<
      ParentJourneyView["label"],
      string
    >,
    next: "Next:",
    askedTitle: "Please help with this",
    tryTogether: "Try together:",
    askedTeacher: "If it keeps being hard, a chat with the teacher can help.",
    nothingToDo: "Nothing for you to do now.",
    timeline: "What has happened so far",
  },

  level: {
    not_enough_evidence: "Not enough evidence yet",
    getting_it: "Getting it",
    can_do_alone: "Can do it alone",
    remembers_it: "Remembers it",
  } as Record<Level, string>,
  sure: {
    not_sure_yet: "Not sure yet",
    fairly_sure: "Fairly sure",
    quite_sure: "Quite sure",
  } as Record<HowSure, string>,
  pattern: {
    none: null,
    slips: "Some wrong answers, but no pattern: everyone makes slips, so this is not a weakness.",
    pattern:
      "A pattern over several days and kinds of question: this skill needs more work (not from one answer or one day).",
  } as Record<Pattern, string | null>,

  missing: {
    rightAnswers: (n: number) =>
      `Right on ${n} more different question${n === 1 ? "" : "s"} (with or without help).`,
    daysWithRightAnswers: (n: number) => `Right answers on ${n} more day${n === 1 ? "" : "s"}.`,
    independentAnswers: (n: number) => `${n} more answers on their own, on questions new to them.`,
    independentDays: (n: number) => `Answers on their own on ${n} more day${n === 1 ? "" : "s"}.`,
    kinds: (n: number) => `Answers on ${n} more kind${n === 1 ? "" : "s"} of question.`,
    moreRightAlone: (right: number, of: number, want: number) =>
      `More right on their own: ${right} of the last ${of} now, ${want} needed.`,
    mixUp: "A likely mix-up to grow out of first (see the check-up report).",
    laterCheck: (from: string) =>
      `A short check from ${from}, with no lesson, hints or help in between.`,
    laterCheckAgain: (from: string) =>
      `The last later check did not go well: practise, then another check from ${from}.`,
    transfer: '"Can use it" (the skill in a new kind of problem) comes in a later part.',
  },
  next: {
    findOut: "Find out where they are: a short check-up.",
    lookUnderneath:
      "Look underneath: check the earlier skills this one needs, then teach it another way.",
    teach: "Learn it first: a short lesson.",
    practiseAlone: (n: string) =>
      `Practise on their own (no hints), on new questions, on a day without a lesson on it, so we can see what ${n} can do alone.`,
    checkNow: "A short check now that some time has passed, to see if it stuck.",
    checkFrom: (from: string) =>
      `Nothing new for now. A short check from ${from} to see if it stuck.`,
    keepStrong: "Keep it strong with a question now and then.",
  },

  skill: {
    did: (n: string) => `1. What ${n} did`,
    nothingYet: "Nothing on this skill yet.",
    notCounted: "Questions in teaching sittings are not counted here.",
    activity: (a: {
      questions: number;
      days: number;
      lessons: number;
      tries: number;
      hints: number;
      shown: number;
    }) =>
      `${plural(a.questions, "question")} answered, on ${plural(a.days, "day")}` +
      (a.lessons > 0 ? `; ${plural(a.lessons, "lesson")} read` : "") +
      (a.tries > 0 ? `; ${a.tries} ${a.tries === 1 ? "try" : "tries"} after help` : "") +
      (a.hints > 0 ? `; ${plural(a.hints, "hint")} opened` : "") +
      (a.shown > 0 ? `; asked to see ${plural(a.shown, "answer")}` : "") +
      ".",
    show: "2. What the answers show",
    onTheirOwn: "On their own:",
    noneAlone: "no answers yet on new questions without help.",
    alone: (right: number, of: number, days: number) =>
      `right on ${right} of ${of} new questions with no help, on ${plural(days, "day")}.`,
    withHelp: "With help or straight after teaching:",
    helped: (right: number, of: number, n: string) =>
      `right on ${right} of ${of}. These show ${n} is learning; they do not count towards "can do it alone".`,
    say: "3. What we can say so far",
    howSure: (sure: string) => `How sure: ${sure}`,
    laterCheck: (day: string, right: number, of: number) =>
      `Later check on ${day}: ${right} of ${of} right.`,
    stillNeeded: "Still needed for the next step up:",
    overTime: "Over time:",
    next: "Next:",
  },

  previewDates: "Test preview: dates are approximate after pretend days.",
  previewDay: (n: string) => `Test preview: pretend a day has passed for ${n}`,
  intro: (n: string, fractionsOnly: boolean): ReactNode => (
    <>
      {fractionsOnly ? "An early version, for Grade 6 fractions only." : "An early version."} We
      keep three things apart: what {n} <strong>did</strong>, what the answers <strong>show</strong>
      , and what we can fairly <strong>say</strong>. Lots of practice is not the same as
      understanding.
    </>
  ),
  onlyFractions: "This is only for Grade 6 fractions for now.",
  otherJourneys: "Other teaching journeys",
  backToReport: "Back to the check-up report",

  how: {
    title: "How we decide",
    /** `level`: the names of the levels as this page shows them. */
    items: (n: string, level: Record<Level, string>): ReactNode[] => [
      <>
        <strong>On their own</strong> means a first try, with no hint, no example and no help, on a
        question {n} had not seen before, and not straight after teaching: a lesson (opened, even if
        not finished), hints practice or a guided lesson earlier that day (or in the last{" "}
        {BRAIN_RULES.afterTeaching.withinHours} hours), or help earlier in the same practice.
        Everything else is &quot;with help&quot;: kept, because it shows learning, but never counted
        as doing it alone, and a right answer straight after teaching never shows that a mix-up has
        gone.
      </>,
      <>
        <strong>{level.getting_it}:</strong> right on {BRAIN_RULES.gettingIt.differentRight}{" "}
        different questions (with or without help) on {BRAIN_RULES.gettingIt.days} different days.
      </>,
      <>
        <strong>{level.can_do_alone}:</strong> at least {RULES.strong.answers} answers on their own,
        on {RULES.strong.days} different days, from {RULES.strong.categories} kinds of question,
        with at least {Math.round(RULES.strongAtLeast * 10)} in every 10 of the last{" "}
        {RULES.recentWindow} right, and no likely mix-up left.
      </>,
      <>
        <strong>{level.remembers_it}:</strong> {BRAIN_RULES.remembers.passRight} of the first{" "}
        {BRAIN_RULES.remembers.questions} answers right at least {BRAIN_RULES.remembers.afterDays}{" "}
        days later, with no lesson, hints or help in between. A level can go down again if a later
        check does not go well.
      </>,
      <>
        One wrong answer, or one bad day, is never called a weakness. A pattern needs under half
        right over at least {BRAIN_RULES.pattern.answers} answers, on {BRAIN_RULES.pattern.days}{" "}
        days and {BRAIN_RULES.pattern.kinds} kinds of question.
      </>,
      <>
        These are early rules, not settled standards: we are checking them with teachers and will
        adjust them. This is a guide for parents, not a diagnosis.
      </>,
    ],
  },
};

export type PageWords = typeof pageWordsEn;

export const pageWords = (language: ParentLanguage): PageWords =>
  language === "af" ? pageWordsAf : pageWordsEn;
