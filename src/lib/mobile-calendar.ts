/**
 * The phone's My Calendar, study plan and Exam Centre (mobile API v1, #67 Q6-b). Every function is
 * a thin door into the website's own code: the same calendar, the one study plan
 * (src/lib/study.ts), the same test offers with the Brain's holds (src/lib/test-offers.ts) and the
 * same Exam Centre (src/exams/centre.ts). Nothing is planned, chosen or marked here; practice
 * tests are taken through the routes in src/lib/mobile-tests.ts.
 *
 * Only with the intelligent homepage switch, like the website's versions: with it off every route
 * answers 404 `not_available` and the phone shows its present "not connected yet" page. Every
 * query is the signed-in child's own (mobileLearner).
 */
import { z } from "zod";
import { toLanguage } from "@/i18n/languages";
import { eventTitle } from "@/i18n/event-title";
import { learnerOptions, subjectsForGrade } from "@/curriculum/browse";
import { getLearnerDb } from "@/db/learner-db";
import { childTopicName, planTopicName } from "./topic-name";
import {
  canChooseTest,
  examCentre,
  examTopics,
  startAnother,
  startChosen,
  wayToLearn,
} from "@/exams/centre";
import { examStart, startExam } from "@/exams/practice-exam";
import { calendarPlanMessagesFor } from "@/i18n/calendar-plan";
import { messagesFor } from "@/i18n";
import { practiceExamMessagesFor, type PaperNamed } from "@/i18n/practice-exam";
import {
  addDays,
  childCalendar,
  DONE_KINDS,
  formatDay,
  mondayOf,
  setDoneByChild,
  todayInSA,
  weekToShow,
  WEEKS_AHEAD,
  type EventKind,
  type Occurrence,
} from "@/lib/calendar";
import { classTopicIds } from "@/lib/class-topics";
import { getConfig } from "@/lib/config";
import { isHoliday } from "@/lib/day-kind";
import { schoolPeriodLine, shownDayKind, shownSchoolPeriod } from "@/lib/school-days";
import { mobileJson, mobileLearner } from "@/lib/mobile-api";
import { mobileBody } from "@/lib/mobile-device-api";
import type { StudyStep } from "@/learning/planner/home";
import { cardKey, studyStepsFor } from "@/learning/planner/study-round";
import { phoneLaunch } from "@/lib/mobile-tutor";
import { markBookDayDone, sessionTopics, todaysSession } from "@/lib/study";
import { isOptional, minutesOf, type PlanTopic } from "@/lib/study-plan";
import { studyOffers, testOffer, type TestOffer } from "@/lib/test-offers";

const VERSION = 1;
const invalid = () => mobileJson({ error: "invalid_request" }, 400);
const notAvailable = () => mobileJson({ error: "not_available" }, 404);

/** The switch and the content rule, or null when these pages do not exist. */
function open() {
  const { intelligentHome, allowDraftContent } = getConfig();
  return intelligentHome ? { allowDraftContent } : null;
}

const checkOf = (o: Pick<TestOffer, "check">) =>
  o.check ? { offered: true, continueTestId: o.check.continueId } : null;

