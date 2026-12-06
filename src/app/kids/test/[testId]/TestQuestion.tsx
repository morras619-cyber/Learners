"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { Check } from "@/components/kids/icons";
import { BTN_CHECK, CHOICE, FractionText, HelperBubble, StatusRow } from "@/components/kids/ui";
import { Visual } from "@/components/kids/Visual";
import { messagesFor } from "@/i18n";
import type { Visual as VisualData } from "@/practice/visuals";
import type { TapView } from "@/questions/formats";
import { NumberPad } from "../../practice/[sessionId]/QuestionCard";
import { TapAnswer } from "../../practice/[sessionId]/TapAnswer";
import { testAnswerAction } from "../actions";

type Props = {
  testId: string;
  index: number;
  total: number;
  type: "numeric" | "multiple_choice" | "tap";
  prompt: string;
  tap: TapView | null;
  choices?: string[];
  visual: VisualData | null;
  language: string;
  grade: number;
};

/**
 * One question of a practice test. Like the real test: no hints, no "right" or "wrong" until
 * the end. The answer is sent and the next question comes straight away.
 */
export function TestQuestion(props: Props) {
  const { testId, index, total, type, prompt, choices, visual } = props;
  const m = messagesFor(props.language);
  const t = m.kids;
  const router = useRouter();
  const [typed, setTyped] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const shownAt = useRef<number | null>(null);
  useEffect(() => {
    shownAt.current = performance.now();
  }, []);

  function send(answer: string) {
    if (pending) return;
    setMessage(null);
    startTransition(async () => {
      const r = await testAnswerAction({
        testId,
        index,
        answer,
        timeTakenMs: shownAt.current === null ? undefined : performance.now() - shownAt.current,
      });
      if (r.ok) router.refresh();
      else if (r.reason === "not_a_number") setMessage(t.typeANumber);
      else if (r.reason === "cannot_mark") setMessage(t.finishFirst);
      else router.refresh();
    });
  }

  function pressKey(key: string) {
    setMessage(null);
    setTyped((x) => (key === "delete" ? x.slice(0, -1) : x.length < 7 ? x + key : x));
  }
  const last = index === total - 1;

  return (
    <div className="flex w-full flex-col items-center gap-3" data-format={props.tap?.format}>
      <StatusRow
        grade={t.grade(props.grade)}
        done={index}
        total={total}
        text={t.questionOf(index + 1, total)}
        label={t.progress}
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

      <HelperBubble big testId="prompt">
        {type === "tap" ? <span>{prompt}</span> : <FractionText text={prompt} />}
      </HelperBubble>

      {visual && <Visual visual={visual} language={props.language} />}

      {props.tap && <TapAnswer tap={props.tap} pending={pending} onSend={send} t={t} />}

      {type === "numeric" && (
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
            {last ? m.test.finish : m.test.next}
          </button>
        </form>
      )}

      {type === "multiple_choice" && (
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
    </div>
  );
}
