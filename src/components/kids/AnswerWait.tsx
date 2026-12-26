"use client";

/**
 * Sending something to the server on a slow or broken connection. While it is on its way the child
 * sees a calm line; when it cannot arrive the screen stays as it was, with what the child typed,
 * and says so kindly. Sending again is safe: the server keeps one answer per question.
 */
import { useEffect, useState, useTransition } from "react";
import { answerWaitFor } from "@/i18n/answer-wait";

/** Errors the server sent, and "go to another page", carry a digest; a lost connection does not. */
export function connectionLost(e: unknown) {
  return !(typeof e === "object" && e !== null && "digest" in e);
}

export function useSend() {
  const [pending, startTransition] = useTransition();
  const [lost, setLost] = useState(false);
  const send = (run: () => Promise<void> | void) =>
    startTransition(async () => {
      setLost(false);
      try {
        await run();
      } catch (e) {
        if (!connectionLost(e)) throw e;
        console.warn("Not sent", e);
        setLost(true);
      }
    });
  /** Still busy until the page has moved on (router.refresh). */
  const moveOn = (go: () => void) => startTransition(go);
  return { pending, lost, send, moveOn };
}

/** Nothing on a quick connection: the line only appears after a second of waiting. */
const SLOW_MS = 1000;

export function AnswerWait({
  pending,
  lost,
  language,
}: {
  pending: boolean;
  lost: boolean;
  language: string;
}) {
  return (
    <div role="status" className="w-full empty:hidden">
      {pending ? (
        <Waiting language={language} />
      ) : (
        lost && <Note text={answerWaitFor(language).lost} />
      )}
    </div>
  );
}

function Waiting({ language }: { language: string }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setSlow(true), SLOW_MS);
    return () => window.clearTimeout(timer);
  }, []);
  return slow && <Note text={answerWaitFor(language).wait} />;
}

function Note({ text }: { text: string }) {
  return (
    <p
      data-testid="answer-wait"
      className="rounded-[20px] bg-[#efedfd] p-3 text-center text-xl font-semibold text-[#2d2670]"
    >
      {text}
    </p>
  );
}