/** GET calendar?week=YYYY-MM-DD: one week of the child's own calendar and today's study. */
export async function mobileCalendar(request: Request) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  const opts = open();
  if (!opts) return notAvailable();
  const learner = auth.session.learner;
  const db = getLearnerDb();
  const today = todayInSA();
  const thisMonday = mondayOf(today);
  const week = new URL(request.url).searchParams.get("week") ?? undefined;
  const monday = weekToShow(week, today);
  const [{ subjects, showsDraft }, events, study, soon] = await Promise.all([
    subjectsForGrade(db, learnerOptions(learner, opts.allowDraftContent)),
    childCalendar(db, learner.id, monday, addDays(monday, 6)),
    todaysSession(db, learner, opts),
    childCalendar(db, learner.id, today, addDays(today, 13)),
  ]);
  const subjectName = (code?: string) => subjects.find((s) => s.code === code)?.name ?? null;
  const isTest = (e: Occurrence) => (e.kind === "test" || e.kind === "exam") && e.day >= today;
  const tests = [...events, ...soon].filter(isTest);
  const offers = new Map(
    await Promise.all(
      [...new Set(tests.map((e) => e.id))].map(
        async (id) => [id, await testOffer(db, learner, id, opts)] as const,
      ),
    ),
  );
  const s = study.session;
  const mine = await studyOffers(db, learner, s, opts);
  const language = toLanguage(learner.language);
  const c = messagesFor(learner.language).calendar;
  const shown = (e: Occurrence) => {
    const offer = isTest(e) ? offers.get(e.id) : undefined;
    return {
      id: e.id,
      kind: e.kind,
      title: eventTitle(e.title, language),
      startTime: e.startTime,
      endTime: e.endTime,
      subjectCode: e.subject?.code ?? null,
      subjectName: subjectName(e.subject?.code),
      canTick: DONE_KINDS.includes(e.kind as EventKind),
      done: e.done,
      canPractise: offer?.canTest ?? false,
      check: offer ? checkOf(offer) : null,
      // #105, Grades 1 to 3: no check to offer now, so the way to learning stands there.
      toLearn: !!offer && wayToLearn(learner, offer),
    };
  };
  // #176: what the planner has for each topic now, as on the website.
  const steps = s
    ? await studyStepsFor(db, auth.session.deviceId, learner, sessionTopics(s), opts)
    : new Map<string, StudyStep>();
  const opens = new Map(
    await Promise.all(
      [...steps].map(
        async ([card, x]) =>
          [card, { title: x.title, open: await phoneLaunch(db, learner, x.activity) }] as const,
      ),
    ),
  );
  // #176: only some parts of the topic are in that test, so its button starts a round on those. The
  // Brain's own step opens as it is.
  const cp = calendarPlanMessagesFor(learner.language);
  const partsStep = (t: PlanTopic, test: { eventId: string; subject: { code: string } }) => {
    const step = opens.get(cardKey(t.id, test.eventId));
    if (!t.practise || !t.parts || (step && step.open.kind !== "topic")) return step;
    const { eventId, subject } = test;
    return {
      title: [step?.title, cp.onlyParts].filter(Boolean).join(" · "),
      open: { kind: "topic", topicId: t.id, subjectCode: subject.code, forTest: eventId },
    };
  };
  const topicOf = (test: Parameters<typeof partsStep>[1]) => (t: PlanTopic) => {
    const step = partsStep(t, test);
    return {
      id: t.id,
      title: planTopicName(learner)(t),
      practise: t.practise,
      ...(step && { step }),
      ...(t.work && { reads: true }),
      ...(t.general && { general: true }),
    };
  };
  // The website's page: what is coming up, then the week with its term or holiday said once.
  const lang = learner.language === "af" ? "af" : "en";
  const period = shownSchoolPeriod(monday === thisMonday ? today : monday);
  return mobileJson({
    version: VERSION,
    today,
    week: monday,
    previousWeek: monday > addDays(thisMonday, -7) ? addDays(monday, -7) : null,
    nextWeek: monday < addDays(thisMonday, WEEKS_AHEAD * 7) ? addDays(monday, 7) : null,
    days: Array.from({ length: 7 }, (_, i) => addDays(monday, i)).map((day) => ({
      day,
      /** Only on a verified date, and only on the preview (src/lib/school-days.ts, #82). */
      holiday: isHoliday(shownDayKind(day)),
      events: events.filter((e) => e.day === day).map(shown),
      // Suggested study, kept apart from the recorded dates (LE5 section 2). Coming days only:
      // a day that has gone by is never sent as missed.
      suggested: study.plan
        .filter((d) => d.day === day && d.day > today && !isOptional(d))
        .map((d) => ({
          subjectName: d.test.subject.name,
          kind: d.kind,
          topics: d.topics.map(planTopicName(learner)),
        })),
    })),
    page: {
      comingUp:
        monday === thisMonday
          ? {
              title: c.comingUp,
              none: c.nothing,
              events: soon.slice(0, 6).map((e) => ({ ...shown(e), day: e.day })),
            }
          : null,
      weekTitle: monday === thisMonday ? c.thisWeek : c.weekOf(formatDay(monday, lang)),
      period: period && schoolPeriodLine(period, learner.language),
      /** The period line has said it for every day. */
      allHoliday: period?.kind === "holiday",
      emptyWeek: calendarPlanMessagesFor(learner.language).emptyWeek,
    },
    study: s && {
      // One round for the next paper, if wanted: an earlier phone app shows it as a study day.
      kind: s.kind === "next_paper" ? "study" : s.kind,
      ...(s.kind === "next_paper" && { ifWanted: true }),
      eventId: s.test.eventId,
      testTitle: eventTitle(s.test.title, language),
      testDay: s.test.day,
      subjectCode: s.test.subject.code,
      subjectName: s.test.subject.name,
      minutes: minutesOf(s, study.availability.minutes),
      rounds: study.rounds,
      roundsDone: Math.min(s.roundsDone, study.rounds),
      done: s.done,
      bookOnly: s.bookOnly,
      topics: (s.kind === "test_day" ? s.topics.slice(0, 1) : s.topics).map(topicOf(s.test)),
      also: s.also && {
        ifWanted: s.also.kind === "next_paper",
        testTitle: eventTitle(s.also.test.title, language),
        testDay: s.also.test.day,
        subjectCode: s.also.test.subject.code,
        subjectName: s.also.test.subject.name,
        minutes: minutesOf(s.also, study.availability.minutes),
        topics: s.also.topics.map(topicOf(s.also.test)),
      },
      canPractise: mine.canTest,
      check: checkOf(mine),
    },
    showsDraft: showsDraft || study.showsDraft,
  });
}

