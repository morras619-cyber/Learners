/**
 * Builds docs/review/le5-review-times.md (LE5.25): one table of every time, interval and limit
 * that decides when something comes back to a child or how much is offered. Nothing is decided and
 * no value is changed here. The values are read from the app's own code: most are imported; the
 * few that a file keeps to itself are read from that file's text (`fromText`).
 *   npx tsx --tsconfig tsconfig.json scripts/review/le5-review-times.ts
 * `le5-review-times.test.ts` fails when the page is out of date, when a named constant or decision
 * does not exist, or when a new "days" constant is in the app but not in the table.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { format, resolveConfig } from "prettier";
import {
  LOOK_BACK_QUESTIONS,
  MAX_FOLLOW_UPS,
  QUESTIONS_PER_SKILL,
  RETEST_LENGTH,
  SKILL_PRACTICE_LENGTH,
} from "@/diagnosis/checkup";
import { RULES as SKILL } from "@/diagnosis/evidence";
import { MAX_SKILLS_IN_PLAN } from "@/diagnosis/report";
import { COMING_DAYS } from "@/exams/centre";
import { MIX_UP_MIN } from "@/evidence/mix-up-came-back";
import { SUPPER_QUESTIONS } from "@/exams/help-tonight";
import { CHECK_LENGTH, MAX_PARENT_CHECKS, TEST_LENGTH } from "@/exams/limits";
import { CHECK_MIN_NOTICE_DAYS, CHECK_OFFER_UNTIL_DAYS } from "@/exams/practice-test";
import { RULES as READINESS } from "@/exams/readiness";
import { CARD_DAYS } from "@/exams/ready";
import { TRIES } from "@/homework/child";
import { REPEAT_FROM } from "@/homework/visit";
import { BRAIN_RULES } from "@/learning/brain";
import { EARLY_HELP } from "@/learning/early-help";
import { ENGINE_RULES, ENGINE_RULES_V44 } from "@/learning/engine/rules";
import { SAME_DAY_V45 } from "@/learning/engine/same-day-rules";
import { REUSE_AFTER_DAYS } from "@/learning/engine/sitting-rules";
import { TEACHING_RULES } from "@/learning/teaching-record";
import { WELCOME } from "@/learning/welcome";
import { SESSION_LIMITS, WHY_RULES } from "@/learning/why";
import { KEEP_DAYS_AFTER, REMINDER_DAYS, WEEKS_AHEAD } from "@/lib/calendar";
import { ASK_MONTHS, LATER_DAYS } from "@/lib/grade-year";
import { OPEN_DAYS } from "@/lib/mobile-practice";
import { TESTS_AHEAD_DAYS } from "@/lib/mobile-tests";
import { DEFAULT_SETTINGS } from "@/lib/push";
import {
  DEFAULT_AVAILABILITY,
  PLAN_DAYS,
  REHEARSAL_DAYS_BEFORE,
  SESSION_MINUTES,
} from "@/lib/study-plan";
import { HISTORY_DAYS, MAX_SWAPS } from "@/missions/mission";
import { RULES as MISSION } from "@/missions/plan";
import { CHILD_LATEST, KEEP_SENT_DAYS, QUIET, READY_DAYS_BEFORE } from "@/notifications/notify";
import { RULES as ACTIVITY } from "@/practice/activities";
import { RECENT_WINDOW, STRONG, WEAK } from "@/practice/mastery";
import { XP_DAILY_CAP } from "@/practice/xp";

export const PAGE = "docs/review/le5-review-times.md";

/** A whole number written in a file that does not share it: the one capture group of `pattern`. */
export function fromText(file: string, pattern: RegExp): number {
  const found = [...readFileSync(file, "utf8").matchAll(new RegExp(pattern, "g"))];
  if (found.length !== 1) throw new Error(`${file}: ${pattern} found ${found.length} times, not 1`);
  return Number(found[0][1].replaceAll("_", ""));
}

const E = ENGINE_RULES;
const PRACTICE_EXAM = "src/exams/practice-exam.ts";
const carryOnDays = fromText(PRACTICE_EXAM, /const CARRY_ON_MS = (\d+) \* 86_400_000;/);
const reuseHours = fromText(PRACTICE_EXAM, /const REUSE_MS = (\d+) \* 3_600_000;/);
const testListDays = fromText(
  "src/exams/practice-test.ts",
  /const twoWeeksAgo = now\.getTime\(\) - (\d+) \* 86_400_000;/,
);
const maxPerVisit = fromText("src/learning/engine/sitting-rules.ts", /const MAX_VISITS = (\d+);/);
const askedDays = fromText("src/exams/help-tonight.ts", /const ASKED_DAYS = (\d+);/);
const answersDays = fromText("src/notifications/notify.ts", /const ANSWERS_DAYS = (\d+);/);
const browserDays = fromText(
  "src/lib/sign-in-limit.ts",
  /export const KNOWN_BROWSER_DAYS = (\d+);/,
);
const backDays = fromText("src/lib/calendar.ts", /const MAX_DAYS_BACK = (\d+);/);
const aheadDays = fromText("src/lib/calendar.ts", /const MAX_DAYS_AHEAD = (\d+);/);
const planChangeDays = fromText("src/lib/study.ts", /day > addDays\(today, (\d+)\)/);
const messageHours = fromText(
  "src/notifications/web-push-sender.ts",
  /const TTL_SECONDS = (\d+) \* 3600;/,
);
const devicePattern = (n: 1 | 2) =>
  n === 1
    ? /t >= "(\d\d):00" && t <= "18:30"/ // the start of the time a parent may choose
    : /t >= "14:00" && t <= "(\d\d):30"/;
