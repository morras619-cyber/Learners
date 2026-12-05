"use client";

import { useSyncExternalStore } from "react";
import { messagesFor } from "@/i18n";
import { playRight, setSoundsOn, soundsOn, subscribeSounds } from "./sounds";

function SpeakerIcon({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden focusable="false">
      <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
      {on ? (
        <path
          d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
      ) : (
        <path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      )}
    </svg>
  );
}

/** Switch the optional sounds on or off (remembered on this phone only; off at first). */
export function SoundToggle({ language }: { language: string }) {
  const t = messagesFor(language).kids;
  const on = useSyncExternalStore(subscribeSounds, soundsOn, () => false);
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => {
        setSoundsOn(!on);
        if (!on) playRight();
      }}
      className={`flex min-h-12 items-center gap-2 rounded-full px-4 text-lg font-bold ring-1 transition active:scale-95 ${
        on ? "bg-brand-teal ring-brand-teal text-white" : "bg-white text-zinc-600 ring-black/10"
      }`}
    >
      <SpeakerIcon on={on} />
      {on ? t.soundsOn : t.soundsOff}
    </button>
  );
}
