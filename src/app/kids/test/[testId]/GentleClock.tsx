"use client";

import { useEffect, useState } from "react";

/**
 * Minutes used out of the suggested time. Only a guide: nothing happens when the time is up,
 * the words just say there is no rush.
 */
export function GentleClock({
  startedAt,
  minutes,
  clock,
  takeYourTime,
}: {
  startedAt: string;
  minutes: number;
  clock: (used: number, of: number) => string;
  takeYourTime: string;
}) {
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
    <p className="w-full rounded-[18px] bg-[#f3f1fb] px-4 py-2 text-center text-lg font-bold text-[#2d2670]">
      {used >= minutes ? takeYourTime : clock(used, minutes)}
    </p>
  );
}