const deviceFrom = fromText("src/lib/push.ts", devicePattern(1));
const deviceTo = fromText("src/lib/push.ts", devicePattern(2));

// Who approved it. Only what a record says; the words after ";" say what is still open.
const NONE = "No recorded approval";
const S24 =
  "Founder approved the Stage 24 plan, as first guesses for a teacher; no decision number";
const S31 = "Founder, Stage 31c decisions, 6 December 2026; no decision number";
const S31P = "Founder approved the Stage 31 plan, 6 December 2026; no decision number";
const S32 =
  "Founder approved the Stage 32 plan, 6 December 2026; no decision number; teacher still to review (question 76)";
const S34 =
  "Founder approved the Stage 34 plan, 7 December 2026; no decision number; teacher still to review";
const S47 =
  "Founder approved the Stage 47 plan, 8 December 2026; no decision number; teacher still to review";
const DEC10 = "Founder, 10 December 2026 (note in the code); no decision number";
const MEMORY = "Founder, 10 December 2026 (note in the code); FD-0067 point 8 keeps it";

const DEF = "Yes";
const MISSIONS = "Yes, until `INTELLIGENT_HOME` is on (then there is no daily mission)";
const HOME = "Only with `INTELLIGENT_HOME`";

export type Row = {
  /** The name in the code, and the file. */
  name: string;
  file: string;
  value: string | number;
  plain: string;
  used: string;
  by: string;
};

const evidence = "src/diagnosis/evidence.ts";
const rules = "src/learning/engine/rules.ts";
const sameDay = "src/learning/engine/same-day-rules.ts";
const plan = "src/missions/plan.ts";
const days = (n: number) => `${n} days`;
const row = (
  name: string,
  file: string,
  value: string | number,
  plain: string,
  used: string,
  by: string,
): Row => ({ name, file, value, plain, used, by });

