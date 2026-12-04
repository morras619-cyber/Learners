"use client";

import { startTransition, useActionState, useState } from "react";
import type { PinState } from "../actions";
import { messagesFor } from "@/i18n";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "back", "0"] as const;

export function PinPad({
  action,
  language,
}: {
  action: (prev: PinState, form: FormData) => Promise<PinState>;
  language: string;
}) {
  const t = messagesFor(language).kids;
  const [state, dispatch, pending] = useActionState(action, undefined);
  const [digits, setDigits] = useState("");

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
    <div className="flex w-full flex-col items-center gap-4">
      <div className="flex gap-3" aria-label={t.pinTyped(digits.length)} role="status">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={`border-brand-teal size-6 rounded-full border-4 ${i < digits.length ? "bg-brand-teal" : "bg-white"}`}
          />
        ))}
      </div>
      <p className="min-h-8 text-xl font-semibold text-red-800" role="alert">
        {pending || !state?.message ? "" : t[state.message]}
      </p>
      <div className="grid w-full max-w-xs grid-cols-3 gap-3">
        {KEYS.map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => press(k)}
            disabled={pending || (state?.locked ?? false)}
            aria-label={k === "back" ? t.deleteKey : k}
            className={`min-h-16 rounded-3xl border-2 border-b-[6px] text-3xl font-extrabold transition active:translate-y-1 active:border-b-2 disabled:opacity-50 ${
              k === "back"
                ? "border-zinc-300 bg-zinc-100"
                : "border-blue-300 bg-white text-blue-950"
            } ${k === "0" ? "col-start-2" : ""}`}
          >
            {k === "back" ? "⌫" : k}
          </button>
        ))}
      </div>
    </div>
  );
}
