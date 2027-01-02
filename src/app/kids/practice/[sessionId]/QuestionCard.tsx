"use client";

import { AskToRead } from "@/components/kids/AskToRead";
import { usePracticeLook } from "@/components/kids/practice-look";
import { ReadToMe } from "@/components/kids/ReadToMe";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { AnswerWait, useSend } from "@/components/kids/AnswerWait";
import { ChoiceText } from "@/components/kids/ChoiceText";
import { calmChoices, choiceColumns } from "@/components/kids/choice-columns";
import { Buddy, StarBurst, type BuddyMood } from "@/components/kids/Buddy";
import { ExplainFirst } from "@/components/kids/ExplainFirst";
import { intoView, useNewQuestion, withQuestion } from "@/components/kids/into-view";
import { playLevelUp, playRight, playTryAgain } from "@/components/kids/sounds";
import { Tutor } from "@/components/kids/Tutor";
import { TutorDo } from "@/components/kids/TutorDo";
import { SubjectTutor } from "@/components/kids/SubjectTutor";
import { WordTutor } from "@/components/kids/WordTutor";
import { OwnSolution, type Solved } from "@/components/kids/OwnSolution";
import { workedSteps } from "@/components/kids/worked-steps";
import { helpEndMessagesFor } from "@/i18n/help-end";
import { messagesFor } from "@/i18n";
import { questionCalmFor } from "@/i18n/question-calm";
import { firstMove as firstMoveIn } from "@/practice/first-move";
import type { AnswerResult, Explained, HelpResult, HelpView } from "@/practice/session";
import type { HandsOn } from "@/practice/how-to/act";
import type { PartKey } from "@/practice/own-solution";
import type { OwnSteps } from "@/practice/show-me-how";
import type { Step } from "@/practice/tutor";
import type { Visual as VisualData } from "@/practice/visuals";
import type { Way } from "@/practice/way-that-failed";
import type { WordLessonView } from "@/practice/words/open";
import {
  answerAction,
  helpAction,
  tutorExampleAction,
  partAction,
  wordLessonAction,
} from "../actions";
import { Visual } from "@/components/kids/Visual";
import type { TapView } from "@/questions/formats";
import { TapAnswer } from "./TapAnswer";
import {
  BTN_CHECK,
  BTN_PRIMARY,
  CHOICE,
  FractionText,
  HelperBubble,
  SavedNote,
  SOFT_SHADOW,
  StatusRow,
} from "@/components/kids/ui";
import { Backspace, BulbIcon, Check } from "@/components/kids/icons";
import { dropHintNote, hintOnOpening, keepHintNote, tabStore } from "@/components/kids/hint-note";
import { useQuestionLook } from "@/components/sketch/QuestionLook";
import { useFirstOfVisit } from "@/components/sketch/Visit";

type Props = {
  sessionId: string;
  index: number;
  total: number;
  type: "numeric" | "multiple_choice" | "tap";
  prompt: string;
  /** Hand-written tap questions (Stage 25a): the format and its options, never the answer. */
  tap: TapView | null;
  choices?: string[];
  visual: VisualData | null;
  level: number | null;
  buddy: { avatarKey: string; hat: string | null; background: string | null };
  /** The child's language ("en" or "af"). */
  language: string;
  /** Open the tutor's example straight away (first question on a new topic). */
  startWithTutor?: boolean;
  /** Memory and mastery challenges (Stage 34): no Hint or "Show me how" before answering. */
  noHints?: boolean;
  grade: number;
  /** Stage 49a: help still open on this question (after a reload). */
  help?: HelpView | null;
  /** The server made this round a moment ago (its first question was never seen before). */
  justStarted?: boolean;
  /** Help is open after a first mistake: how to start, from the draft lesson. */
  firstMove?: string | null;
  /** A draft strategy lesson fits the question on screen (src/practice/words). */
  wordLesson?: boolean;
};

/** The question on screen: the round's own, or a twin during help. */
type Shown = {
  type: "numeric" | "multiple_choice" | "tap";
  prompt: string;
  tap: TapView | null;
  choices?: string[];
  visual: VisualData | null;
  level: number | null;
};

/** How the help ended (Stage 49a). */
type Done = {
  outcome: Extract<HelpResult, { ok: true }>["outcome"];
  explained: Explained;
  finished: boolean;
};

type Lesson = {
  heading: string;
  prompt: string;
  steps: Step[];
  another?: Step[];
  onesHeading?: string;
  handsOn?: HandsOn;
  /** The finished question itself: there is no "Now you" after it. */
  example?: boolean;
  wayFrom?: number;
};

type Feedback = Extract<AnswerResult, { ok: true }>;

