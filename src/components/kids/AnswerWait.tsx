"use client";

/**
 * Sending something to the server on a slow or broken connection. While it is on its way the child
 * sees a calm line; when it cannot arrive the screen stays as it was, with what the child typed,
 * and says so kindly. Sending again is safe: the server keeps one answer per question.
 *
 * This covers sending only. When the connection drops later, while the next question is being
 * fetched (`moveOn`) or a link is opened, the browser may still show its own "no internet" page:
 * the answer is safe by then, and opening the app again carries on from there.
 */
import { unstable_isUnrecognizedActionError } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, useTransition } from "react";
import { answerWaitFor } from "@/i18n/answer-wait";
import { usePracticeLook } from "./practice-look";

/** How the browsers (and React, for a reply cut off halfway) say that the network failed. */
const NETWORK =
  /^(failed to fetch|load failed|network ?error|connection closed|the (network|internet) connection|the request timed out|error in input stream|could not connect to the server|a server with the specified hostname)/i;

/**
 * Only a failed connection. Everything else goes on to the error page as before: errors from the
 * server and "go to another page" (they carry a digest), a page older than the app on the server
 * (sending again would never work), and mistakes in our own code.
 */
export function connectionLost(e: unknown) {
  if (unstable_isUnrecognizedActionError(e) || !(e instanceof Error)) return false;
  return !("digest" in e) && NETWORK.test(e.message);
}

/** After this long, a tap asks for the next page again. */
const RETRY_MS = 10_000;

export function useSend() {
  const [sending, startTransition] = useTransition();
  const [moving, startMoving] = useTransition();
  const movedAt = useRef(0);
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
  /**
   * Still busy until the page has moved on (router.refresh). Every refresh throws the one before it
   * away, so a child tapping "Next" again and again on a slow phone would never get there: a tap
   * while the page is on its way counts only when that took long enough to have gone wrong.
   */
  const moveOn = (go: () => void) => {
    if (moving && performance.now() - movedAt.current < RETRY_MS) return;
    movedAt.current = performance.now();
    startMoving(go);
  };
  /** Forget an earlier "try again": the child went on to something else. */
  const clear = () => setLost(false);
  return { pending: sending || moving, lost, send, moveOn, clear };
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
  const ready = useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
  return (
    <div role="status" className="w-full empty:hidden">
      {!ready && <GettingReady language={language} />}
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

const never = () => () => undefined;

/**
 * On slow data the question can be read some seconds before a tap on it works. The page arrives
 * with this line, which shows itself after a moment (globals.css) and goes when taps work. It lies
 * over the bottom of the screen, so nothing moves when it goes, and it never stops a tap.
 */
function GettingReady({ language }: { language: string }) {
  const look = usePracticeLook();
  return (
    <p
      data-testid="getting-ready"
      className={`getting-ready pointer-events-none fixed inset-x-4 bottom-4 z-40 mx-auto max-w-sm p-3 text-center text-xl font-semibold shadow-lg ${look.wait}`}
    >
      {answerWaitFor(language).wait}
    </p>
  );
}

function Note({ text }: { text: string }) {
  const look = usePracticeLook();
  return (
    <p data-testid="answer-wait" className={`p-3 text-center text-xl font-semibold ${look.wait}`}>
      {text}
    </p>
  );
}
