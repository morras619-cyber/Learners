"use client";

import { ReadToMe } from "@/components/kids/ReadToMe";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { Buddy, StarBurst, type BuddyMood } from "@/components/kids/Buddy";
import { playLevelUp, playRight, playTryAgain } from "@/components/kids/sounds";
import { Tutor } from "@/components/kids/Tutor";
import { messagesFor } from "@/i18n";
import type { AnswerResult } from "@/practice/session";
import type { Step } from "@/practice/tutor";
import type { Visual as VisualData } from "@/practice/visuals";
import { answerAction, tutorExampleAction } from "../actions";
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
};

type Lesson = { heading: string; prompt: string; steps: Step[] };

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
  return (
    <div className="grid w-full grid-cols-3 gap-2" data-testid="number-pad">
      {keys.map((k) => (
        <button
          key={k}
          type="button"
          onClick={() => onKey(k)}
          aria-label={k === "delete" ? deleteLabel : k}
          className={`flex min-h-14 items-center justify-center rounded-[18px] text-3xl font-extrabold text-[#1b2540] shadow-[0_4px_0_#d9d4ec] ring-1 ring-[#d9d4ec] transition active:translate-y-0.5 active:shadow-[0_1px_0_#d9d4ec] ${
            k === "delete" ? "bg-[#f3f1fb]" : "bg-white"
          }`}
        >
          {k === "delete" ? <Backspace className="h-8 w-8" /> : k}
        </button>
      ))}
    </div>
  );
}