/** Big buttons so children don't need the phone's small keyboard. */
export function NumberPad({
  onKey,
  deleteLabel,
}: {
  onKey: (key: string) => void;
  deleteLabel: string;
}) {
  const look = useQuestionLook();
  // Calm: four in a row, as in a check-up, so that Check stays on a small screen.
  const keys = look
    ? ["1", "2", "3", "delete", "4", "5", "6", "0", "7", "8", "9"]
    : ["1", "2", "3", "4", "5", "6", "7", "8", "9", "delete", "0"];
  return (
    <div
      className={`grid w-full gap-2 ${look ? "grid-cols-4" : "grid-cols-3"}`}
      data-testid="number-pad"
    >
      {keys.map((k) => (
        <button
          key={k}
          type="button"
          onClick={() => onKey(k)}
          aria-label={k === "delete" ? deleteLabel : k}
          className={
            look
              ? k === "delete"
                ? look.keyDelete
                : look.key
              : `flex min-h-14 items-center justify-center rounded-[18px] text-3xl font-extrabold text-[#1b2540] shadow-[0_4px_0_#d9d4ec] ring-1 ring-[#d9d4ec] transition active:translate-y-0.5 active:shadow-[0_1px_0_#d9d4ec] ${
                  k === "delete" ? "bg-[#f3f1fb]" : "bg-white"
                }`
          }
        >
          {k === "delete" ? <Backspace className="h-8 w-8" /> : k}
        </button>
      ))}
    </div>
  );
}

function Passage({
  passage,
  start,
}: {
  passage: NonNullable<TapView["passage"]>;
  start?: ReturnType<typeof useNewQuestion>;
}) {
  const part = usePracticeLook();
  return (
    <article
      data-testid="passage"
      aria-labelledby="passage-title"
      className={`w-full p-4 text-left text-xl leading-relaxed ${part.passage}`}
    >
      <h2 id="passage-title" ref={start} tabIndex={-1} className="mb-2 text-2xl font-extrabold">
        {passage.title}
      </h2>
      {passage.text.split(/\n\s*\n/).map((para, i) => (
        <p key={i} className="mb-3 whitespace-pre-line last:mb-0">
          {para}
        </p>
      ))}
    </article>
  );
}

/** The worked solution of the question, where the server sent one with the answer. */
function solvedOf(e: Explained & OwnSteps): Solved | null {
  if (!e.solved || !e.tutor || !e.handsOn) return null;
  const { tutor: steps, another, wayFrom, onesHeading, handsOn, parts } = e;
  return { steps, another, wayFrom, onesHeading, grade: handsOn.grade, parts };
}