export const GROUPS: { title: string; intro: string; rows: Row[] }[] = [
  {
    title: "Memory checks: does the child still know it later?",
    intro: "",
    rows: [
      row(
        "RULES.retention.afterDays",
        evidence,
        days(SKILL.retention.afterDays),
        `Practice loop for one skill: a short check is planned this long after a skill was learnt.`,
        DEF,
        S24,
      ),
      row(
        "RULES.retention.earliestDays",
        evidence,
        days(SKILL.retention.earliestDays),
        "The same check may be done from this day on.",
        DEF,
        S24,
      ),
      row(
        "RULES.retention.questions, passRight",
        evidence,
        `${SKILL.retention.passRight} of ${SKILL.retention.questions} right`,
        "How long that check is, and what passes.",
        DEF,
        S24,
      ),
      row(
        "BRAIN_RULES.remembers.afterDays",
        "src/learning/brain.ts",
        days(BRAIN_RULES.remembers.afterDays),
        `"Remembers it": right again at least this many days after the last teaching. Copied from RULES.retention.earliestDays.`,
        DEF,
        `${NONE} for this second use`,
      ),
      row(
        "ENGINE_RULES.laterCheck.afterDays",
        rules,
        days(E.laterCheck.afterDays),
        `Guided lessons: the first memory check, counted from the day the child could do it alone.`,
        DEF,
        MEMORY,
      ),
      row(
        "ENGINE_RULES.retention.firstWindowDays",
        rules,
        days(E.retention.firstWindowDays),
        "How long that first check stays open. After that it is a late check, never called memory.",
        DEF,
        DEC10,
      ),
      row(
        "ENGINE_RULES.retention.secondAfterDays",
        rules,
        days(E.retention.secondAfterDays),
        "The second memory check, counted from the same day.",
        DEF,
        MEMORY,
      ),
      row(
        "ENGINE_RULES.retention.secondWindowDays",
        rules,
        days(E.retention.secondWindowDays),
        "How long the second check stays open.",
        DEF,
        DEC10,
      ),
      row(
        "ENGINE_RULES.retention.minGapDays",
        rules,
        days(E.retention.minGapDays),
        "The second check never comes sooner than this after the first.",
        DEF,
        DEC10,
      ),
      row(
        "ENGINE_RULES.retention.afterCatchUpDays",
        rules,
        days(E.retention.afterCatchUpDays),
        "If the first check was late, the second waits at least this long.",
        DEF,
        NONE,
      ),
      row(
        "ENGINE_RULES.retention.followUpWithinDays",
        rules,
        days(E.retention.followUpWithinDays),
        "If a check needs extra questions, they must be done within this time.",
        DEF,
        NONE,
      ),
      row(
        "ENGINE_RULES.retention.withoutPracticeDays",
        rules,
        days(E.retention.withoutPracticeDays),
        `"Remembered" is only said when the child did not practise the skill in this time.`,
        DEF,
        DEC10,
      ),
      row(
        "ENGINE_RULES.laterCheck.questions, passRight, moreQuestions",
        rules,
        `${E.laterCheck.passRight} of ${E.laterCheck.questions} right; ${E.laterCheck.moreQuestions} more if unclear`,
        "How long a memory check is, and what passes.",
        DEF,
        NONE,
      ),
      row(
        "ENGINE_RULES.laterCheck.secondAfterDays",
        rules,
        days(E.laterCheck.secondAfterDays),
        `The timing of an old version. Only a simulation that repeats that version reads it.`,
        "No",
        "Not needed: not used for children",
      ),
      row(
        "TEACHING_RULES.anotherDay",
        "src/learning/teaching-record.ts",
        `${TEACHING_RULES.anotherDay.right} of ${TEACHING_RULES.anotherDay.of} right`,
        "What the parent's progress words need before they say a lesson still helped on another day.",
        DEF,
        NONE,
      ),
    ],
  },
  {
    title: "Coming back to a skill: re-checks, other ways and rest",
    intro: "",
    rows: [
      row(
        "RULES.recheck",
        evidence,
        `${SKILL.recheck.passRight} of ${SKILL.recheck.questions} right; ${SKILL.recheck.onceMoreRight} right: once more`,
        `"Show what you learnt" after practice.`,
        DEF,
        S24,
      ),
      row(
        "RETEST_LENGTH",
        "src/diagnosis/checkup.ts",
        `${RETEST_LENGTH} questions`,
        "The length of that same re-check, written a second time.",
        DEF,
        S24,
      ),
      row(
        "RULES.fresh.avoidDays",
        evidence,
        days(SKILL.fresh.avoidDays),
        "A re-check does not use a kind of question practised this recently.",
        DEF,
        S24,
      ),
      row(
        "RULES.rounds.goBackAfter",
        evidence,
        `${SKILL.rounds.goBackAfter} rounds`,
        "After this many rounds without progress, look at an earlier skill.",
        DEF,
        S24,
      ),
      row(
        "RULES.rounds.pauseAfter",
        evidence,
        `${SKILL.rounds.pauseAfter} rounds`,
        "After this many rounds without progress, rest the skill and tell the parent.",
        DEF,
        S24,
      ),
      row(
        "RULES.rounds.pauseDays",
        evidence,
        days(SKILL.rounds.pauseDays),
        `The rest. Guided lessons, practice and practice tests use this same number after a grown-up was asked to help. A memory check that falls due stays open (question 323). With \`B51_SLICE1\` there is no rest of the whole skill (FD-0076).`,
        DEF,
        "FD-0067 point 4",
      ),
      row(
        "REUSE_AFTER_DAYS",
        "src/learning/engine/sitting-rules.ts",
        days(REUSE_AFTER_DAYS),
        "A question the child has seen may come again after this long, only when no new one is left, and never in a check.",
        DEF,
        "Founder, after the I3 report, 10 December 2026; no decision number",
      ),
      row(
        "WHY_RULES.reasons.notSameIdeaDays",
        "src/learning/why.ts",
        days(WHY_RULES.reasons.notSameIdeaDays),
        `"How did you work it out?" is not asked again about the same idea in this time.`,
        DEF,
        NONE,
      ),
      row(
        "WHY_RULES.reasons.askAgainAboutMixUpDays",
        "src/learning/why.ts",
        days(WHY_RULES.reasons.askAgainAboutMixUpDays),
        "The same question about one mix-up waits this long.",
        DEF,
        NONE,
      ),
      row(
        "BRAIN_RULES.afterTeaching.withinHours",
        "src/learning/brain.ts",
        `the same day, and ${BRAIN_RULES.afterTeaching.withinHours} hours`,
        "Answers this soon after teaching never count as the child's own work.",
        DEF,
        "Founder, 20 December 2026 (note in the code); no decision number",
      ),
    ],
  },
  {
    title: "Guided lessons: how long, and how much in a day",
    intro: "",
    rows: [
      row(
        "ENGINE_RULES.window",
        rules,
        `${E.window} days of practice`,
        `How long one teaching plan tries. With \`B51_SLICE1\` this only starts a review (FD-0084).`,
        DEF,
        "FD-0084 names it",
      ),
      row(
        "ENGINE_RULES.calendarCapDays",
        rules,
        days(E.calendarCapDays),
        "A teaching plan is never longer than this on the calendar.",
        DEF,
        "Founder's six-week maximum (note in the code); no decision number",
      ),
      row(
        "ENGINE_RULES.progress.earliestDay",
        rules,
        `practice day ${E.progress.earliestDay}`,
        "The first day on which too little progress can lead to asking a grown-up to help.",
        DEF,
        NONE,
      ),
      row(
        "ENGINE_RULES.practice.perSession",
        rules,
        `${E.practice.perSession} questions`,
        "Practice in one sitting.",
        DEF,
        NONE,
      ),
      row(
        "ENGINE_RULES.checks.perDay",
        rules,
        `${E.checks.perDay} questions`,
        "Questions alone, without help, in one day.",
        DEF,
        NONE,
      ),
      row(
        "ENGINE_RULES.verify.firstBlock, minDays",
        rules,
        `${E.verify.firstBlock} questions on ${E.verify.minDays} days`,
        `The least needed before "can do it alone".`,
        DEF,
        NONE,
      ),
      row(
        "ENGINE_RULES.extraPractice.questions",
        rules,
        `${E.extraPractice.questions} questions`,
        "Extra practice on a day the plan cannot move on. It never counts as proof.",
        DEF,
        "Founder decision D, 10 December 2026; no decision number",
      ),
      row(
        "MAX_VISITS",
        "src/learning/engine/sitting-rules.ts",
        `${maxPerVisit} parts`,
        "At most this many parts of a plan are joined in one sitting.",
        DEF,
        NONE,
      ),
      row(
        "EARLY_HELP.changeExplanationAfter",
        "src/learning/early-help.ts",
        `${EARLY_HELP.changeExplanationAfter} hard sittings`,
        "After this many, the next sitting starts with another way of explaining.",
        DEF,
        "FD-0040 (approved features on); the number itself has no record",
      ),
      row(
        "EARLY_HELP.parentHeadsUpAfter, parentHeadsUpMinDays",
        "src/learning/early-help.ts",
        `${EARLY_HELP.parentHeadsUpAfter} hard sittings on ${EARLY_HELP.parentHeadsUpMinDays} days`,
        "After this, the parent sees a gentle note.",
        DEF,
        "Founder, 20 December 2026 (note in the code); FD-0067 point 7 keeps the note",
      ),
      row(
        "SESSION_LIMITS",
        "src/learning/why.ts",
        `${SESSION_LIMITS.reasons} / ${SESSION_LIMITS.ideaChecks} / ${SESSION_LIMITS.teaching}`,
        `In one session: "How did you work it out?" questions / short idea questions / lessons.`,
        DEF,
        "Founder decision 3 of the Stage 49b plan; no decision number",
      ),
      row(
        "ENGINE_RULES_V44.reteach.stepBack.max, maxLessonsPerMethod",
        rules,
        `${ENGINE_RULES_V44.reteach!.stepBack.max} / ${ENGINE_RULES_V44.reteach!.maxLessonsPerMethod}`,
        "Steps back to an earlier skill / times one explanation is given.",
        "Off for children (FD-0069)",
        "FD-0032 (the policy)",
      ),
      row(
        "SAME_DAY_V45.sittingsPerDay",
        sameDay,
        `${SAME_DAY_V45.sittingsPerDay} sittings`,
        "Sittings a day in one plan.",
        "Off for children (FD-0067, FD-0069)",
        `${NONE}; marked as a first guess for a teacher`,
      ),
      row(
        "SAME_DAY_V45.dailyQuestions",
        sameDay,
        `${SAME_DAY_V45.dailyQuestions.foundation} / ${SAME_DAY_V45.dailyQuestions.intermediate} / ${SAME_DAY_V45.dailyQuestions.senior} questions`,
        "The most questions a day, Grades 1-3 / 4-6 / 7.",
        "Off for children (FD-0067, FD-0069)",
        `${NONE}; marked as a first guess for a teacher`,
      ),
    ],
  },
  {
    title: "Practice, challenges, check-ups and homework help",
    intro: "",
    rows: [
      row(
        "RULES.memory.daysAgo",
        "src/practice/activities.ts",
        days(ACTIVITY.memory.daysAgo),
        "Memory challenge: work last practised at least this long ago.",
        DEF,
        S34,
      ),
      row(
        "RULES.quick.size, memory.size, mastery.size, puzzle.size",
        "src/practice/activities.ts",
        `${ACTIVITY.quick.size} / ${ACTIVITY.memory.size} / ${ACTIVITY.mastery.size} / ${ACTIVITY.puzzle.size} questions`,
        "The length of a quick challenge / memory challenge / mastery challenge / puzzle round. A mastery challenge is once a day for a topic.",
        DEF,
        S34,
      ),
      row(
        "RULES.mastery.minSessions, minAnswers",
        "src/practice/activities.ts",
        `${ACTIVITY.mastery.minSessions} sessions, ${ACTIVITY.mastery.minAnswers} answers`,
        "What a child must have done before a mastery challenge is offered.",
        DEF,
        S34,
      ),
      row(
        "WEAK",
        "src/practice/mastery.ts",
        `${WEAK.minAttempts} answers, ${WEAK.minSessions} sessions, under ${WEAK.belowAccuracy * 100}%`,
        `When a topic may be marked "needs practice". It then comes back sooner in the daily mission.`,
        DEF,
        NONE,
      ),
      row(
        "STRONG, RECENT_WINDOW",
        "src/practice/mastery.ts",
        `${STRONG.minAttempts} answers, ${STRONG.minSessions} sessions, ${STRONG.atLeastAccuracy * 100}% of the last ${RECENT_WINDOW}`,
        `When a topic is "strong". It then comes back later.`,
        DEF,
        NONE,
      ),
      row(
        "XP_DAILY_CAP",
        "src/practice/xp.ts",
        `${XP_DAILY_CAP} XP`,
        "The most XP in a day. Learning carries on after it.",
        DEF,
        "FD-0012 (a small daily cap); the number is in the Stage 32 plan",
      ),
      row(
        "QUESTIONS_PER_SKILL, MAX_FOLLOW_UPS",
        "src/diagnosis/checkup.ts",
        `${QUESTIONS_PER_SKILL} a skill, ${MAX_FOLLOW_UPS} more`,
        "How long a check-up is.",
        DEF,
        NONE,
      ),
      row(
        "LOOK_BACK_QUESTIONS",
        "src/diagnosis/checkup.ts",
        `${LOOK_BACK_QUESTIONS} questions`,
        "Questions on each earlier skill when the app looks where a gap starts.",
        DEF,
        NONE,
      ),
      row(
        "SKILL_PRACTICE_LENGTH",
        "src/diagnosis/checkup.ts",
        `${SKILL_PRACTICE_LENGTH} questions`,
        "Practice on one skill after a check-up.",
        DEF,
        S24,
      ),
      row(
        "MAX_SKILLS_IN_PLAN",
        "src/diagnosis/report.ts",
        `${MAX_SKILLS_IN_PLAN} skills`,
        "How many skills of a topic a child works on at once after a check-up.",
        DEF,
        S24,
      ),
      row(
        "OPEN_DAYS",
        "src/lib/mobile-practice.ts",
        days(OPEN_DAYS),
        "Phone app: an unfinished practice round can be carried on this long.",
        DEF,
        NONE,
      ),
      row(
        "WELCOME.newForDays",
        "src/learning/welcome.ts",
        days(WELCOME.newForDays),
        "A new child still gets the welcome in this time after starting to practise.",
        DEF,
        NONE,
      ),
      row(
        "WELCOME.maxPicks",
        "src/learning/welcome.ts",
        `${WELCOME.maxPicks} choices`,
        "How many subjects a child may pick in each welcome question.",
        DEF,
        NONE,
      ),
      row(
        "TRIES",
        "src/homework/child.ts",
        `${TRIES} tries`,
        "Homework Helper: tries at one sum. After that the app stops and points to a teacher or grown-up.",
        DEF,
        NONE,
      ),
      row(
        "REPEAT_FROM",
        "src/homework/visit.ts",
        `${REPEAT_FROM} sums`,
        "Homework Helper: after this many different sums of one kind go wrong in a visit, practice is offered.",
        DEF,
        `${NONE}; a teacher is asked (question 425)`,
      ),
    ],
  },
  {
    title: "Today's mission: what comes back, and how much",
    intro: "",
    rows: [
      row(
        "RULES.dueAfterDays",
        plan,
        `${MISSION.dueAfterDays.flagged} / ${MISSION.dueAfterDays.learning} / ${MISSION.dueAfterDays.mastered} / ${MISSION.dueAfterDays.masteredKept} days`,
        `Days after the last practice before a topic comes back: "needs practice" / still learning / strong / strong and already brought back once.`,
        MISSIONS,
        S32,
      ),
      row(
        "RULES.maxSteps, overrunMinutes",
        plan,
        `${MISSION.maxSteps} steps, ${MISSION.overrunMinutes} minutes over`,
        "The most in one mission, and how far it may go past the parent's minutes.",
        MISSIONS,
        S32,
      ),
      row(
        "RULES.testShare, maxPerTest",
        plan,
        `two thirds; ${MISSION.maxPerTest} steps a test`,
        "The most of a mission that tests may take.",
        MISSIONS,
        S32,
      ),
      row(
        "RULES.testSoonDays",
        plan,
        days(MISSION.testSoonDays),
        `A test is "soon". The planner behind the new home page uses the same number.`,
        DEF,
        S32,
      ),
      row(
        "RULES.lightMinutes, fixMinutes, bookMinutes",
        plan,
        `${MISSION.lightMinutes} / ${MISSION.fixMinutes} / ${MISSION.bookMinutes} minutes`,
        "Time planned for a light day / a check-up step / revising from the school book.",
        MISSIONS,
        S32,
      ),
      row(
        "RULES.roundSize, shortRoundSize",
        plan,
        `${MISSION.roundSize} or ${MISSION.shortRoundSize} questions`,
        "A round in a mission.",
        MISSIONS,
        S32,
      ),
      row(
        "MAX_SWAPS",
        "src/missions/mission.ts",
        `${MAX_SWAPS} times`,
        "How often a child may swap one step.",
        MISSIONS,
        S32,
      ),
      row(
        "HISTORY_DAYS",
        "src/missions/mission.ts",
        days(HISTORY_DAYS),
        "How far back the parent sees missions.",
        DEF,
        NONE,
      ),
    ],
  },
  {
    title: "Tests, exams and the study plan",
    intro: "",
    rows: [
      row(
        "PLAN_DAYS",
        "src/lib/study-plan.ts",
        days(PLAN_DAYS),
        "A study plan starts at most this long before a test.",
        DEF,
        S31,
      ),
      row(
        "DEFAULT_AVAILABILITY, SESSION_MINUTES",
        "src/lib/study-plan.ts",
        `${DEFAULT_AVAILABILITY.minutes} minutes on ${DEFAULT_AVAILABILITY.weekdays.length} days`,
        `Study time until the parent changes it (Monday to Thursday). The parent chooses from ${SESSION_MINUTES.join(", ")} minutes.`,
        DEF,
        S31,
      ),
      row(
        "REHEARSAL_DAYS_BEFORE",
        "src/lib/study-plan.ts",
        days(REHEARSAL_DAYS_BEFORE),
        "The full practice test is planned at least this long before the school test, when it can be.",
        DEF,
        S47,
      ),
      row(
        "CHECK_MIN_NOTICE_DAYS",
        "src/exams/practice-test.ts",
        days(CHECK_MIN_NOTICE_DAYS),
        `The short "Where are we?" check is only offered when the test was added at least this long before.`,
        DEF,
        NONE,
      ),
      row(
        "CHECK_OFFER_UNTIL_DAYS",
        "src/exams/practice-test.ts",
        days(CHECK_OFFER_UNTIL_DAYS),
        "It is offered until this long before the test.",
        DEF,
        S47,
      ),
      row(
        "CHECK_LENGTH",
        "src/exams/limits.ts",
        `${CHECK_LENGTH.foundation} / ${CHECK_LENGTH.other} questions`,
        "How long that check is, Grades 1-3 / 4-7.",
        DEF,
        S47,
      ),
      row(
        "TEST_LENGTH",
        "src/exams/limits.ts",
        `${TEST_LENGTH} questions`,
        "The most in one practice test or practice exam.",
        DEF,
        `${NONE} found; the code calls it approved; question 410 asks if a practice exam may be longer`,
      ),
      row(
        "MAX_PARENT_CHECKS",
        "src/exams/limits.ts",
        `${MAX_PARENT_CHECKS} answers`,
        "The most answers in one test that wait for a parent to mark.",
        DEF,
        `${NONE} found; the code calls it approved`,
      ),
      row(
        "CARRY_ON_MS",
        PRACTICE_EXAM,
        days(carryOnDays),
        "A practice exam the child began can be carried on this long.",
        HOME,
        NONE,
      ),
      row(
        "twoWeeksAgo",
        "src/exams/practice-test.ts",
        days(testListDays),
        "An unfinished practice test is offered to carry on this long. Written again, without a name of its own.",
        DEF,
        NONE,
      ),
      row(
        "REUSE_MS",
        PRACTICE_EXAM,
        `${reuseHours} hours`,
        "An opened practice exam with no answer yet opens again, not a new one.",
        HOME,
        NONE,
      ),
      row(
        "RULES.readyTestShare, minSessions",
        "src/exams/readiness.ts",
        `${READINESS.readyTestShare * 100}%, ${READINESS.minSessions} sessions`,
        `When the parent's card calls a topic "Ready", and how much practice is needed before it says anything.`,
        DEF,
        S47,
      ),
      row(
        "CARD_DAYS",
        "src/exams/ready.ts",
        days(CARD_DAYS),
        "The parent's home page shows a card for tests this near.",
        DEF,
        S47,
      ),
      row(
        "COMING_DAYS",
        "src/exams/centre.ts",
        days(COMING_DAYS),
        "The Exam Centre lists tests this far ahead.",
        HOME,
        NONE,
      ),
      row(
        "TESTS_AHEAD_DAYS",
        "src/lib/mobile-tests.ts",
        days(TESTS_AHEAD_DAYS),
        "The phone app lists tests this far ahead.",
        DEF,
        NONE,
      ),
      row(
        "SUPPER_QUESTIONS",
        "src/exams/help-tonight.ts",
        `${SUPPER_QUESTIONS} questions`,
        `"Help tonight" for the parent: how many questions.`,
        DEF,
        S47,
      ),
      row(
        "MIX_UP_MIN",
        "src/evidence/mix-up-came-back.ts",
        `seen ${MIX_UP_MIN} times, in ${WEAK.minSessions} rounds`,
        `When a mix-up of the child's own may be named, in "Help tonight" and on the topic page.`,
        DEF,
        S47,
      ),
      row(
        "ASKED_DAYS",
        "src/exams/help-tonight.ts",
        days(askedDays),
        `"Help tonight" chooses its questions by the answers from this long back.`,
        DEF,
        NONE,
      ),
    ],
  },
  {
    title: "Calendar, reminders and phone messages",
    intro: "",
    rows: [
      row(
        "REMINDER_DAYS",
        "src/lib/calendar.ts",
        `${REMINDER_DAYS.join(", ")} days before`,
        "The reminders a parent may choose.",
        DEF,
        S31P,
      ),
      row(
        "WEEKS_AHEAD",
        "src/lib/calendar.ts",
        `${WEEKS_AHEAD} weeks`,
        "How far ahead a child can page in the calendar.",
        DEF,
        NONE,
      ),
      row(
        "MAX_DAYS_BACK, MAX_DAYS_AHEAD",
        "src/lib/calendar.ts",
        `${backDays} back, ${aheadDays} ahead`,
        "Which dates a parent may add.",
        DEF,
        NONE,
      ),
      row(
        "a number inside setStudyDay",
        "src/lib/study.ts",
        `${planChangeDays} days ahead`,
        "How far ahead a parent can skip or add a study day.",
        DEF,
        NONE,
      ),
      row(
        "KEEP_DAYS_AFTER",
        "src/lib/calendar.ts",
        days(KEEP_DAYS_AFTER),
        "Events, study-day changes and missions are deleted this long after.",
        DEF,
        `${S31P} ("3 months"); a lawyer still to confirm`,
      ),
      row(
        "READY_DAYS_BEFORE",
        "src/notifications/notify.ts",
        days(READY_DAYS_BEFORE),
        `The "Ready for the test" message to the parent comes this long before.`,
        DEF,
        NONE,
      ),
      row(
        "ANSWERS_DAYS",
        "src/notifications/notify.ts",
        days(answersDays),
        `"Answers to check" is only sent for tests finished in this time.`,
        DEF,
        NONE,
      ),
      row(
        "DEFAULT_SETTINGS.helpTonightTime",
        "src/lib/push.ts",
        DEFAULT_SETTINGS.helpTonightTime,
        "The time of the parent's messages, until the parent changes it.",
        DEF,
        NONE,
      ),
      row(
        "a rule inside DeviceNotifyInput",
        "src/lib/push.ts",
        `${deviceFrom}:00 to ${deviceTo}:30`,
        "When a child's phone may get its one reminder a day.",
        DEF,
        NONE,
      ),
      row(
        "CHILD_LATEST",
        "src/notifications/notify.ts",
        CHILD_LATEST,
        "A child's phone never gets a message after this.",
        DEF,
        S47,
      ),
      row(
        "QUIET",
        "src/notifications/notify.ts",
        `${QUIET.from} to ${QUIET.until}`,
        "No messages to anyone.",
        DEF,
        S47,
      ),
      row(
        "KEEP_SENT_DAYS",
        "src/notifications/notify.ts",
        days(KEEP_SENT_DAYS),
        "How long the app remembers what it sent, so nothing is sent twice.",
        DEF,
        NONE,
      ),
      row(
        "TTL_SECONDS",
        "src/notifications/web-push-sender.ts",
        `${messageHours} hours`,
        "A message that cannot be delivered in this time is dropped.",
        DEF,
        NONE,
      ),
      row(
        "KNOWN_BROWSER_DAYS",
        "src/lib/sign-in-limit.ts",
        `${browserDays} days`,
        "How long a browser that signed in with the right password keeps its own tries when others guess (#129). It lets nobody in.",
        DEF,
        "FD-0096 (#129); security review before real families",
      ),
      row(
        "ASK_MONTHS, LATER_DAYS",
        "src/lib/grade-year.ts",
        `months ${ASK_MONTHS.join(", ")}; ${LATER_DAYS} days`,
        `When the parent is asked about the new grade, and how long "ask me later" waits.`,
        DEF,
        "Founder, 24 December 2026 (question 322); no decision number",
      ),
    ],
  },
];

