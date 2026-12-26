"use client";

import { useEffect, useRef, useState } from "react";
import { AnimalArt } from "@/components/kids/animals/AnimalArt";
import type { Language } from "@/i18n/languages";
import { childFormWords } from "@/i18n/parent/child-form";
import { AVATARS } from "@/lib/avatars";

/**
 * "Choose your buddy" (founder mock-up, 11 December 2026): the ten buddies on a slider.
 * Swipe, use the arrows or tap a buddy; the one in the middle is the chosen one. Each buddy is a
 * real radio button (name "avatarKey"), so the form sends the choice as before.
 */
const CIRCLES = [
  "bg-brand-yellow/40",
  "bg-brand-lavender/30",
  "bg-brand-mint/30",
  "bg-brand-coral/30",
  "bg-brand-orange/30",
];

export function BuddyPicker({
  initial,
  error,
  language = "en",
}: {
  initial?: string;
  error?: string;
  language?: Language;
}) {
  const t = childFormWords(language);
  const track = useRef<HTMLDivElement>(null);
  const start = AVATARS.some((a) => a.key === initial) ? initial! : AVATARS[0].key;
  const [chosen, setChosen] = useState(start);
  const index = AVATARS.findIndex((a) => a.key === chosen);

  /** Slide buddy i into the middle of the slider. */
  const centre = (i: number, smooth = true) => {
    const t = track.current;
    const slide = t?.children[i] as HTMLElement | undefined;
    if (!t || !slide) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    t.scrollTo({
      left: slide.offsetLeft - (t.clientWidth - slide.clientWidth) / 2,
      behavior: smooth && !reduce ? "smooth" : "auto",
    });
  };

  const choose = (i: number) => {
    const a = AVATARS[Math.max(0, Math.min(AVATARS.length - 1, i))];
    setChosen(a.key);
    centre(AVATARS.indexOf(a));
  };

  // Open on the saved buddy (or the first one).
  useEffect(() => {
    centre(
      AVATARS.findIndex((a) => a.key === start),
      false,
    );
  }, [start]);

  // After a swipe stops, the buddy nearest the middle becomes the chosen one.
  useEffect(() => {
    const t = track.current;
    if (!t) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const settle = () => {
      const middle = t.scrollLeft + t.clientWidth / 2;
      let best = 0;
      let bestGap = Infinity;
      Array.from(t.children).forEach((c, i) => {
        const el = c as HTMLElement;
        const gap = Math.abs(el.offsetLeft + el.clientWidth / 2 - middle);
        if (gap < bestGap) [best, bestGap] = [i, gap];
      });
      setChosen(AVATARS[best].key);
    };
    const onScroll = () => {
      clearTimeout(timer);
      timer = setTimeout(settle, 150);
    };
    t.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearTimeout(timer);
      t.removeEventListener("scroll", onScroll);
    };
  }, []);

  const arrow =
    "absolute top-[38%] z-10 flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-white text-2xl font-bold text-brand-teal shadow-md disabled:opacity-30";

  return (
    // min-w-0: a fieldset otherwise grows to fit the whole slider and widens the page.
    <fieldset className="flex min-w-0 flex-col gap-2">
      <legend className="sr-only">{t.buddy}</legend>
      <div className="overflow-hidden rounded-3xl shadow-sm">
        <div className="bg-brand-teal px-4 pt-4 pb-5 text-center text-white" aria-hidden="true">
          <p className="text-2xl font-extrabold">{t.buddy}</p>
          <p className="text-sm">{t.buddyHint}</p>
        </div>
        <div className="bg-brand-cream relative overflow-hidden py-4">
          <button
            type="button"
            className={`${arrow} left-2`}
            onClick={() => choose(index - 1)}
            disabled={index === 0}
            aria-label={t.previous}
          >
            ‹
          </button>
          <button
            type="button"
            className={`${arrow} right-2`}
            onClick={() => choose(index + 1)}
            disabled={index === AVATARS.length - 1}
            aria-label={t.next}
          >
            ›
          </button>
          <div
            ref={track}
            className="relative flex snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto px-[calc(50%-5.75rem)]"
          >
            {AVATARS.map((a, i) => {
              const on = a.key === chosen;
              const label = t.buddies[a.key] ?? a.label;
              return (
                <label
                  key={a.key}
                  data-chosen={on || undefined}
                  className="flex w-[11.5rem] shrink-0 cursor-pointer snap-center flex-col items-center gap-2"
                >
                  <input
                    type="radio"
                    name="avatarKey"
                    value={a.key}
                    checked={on}
                    onChange={() => choose(i)}
                    className="peer sr-only"
                    aria-label={label}
                  />
                  <span
                    className={`flex size-40 items-end justify-center rounded-full ${CIRCLES[i % CIRCLES.length]} transition-[opacity,transform] duration-300 motion-reduce:transition-none ${on ? "" : "scale-[0.8] opacity-60"} peer-focus-visible:outline-4 peer-focus-visible:outline-blue-700`}
                  >
                    <AnimalArt animal={a.key} px={150} />
                  </span>
                  <span
                    className={`text-brand-teal-dark rounded-full border-2 px-5 py-1 text-lg font-extrabold ${
                      on ? "border-brand-yellow bg-white" : "border-transparent"
                    }`}
                  >
                    {label}
                    {on && <span aria-hidden="true"> ✓</span>}
                  </span>
                </label>
              );
            })}
          </div>
          <div className="mt-3 flex justify-center gap-2" aria-hidden="true">
            {AVATARS.map((a) => (
              <span
                key={a.key}
                className={`size-2.5 rounded-full ${a.key === chosen ? "bg-brand-orange" : "bg-brand-lavender/40"}`}
              />
            ))}
          </div>
        </div>
      </div>
      <p className="text-sm text-zinc-600">{t.buddyHow(AVATARS.length)}</p>
      {error ? (
        <p className="text-sm font-semibold text-red-800">{t.errors[error] ?? error}</p>
      ) : null}
    </fieldset>
  );
}