export function QuestionCard(props: Props) {
  const { sessionId, index, total, type, prompt, choices, visual, level, buddy, startWithTutor } =
    props;
  const m = messagesFor(props.language);
  const t = m.kids;
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [hintOpen, setHintOpen] = useState(false);
  const [loadingLesson, startLoadingLesson] = useTransition();
  const router = useRouter();
  const [typed, setTyped] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [pending, startTransition] = useTransition();
  // When the question appeared, to record roughly how long the child took (no other tracking).
  const shownAt = useRef<number | null>(null);
  useEffect(() => {
    shownAt.current = performance.now();
  }, []);

  /** "Show me how": the tutor works through a similar example (not this question). */
  function showExample() {
    startLoadingLesson(async () => {
      const ex = await tutorExampleAction(sessionId);
      if (ex) setLesson({ heading: m.tutorUi.example, prompt: ex.prompt, steps: ex.steps });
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

  /** After answering: the tutor works through THIS question. */
  function showOwn(f: Feedback) {
    if (f.tutor) setLesson({ heading: m.tutorUi.yourQuestion, prompt, steps: f.tutor });
  }

  const mood: BuddyMood = !feedback
    ? "idle"
    : feedback.levelUp
      ? "cheering"
      : feedback.correct
        ? "happy"
        : "thinking";

  function send(answer: string) {
    if (pending || feedback) return;
    setMessage(null);
    startTransition(async () => {
      const r = await answerAction({
        sessionId,
        index,
        answer,
        timeTakenMs: shownAt.current === null ? undefined : performance.now() - shownAt.current,
      });
      if (r.ok) {
        setFeedback(r);
        if (r.levelUp) playLevelUp();
        else if (r.correct) playRight();
        else playTryAgain();
        // After a mistake the teacher shows how to work it out, after a moment to see the answer.
        if (!r.correct && r.tutor) window.setTimeout(() => showOwn(r), 1200);
      } else if (r.reason === "not_a_number") setMessage(t.typeANumber);
      else if (r.reason === "cannot_mark") setMessage(t.finishFirst);
      else router.refresh(); // already answered (e.g. another tap) - show the current question
    });
  }

  function pressKey(key: string) {
    setMessage(null);
    setTyped((t) => (key === "delete" ? t.slice(0, -1) : t.length < 7 ? t + key : t));
  }

  return (
    <div className="flex w-full flex-col items-center gap-3" data-format={props.tap?.format}>
      <StatusRow
        grade={t.grade(props.grade)}
        done={index + (feedback ? 1 : 0)}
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

      {props.tap?.passage && (
        <article
          data-testid="passage"
          aria-labelledby="passage-title"
          className="w-full rounded-[20px] bg-white p-4 text-left text-xl leading-relaxed text-[#1b2540] ring-1 ring-[#d9d4ec]"
        >
          <h2 id="passage-title" className="mb-2 text-2xl font-extrabold">
            {props.tap.passage.title}
          </h2>
          {props.tap.passage.text.split(/\n\s*\n/).map((para, i) => (
            <p key={i} className="mb-3 whitespace-pre-line last:mb-0">
              {para}
            </p>
          ))}
        </article>
      )}

      <HelperBubble
        big
        testId="prompt"
        character={
          <div className="relative">
            <Buddy {...buddy} mood={mood} size="sm" />
            {feedback?.correct && <StarBurst />}
          </div>
        }
      >
        {type === "tap" ? <span>{prompt}</span> : <FractionText text={prompt} />}
      </HelperBubble>

      {props.tap && (
        <ReadToMe
          text={prompt}
          language={props.tap.language ?? (props.language === "af" ? "af" : "en")}
          label={t.readToMe}
        />
      )}

      {props.tap?.picture && (
        <p
          data-testid="picture"
          className="flex flex-col items-center rounded-[24px] bg-white px-6 py-3 ring-1 ring-[#d9d4ec]"
        >
          <span aria-hidden className="text-8xl leading-none">
            {props.tap.picture.emoji}
          </span>
          <span className={props.tap.showWords === false ? "sr-only" : "text-2xl font-extrabold"}>
            {props.tap.picture.word}
          </span>
        </p>
      )}

      {visual && <Visual visual={visual} language={props.language} />}

      {!feedback && props.noHints && (
        <p className="text-lg font-semibold text-zinc-600">{m.activity.noHints}</p>
      )}

      {!feedback && props.tap && !props.noHints && (
        <div className="flex w-full flex-col items-center gap-2">
          <button
            type="button"
            aria-expanded={hintOpen}
            onClick={() => setHintOpen((o) => !o)}
            className="flex min-h-12 items-center gap-2 rounded-full bg-[#e4e0fb] px-4 text-xl font-extrabold text-[#2d2670] ring-2 ring-[#8b80e8]/60 transition active:scale-95"
          >
            <BulbIcon className="h-8 w-8" /> {t.hint}
          </button>
          {hintOpen && (
            <p
              data-testid="hint"
              className="w-full rounded-[20px] bg-[#fff8e1] p-3 text-center text-xl font-semibold text-[#5c4300] ring-1 ring-[#ffc83d]"
            >
              {props.tap.hint}
            </p>
          )}
        </div>
      )}

      {!feedback && props.tap && (
        <TapAnswer tap={props.tap} pending={pending} onSend={send} t={t} />
      )}

      {!feedback && !props.tap && !props.noHints && (
        <button
          type="button"
          onClick={showExample}
          disabled={loadingLesson}
          className="flex min-h-12 items-center gap-2 rounded-full bg-[#e4e0fb] px-4 text-xl font-extrabold text-[#2d2670] ring-2 ring-[#8b80e8]/60 transition active:scale-95 disabled:opacity-60"
        >
          <BulbIcon className="h-8 w-8" /> {m.tutorUi.showMeHow}
        </button>
      )}

      {!feedback && type === "numeric" && (
        <form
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
            className="ring-brand-teal min-h-16 w-full rounded-[20px] bg-white text-center text-4xl font-extrabold ring-4 outline-none placeholder:text-zinc-300"
          />
          <NumberPad onKey={pressKey} deleteLabel={t.deleteKey} />
          <button type="submit" disabled={pending || typed.trim() === ""} className={BTN_CHECK}>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#21a03a]">
              <Check className="h-6 w-6" />
            </span>
            {t.checkAnswer}
          </button>
        </form>
      )}

      {!feedback && type === "multiple_choice" && (
        <div
          className={`grid w-full gap-3 ${choices?.length === 3 ? "grid-cols-1" : "grid-cols-2"}`}
          data-testid="choices"
        >
          {choices?.map((c, i) => (
            <button
              key={c}
              type="button"
              disabled={pending}
              onClick={() => send(String(i))}
              className={`${CHOICE} text-3xl`}
            >
              <FractionText text={c} />
            </button>
          ))}
        </div>
      )}

      {message && (
        <p role="alert" className="text-xl font-semibold text-red-800">
          {message}
        </p>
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
            onClick={() => router.refresh()}
            className={BTN_PRIMARY}
          >
            {feedback.finished ? t.seeResults : t.next}
          </button>
        </div>
      )}

      <SavedNote text={t.progressSaved} />

      {lesson && (
        <Tutor
          heading={lesson.heading}
          prompt={lesson.prompt}
          steps={lesson.steps}
          buddy={buddy}
          language={props.language}
          onClose={() => setLesson(null)}
        />
      )}
    </div>
  );
}
