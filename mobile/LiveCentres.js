import React, { useEffect, useEffectEvent, useRef, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import LiveCheckup, { Action, useStyles } from "./LiveCheckup";
import LivePractice from "./LivePractice";
import LiveSession from "./LiveSession";
import LiveTest from "./LiveTest";
import LiveTutor from "./LiveTutor";
import LiveHomework from "./LiveHomework";
import LiveLearningCentre from "./LiveLearningCentre";
const { WORDS } = require("./planWords.cjs");
const {
  calendarView,
  examsView,
  examSubjectView,
  examStartView,
  testName,
  progressView,
  whenWords,
  dayWords,
  toggle,
} = require("./planView.cjs");
const { homeworkView } = require("./homeworkView.cjs");

/** How each centre with a live page asks for it ("club" is My Progress). The others keep their
 * "Not connected yet." card, and so do these where the server says it is switched off. */
const LOAD = {
  calendar: (api, token, week) => api.calendar(token, week).then(calendarView),
  // The home's My Calendar tile (LE2.14). The server answers only where the study plan is part of
  // My Calendar, so this is the same page.
  plan: (api, token, week) => api.calendar(token, week).then(calendarView),
  exams: (api, token) => api.exams(token).then(examsView),
  club: (api, token) => api.progress(token).then(progressView),
  homework: (api, token) => api.homework(token).then(homeworkView),
};
export const LIVE_CENTRES = Object.keys(LOAD);

/** Today's session from the one study plan: topics to practise, a test or the quick check. */
const StudyTopic = ({ topic, subjectCode, w, busy, act }) => {
  const s = useStyles();
  return topic.practise ? (
    <Action
      // What the planner has for this topic now (a lesson, a fresh check), as on the website.
      label={[topic.title, topic.step?.title, topic.general && w.plan.general]
        .filter(Boolean)
        .join(" · ")}
      disabled={busy}
      onPress={() =>
        topic.step ? act.step(topic.step.open) : act.practise(topic.id, subjectCode)
      }
    />
  ) : (
    <Text style={s.body}>
      {topic.reads ? w.plan.read : w.study.book}: {topic.title}
    </Text>
  );
};

function Study({ data, w, busy, act }) {
  const s = useStyles();
  const study = data.study;
  if (!study) return null;
  const when = whenWords(study.testDay, data.today, w);
  return (
    <View style={s.card}>
      <Text accessibilityRole="header" style={s.title}>
        {w.study.title}
      </Text>
      {study.kind === "test_day" ? (
        <Text style={s.label}>{w.study.goodLuck}</Text>
      ) : (
        <>
          {study.ifWanted && <Text style={s.label}>{w.plan.ifYouWant}</Text>}
          <Text style={s.body}>{w.study.forTest(study.testTitle, when)}</Text>
          <Text style={s.label}>
            {study.subjectName} · {w.study.minutes(study.minutes)}
          </Text>
          {!study.bookOnly && !study.ifWanted && !study.also && (
            <Text style={s.body}>{w.study.rounds(study.roundsDone, study.rounds)}</Text>
          )}
          {study.done && <Text style={s.label}>{w.study.done}</Text>}
          {study.kind === "review" && (
            <Text style={s.body}>{study.canPractise ? w.test.today : w.study.review}</Text>
          )}
        </>
      )}
      {study.check && (
        <>
          <Text style={s.body}>{w.test.checkIntro}</Text>
          <Action
            label={study.check.continueTestId ? w.test.checkContinue : w.test.checkStart}
            disabled={busy}
            onPress={() => act.check(study.eventId, study.check)}
          />
        </>
      )}
      {study.canPractise && (
        <Action
          primary
          label={w.test.start}
          disabled={busy}
          onPress={() => act.test(study.eventId)}
        />
      )}
      {study.kind === "test_day" && study.topics.length > 0 && (
        <Text style={s.body}>{w.study.warmUp}</Text>
      )}
      {!(study.ifWanted && study.done) &&
        study.topics.map((topic) => (
          <StudyTopic
            key={topic.id}
            topic={topic}
            subjectCode={study.subjectCode}
            w={w}
            busy={busy}
            act={act}
          />
        ))}
      {study.also && (
        <>
          <Text style={s.label}>{study.also.ifWanted ? w.plan.ifYouWant : w.plan.andThis}</Text>
          <Text style={s.body}>
            {w.study.forTest(study.also.testTitle, whenWords(study.also.testDay, data.today, w))}
          </Text>
          <Text style={s.label}>
            {study.also.subjectName} · {w.study.minutes(study.also.minutes)}
          </Text>
          {study.also.topics.map((topic) => (
            <StudyTopic
              key={topic.id}
              topic={topic}
              subjectCode={study.also.subjectCode}
              w={w}
              busy={busy}
              act={act}
            />
          ))}
          {!study.also.ifWanted && !study.bookOnly && (
            <Text style={s.body}>{w.study.rounds(study.roundsDone, study.rounds)}</Text>
          )}
        </>
      )}
      {study.bookOnly && !study.done && study.kind !== "test_day" && (
        <Action primary label={w.study.didIt} disabled={busy} onPress={act.studyDone} />
      )}
    </View>
  );
}

/** Grades 1 to 3 (#105): a coming test with no short check now leads to the child's next step. */
const ToLearn = ({ w, busy, act }) => (
  <Action primary label={w.exams.toSubject} disabled={busy} onPress={act.learn} />
);

function CalendarEvent({ event, w, busy, act }) {
  const s = useStyles();
  const times = [event.startTime, event.endTime].filter(Boolean).join(" – ");
  return (
    <View style={s.stack}>
      <Text style={s.label}>{event.title}</Text>
      <Text style={s.body}>
        {[w.kinds[event.kind] ?? w.kinds.other, event.subjectName, times]
          .filter(Boolean)
          .join(" · ")}
      </Text>
      {event.canTick && (
        <Action
          label={event.done ? w.done : w.tapDone}
          selected={event.done}
          disabled={busy}
          onPress={() => act.tick(event.id, !event.done)}
        />
      )}
      {event.check && (
        <Action
          label={event.check.continueTestId ? w.test.checkContinue : w.test.checkStart}
          disabled={busy}
          onPress={() => act.check(event.id, event.check)}
        />
      )}
      {event.canPractise && (
        <Action label={w.test.start} disabled={busy} onPress={() => act.test(event.id)} />
      )}
      {event.toLearn && <ToLearn w={w} busy={busy} act={act} />}
    </View>
  );
}

/** Suggested study is always labelled, apart from the dates a grown-up recorded. */
const Suggested = ({ day, w }) => {
  const s = useStyles();
  return day.suggested.map((x, i) => (
    <Text key={i} style={s.body}>
      {w.plan.suggested}: {x.subjectName}
      {" · "}
      {x.kind === "review" ? w.plan.goOver : x.topics.join(", ")}
    </Text>
  ));
};

function Calendar({ data, w, lang, busy, act }) {
  const s = useStyles();
  // Today's session belongs to this week, as on the website.
  const thisWeek = data.days.some((d) => d.day === data.today);
  // As on the website: what is coming up is said once, then only the days with something on (and
  // today). An older server sends no page, and then every day is listed.
  const { page } = data;
  const soon = page?.comingUp;
  const isSoon = (day, e) => !!soon?.events.some((x) => x.id === e.id && x.day === day);
  const days = data.days
    .map((d) => ({ ...d, had: d.events.length, events: d.events.filter((e) => !isSoon(d.day, e)) }))
    .filter(
      (d) =>
        !page ||
        d.events.length > 0 ||
        d.suggested.length > 0 ||
        (d.holiday && !page.allHoliday) ||
        (d.day === data.today && !d.had),
    );
  return (
    <>
      {thisWeek && <Study data={data} w={w} busy={busy} act={act} />}
      {!!soon && (
        <View style={s.card}>
          <Heading>{soon.title}</Heading>
          {!soon.events.length && <Text style={s.body}>{soon.none}</Text>}
          {soon.events.map((e) => (
            <View key={`${e.id}-${e.day}`} style={s.stack}>
              <Text style={s.label}>{whenWords(e.day, data.today, w)}</Text>
              <CalendarEvent event={e} w={w} busy={busy} act={act} />
            </View>
          ))}
        </View>
      )}
      {!!page && (
        <>
          <Heading>{page.weekTitle}</Heading>
          {!!page.period && <Text style={s.body}>{page.period}</Text>}
          {!days.length && !page.period && <Text style={s.body}>{page.emptyWeek}</Text>}
        </>
      )}
      {days.map((d) => (
        <View key={d.day} style={s.card}>
          <Text accessibilityRole="header" style={s.label}>
            {d.day === data.today ? w.today + " · " : ""}
            {dayWords(d.day, lang)}
          </Text>
          {d.holiday && <Text style={s.body}>{w.plan.holiday}</Text>}
          {d.events.map((e) => (
            <CalendarEvent key={e.id} event={e} w={w} busy={busy} act={act} />
          ))}
          <Suggested day={d} w={w} />
          {!d.holiday && !d.events.length && !d.suggested.length && (
            <Text style={s.body}>{w.free}</Text>
          )}
        </View>
      ))}
      {days.some((d) => d.suggested.length > 0) && (
        <Text style={s.body}>{w.plan.missedDay}</Text>
      )}
      {data.previousWeek && (
        <Action label={w.prevWeek} disabled={busy} onPress={() => act.week(data.previousWeek)} />
      )}
      {data.nextWeek && (
        <Action label={w.nextWeek} disabled={busy} onPress={() => act.week(data.nextWeek)} />
      )}
    </>
  );
}

const Heading = ({ children }) => {
  const s = useStyles();
  return (
    <Text accessibilityRole="header" style={s.title}>
      {children}
    </Text>
  );
};

function Exams({ data, w, lang, busy, act }) {
  const s = useStyles();
  const e = w.exams;
  return (
    <>
      {data.carryOn.length > 0 && (
        <View style={s.card}>
          <Heading>{e.carryOn}</Heading>
          {data.carryOn.map((x) => (
            <Action
              key={x.testId}
              primary
              disabled={busy}
              label={`${testName(x, w)} · ${e.answered(x.answered, x.total)}`}
              onPress={() => act.open(x.testId)}
            />
          ))}
        </View>
      )}
      {data.coming.length > 0 && (
        <View style={s.card}>
          <Heading>{e.comingUp}</Heading>
          {data.coming.map((x) => (
            <View key={x.eventId} style={s.stack}>
              <Text style={s.label}>{x.title}</Text>
              <Text style={s.body}>
                {[x.subjectName, whenWords(x.day, data.today, w)].filter(Boolean).join(" · ")}
              </Text>
              {x.canPractise && (
                <Action label={w.test.start} disabled={busy} onPress={() => act.test(x.eventId)} />
              )}
              {x.check && (
                <Action
                  primary
                  label={x.check.continueTestId ? w.test.checkContinue : w.test.checkStart}
                  disabled={busy}
                  onPress={() => act.check(x.eventId, x.check)}
                />
              )}
              {x.toLearn && <ToLearn w={w} busy={busy} act={act} />}
            </View>
          ))}
        </View>
      )}
      {data.canChooseTest === false && (
        <View style={s.card}>
          <Heading>{w.exam.heading}</Heading>
          <Text style={s.body}>{w.exam.noneForGrade}</Text>
        </View>
      )}
      {data.canChooseTest && (
        <View style={s.card}>
          <Heading>{e.choose}</Heading>
          {data.subjects.map((x) => (
            <Action
              key={x.code}
              label={x.name}
              disabled={busy}
              onPress={() => act.subject(x.code)}
            />
          ))}
        </View>
      )}
      {data.done.length > 0 && (
        <View style={s.card}>
          <Heading>{e.done}</Heading>
          {data.done.map((x) => (
            <Action
              key={x.testId}
              label={`${testName(x, w)} · ${dayWords(x.day, lang)}`}
              disabled={busy}
              onPress={() => act.open(x.testId)}
            />
          ))}
        </View>
      )}
    </>
  );
}

/** The sign beside the words is only a picture; the words always say it (as on the website). */
const SIGN = { alone: "★", learning: "✎", unknown: "?" };

/** My Progress: what the child can do alone, is learning, and what we do not know. Never a score. */
function Progress({ data, w, busy, act, refused }) {
  const s = useStyles();
  return (
    <>
      {!!data.did && (
        <View style={s.card}>
          <Heading>{data.did.title}</Heading>
          {data.did.lines.map((line) => (
            <Text key={line} style={s.body}>
              {line}
            </Text>
          ))}
        </View>
      )}
      {!!data.none && <Text style={s.label}>{data.none}</Text>}
      {!!data.none && !!data.choose && (
        <Action primary label={data.choose} disabled={busy} onPress={act.learn} />
      )}
      {refused && (
        <Text accessibilityLiveRegion="polite" style={s.label}>
          {w.exams.notNow}
        </Text>
      )}
      {data.subjects.map((subject) => (
        <View key={subject.code} style={s.card}>
          <Heading>{subject.name}</Heading>
          {subject.items.map((x) => (
            <View key={x.id} style={s.stack}>
              <Text style={s.label}>{x.title}</Text>
              <Text style={s.body} accessibilityLabel={x.says}>
                {SIGN[x.state]} {x.says}
              </Text>
              {/* Resting: the server's line in place of the button, never why. */}
              {x.resting ? (
                <Text style={s.body}>{x.resting}</Text>
              ) : (
                <Action
                  label={`${w.exams.practise}: ${x.title}`}
                  disabled={busy}
                  onPress={() => act.practise(x.topicId, subject.code)}
                />
              )}
            </View>
          ))}
          {!!subject.note && <Text style={s.body}>{subject.note}</Text>}
        </View>
      ))}
    </>
  );
}

/**
 * A whole practice exam of this subject, only if the child wants one (LE4.02). An older server
 * sends no list, and then nothing is said; with no topic to practise either, the topics' own
 * "nothing here yet" says it.
 */
function PracticeExams({ data, w, busy, act }) {
  const s = useStyles();
  if (!data.exams || !data.terms.length) return null;
  const x = w.exam;
  return (
    <View style={s.card}>
      <Heading>{x.heading}</Heading>
      <Text style={s.body}>{data.exams.length ? x.onlyIfYouWant : x.noneForSubject}</Text>
      {data.exams.map((exam) => (
        <Action
          key={exam.term}
          label={`${exam.title} · ${exam.line}`}
          disabled={busy}
          onPress={() => act.exam(data.subject.code, exam.term, exam.title)}
        />
      ))}
    </View>
  );
}

/**
 * The calm start page of one practice exam, as on the website: how long, how many marks, what is
 * in it and what is left out, in the server's words, before anything starts. Looking stores
 * nothing, and "Not now" is always there. Without a `page` the server has no such exam now.
 */
function ExamStart({ exam, subjectName, w, busy, act }) {
  const s = useStyles();
  const x = w.exam;
  const { code, term, title, page } = exam;
  const paper = page?.paper;
  return (
    <View style={s.card}>
      {!!subjectName && <Text style={s.label}>{subjectName}</Text>}
      <Heading>{page?.title ?? title}</Heading>
      {!page && (
        <>
          <Text accessibilityLiveRegion="polite" style={s.body}>
            {x.none}
          </Text>
          <Action
            primary
            label={x.chooseTopics}
            disabled={busy}
            onPress={() => act.leaveExam(code)}
          />
        </>
      )}
      {page?.carryOn && (
        <Action
          primary
          label={page.carryOn.line}
          disabled={busy}
          onPress={() => act.open(page.carryOn.testId, true)}
        />
      )}
      {paper && (
        <>
          {page.carryOn && <Text style={s.label}>{x.startNew}</Text>}
          <Text style={s.label}>
            {[
              x.questions(paper.questions),
              w.test.worth(paper.marks),
              w.study.minutes(paper.minutes),
            ].join(" · ")}
          </Text>
          <Text style={s.body}>{page.covers}.</Text>
          {paper.sections.length > 1 && (
            <View style={s.stack}>
              <Text accessibilityRole="header" style={s.label}>
                {x.parts}
              </Text>
              {paper.sections.map((part) => (
                <Text key={part.title} style={s.body}>
                  {part.title}: {x.questions(part.questions)}, {w.test.worth(part.marks)}
                </Text>
              ))}
            </View>
          )}
          {paper.lines.map((line) => (
            <Text key={line} style={s.body}>
              {line}
            </Text>
          ))}
          {paper.tips?.length > 0 && (
            <View accessibilityRole="list" style={{ gap: 6 }}>
              {paper.tips.map((tip) => (
                <Text key={tip} style={[s.body, { textAlign: "left" }]}>
                  {"•  "}
                  {tip}
                </Text>
              ))}
            </View>
          )}
          <Action
            primary={!page.carryOn}
            label={x.open}
            disabled={busy}
            onPress={() => act.startExam(code, term, title)}
          />
        </>
      )}
      {page && <Action label={x.notNow} disabled={busy} onPress={() => act.leaveExam(code)} />}
    </View>
  );
}

/** One subject: tick topics for a practice test, or practise one of them. Always the child's choice. */
function ExamSubject({ data, chosen, setChosen, w, busy, act, refused }) {
  const s = useStyles();
  const e = w.exams;
  const topics = data.terms.flatMap((term) => term.topics);
  return (
    <View style={s.card}>
      <Text accessibilityRole="header" style={s.title}>
        {data.subject.name}
      </Text>
      {!topics.length ? (
        <Text style={s.body}>{e.nothingHere}</Text>
      ) : (
        <>
          <Text style={s.body}>{e.yourChoice}</Text>
          <Text style={s.label}>{e.pickTopics}</Text>
          {topics.map((x) => (
            <Action
              key={x.id}
              label={(chosen.includes(x.id) ? "✓ " : "") + x.title}
              selected={chosen.includes(x.id)}
              disabled={busy}
              onPress={() => setChosen((old) => toggle(old, x.id))}
            />
          ))}
          {refused && (
            <Text accessibilityLiveRegion="polite" style={s.label}>
              {e.notNow}
            </Text>
          )}
          <Action
            primary
            label={e.startTest}
            disabled={busy || !chosen.length}
            onPress={() => act.chosen({ subjectCode: data.subject.code, topicIds: chosen })}
          />
          {chosen.length === 1 && (
            <Action
              label={e.practise}
              disabled={busy}
              onPress={() => act.practise(chosen[0], data.subject.code)}
            />
          )}
        </>
      )}
    </View>
  );
}

/**
 * The live page of My Calendar, the Exam Centre, My Progress or the Homework Helper. The server plans, chooses and marks;
 * this only shows its reply and sends the child's taps. `intro` wraps the lists in the centre's
 * own card; with nothing inside, that card says "Not connected yet." (the feature is switched off).
 */
export default function LiveCentre({ page, connection, lang, intro }) {
  const s = useStyles();
  const { api, token, profile, buddy, onExpired } = connection;
  const t = (en, af) => (lang ? af : en);
  const w = WORDS[lang ? 1 : 0];
  const [data, setData] = useState(null);
  const [subject, setSubject] = useState(null);
  // The ticked topics of that subject: they stay while the child looks at a practice exam.
  const [ticked, setTicked] = useState([]);
  // The practice exam whose start page is open: { code, term, title, page }.
  const [exam, setExam] = useState(null);
  const [week, setWeek] = useState(null);
  const [open, setOpen] = useState(null);
  const [error, setError] = useState("");
  const [refused, setRefused] = useState(false);
  const [busy, setBusy] = useState(false);
  const [reload, setReload] = useState(0);
  const inFlight = useRef(false);
  const failed = useEffectEvent((e) => {
    if (e.message === "unauthorized") onExpired();
    else setError(e.message);
  });
  useEffect(() => {
    let live = true;
    LOAD[page](api, token, week)
      .then((next) => {
        if (live) setData(next);
      })
      .catch((e) => {
        if (live) failed(e);
      });
    return () => {
      live = false;
    };
  }, [api, token, page, week, reload]);

  const refresh = () => {
    setError("");
    setReload((n) => n + 1);
  };
  /** One request at a time; "not available now" is never an error message. */
  const run = async (action) => {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setRefused(false);
    try {
      await action();
    } catch (e) {
      if (e.message === "unauthorized") onExpired();
      else if (e.message === "not_available" || e.message === "not_found") {
        setRefused(true);
        setReload((n) => n + 1);
      } else setError(e.message);
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };
  const openTest = (reply, isExam = false) => {
    if (reply?.version !== 1 || typeof reply.testId !== "string") throw Error("invalid_response");
    setOpen({ testId: reply.testId, isExam });
  };
  /** The start page, or the calm "not here now" when the server has no such practice exam. */
  const orNoExam = async (code, term, title, action) => {
    try {
      await action();
    } catch (e) {
      if (e.message !== "not_available" && e.message !== "not_found") throw e;
      setExam({ code, term, title, page: null });
    }
  };
  const act = {
    week: setWeek,
    open: (testId, isExam = false) => setOpen({ testId, isExam }),
    test: (eventId) => run(async () => openTest(await api.startTest(token, eventId))),
    check: (eventId, check) =>
      check.continueTestId
        ? setOpen({ testId: check.continueTestId })
        : run(async () => openTest(await api.startTest(token, eventId, "check"))),
    chosen: (body) => run(async () => openTest(await api.startChosenTest(token, body))),
    again: (againTestId) =>
      run(async () => openTest(await api.startChosenTest(token, { againTestId }))),
    exam: (code, term, title) =>
      run(() =>
        orNoExam(code, term, title, async () => {
          const page = examStartView(await api.examStart(token, code, term), code, term);
          setExam({ code, term, title, page });
        }),
      ),
    startExam: (subjectCode, examTerm, title) =>
      run(() =>
        orNoExam(subjectCode, examTerm, title, async () =>
          openTest(await api.startChosenTest(token, { subjectCode, examTerm }), true),
        ),
      ),
    /** Back to the subject's own page, as on the website. */
    leaveExam: (code) => {
      setExam(null);
      if (subject?.subject.code !== code) act.subject(code);
    },
    subject: (code) =>
      run(async () => {
        setSubject(examSubjectView(await api.examSubject(token, code)));
        setTicked([]);
      }),
    practise: (topicId, subjectCode) =>
      run(async () => {
        const round = await api.startPractice(token, topicId);
        if (round?.version !== 1 || typeof round.sessionId !== "string")
          throw Error("invalid_response");
        setOpen({ sessionId: round.sessionId, fresh: round.resumed === false, subjectCode });
      }),
    /** What the Homework Helper found open: exactly that one, on its own screen. */
    carryOn: ({ kind, id, topicId, subjectCode }) =>
      setOpen(
        kind === "test"
          ? { testId: id }
          : kind === "practice"
            ? { sessionId: id, subjectCode }
            : kind === "checkup"
              ? { checkupId: id, topicId }
              : { sittingId: id, source: kind },
      ),
    /** One step the planner named, opened directly. */
    step: (step) => setOpen({ step }),
    /** The tutor's own next step, as from the home page. */
    learn: () => setOpen({ learn: true }),
    tick: (eventId, done) =>
      run(async () => {
        await api.calendarDone(token, eventId, done);
        refresh();
      }),
    studyDone: () =>
      run(async () => {
        await api.studyDone(token);
        refresh();
      }),
  };
  const close = () => {
    // After a practice exam: the Exam Centre's front page, where it can be carried on with.
    if (open?.isExam) {
      setExam(null);
      setSubject(null);
    }
    setTicked([]);
    setOpen(null);
    refresh();
  };

  if (open?.testId)
    return (
      <LiveTest
        key={open.testId}
        api={api}
        token={token}
        testId={open.testId}
        subjects={data?.subjects}
        lang={lang}
        onClose={close}
        onAgain={page === "exams" ? act.again : undefined}
        onExam={
          page === "exams"
            ? (...of) => {
                close();
                act.exam(...of);
              }
            : undefined
        }
        onNext={(step) => setOpen({ step, isExam: open.isExam })}
        onExpired={onExpired}
      />
    );
  if (open?.checkupId)
    return (
      <LiveCheckup
        key={open.checkupId}
        api={api}
        token={token}
        topicId={open.topicId}
        sessionId={open.checkupId}
        lang={lang}
        buddy={buddy}
        onClose={close}
        onPractise={setOpen}
        onExpired={onExpired}
      />
    );
  if (open?.sittingId)
    return (
      <LiveSession
        key={open.sittingId}
        api={api}
        token={token}
        sessionId={open.sittingId}
        source={open.source}
        lang={lang}
        buddy={buddy}
        onFinish={close}
        onExpired={onExpired}
      />
    );
  if (open?.step || open?.learn)
    return (
      <LiveTutor
        api={api}
        token={token}
        lang={lang}
        buddy={buddy}
        step={open.step}
        onClose={close}
        // Nothing to open now (no daily mission, for one): the child chooses a subject.
        onOpenPractice={() => setOpen({ subjects: true })}
        onExpired={onExpired}
      />
    );
  if (open?.subjects)
    return (
      <View style={s.stack}>
        <Action label={t("Back", "Terug")} onPress={close} />
        <LiveLearningCentre
          api={api}
          token={token}
          profile={profile}
          buddy={buddy}
          onExpired={onExpired}
        />
      </View>
    );
  if (open?.sessionId)
    return (
      <LivePractice
        key={open.sessionId}
        api={api}
        token={token}
        sessionId={open.sessionId}
        fresh={open.fresh}
        entrySubject={open.subjectCode}
        lang={lang}
        buddy={buddy}
        onClose={close}
        onNext={(step) => setOpen({ step })}
        onExpired={onExpired}
      />
    );
  if (error === "not_available") return intro(null);
  return intro(
    <View style={s.stack}>
      {error ? (
        <View style={s.card} accessibilityLiveRegion="polite">
          <Text style={s.body}>
            {t("We can't open this now.", "Ons kan dit nie nou oopmaak nie.")}
          </Text>
          <Action primary label={t("Try again", "Probeer weer")} onPress={refresh} />
        </View>
      ) : !data ? (
        <ActivityIndicator accessibilityLabel={t("Loading", "Laai")} />
      ) : (
        <>
          {(data.showsDraft || subject?.showsDraft || exam?.page?.showsDraft) && (
            <Text style={s.notice}>
              {t(
                "Prototype - content not yet teacher-reviewed",
                "Prototipe – inhoud nog nie deur ’n onderwyser nagegaan nie",
              )}
            </Text>
          )}
          {page === "homework" ? (
            <LiveHomework
              {...{ data, api, token, lang, busy, run, refused }}
              onPractise={act.practise}
              onOpen={act.carryOn}
            />
          ) : page === "club" ? (
            <Progress data={data} w={w} busy={busy} act={act} refused={refused} />
          ) : page !== "exams" ? (
            <Calendar data={data} w={w} lang={lang} busy={busy} act={act} />
          ) : exam ? (
            <>
              <Action
                label={t("Back", "Terug")}
                disabled={busy}
                onPress={() => act.leaveExam(exam.code)}
              />
              <ExamStart
                exam={exam}
                subjectName={data.subjects?.find((x) => x.code === exam.code)?.name}
                w={w}
                busy={busy}
                act={act}
              />
            </>
          ) : subject ? (
            <>
              <Action
                label={t("Back", "Terug")}
                disabled={busy}
                onPress={() => {
                  setSubject(null);
                  setRefused(false);
                }}
              />
              <PracticeExams data={subject} w={w} busy={busy} act={act} />
              <ExamSubject
                key={subject.subject.code}
                data={subject}
                chosen={ticked}
                setChosen={setTicked}
                w={w}
                busy={busy}
                act={act}
                refused={refused}
              />
            </>
          ) : (
            <Exams data={data} w={w} lang={lang} busy={busy} act={act} />
          )}
        </>
      )}
    </View>,
  );
}