const Done = z.object({ eventId: z.uuid(), done: z.boolean() }).strict();

/** POST calendar/done {eventId, done}: the child ticks their own homework or project. */
export async function mobileCalendarDone(request: Request) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  const opts = open();
  if (!opts) return notAvailable();
  const learner = auth.session.learner;
  const input = Done.safeParse(await mobileBody(request));
  if (!input.success) return invalid();
  const { eventId, done } = input.data;
  return (await setDoneByChild(getLearnerDb(), learner.id, eventId, done))
    ? mobileJson({ version: VERSION, eventId, done })
    : mobileJson({ error: "not_found" }, 404);
}

/** POST study/done {}: "I did it" on a day with only school-book revision. Today only. */
export async function mobileStudyDone(request: Request) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  const opts = open();
  if (!opts) return notAvailable();
  const learner = auth.session.learner;
  return (await markBookDayDone(getLearnerDb(), learner, opts))
    ? mobileJson({ version: VERSION, done: true })
    : notAvailable();
}

/** GET exams: recorded tests, tests to carry on with, every subject, finished tests. No marks. */
export async function mobileExams(request: Request) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  const opts = open();
  if (!opts) return notAvailable();
  const learner = auth.session.learner;
  const data = await examCentre(getLearnerDb(), learner, opts);
  const subjectName = (code: string | null) =>
    data.subjects.find((s) => s.code === code)?.name ?? null;
  const x = practiceExamMessagesFor(learner.language);
  const language = toLanguage(learner.language);
  /** A practice exam (LE4.02) has no recorded test's title: it goes by its own name. */
  const titleOf = (t: { title: string | null; exam: PaperNamed | null }) =>
    t.exam ? x.name(t.exam) : t.title && eventTitle(t.title, language);
  return mobileJson({
    version: VERSION,
    today: data.today,
    canChooseTest: canChooseTest(learner),
    coming: data.coming.map((t) => ({
      eventId: t.id,
      title: t.title && eventTitle(t.title, language),
      day: t.day,
      subjectName: subjectName(t.subjectCode),
      canPractise: t.canTest,
      check: checkOf(t),
      toLearn: t.toLearn,
    })),
    carryOn: data.carryOn.map((t) => ({
      testId: t.id,
      title: titleOf(t),
      examTerm: t.examTerm,
      subjectName: subjectName(t.subjectCode),
      answered: t.answered,
      total: t.total,
    })),
    subjects: data.subjects.map((s) => ({ code: s.code, name: s.name })),
    done: data.done.map((t) => ({
      testId: t.id,
      title: titleOf(t),
      examTerm: t.examTerm,
      subjectName: subjectName(t.subjectCode),
      day: t.day,
    })),
    // The school-test patterns are drafts, so the centre always says it is a prototype.
    showsDraft: true,
  });
}

type SubjectCtx = { params: Promise<{ code: string }> };

/** GET exams/{code}: the topics of one subject that can be in a practice test now. */
export async function mobileExamSubject(request: Request, ctx: SubjectCtx) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  const opts = open();
  if (!opts) return notAvailable();
  const learner = auth.session.learner;
  if (!canChooseTest(learner)) return notAvailable();
  const db = getLearnerDb();
  const data = await examTopics(db, learner, (await ctx.params).code, opts);
  if (!data) return mobileJson({ error: "not_found" }, 404);
  const inClass = (await classTopicIds(db, learner.id)).get(data.subject.code);
  const x = practiceExamMessagesFor(learner.language);
  return mobileJson({
    version: VERSION,
    subject: { code: data.subject.code, name: data.subject.name },
    // LE4.02: the whole practice exams of this subject ([] where there are none).
    exams: (data.terms.length > 0 ? data.exams : []).map((e) => ({
      term: e.term,
      title: x.name(e),
      line: x.covers(e.covers),
    })),
    terms: data.terms.map((t) => ({
      number: t.number,
      topics: t.topics.map((x) => ({
        id: x.id,
        title: childTopicName(learner)(x.title),
        inClass: x.id === inClass,
      })),
    })),
    showsDraft: true,
  });
}

