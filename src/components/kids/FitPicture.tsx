"use client";

/**
 * The picture of a lesson step gets the room that is left on the phone, never more: the words, the
 * answers and the buttons stay in sight without scrolling. A picture that is too big is made
 * smaller; places to tap inside it (`--tap`) stay at least 48 px on the screen.
 */
import { useLayoutEffect, useRef, type ReactNode } from "react";

/** Below this the numbers would be too small to read; then the lesson may scroll after all. */
const LEAST = 0.45;

export function FitPicture({
  children,
  words = false,
}: {
  children: ReactNode;
  /** The child's own question, to read: with larger text the board grows, the words never shrink. */
  words?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const [room, pic] = [box.current, inner.current];
    if (!room || !pic || typeof ResizeObserver === "undefined") return;
    let now = 1;
    const fit = () => {
      const board = room.parentElement!;
      board.style.minHeight = "";
      const [w, h] = [pic.scrollWidth, pic.offsetHeight];
      if (!w || !h) return;
      const large = words && parseFloat(getComputedStyle(document.documentElement).fontSize) > 16;
      const high = large ? 1 : room.clientHeight / h;
      const next = Math.max(LEAST, Math.min(1, room.clientWidth / w, high));
      const around = board.clientHeight - room.clientHeight;
      if (words && h * next > room.clientHeight + 1)
        board.style.minHeight = `${h * next + around}px`;
      if (Math.abs(next - now) < 0.005) return;
      now = next;
      pic.style.setProperty("--fit", String(next));
      pic.style.setProperty("--tap", `${48 / next}px`);
      pic.style.transform = next < 1 ? `scale(${next})` : "";
    };
    fit();
    const seen = new ResizeObserver(fit);
    seen.observe(room);
    seen.observe(pic);
    return () => seen.disconnect();
  }, [words]);
  return (
    <div ref={box} className="absolute inset-x-1.5 inset-y-2 flex items-center justify-center">
      <div
        ref={inner}
        data-fit
        className="flex min-h-full w-full shrink-0 items-center justify-center"
      >
        {children}
      </div>
    </div>
  );
}