export function QuestionCard(props: Props) {
  const { sessionId, index, total, buddy, startWithTutor, justStarted = false } = props;
  const m = messagesFor(props.language);
  const t = m.kids;
  const look = useQuestionLook();
  const part = usePracticeLook();
  const own: Shown = {
    type: props.type,
    prompt: props.prompt,
    tap: props.tap,
    choices: props.choices,
    visual: props.visual,
    level: props.level,
  };
  // Stage 49a: the open help step, the question on screen, and how the help ended.
  const [help, setHelp] = useState<HelpView | null>(props.help ?? null);
  const [asked, setQ] = useState<Shown>(props.help?.step === "twin" ? props.help.twin : own);
  // Calm: after a second mistake first only how it works; the new question when the child is ready.
  const [ready, setReady] = useState(false);
  const explaining = look && help?.step === "twin" && !ready ? help.first : null;
  const q = explaining ? own : asked;
  const [done, setDone] = useState<Done | null>(null);
  // A new key starts the answer area afresh for each try.
  const [tryKey, setTryKey] = useState(0);
  const { type, prompt, choices, visual, level } = q;
  const start = useNewQuestion(
    tryKey,
    !!look && !explaining && help?.step !== "again" && (index > 0 || tryKey > 0),
  );
  const sameStory =
    look && help?.step === "twin" && q.tap?.passage?.title === own.tap?.passage?.title;
  const ids = useId();
  const firstOfVisit = useFirstOfVisit();
  const calm = questionCalmFor(props.language);
  const notes = look && calmChoices(choices);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  // How to start, from the lesson the child has just worked through ("Start with the ones.").
  const [firstMove, setFirstMove] = useState<string | null>(null);
  // The lesson was closed, with or without such a line: "Not quite" does not come back.
  const [lessonSeen, setLessonSeen] = useState(false);
  const firstMoveRef = useRef<HTMLParagraphElement>(null);
  // The question's own note: the tips are read with it on the screen.
  const note = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!firstMove) return;
    if (look) return withQuestion(firstMoveRef.current, note.current);
    firstMoveRef.current?.focus({ preventScroll: true });
    firstMoveRef.current?.scrollIntoView({ block: "center" });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- when the tip appears, not the look
  }, [firstMove]);
  const helpAgain = useRef<HTMLDivElement>(null);
  const trying = help?.step === "again";
  useEffect(() => {
    if (look && trying) withQuestion(helpAgain.current, note.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when the help opens
  }, [trying]);
  // Calm: the same start, after a first mistake without opening the lesson. One tip at a time.
  const [startTip, setStartTip] = useState(props.firstMove ?? null);
  const [hintOpen, setHintOpen] = useState(false);
  // Hand-written questions: a lesson about this kind of task. The hint stays the first, small step.
  const [hasWordLesson, setHasWordLesson] = useState(!!props.wordLesson);
  const [wordLesson, setWordLesson] = useState<WordLessonView | null>(null);
  const [hintSeen, setHintSeen] = useState(false);
  // Unknown counts as "with a hint", until the note in this tab says what happened.
  const hintUsed = useRef(true);
  useEffect(() => {
    hintUsed.current = hintOnOpening(tabStore(), sessionId, index, justStarted);
  }, [sessionId, index, justStarted]);
  /** This question is over: the child has not seen the next one yet. */
  const nextIsNew = () => {
    if (index + 1 < total) keepHintNote(tabStore(), sessionId, index + 1, false);
    else dropHintNote(tabStore(), sessionId);
  };
  // The way of explaining a lesson showed last before this try; the answer takes it along, so that
  // no way is held to have failed that the child was not on (way-that-failed.ts).
  const way = useRef<{ first: Way; now: Way } | null>(null);
  const lessonOpened = (first?: Way) => (way.current = first ? { first, now: first } : null);
  const onWay = (second: boolean) => {
    if (!way.current) return;
    const { first } = way.current;
    way.current.now = !second ? first : first === "lesson" ? "second_way" : "lesson";
  };
  const lessonSend = useSend();
  const loadingLesson = lessonSend.pending;
  const router = useRouter();
  const [typed, setTyped] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const { pending, lost, send: sending, moveOn } = useSend();
  /** The next question, or this one as the server has it. */
  const refresh = () => moveOn(() => router.refresh());
  // When the question appeared, to record roughly how long the child took (no other tracking).
  const shownAt = useRef<number | null>(null);
  useEffect(() => {
    shownAt.current = performance.now();
  }, []);

  // The worked example covers the screen; closed, the child is back where it was opened.
  const openedFrom = useRef<Element | null>(null);
  function closeLesson() {
    // At once: behind an open window nothing can take the focus (window-focus.ts).
    flushSync(() => {
      setLesson(null);
      setWordLesson(null);
    });
    // After a word lesson too: its closing line is the one tip that stays. A lesson about the
    // child's own clue leaves the clue itself: a tip may only point at what is on the screen.
    if (look && wordLesson && !feedback && !done)
      setFirstMove(
        (wordLesson.own && q.tap?.hint) ||
          firstMoveIn(wordLesson.steps[wordLesson.steps.length - 1].say),
      );
    if (look && answering) setLessonSeen(true);
    const from = openedFrom.current;
    // The box with the button goes away after the lesson: then the question itself gets the focus.
    const back = from instanceof HTMLButtonElement && !helpAgain.current?.contains(from);
    if (look) (back ? from : start.current)?.focus();
    else if (from instanceof HTMLButtonElement) from.focus({ preventScroll: true });
  }

  /** "Show me how": the tutor works through a similar example (not this question). */
  function showExample() {
    openedFrom.current = document.activeElement;
    lessonSend.send(async () => {
      const ex = await tutorExampleAction(sessionId);
      if (!ex) return;
      lessonOpened(ex.way);
      setLesson({ heading: m.tutorUi.example, ...ex });
    });
  }
  function showWordLesson() {
    openedFrom.current = document.activeElement;
    lessonSend.send(async () => {
      const found = await wordLessonAction(sessionId);
      if (!found) return setHasWordLesson(false);
      lessonOpened(found.way);
      setWordLesson(found);
    });
  }
  const opened = useRef(false);
  useEffect(() => {
    if (startWithTutor && !opened.current) {
      opened.current = true;
      if (hasWordLesson) showWordLesson();
      else showExample();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only once, when the question appears
  }, [startWithTutor]);

  /** After answering: the tutor works through THIS question (or the first one, before a twin). */
  function showOwn(
    f: {
      tutor: Step[] | null;
      another?: Step[];
      wayFrom?: number;
      onesHeading?: string;
      handsOn?: HandsOn;
    },
    forPrompt = prompt,
  ) {
    openedFrom.current = document.activeElement;
    if (f.tutor)
      setLesson({
        heading: m.tutorUi.yourQuestion,
        prompt: forPrompt,
        steps: f.tutor,
        another: f.another,
        wayFrom: f.wayFrom,
        example: true,
        onesHeading: f.onesHeading,
        handsOn: f.handsOn,
      });
  }

  const doneRight = done?.outcome === "got_it" || done?.outcome === "twin_right";
  const mood: BuddyMood = done
    ? doneRight
      ? "happy"
      : "thinking"
    : help
      ? "thinking"
      : !feedback
        ? "idle"
        : feedback.levelUp
          ? "cheering"
          : feedback.correct
            ? "happy"
            : "thinking";

  /** Stage 49a: show the next help step (a fresh try). */
  function openHelp(h: HelpView, twinLesson = false, tip: string | null = null) {
    way.current = null;
    if (h.step === "twin") setHasWordLesson(twinLesson);
    setHelp(h);
    setStartTip(tip);
    setFirstMove(null);
    setLessonSeen(false);
    setTyped("");
    setHintOpen(false);
    setTryKey((k) => k + 1);
    if (h.step === "twin") setQ(h.twin);
  }

  function handleHelp(r: HelpResult & { twinLesson?: boolean }, resend: boolean) {
    if (!r.ok) {
      if (r.reason === "not_a_number") setMessage(t.typeANumber);
      else if (r.reason === "cannot_mark") setMessage(t.finishFirst);
      else {
        // Lost on the way and on record by now: the next question is still unseen in this tab.
        if (resend) nextIsNew();
        refresh();
      }
      return;
    }
    // A new question follows: after a second mistake, or after the worked solution ("shown").
    if (r.help) {
      if (r.outcome !== "shown") playTryAgain();
      openHelp(r.help, r.twinLesson);
      return;
    }
    setHelp(null);
    nextIsNew();
    setDone({ outcome: r.outcome, explained: r.explained, finished: r.finished });
    if (r.outcome === "got_it" || r.outcome === "twin_right") playRight();
    else if (r.outcome !== "shown") playTryAgain();
  }

  function send(answer: string) {
    if (pending || feedback || done) return;
    setMessage(null);
    lessonSend.clear();
    const resend = lost;
    const shown = way.current?.now;
    sending(async () => {
      if (help) {
        handleHelp(
          await helpAction({ sessionId, index, step: help.step, answer, way: shown, resend }),
          resend,
        );
        return;
      }
      const r = await answerAction({
        sessionId,
        index,
        answer,
        timeTakenMs: shownAt.current === null ? undefined : performance.now() - shownAt.current,
        // Stage 49a: a hint opened (even if closed again) makes this answer "supported".
        hintShown: hintUsed.current,
        way: shown,
        resend,
      });
      if (r.ok && r.help) {
        // Not quite: help, then another try (Stage 49a). The answer stays a secret for now.
        playTryAgain();
        openHelp(r.help, r.twinLesson, r.firstMove);
      } else if (r.ok) {
        nextIsNew();
        setFeedback(r);
        if (r.levelUp) playLevelUp();
        else if (r.correct) playRight();
        else playTryAgain();
        // After a mistake the teacher shows how to work it out, after a moment to see the answer.
        // Calm: the child opens it, so it never covers the answer (founder's phone).
        if (!look && !r.correct && r.tutor) window.setTimeout(() => showOwn(r), 1200);
      } else if (r.reason === "not_a_number") setMessage(t.typeANumber);
      else if (r.reason === "cannot_mark") setMessage(t.finishFirst);
      else {
        if (resend) nextIsNew();
        refresh();
      } // already answered (e.g. another tap) - show the current question
    });
  }

  /** Enough of the explanation: the new question. */
  function tryNew() {
    setReady(true);
    setTryKey((k) => k + 1);
  }

  /** "Show me the answer": the help ends at once. */
  function giveUp() {
    if (pending || !help) return;
    lessonSend.clear();
    const resend = lost;
    sending(async () => {
      handleHelp(
        await helpAction({ sessionId, index, step: help.step, gaveUp: true, resend }),
        resend,
      );
    });
  }

  const answering = !feedback && !done && !explaining;
  // Calm: a question that ended without the right answer, of a kind that is worked out step by
  // step: the answer comes with its first step. Other kinds, and right answers, stay as they were.
  const solvedFirst = explaining && solvedOf(explaining);
  const ended = !look
    ? null
    : done && !doneRight
      ? done.explained
      : feedback?.correct === false
        ? feedback
        : null;
  const solvedLast = ended && solvedOf(ended);
  const fetchPart = (key: string, second: boolean) =>
    partAction({ sessionId, index, part: key as PartKey, second });
  const ruledOut = help?.step === "again" ? help.ruledOut : [];
  const h = m.help;

  function pressKey(key: string) {
    setMessage(null);
    setTyped((t) => (key === "delete" ? t.slice(0, -1) : t.length < 7 ? t + key : t));
  }

  const wordLessonButton = hasWordLesson && !props.noHints && (
    <button
      type="button"
      onClick={showWordLesson}
      disabled={loadingLesson}
      data-testid="word-lesson"
      className={part.lessonButton}
    >
      <BulbIcon className="h-8 w-8" /> {m.tutorUi.showMeHow}
    </button>
  );

  /** Why, after the answer. Calm: never the answer twice, and Grades 1-3 only read their praise. */
  const how = (e: { correctAnswer: string; workedStep: string }, right: boolean) =>
    !look
      ? [e.workedStep]
      : right && look.grades === "young"
        ? []
        : workedSteps(e.workedStep, e.correctAnswer);

  /** Calm: the drawn steps of the child's own question, quietly, after Next. */
  const ownSteps = (e: { tutor: Step[] | null }, right: boolean) =>
    look &&
    e.tutor && (
      <button type="button" onClick={() => showOwn(e)} className={`${look.help} self-center`}>
        <BulbIcon /> {right ? m.tutorUi.smartWay : calm.showSteps}
      </button>
    );

  // Calm, back from the lesson: one tip (if the lesson has one), the question and its answers.
  // "Show me how" waits below.
  const taught = !!look && (!!firstMove || lessonSeen);
  const showsExample = help?.step === "again" && help.canShowExample;
  /** "Almost!" is not true of a wrong guess between two answers. */
  const twoWays = q.tap ? q.tap.options.length <= 2 : choices?.length === 2;
  const kindWords = look && twoWays ? [t.encourage[0], ...t.encourage.slice(2)] : t.encourage;
  const encourage = kindWords[index % kindWords.length];

  /** The one optional help before answering: a hint, or "Show me how". */
  const optionalHelp = (
    <>
      {answering && q.tap && !props.noHints && help?.step !== "again" && !taught && (
        <div className="flex w-full flex-col items-center gap-2">
          <button
            type="button"
            aria-expanded={hintOpen}
            onClick={() => {
              hintUsed.current = true;
              keepHintNote(tabStore(), sessionId, index, true);
              setHintOpen((o) => !o);
              setHintSeen(true);
            }}
            className={
              look?.help ??
              "flex min-h-12 items-center gap-2 rounded-full bg-[#e4e0fb] px-4 text-xl font-extrabold text-[#2d2670] ring-2 ring-[#8b80e8]/60 transition active:scale-95"
            }
          >
            <BulbIcon className="h-8 w-8" /> {t.hint}
          </button>
          {hintOpen && (
            <div
              ref={look ? intoView : undefined}
              className={`w-full scroll-my-4 p-3 text-center text-xl font-semibold ${part.hint}`}
            >
              {/* "Use your clue" has the hint in it: never the same words twice on one screen. */}
              {!wordLesson?.own && <p data-testid="hint">{q.tap.hint}</p>}
              {wordLessonButton}
            </div>
          )}
        </div>
      )}

      {answering &&
        (q.tap ? taught && hasWordLesson : !help || (taught && showsExample)) &&
        !props.noHints && (
          <button
            type="button"
            onClick={q.tap ? showWordLesson : showExample}
            disabled={loadingLesson}
            className={
              look?.help ??
              "flex min-h-12 items-center gap-2 rounded-full bg-[#e4e0fb] px-4 text-xl font-extrabold text-[#2d2670] ring-2 ring-[#8b80e8]/60 transition active:scale-95 disabled:opacity-60"
            }
          >
            <BulbIcon className="h-8 w-8" /> {m.tutorUi.showMeHow}
          </button>
        )}
    </>
  );

  return (
    <div
      className="flex w-full flex-col items-center gap-3"
      data-question-card
      data-format={q.tap?.format}
    >
      {/* Calm: the page says "Question 2 of 5" at the top, and nothing else counts. */}
      {!look && (
        <StatusRow
          grade={t.grade(props.grade)}
          done={index + (feedback || done ? 1 : 0)}
          total={total}
          text={t.questionOf(index + 1, total)}
          label={t.progress}
          right={
            level !== null && (
              <p
                role="img"
                aria-label={t.levelOf(level)}
                className="flex min-h-9 shrink-0 items-center text-2xl tracking-tight text-[#ffc83d]"
              >
                {"★".repeat(level)}
                <span className="text-[#e6e0d2]">{"★".repeat(3 - level)}</span>
              </p>
            )
          }
        />
      )}

      {/* Stage 49a: before a twin, the first question explained. */}
      {!look && help?.step === "twin" && answering && (
        <div
          data-testid="help-explained"
          className={`w-full rounded-[24px] bg-white p-4 text-left text-xl text-zinc-900 ring-2 ring-[#8b80e8]/60 ${SOFT_SHADOW}`}
        >
          <p className="text-2xl font-extrabold text-[#2d2670]">{h.hereIsHow}</p>
          <p className="mt-2 font-bold" data-testid="right-answer">
            {t.rightAnswerWas} <FractionText text={help.first.correctAnswer} />
          </p>
          <p className="mt-2">{help.first.workedStep}</p>
          {help.first.tutor && (
            <button
              type="button"
              onClick={() => showOwn(help.first, props.prompt)}
              className="mt-3 flex min-h-12 items-center gap-2 rounded-full bg-[#e4e0fb] px-4 text-xl font-extrabold text-[#2d2670] ring-2 ring-[#8b80e8]/60 transition active:scale-95"
            >
              <BulbIcon className="h-7 w-7" /> {m.tutorUi.showAgain}
            </button>
          )}
          <p className="mt-4 text-2xl font-extrabold text-[#16756e]" data-testid="now-you">
            {h.nowYou}
          </p>
          <ReadToMe text={h.nowYou} language={props.language} part="help" />
        </div>
      )}

      {/* Calm: a story is read before the question; afterwards the answer comes first. A new
          question about the same story keeps it folded away, one tap from here. */}
      {q.tap?.passage &&
        (!look || answering) &&
        (sameStory ? (
          <details className="w-full">
            <summary className={`min-h-12 cursor-pointer py-2 text-lg font-bold ${part.link}`}>
              {calm.readAgain}
            </summary>
            <Passage passage={q.tap.passage} />
          </details>
        ) : (
          <Passage passage={q.tap.passage} start={start} />
        ))}

      {look ? (
        // Calm Sketchbook: the question on a plain paper note, across the whole width.
        <div ref={note} className={`${look.question} scroll-mt-4`}>
          <p
            id={`${ids}q`}
            ref={q.tap?.passage && !sameStory ? undefined : start}
            tabIndex={-1}
            className={`${look.questionText} ${part.words}`}
            data-testid="prompt"
          >
            {type === "tap" ? <span>{prompt}</span> : <FractionText text={prompt} />}
          </p>
          {/* The buddy waits until there is an answer: its happy face is the praise. Grade 7
              gets the answer without it. */}
          {!answering && look.grades !== "senior" && (
            <div className="shrink-0">
              <Buddy {...buddy} mood={mood} size="sm" />
            </div>
          )}
        </div>
      ) : (
        <HelperBubble
          big
          testId="prompt"
          character={
            <div className="relative">
              <Buddy {...buddy} mood={mood} size="sm" />
              {(feedback?.correct || doneRight) && <StarBurst />}
            </div>
          }
        >
          {type === "tap" ? <span>{prompt}</span> : <FractionText text={prompt} />}
        </HelperBubble>
      )}

      {q.tap && (
        <ReadToMe
          text={prompt}
          language={q.tap.language ?? (props.language === "af" ? "af" : "en")}
          label={t.readToMe}
        />
      )}
      {answering && (
        <AskToRead
          grade={props.grade}
          index={index}
          prompt={prompt}
          language={props.language}
          ownLanguage={q.tap?.language}
          stored={!!q.tap}
          passage={!!q.tap?.passage}
          picture={!!visual}
          noHints={!!props.noHints}
        />
      )}

      {q.tap?.picture && (
        <p data-testid="picture" className={`flex flex-col items-center px-6 py-3 ${part.picture}`}>
          <span aria-hidden className="text-8xl leading-none">
            {q.tap.picture.emoji}
          </span>
          <span
            className={
              q.tap.showWords === false || q.tap.picture.wordHidden
                ? "sr-only"
                : "text-2xl font-extrabold"
            }
          >
            {q.tap.picture.word}
          </span>
        </p>
      )}

      {visual && <Visual visual={visual} language={props.language} />}

      {explaining && solvedFirst && (
        <OwnSolution
          {...solvedFirst}
          title={h.hereIsHow}
          answer={explaining.correctAnswer}
          language={props.language}
          leave={calm.tryNew}
          onLeave={tryNew}
          buddy={buddy}
          onPart={fetchPart}
        />
      )}
      {ended && solvedLast && (
        <OwnSolution
          {...solvedLast}
          title={
            feedback
              ? encourage
              : done?.outcome === "shown"
                ? h.shown
                : helpEndMessagesFor(props.language).stillNotRight
          }
          answer={ended.correctAnswer}
          language={props.language}
          leave={(done ?? feedback)?.finished ? t.seeResults : calm.nextQuestion}
          onLeave={refresh}
          ended={done?.outcome ?? "wrong"}
          buddy={buddy}
          onPart={fetchPart}
        />
      )}

      {explaining && !solvedFirst && (
        <ExplainFirst
          answer={explaining.correctAnswer}
          workedStep={explaining.workedStep}
          language={props.language}
          onShowSteps={explaining.tutor ? () => showOwn(explaining, props.prompt) : undefined}
          onReady={tryNew}
        />
      )}

      {/* Stage 49a: not quite. A hint (or "Show me how"), then the same question again. */}
      {help?.step === "again" && answering && !taught && (
        <div
          role="status"
          data-testid="help-again"
          ref={helpAgain}
          tabIndex={-1}
          className={`w-full text-center text-xl font-semibold ${part.again} ${look ? "scroll-my-4 px-3 py-2" : "p-4"}`}
        >
          {look && startTip ? (
            // One line for what happened, one for how to start.
            <p>
              <span className="text-2xl font-extrabold">{calm.notQuite}</span>{" "}
              {help.given && h.youSaid(help.given)}
            </p>
          ) : (
            <>
              <p className="text-2xl font-extrabold">{h.notQuite}</p>
              <ReadToMe text={h.notQuite} language={props.language} part="help" />
              {help.given && <p className="mt-1">{h.youSaid(help.given)}</p>}
            </>
          )}
          {look && startTip && (
            <p data-testid="start-tip" className="flex items-center justify-center gap-2">
              <BulbIcon className="h-7 w-7 shrink-0" /> <span>{startTip}</span>
            </p>
          )}
          {/* The hint they have just read is not said again when there is a real lesson. */}
          {help.hint && !(hasWordLesson && hintSeen) && !wordLesson?.own && (
            <p data-testid="hint" className="mt-2 flex items-center justify-center gap-2">
              <BulbIcon className="h-8 w-8 shrink-0" /> {help.hint}
            </p>
          )}
          {wordLessonButton}
          {help.canShowExample && !props.noHints && (
            <button
              type="button"
              onClick={showExample}
              disabled={loadingLesson}
              className={part.lessonButton}
            >
              <BulbIcon className="h-8 w-8" /> {m.tutorUi.showMeHow}
            </button>
          )}
        </div>
      )}

      {answering && firstMove && (
        <p
          ref={firstMoveRef}
          tabIndex={-1}
          data-testid="first-move"
          className={`flex w-full items-center gap-2 px-4 py-2 text-left text-lg font-bold outline-none ${part.firstMove}`}
        >
          <BulbIcon className="h-7 w-7 shrink-0" /> <span>{firstMove}</span>
        </p>
      )}

      {/* Calm: said once, on the first question after opening or carrying on. */}
      {answering && !help && props.noHints && (!look || firstOfVisit) && (
        <p className={`text-lg font-semibold ${look ? part.soft : "text-zinc-600"}`}>
          {m.activity.noHints}
        </p>
      )}

      {!look && optionalHelp}

      {answering && q.tap && (
        <TapAnswer
          key={tryKey}
          tap={q.tap}
          pending={pending}
          onSend={send}
          t={t}
          ruledOut={ruledOut}
          triedLabel={h.alreadyTried}
        />
      )}

      {answering && type === "numeric" && (
        <form
          key={tryKey}
          className="flex w-full flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            send(typed);
          }}
        >
          <label htmlFor="answer" className="sr-only">
            {t.yourAnswer}
          </label>
          <input
            id="answer"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            inputMode="none"
            autoComplete="off"
            maxLength={12}
            autoFocus={!look || help?.step !== "again"}
            aria-describedby={look ? `${ids}q` : undefined}
            placeholder="?"
            className={
              (look && `${look.input} ${part.words}`) ??
              "ring-brand-teal min-h-16 w-full rounded-[20px] bg-white text-center text-4xl font-extrabold ring-4 outline-none placeholder:text-zinc-300"
            }
          />
          <NumberPad onKey={pressKey} deleteLabel={t.deleteKey} />
          <button
            type="submit"
            disabled={pending || typed.trim() === ""}
            className={(look && `${look.check} ${part.act}`) ?? BTN_CHECK}
          >
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-full bg-white ${look ? "shrink-0 text-[#105b56]" : "text-[#21a03a]"}`}
            >
              <Check className="h-6 w-6" />
            </span>
            {t.checkAnswer}
          </button>
        </form>
      )}

      {answering && type === "multiple_choice" && (
        <div
          key={tryKey}
          className={`grid w-full gap-3 ${notes?.columns ?? choiceColumns(choices)}`}
          data-testid="choices"
        >
          {choices?.map((c, i) => {
            // Calm: only faded. A line through a list of numbers looked like minus signs.
            const tried = ruledOut.includes(String(i));
            return (
              <button
                key={c}
                type="button"
                disabled={pending || tried}
                data-tried={tried || undefined}
                onClick={() => send(String(i))}
                className={`${look?.choice ?? CHOICE} ${part.words} ${notes?.words ?? "text-3xl"} ${tried ? `opacity-40 ${look ? "" : "line-through"}` : ""}`}
              >
                <ChoiceText text={c} />
                {tried && <span className="sr-only"> ({h.alreadyTried})</span>}
              </button>
            );
          })}
        </div>
      )}

      {/* Calm: the question and its answers stand together; the one optional help comes after. */}
      {look && optionalHelp}

      {help && answering && (
        <button
          type="button"
          onClick={giveUp}
          disabled={pending}
          data-testid="show-answer"
          className={`min-h-12 px-4 text-lg font-bold disabled:opacity-60 ${part.link}`}
        >
          {h.showAnswer}
        </button>
      )}

      {message && (
        <p
          role="alert"
          ref={look ? intoView : undefined}
          className="scroll-my-4 text-xl font-semibold text-red-800"
        >
          {message}
        </p>
      )}

      {done && !solvedLast && (
        <div className="flex w-full flex-col gap-4" role="status">
          <div
            id={`${ids}r`}
            data-result={doneRight ? "right" : "wrong"}
            data-outcome={done.outcome}
            className={`p-4 text-left text-xl ${part.result(doneRight)}`}
          >
            <p className="flex items-center gap-2 text-2xl font-extrabold">
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center ${part.sign(doneRight)}`}
                data-sign={doneRight ? "right" : "wrong"}
                aria-hidden
              >
                {doneRight ? <Check className="h-6 w-6" /> : "!"}
              </span>
              <span>
                {done.outcome === "got_it"
                  ? h.gotIt
                  : done.outcome === "twin_right"
                    ? h.twinRight
                    : done.outcome === "shown"
                      ? h.shown
                      : helpEndMessagesFor(props.language).stillNotRight}
              </span>
            </p>
            {!doneRight && (
              <p className="mt-2 font-bold" data-testid="right-answer">
                {t.rightAnswerWas} <FractionText text={done.explained.correctAnswer} />
              </p>
            )}
            {how(done.explained, doneRight).map((s, i) => (
              <p key={i} className="mt-2">
                {s}
              </p>
            ))}
          </div>
          {!look && done.explained.tutor && (
            <button
              type="button"
              onClick={() => showOwn(done.explained)}
              className={`flex min-h-14 items-center justify-center gap-2 rounded-[22px] bg-white text-xl font-extrabold text-[#2d2670] ring-2 ring-[#8b80e8]/50 ${SOFT_SHADOW}`}
            >
              <BulbIcon className="h-7 w-7" />{" "}
              {doneRight ? m.tutorUi.smartWay : m.tutorUi.showAgain}
            </button>
          )}
          <button
            type="button"
            autoFocus={!lesson}
            aria-describedby={look ? `${ids}r` : undefined}
            onClick={refresh}
            className={(look && `${look.next} ${part.act}`) ?? BTN_PRIMARY}
          >
            {done.finished ? t.seeResults : t.next}
          </button>
          {ownSteps(done.explained, doneRight)}
        </div>
      )}

      {feedback && !solvedLast && (
        <div className="flex w-full flex-col gap-4" role="status">
          {feedback.levelUp && (
            <p className={`p-3 text-2xl font-extrabold ${part.levelUp}`}>{t.levelUp}</p>
          )}
          <div
            id={`${ids}r`}
            data-result={feedback.correct ? "right" : "wrong"}
            className={`p-4 text-left text-xl ${part.result(feedback.correct)}`}
          >
            <p className="flex items-center gap-2 text-2xl font-extrabold">
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center ${part.sign(feedback.correct)}`}
                data-sign={feedback.correct ? "right" : "wrong"}
                aria-hidden
              >
                {feedback.correct ? <Check className="h-6 w-6" /> : "!"}
              </span>
              <span>
                {feedback.correct
                  ? t.praise[index % t.praise.length]
                  : type === "tap"
                    ? encourage
                    : `${encourage} ${t.theAnswerIs(feedback.correctAnswer)}`}
              </span>
            </p>
            {/* Tap answers can be whole sentences: on their own line, not inside "The answer is". */}
            {!feedback.correct && type === "tap" && (
              <p className="mt-2 font-bold" data-testid="right-answer">
                {t.rightAnswerWas} {feedback.correctAnswer}
              </p>
            )}
            {how(feedback, feedback.correct).map((s, i) => (
              <p key={i} className="mt-2">
                {s}
              </p>
            ))}
          </div>
          {!look && feedback.tutor && (
            <button
              type="button"
              onClick={() => showOwn(feedback)}
              className={`flex min-h-14 items-center justify-center gap-2 rounded-[22px] bg-white text-xl font-extrabold text-[#2d2670] ring-2 ring-[#8b80e8]/50 ${SOFT_SHADOW}`}
            >
              <BulbIcon className="h-7 w-7" />{" "}
              {feedback.correct ? m.tutorUi.smartWay : m.tutorUi.showAgain}
            </button>
          )}
          <button
            type="button"
            autoFocus={!lesson}
            aria-describedby={look ? `${ids}r` : undefined}
            onClick={refresh}
            className={(look && `${look.next} ${part.act}`) ?? BTN_PRIMARY}
          >
            {feedback.finished ? t.seeResults : t.next}
          </button>
          {ownSteps(feedback, feedback.correct)}
        </div>
      )}

      <AnswerWait
        pending={pending || loadingLesson}
        lost={answering && (lost || lessonSend.lost)}
        language={props.language}
      />
      {/* Calm: only said when an answer could not be sent (AnswerWait). */}
      {!look && <SavedNote text={t.progressSaved} />}

      {lesson?.handsOn && (
        <TutorDo
          {...lesson}
          handsOn={lesson.handsOn}
          own={prompt}
          ownVisual={visual}
          ownChoices={choices}
          buddy={buddy}
          language={props.language}
          onWay={onWay}
          onClose={(last) => {
            closeLesson();
            if (last) setFirstMove(look ? firstMoveIn(last) : last);
          }}
        />
      )}
      {wordLesson?.subject && (
        <SubjectTutor
          lesson={{ ...wordLesson, subject: wordLesson.subject }}
          avatarKey={buddy.avatarKey}
          language={props.language}
          onWay={onWay}
          onClose={closeLesson}
        />
      )}
      {wordLesson && !wordLesson.subject && (
        <WordTutor
          lesson={wordLesson}
          avatarKey={buddy.avatarKey}
          language={props.language}
          onWay={onWay}
          onClose={closeLesson}
        />
      )}
      {lesson && !lesson.handsOn && (
        <Tutor
          heading={lesson.heading}
          prompt={lesson.prompt}
          steps={lesson.steps}
          another={lesson.another}
          onesHeading={lesson.onesHeading}
          buddy={buddy}
          language={props.language}
          onWay={onWay}
          onClose={closeLesson}
        />
      )}
    </div>
  );
}