type ExamCtx = { params: Promise<{ code: string; term: string }> };

/**
 * GET exams/{code}/{term}: the calm start page of one practice exam (LE4.02), in the website's own
 * words: how long, how many marks, what is in it. Looking stores nothing.
 */
export async function mobileExamStart(request: Request, ctx: ExamCtx) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  const opts = open();
  if (!opts) return notAvailable();
  const learner = auth.session.learner;
  const { code, term } = await ctx.params;
  if (!/^[1-4]$/.test(term)) return mobileJson({ error: "not_found" }, 404);
  const exam = await examStart(getLearnerDb(), learner, code, Number(term), opts);
  if (!exam) return notAvailable();
  const x = practiceExamMessagesFor(learner.language);
  const { paper, carryOn } = exam;
  return mobileJson({
    version: VERSION,
    subjectCode: code,
    term: exam.term,
    title: x.name(exam),
    covers: x.covers(exam.covers),
    carryOn: carryOn && { ...carryOn, line: x.carryOn(carryOn.answered, carryOn.total) },
    paper: paper && {
      questions: paper.questions,
      marks: paper.marks,
      minutes: paper.minutes,
      sections: paper.sections,
      lines: [
        ...(paper.notEveryTopic ? [x.notEveryTopic] : []),
        ...(paper.metBefore > 0 ? [x.metBefore(paper.metBefore)] : []),
        ...(paper.missingSections.length > 0
          ? [`${x.missing} ${paper.missingSections.join("; ")}.`]
          : []),
        ...(paper.missingTopics.length > 0
          ? [`${x.missingTopics} ${paper.missingTopics.map(childTopicName(learner)).join("; ")}.`]
          : []),
        ...(paper.otherTermSections.length > 0
          ? [`${x.otherTerms} ${paper.otherTermSections.join("; ")}.`]
          : []),
        ...(paper.leftOut ? [x.leftOut] : []),
        ...(paper.onPaper.length > 0 ? [`${x.onPaper} ${paper.onPaper.join("; ")}.`] : []),
        ...(paper.schoolMarks > paper.marks ? [x.shorter(paper.schoolMarks)] : []),
        x.notTheRealOne,
      ],
      // How it works: a short list of its own, as on the website.
      tips: [x.takeYourTime, x.saved, x.noHints],
    },
    showsDraft: true,
  });
}

/** Up to 40 topics: the phone's request bodies are at most 2 KB. */
const Start = z.union([
  z
    .object({ subjectCode: z.string().min(1).max(20), topicIds: z.array(z.uuid()).min(1).max(40) })
    .strict(),
  z.object({ againTestId: z.uuid() }).strict(),
  z
    .object({
      subjectCode: z.string().min(1).max(20),
      examTerm: z.number().int().min(1).max(4),
    })
    .strict(),
]);

/**
 * POST exams {subjectCode, topicIds}, {subjectCode, examTerm} (a practice exam) or {againTestId}: a practice test on the child's own choice,
 * or another one like their own earlier test. 404 `not_available` when it cannot be asked now;
 * the phone is given no reason.
 */
export async function mobileStartChosenTest(request: Request) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  const opts = open();
  if (!opts) return notAvailable();
  const learner = auth.session.learner;
  const input = Start.safeParse(await mobileBody(request));
  if (!input.success) return invalid();
  if ("examTerm" in input.data) {
    const { subjectCode, examTerm } = input.data;
    const testId = await startExam(getLearnerDb(), learner, subjectCode, examTerm, opts);
    return testId ? mobileJson({ version: VERSION, testId }, 201) : notAvailable();
  }
  const r =
    "againTestId" in input.data
      ? await startAnother(getLearnerDb(), learner, input.data.againTestId, opts)
      : await startChosen(getLearnerDb(), learner, input.data, opts);
  return r?.ok ? mobileJson({ version: VERSION, testId: r.testId }, 201) : notAvailable();
}
