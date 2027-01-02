"use client";

import { useRouter } from "next/navigation";
import { startTransition, useActionState, useEffect, useState } from "react";
import type { PinState } from "../actions";
import { messagesFor } from "@/i18n";
import { pinWords } from "@/i18n/pin-words";
import { Backspace } from "@/components/kids/icons";
import { PreviewError } from "@/components/PreviewErrorBox";
import sk from "@/components/sketch/sketch.module.css";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "back", "0"] as const;

export function PinPad({
  action,
  language,
  closedMinutes = null,
  sketch = false,
}: {
  action: (prev: PinState, form: FormData) => Promise<PinState>;
  language: string;
  /** Closed after wrong PINs: the minutes left, by the server's clock. Null: open. */
  closedMinutes?: number | null;
  /** The one learner look (intelligent homepage switch); behaviour is the same. */
  sketch?: boolean;
}) {
  const t = messagesFor(language).kids;
  const [state, dispatch, pending] = useActionState(action, undefined);
  const [digits, setDigits] = useState("");

  const w = pinWords(language);
  const router = useRouter();
  const closed = closedMinutes !== null;
  // While closed the page asks the server once a minute, so it opens by itself when the time is
  // over or a parent opened it. The clock of the phone or computer plays no part.
  useEffect(() => {
    if (!closed) return;
    const timer = setInterval(() => router.refresh(), 60_000);
    return () => clearInterval(timer);
  }, [closed, router]);
  function say() {
    if (pending) return "";
    if (closed) return w.child.closed(w.time(closedMinutes));
    if (!state?.message) return "";
    return state.message === "lastTry" ? w.child.lastTry : t[state.message];
  }

  function press(key: (typeof KEYS)[number]) {
    if (pending) return;
    if (key === "back") return setDigits((d) => d.slice(0, -1));
    const next = (digits + key).slice(0, 4);
    setDigits(next);
    if (next.length === 4) {
      const form = new FormData();
      form.set("pin", next);
      startTransition(() => dispatch(form));
      setDigits("");
    }
  }

  return (
    <div className={sketch ? sk.pinPad : "flex w-full flex-col items-center gap-4"}>
      <div className="flex gap-3" aria-label={t.pinTyped(digits.length)} role="status">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={
              sketch
                ? sk.pinDot
                : `border-brand-teal size-6 rounded-full border-4 ${i < digits.length ? "bg-brand-teal" : "bg-white"}`
            }
            data-filled={sketch && i < digits.length ? "" : undefined}
          />
        ))}
      </div>
      <p
        className={`min-h-8 max-w-xs text-center text-xl font-semibold ${closed ? "" : "text-red-800"}`}
        role="alert"
      >
        {say()}
      </p>
      {state?.previewError && <PreviewError text={state.previewError} />}
      <div className={sketch ? sk.pinKeys : "grid w-full max-w-xs grid-cols-3 gap-3"}>
        {KEYS.map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => press(k)}
            disabled={pending || closed}
            aria-label={k === "back" ? t.deleteKey : k}
            className={
              sketch
                ? `${sk.key} ${sk.pinKey} ${k === "back" ? sk.keyDelete : ""} ${k === "0" ? "col-start-2" : ""}`
                : `flex min-h-16 items-center justify-center rounded-[20px] text-3xl font-extrabold text-[#1b2540] shadow-[0_4px_0_#d9d4ec] ring-1 ring-[#d9d4ec] transition active:translate-y-0.5 active:shadow-[0_1px_0_#d9d4ec] disabled:opacity-50 ${
                    k === "back" ? "bg-[#f3f1fb]" : "bg-white"
                  } ${k === "0" ? "col-start-2" : ""}`
            }
          >
            {k === "back" ? <Backspace className="h-8 w-8" /> : k}
          </button>
        ))}
      </div>
    </div>
  );
}
