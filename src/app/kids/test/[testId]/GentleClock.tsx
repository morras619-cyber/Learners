"use client";

import { useEffect, useState } from "react";
import mint from "@/components/kids/mint.module.css";
import { messagesFor } from "@/i18n";

/**
 * Minutes used out of the suggested time. Only a guide: nothing happens when the time is up,
 * the words just say there is no rush.
 */
export function GentleClock({
  startedAt,
  minutes,
  language,
  quiet = false,
}: {
  startedAt: string;
  minutes: number;
  language: string;
  /** Calm look: a small line of words under the question, not a banner above it. */
  quiet?: boolean;
}) {
  const { clock, takeYourTime } = messagesFor(language).test;
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = window.setTimeout(tick, 0);
    const timer = window.setInterval(tick, 30_000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, []);
  if (now === null) return null;
  const used = Math.max(0, Math.floor((now - Date.parse(startedAt)) / 60_000));
  return (
    <p
      data-testid="gentle-clock"
      className={
        quiet
          ? `w-full text-center text-base font-semibold ${mint.soft}`
          : "w-full rounded-[18px] bg-[#f3f1fb] px-4 py-2 text-center text-lg font-bold text-[#2d2670]"
      }
    >
      {used >= minutes ? takeYourTime : clock(used, minutes)}
    </p>
  );
}
