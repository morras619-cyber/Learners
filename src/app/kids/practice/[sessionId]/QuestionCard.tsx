"use client";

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
import { BTN_PRIMARY, CHOICE, ProgressBar } from "@/components/kids/ui";

type Props = {
  sessionId: string;
  index: number;
  total: number;
  type: "numeric" | "multiple_choice";
  prompt: string;
  choices?: string[];
  visual: VisualData | null;
  level: number | null;
  buddy: { avatarKey: string; hat: string | null; background: string | null };
  /** The child's language ("en" or "af"). */
  language: string;
  /** Open the tutor's example straight away (first question on a new topic). */
  startWithTutor?: boolean;
};

type Lesson = { heading: string; prompt: string; steps: Step[] };

type Feedback = Extract<AnswerResult, { ok: true }>;

/** Big buttons so children don't need the phone's small keyboard. */
function NumberPad({ onKey, deleteLabel }: { onKey: (key: string) => void; deleteLabel: string }) {
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "delete", "0"];
  return (
    <div className="grid w-full grid-cols-3 gap-2" data-testid="number-pad">
      {keys.map((k) => (
        <button
          key={k}
          type="button"
          onClick={() => onKey(k)}
          aria-label={k === "delete" ? deleteLabel : k}
          className={`min-h-14 rounded-2xl border-b-4 text-3xl font-extrabold transition active:translate-y-0.5 active:border-b-0 ${
            k === "delete"
              ? "border-zinc-300 bg-zinc-100 text-zinc-800"
              : "border-zinc-200 bg-white text-zinc-900 shadow-sm"
          }`}
        >
          {k === "delete" ? "⌫" : k}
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

  const mood: BuddyMood = !feedback ? "idle" : feedback.correct ? "happy" : "thinking";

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
      else router.refresh(); // already answered (e.g. another tap) - show the current question
    });
  }

  function pressKey(key: string) {
    setMessage(null);
    setTyped((t) => (key === "delete" ? t.slice(0, -1) : t.length < 7 ? t + key : t));
  }

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div className="flex w-full items-center gap-2">
        <ProgressBar
          done={index + (feedback ? 1 : 0)}
          total={total}
          text={t.questionOf(index + 1, total)}
          label={t.progress}
        />
        {level !== null && (
          <p
            role="img"
            aria-label={t.levelOf(level)}
            className="flex min-h-14 shrink-0 items-center rounded-full bg-white px-3 text-xl tracking-wider text-amber-500 shadow-md"
          >
            {"★".repeat(level)}
            <span className="text-zinc-300">{"★".repeat(3 - level)}</span>
          </p>
        )}
      </div>

      <div className="relative">
        <Buddy {...buddy} mood={mood} size="sm" />
        {feedback?.correct && <StarBurst />}
      </div>

      <p
        className="w-full rounded-3xl bg-white p-4 text-3xl leading-snug font-extrabold whitespace-pre-line shadow-sm"
        data-testid="prompt"
      >
        {prompt}
      </p>

      {visual && <Visual visual={visual} language={props.language} />}

      {!feedback && (
        <button
          type="button"
          onClick={showExample}
          disabled={loadingLesson}
          className="border-brand-lavender flex min-h-12 items-center gap-2 rounded-full border-2 border-b-4 bg-white px-4 text-xl font-bold text-violet-900 disabled:opacity-60"
        >
          <span aria-hidden>🧑🏾‍🏫</span> {m.tutorUi.showMeHow}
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
            className="min-h-14 w-full rounded-2xl border-4 border-blue-600 bg-white text-center text-4xl font-extrabold placeholder:text-zinc-300"
          />
          <NumberPad onKey={pressKey} deleteLabel={t.deleteKey} />
          <button type="submit" disabled={pending || typed.trim() === ""} className={BTN_PRIMARY}>
            {t.check}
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
              {c}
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
            <p className="border-brand-lavender rounded-3xl border-2 bg-violet-50 p-3 text-2xl font-bold text-violet-950">
              {t.levelUp}
            </p>
          )}
          <div
            data-result={feedback.correct ? "right" : "wrong"}
            className={`rounded-3xl border-2 border-b-[6px] bg-white p-4 text-left text-xl text-zinc-900 ${
              feedback.correct ? "border-green-500" : "border-brand-coral"
            }`}
          >
            <p className="text-2xl font-bold">
              {feedback.correct
                ? `✅ ${t.praise[index % t.praise.length]}`
                : `${t.encourage[index % t.encourage.length]} ${t.theAnswerIs(feedback.correctAnswer)}`}
            </p>
            <p className="mt-2">{feedback.workedStep}</p>
          </div>
          {feedback.tutor && (
            <button
              type="button"
              onClick={() => showOwn(feedback)}
              className="border-brand-lavender flex min-h-14 items-center justify-center gap-2 rounded-3xl border-2 border-b-[6px] bg-white text-xl font-bold text-violet-900"
            >
              <span aria-hidden>🧑🏾‍🏫</span>{" "}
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