/** Constants with "days" in the name that are not about when something comes back. */
export const LEFT_OUT: Record<string, string> = {
  "DAYS in src/lib/parent-language.ts": "how long the parent's language choice is remembered",
  "DAYS in src/practice/what-i-did.ts":
    'which days "What I did" on My Progress shows (a display, it decides nothing)',
  "DEVICE_COOKIE_DAYS in src/lib/family-device.ts":
    "how long a phone stays linked (safety, not learning)",
};

const cell = (s: string | number) => String(s).replaceAll("|", "\\|");

export async function page() {
  const all = GROUPS.flatMap((g) => g.rows);
  const none = all.filter((r) => r.by.startsWith(NONE));
  const body = `# Every review time and limit in the app (LE5.25)

Made by \`scripts/review/le5-review-times.ts\` from the app's own code; do not edit by hand. A test fails when a value in the code changes and this page does not.

**What this page is for.** LE5.25 asks for "one recommendation authority": one place that decides what comes back, and when. Today the times are spread over several files. This page puts them side by side so that a teacher can say which to keep. **No value was changed for this page, and nothing here approves a value.**

**How to read it**

- **Used now** says if children meet the number with the normal settings.
- **Approved by** gives the decision number (FD) if there is one, or the plan the founder approved. "No recorded approval" means that no record was found that names this number. It does not mean that the number is wrong.
- There are ${all.length} lines. ${none.length} of them have no recorded approval.
- No teacher has approved any of these numbers yet.

${GROUPS.map(
  (g, i) => `## ${i + 1}. ${g.title}

<!-- prettier-ignore-start -->
| What it does | Value | Used now | Approved by | Name in the code | File |
| --- | --- | --- | --- | --- | --- |
${g.rows
  .map(
    (r) =>
      `| ${cell(r.plain)} | **${cell(r.value)}** | ${r.used} | ${cell(r.by)} | \`${r.name}\` | \`${r.file}\` |`,
  )
  .join("\n")}
<!-- prettier-ignore-end -->`,
).join("\n\n")}

## ${GROUPS.length + 1}. The same rule in two places, or two places that disagree

Findings only. Nothing was changed.

**Different clocks for "time to look at it again"**

1. There are four, and each counts from a different day:
   - the practice loop and the "Remembers it" level: about a week after it was learnt or last taught (${SKILL.retention.earliestDays} to ${SKILL.retention.afterDays} days), once;
   - guided lessons: ${E.laterCheck.afterDays} and ${E.retention.secondAfterDays} days after the child could do it alone;
   - the memory challenge: ${ACTIVITY.memory.daysAgo} days after the last practice;
   - the daily mission: ${MISSION.dueAfterDays.flagged}, ${MISSION.dueAfterDays.learning}, ${MISSION.dueAfterDays.mastered} or ${MISSION.dueAfterDays.masteredKept} days after the last practice.
2. A guided memory check says "remembered" only when the child did not practise the skill for ${E.retention.withoutPracticeDays} days. It knows about guided lessons and their extra practice. In the code we found nothing that tells it about an ordinary practice round or a mission on the same topic, and a mission can bring a topic back after ${MISSION.dueAfterDays.learning} days. So "remembered" may be said although the child practised in between. This comes from reading the code; it was not tested with a child's history.
3. "About a week" is ${SKILL.retention.afterDays} days when the app plans a check, but ${SKILL.retention.earliestDays} days is enough to count as remembered. The app does this on purpose, and the Stage 24 plan names both.

**Different distances for "a test is coming"**

4. A test is shown ${CARD_DAYS} days ahead on the parent's card, ${COMING_DAYS} days in the Exam Centre and ${TESTS_AHEAD_DAYS} days in the phone app. A study plan starts ${PLAN_DAYS} days ahead. A child may see a test on the phone that the website's Exam Centre does not list yet.
5. The note next to \`COMING_DAYS\` says "as far as the child's calendar shows". The calendar shows ${WEEKS_AHEAD} weeks, which is ${WEEKS_AHEAD * 7} days, not ${COMING_DAYS}. The note and the number disagree.

**Different times to carry on**

6. An unfinished practice round on the phone can be carried on for ${OPEN_DAYS} days, a practice test or exam for ${carryOnDays} days.

**The same number written twice (they agree today, but one could change alone)**

7. The re-check has ${RETEST_LENGTH} questions: \`RETEST_LENGTH\` and \`RULES.recheck.questions\`.
8. ${WEEKS_AHEAD} weeks ahead: \`WEEKS_AHEAD\` and \`TESTS_AHEAD_DAYS\` (${TESTS_AHEAD_DAYS} days).
9. ${carryOnDays} days to carry on a test: \`CARRY_ON_MS\` in \`${PRACTICE_EXAM}\` and a bare number in \`src/exams/practice-test.ts\`.
10. The most questions (${TEST_LENGTH}), and answers for a parent to mark (${MAX_PARENT_CHECKS}), in a test: \`src/exams/limits.ts\` and \`src/exams/exam-format.draft.json\`.

**One old number that can confuse**

11. The rules for guided lessons hold two values for the second memory check: ${E.laterCheck.secondAfterDays} days (old, simulation only) and ${E.retention.secondAfterDays} days (used).

**Already shared, so no problem:** the ${SKILL.rounds.pauseDays}-day rest is one number that lessons, practice and practice tests all read.

## ${GROUPS.length + 2}. What is not in the table

- Limits for safety and signing in (PIN tries, sessions, codes, rate limits), and the two-minute rule that stops a double tap from starting two rounds.
- How many answers make the app sure about a skill, unless that decides when something comes back.
- Research and simulation code that no child meets.
- The words inside a rule: this page shows the main numbers, not every condition around them.
`;
  return format(body, { ...(await resolveConfig(PAGE)), parser: "markdown" });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  page().then((text) => {
    writeFileSync(PAGE, text);
    console.log(`${PAGE}: ${GROUPS.flatMap((g) => g.rows).length} lines`);
  });
}
