"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import type { AnswerResult } from "@/practice/session";
import { answerAction } from "../actions";

type Props = {
  sessionId: string;
  index: number;
  total: number;
  type: "numeric" | "multiple_choice";
  prompt: string;
  choices?: string[];
};

type Feedback = Extract<AnswerResult, { ok: true }>;

export function QuestionCard({ sessionId, index, total, type, prompt, choices }: Props) {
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
      if (r.ok) setFeedback(r);
      else if (r.reason === "not_a_number") setMessage("Please type a number.");
      else router.refresh(); // already answered (e.g. another tap) - show the current question
    });
  }

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <p className="text-lg text-zinc-700">
        Question {index + 1} of {total}
      </p>
      <div
        className="h-3 w-full overflow-hidden rounded-full bg-zinc-200"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={index}
        aria-label="Progress"
      >
        <div className="h-full bg-blue-600" style={{ width: `${(index / total) * 100}%` }} />
      </div>

      <p className="text-3xl font-bold whitespace-pre-line">{prompt}</p>

      {!feedback && type === "numeric" && (
        <form
          className="flex w-full flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            send(typed);
          }}
        >
          <label htmlFor="answer" className="sr-only">
            Your answer
          </label>
          <input
            id="answer"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            inputMode="numeric"
            autoComplete="off"
            maxLength={12}
            autoFocus
            className="min-h-16 w-full rounded-2xl border-4 border-zinc-400 text-center text-3xl font-bold"
          />
          <button
            type="submit"
            disabled={pending || typed.trim() === ""}
            className="min-h-16 rounded-2xl bg-blue-700 text-2xl font-bold text-white disabled:opacity-50"
          >
            Check
          </button>
        </form>
      )}

      {!feedback && type === "multiple_choice" && (
        <div className="grid w-full grid-cols-2 gap-3">
          {choices?.map((c, i) => (
            <button
              key={c}
              type="button"
              disabled={pending}
              onClick={() => send(String(i))}
              className="min-h-20 rounded-2xl border-4 border-blue-300 bg-blue-50 text-2xl font-bold disabled:opacity-50"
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
          <div
            className={`rounded-2xl p-4 text-left text-xl ${
              feedback.correct ? "bg-green-100 text-green-950" : "bg-amber-100 text-amber-950"
            }`}
          >
            <p className="text-2xl font-bold">
              {feedback.correct
                ? "✅ Well done!"
                : `Not quite. The answer is ${feedback.correctAnswer}.`}
            </p>
            <p className="mt-2">{feedback.workedStep}</p>
          </div>
          <button
            type="button"
            autoFocus
            onClick={() => router.refresh()}
            className="min-h-16 rounded-2xl bg-blue-700 text-2xl font-bold text-white"
          >
            {feedback.finished ? "See my results" : "Next"}
          </button>
        </div>
      )}
    </div>
  );
}
