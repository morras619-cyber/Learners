"use client";

import { useSyncExternalStore } from "react";
import { messagesFor } from "@/i18n";
import { playRight, setSoundsOn, soundsOn, subscribeSounds } from "./sounds";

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
      className="min-h-12 rounded-2xl border-4 border-zinc-300 px-4 text-lg font-bold"
    >
      {on ? t.soundsOn : t.soundsOff}
    </button>
  );
}
