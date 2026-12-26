"use client";

/**
 * The one small thing a child does in a word lesson (reusable): try words in a sentence, tap the
 * sentence of a small text that helps, or put cards in order. Every tap gets words back that say
 * why. There is no score and no "wrong": a card that does not fit is only put aside, and a child
 * can tap it again to hear the reason once more.
 */
import { useState } from "react";
import type { CardView, StepView } from "@/practice/words/open";

const CARD =
  "min-h-14 rounded-[18px] bg-white px-3 py-2 text-[#1b2540] shadow-[0_4px_0_#d9d4ec] ring-2 ring-[#d9d4ec] transition active:translate-y-0.5";
const FITS = "bg-yellow-100! ring-4! ring-brand-teal!";
const ASIDE = "opacity-60 ring-dashed";

export function WordAct({
  act,
  onTap,
}: {
  act: NonNullable<StepView["act"]>;
  /** What to say, and whether the child has now found what fits (or finished the order). */
  onTap: (reply: string, done: boolean) => void;
}) {
  const [tapped, setTapped] = useState<number[]>([]);
  const [now, setNow] = useState<number | null>(null);
  if (act.kind === "order") return <InOrder cards={act.cards} onTap={onTap} />;

  const tap = (i: number) => {
    setNow(i);
    setTapped((t) => (t.includes(i) ? t : [...t, i]));
    onTap(act.cards[i].reply, act.cards[i].fits);
  };
  const look = (i: number) =>
    tapped.includes(i) ? (act.cards[i].fits ? FITS : i === now ? "" : ASIDE) : "";

  if (act.kind === "text")
    return (
      <div className="flex flex-col gap-2 rounded-[24px] bg-white p-3" data-testid="word-act">
        {act.cards.map((c, i) => (
          <button
            key={c.text}
            type="button"
            aria-pressed={tapped.includes(i)}
            onClick={() => tap(i)}
            className={`min-h-12 rounded-[14px] px-3 py-2 text-left text-xl leading-snug font-semibold text-[#1b2540] ring-1 ring-[#d9d4ec] active:bg-yellow-50 ${look(i)}`}
          >
            {c.text}
          </button>
        ))}
      </div>
    );

  const [before, after] = act.frame?.split("___") ?? [];
  const longest = Math.max(...act.cards.map((c) => c.text.length));
  const columns =
    longest > 14
      ? "grid-cols-1"
      : act.cards.length === 3 && longest <= 6
        ? "grid-cols-3"
        : "grid-cols-2";
  return (
    <div className="flex flex-col gap-2" data-testid="word-act">
      {act.frame && (
        <p
          data-testid="word-frame"
          className="rounded-[24px] bg-white px-4 py-2 text-center text-2xl leading-normal font-extrabold text-[#1b2540] ring-1 ring-black/5"
        >
          {before}
          <span
            className={`border-brand-teal inline-block min-w-16 border-b-4 px-1 ${now === null ? "" : "tutor-pop rounded-lg bg-yellow-200"}`}
            key={now}
          >
            {now === null ? <span className="sr-only">...</span> : act.cards[now].text}
            {now === null && <span aria-hidden>&nbsp;</span>}
          </span>
          {/* The full stop never stands alone on a line. */}
          {/^[.,!?]/.test(after) && "\u2060"}
          {after}
        </p>
      )}
      <div className={`grid ${longest > 14 ? "gap-2" : "gap-3"} ${columns}`}>
        {act.cards.map((c, i) => (
          <button
            key={c.text}
            type="button"
            aria-pressed={tapped.includes(i)}
            onClick={() => tap(i)}
            className={`${CARD} ${longest > 14 ? "text-xl leading-snug font-bold" : "text-2xl font-extrabold"} ${look(i)}`}
          >
            {c.emoji && (
              <span aria-hidden className="block text-5xl leading-tight">
                {c.emoji}
              </span>
            )}
            {c.text}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Cards one after the other. A card tapped too soon stays, and Wraggies says what comes first. */
function InOrder({
  cards,
  onTap,
}: {
  cards: CardView[];
  onTap: (reply: string, done: boolean) => void;
}) {
  const [placed, setPlaced] = useState<CardView[]>([]);
  const turns = cards.filter((c) => c.place !== null).length;
  const short = cards.every((c) => c.text.length <= 9);
  const tap = (c: CardView) => {
    const next = cards.find((x) => x.place === placed.length);
    // Two tiles with the same letter: either will do.
    if (next && c.place !== null && c.text === next.text) {
      setPlaced([...placed, next]);
      onTap(next.reply, placed.length + 1 === turns);
    } else onTap((c.fits && c.early) || c.reply, false);
  };
  const left = cards.filter((c) => !placed.includes(c));
  return (
    <div className="flex flex-col gap-2" data-testid="word-act">
      <ol
        data-testid="word-placed"
        className={`flex min-h-14 gap-2 rounded-[22px] bg-white p-2 ring-1 ring-black/5 ${short ? "flex-wrap items-center justify-center" : "flex-col"}`}
      >
        {placed.map((c, i) => (
          <li
            key={i}
            className={`tutor-pop rounded-[12px] bg-yellow-100 px-2 py-1 text-[#1b2540] ${short ? "text-2xl font-extrabold" : "text-left text-lg leading-snug font-bold"}`}
          >
            {!short && <span aria-hidden>{i + 1}. </span>}
            {c.text}
          </li>
        ))}
      </ol>
      <div className={short ? "flex flex-wrap justify-center gap-3" : "flex flex-col gap-2"}>
        {left.map((c, i) => (
          <button
            key={`${c.text}-${i}`}
            type="button"
            onClick={() => tap(c)}
            className={`${CARD} ${short ? "min-w-16 text-2xl font-extrabold" : "min-h-12! py-1.5! text-left text-lg leading-snug font-bold"}`}
          >
            {c.text}
          </button>
        ))}
      </div>
    </div>
  );
}
