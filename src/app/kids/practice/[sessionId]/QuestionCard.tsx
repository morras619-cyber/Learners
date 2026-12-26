"use client";

import { ReadToMe } from "@/components/kids/ReadToMe";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnswerWait, useSend } from "@/components/kids/AnswerWait";
import { ChoiceText } from "@/components/kids/ChoiceText";
import { calmChoices, choiceColumns } from "@/components/kids/choice-columns";
import { Buddy, StarBurst, type BuddyMood } from "@/components/kids/Buddy";
import { playLevelUp, playRight, playTryAgain } from "@/components/kids/sounds";
import { Tutor } from "@/components/kids/Tutor";
import { TutorDo } from "@/components/kids/TutorDo";
import { WordTutor } from "@/components/kids/WordTutor";
import { messagesFor } from "@/i18n";
import type { AnswerResult, Explained, HelpResult, HelpView } from "@/practice/session";
import type { HandsOn } from "@/practice/how-to/act";
import type { Step } from "@/practice/tutor";
import type { Visual as VisualData } from "@/practice/visuals";
import type { WordLessonView } from "@/practice/words/open";
import { answerAction, helpAction, tutorExampleAction, wordLessonAction } from "../actions";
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
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "delete", "0"];
  const look = useQuestionLook();
  return (
    <div className="grid w-full grid-cols-3 gap-2" data-testid="number-pad">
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

export function QuestionCard(props: Props) {
  const { sessionId, index, total, buddy, startWithTutor, justStarted = false } = props;
  const m = messagesFor(props.language);
  const t = m.kids;
  const look = useQuestionLook();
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
  const [q, setQ] = useState<Shown>(props.help?.step === "twin" ? props.help.twin : own);
  const [done, setDone] = useState<Done | null>(null);
  // A new key starts the answer area afresh for each try.
  const [tryKey, setTryKey] = useState(0);
  const { type, prompt, choices, visual, level } = q;
  const notes = look && calmChoices(choices);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  // How to start, from the lesson the child has just worked through ("Start with the ones.").
  const [firstMove, setFirstMove] = useState<string | null>(null);
  const firstMoveRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (!firstMove) return;
    firstMoveRef.current?.focus({ preventScroll: true });
    firstMoveRef.current?.scrollIntoView({ block: "center" });
  }, [firstMove]);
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

  /** "Show me how": the tutor works through a similar example (not this question). */
  function showExample() {
    lessonSend.send(async () => {
      const ex = await tutorExampleAction(sessionId);
      if (ex) setLesson({ heading: m.tutorUi.example, ...ex });
    });
  }
  function showWordLesson() {
    lessonSend.send(async () => {
      const found = await wordLessonAction(sessionId);
      if (found) setWordLesson(found);
      else setHasWordLesson(false);
    });
  }
  const opened = useRef(false);
  useEffect(() => {
    if (startWithTutor && !opened.current) {
      opened.current = true;
      showExample();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only once, when the question appears
  }, [startWithTutor]);

  /** After answering: the tutor works through THIS question (or the first one, before a twin). */
  function showOwn(
    f: { tutor: Step[] | null; onesHeading?: string; handsOn?: HandsOn },
    forPrompt = prompt,
  ) {
    if (f.tutor)
      setLesson({
        heading: m.tutorUi.yourQuestion,
        prompt: forPrompt,
        steps: f.tutor,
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
  function openHelp(h: HelpView, twinLesson = false) {
    if (h.step === "twin") setHasWordLesson(twinLesson);
    setHelp(h);
    setFirstMove(null);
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
    if (r.outcome === "twin" && r.help) {
      playTryAgain();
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
    sending(async () => {
      if (help) {
        handleHelp(await helpAction({ sessionId, index, step: help.step, answer, resend }), resend);
        return;
      }
      const r = await answerAction({
        sessionId,
        index,
        answer,
        timeTakenMs: shownAt.current === null ? undefined : performance.now() - shownAt.current,
        // Stage 49a: a hint opened (even if closed again) makes this answer "supported".
        hintShown: hintUsed.current,
        resend,
      });
      if (r.ok && r.help) {
        // Not quite: help, then another try (Stage 49a). The answer stays a secret for now.
        playTryAgain();
        openHelp(r.help, r.twinLesson);
      } else if (r.ok) {
        nextIsNew();
        setFeedback(r);
        if (r.levelUp) playLevelUp();
        else if (r.correct) playRight();
        else playTryAgain();
        // After a mistake the teacher shows how to work it out, after a moment to see the answer.
        if (!r.correct && r.tutor) window.setTimeout(() => showOwn(r), 1200);
      } else if (r.reason === "not_a_number") setMessage(t.typeANumber);
      else if (r.reason === "cannot_mark") setMessage(t.finishFirst);
      else {
        if (resend) nextIsNew();
        refresh();
      } // already answered (e.g. another tap) - show the current question
    });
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

  const answering = !feedback && !done;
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
      className="mx-auto mt-3 flex min-h-12 items-center gap-2 rounded-full bg-[#e4e0fb] px-4 text-xl font-extrabold text-[#2d2670] ring-2 ring-[#8b80e8]/60 transition active:scale-95 disabled:opacity-60"
    >
      <BulbIcon className="h-8 w-8" /> {m.tutorUi.showMeHow}
    </button>
  );

  /** The one optional help before answering: a hint, or "Show me how". */
  const optionalHelp = (
    <>
      {answering && q.tap && !props.noHints && help?.step !== "again" && (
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
            <div className="w-full rounded-[20px] bg-[#fff8e1] p-3 text-center text-xl font-semibold text-[#5c4300] ring-1 ring-[#ffc83d]">
              <p data-testid="hint">{q.tap.hint}</p>
              {wordLessonButton}
            </div>
          )}
        </div>
      )}

      {answering && !q.tap && !props.noHints && !help && (
        <button
          type="button"
          onClick={showExample}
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
    <div className="flex w-full flex-col items-center gap-3" data-format={q.tap?.format}>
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
      {help?.step === "twin" && answering && (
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
        </div>
      )}

      {q.tap?.passage && (
        <article
          data-testid="passage"
          aria-labelledby="passage-title"
          className="w-full rounded-[20px] bg-white p-4 text-left text-xl leading-relaxed text-[#1b2540] ring-1 ring-[#d9d4ec]"
        >
          <h2 id="passage-title" className="mb-2 text-2xl font-extrabold">
            {q.tap.passage.title}
          </h2>
          {q.tap.passage.text.split(/\n\s*\n/).map((para, i) => (
            <p key={i} className="mb-3 whitespace-pre-line last:mb-0">
              {para}
            </p>
          ))}
        </article>
      )}

      {look ? (
        // Calm Sketchbook: the question on a plain paper note, across the whole width.
        <div className={look.question}>
          <p className={look.questionText} data-testid="prompt">
            {type === "tap" ? <span>{prompt}</span> : <FractionText text={prompt} />}
          </p>
          {/* The buddy waits until there is an answer: its happy face is the praise. */}
          {!answering && (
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

      {q.tap?.picture && (
        <p
          data-testid="picture"
          className="flex flex-col items-center rounded-[24px] bg-white px-6 py-3 ring-1 ring-[#d9d4ec]"
        >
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

      {/* Stage 49a: not quite. A hint (or "Show me how"), then the same question again. */}
      {help?.step === "again" && answering && (
        <div
          role="status"
          data-testid="help-again"
          className="w-full rounded-[22px] bg-[#fff8e1] p-4 text-center text-xl font-semibold text-[#5c4300] ring-2 ring-[#ffc83d]"
        >
          <p className="text-2xl font-extrabold">{h.notQuite}</p>
          {help.given && <p className="mt-1">{h.youSaid(help.given)}</p>}
          {/* The hint they have just read is not said again when there is a real lesson. */}
          {help.hint && !(hasWordLesson && hintSeen) && (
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
              className="mx-auto mt-3 flex min-h-12 items-center gap-2 rounded-full bg-[#e4e0fb] px-4 text-xl font-extrabold text-[#2d2670] ring-2 ring-[#8b80e8]/60 transition active:scale-95 disabled:opacity-60"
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
          className="flex w-full items-center gap-2 rounded-[20px] bg-[#fff8e1] px-4 py-2 text-left text-lg font-bold text-[#5c4300] outline-none"
        >
          <BulbIcon className="h-7 w-7 shrink-0" /> <span>{firstMove}</span>
        </p>
      )}

      {/* Calm: said once, on the first question. */}
      {answering && !help && props.noHints && (!look || index === 0) && (
        <p className="text-lg font-semibold text-zinc-600">{m.activity.noHints}</p>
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
            autoFocus
            placeholder="?"
            className={
              look?.input ??
              "ring-brand-teal min-h-16 w-full rounded-[20px] bg-white text-center text-4xl font-extrabold ring-4 outline-none placeholder:text-zinc-300"
            }
          />
          <NumberPad onKey={pressKey} deleteLabel={t.deleteKey} />
          <button
            type="submit"
            disabled={pending || typed.trim() === ""}
            className={look?.check ?? BTN_CHECK}
          >
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-full bg-white ${look ? "text-[#105b56]" : "text-[#21a03a]"}`}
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
            const tried = ruledOut.includes(String(i));
            return (
              <button
                key={c}
                type="button"
                disabled={pending || tried}
                data-tried={tried || undefined}
                onClick={() => send(String(i))}
                className={`${look?.choice ?? CHOICE} ${notes?.words ?? "text-3xl"} ${tried ? "line-through opacity-40" : ""}`}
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
          className="min-h-12 rounded-full px-4 text-lg font-bold text-[#2d2670] underline underline-offset-4 disabled:opacity-60"
        >
          {h.showAnswer}
        </button>
      )}

      {message && (
        <p role="alert" className="text-xl font-semibold text-red-800">
          {message}
        </p>
      )}

      {done && (
        <div className="flex w-full flex-col gap-4" role="status">
          <div
            data-result={doneRight ? "right" : "wrong"}
            data-outcome={done.outcome}
            className={`rounded-[24px] bg-white p-4 text-left text-xl text-zinc-900 ring-2 ${SOFT_SHADOW} ${
              doneRight ? "ring-green-500" : "ring-brand-coral"
            }`}
          >
            <p className="flex items-center gap-2 text-2xl font-extrabold">
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white ${
                  doneRight ? "bg-green-500" : "bg-brand-coral"
                }`}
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
                      : h.twinWrong}
              </span>
            </p>
            {!doneRight && (
              <p className="mt-2 font-bold" data-testid="right-answer">
                {t.rightAnswerWas} <FractionText text={done.explained.correctAnswer} />
              </p>
            )}
            <p className="mt-2">{done.explained.workedStep}</p>
          </div>
          {done.explained.tutor && (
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
            onClick={refresh}
            className={look?.next ?? BTN_PRIMARY}
          >
            {done.finished ? t.seeResults : t.next}
          </button>
        </div>
      )}

      {feedback && (
        <div className="flex w-full flex-col gap-4" role="status">
          {feedback.levelUp && (
            <p className="rounded-[22px] bg-[#efedfd] p-3 text-2xl font-extrabold text-[#2d2670] ring-1 ring-[#8b80e8]/40">
              {t.levelUp}
            </p>
          )}
          <div
            data-result={feedback.correct ? "right" : "wrong"}
            className={`rounded-[24px] bg-white p-4 text-left text-xl text-zinc-900 ring-2 ${SOFT_SHADOW} ${
              feedback.correct ? "ring-green-500" : "ring-brand-coral"
            }`}
          >
            <p className="flex items-center gap-2 text-2xl font-extrabold">
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white ${
                  feedback.correct ? "bg-green-500" : "bg-brand-coral"
                }`}
                aria-hidden
              >
                {feedback.correct ? <Check className="h-6 w-6" /> : "!"}
              </span>
              <span>
                {feedback.correct
                  ? t.praise[index % t.praise.length]
                  : type === "tap"
                    ? t.encourage[index % t.encourage.length]
                    : `${t.encourage[index % t.encourage.length]} ${t.theAnswerIs(feedback.correctAnswer)}`}
              </span>
            </p>
            {/* Tap answers can be whole sentences: on their own line, not inside "The answer is". */}
            {!feedback.correct && type === "tap" && (
              <p className="mt-2 font-bold" data-testid="right-answer">
                {t.rightAnswerWas} {feedback.correctAnswer}
              </p>
            )}
            <p className="mt-2">{feedback.workedStep}</p>
          </div>
          {feedback.tutor && (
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
            onClick={refresh}
            className={look?.next ?? BTN_PRIMARY}
          >
            {feedback.finished ? t.seeResults : t.next}
          </button>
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
          buddy={buddy}
          language={props.language}
          onClose={(last) => {
            setLesson(null);
            if (last) setFirstMove(last);
          }}
        />
      )}
      {wordLesson && (
        <WordTutor
          lesson={wordLesson}
          language={props.language}
          onClose={() => setWordLesson(null)}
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
          onClose={() => setLesson(null)}
        />
      )}
    </div>
  );
}
