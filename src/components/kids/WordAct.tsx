"use client";

/**
 * The one small thing a child does in a word lesson (reusable): try words in a sentence, tap the
 * sentence of a small text that helps, or put cards in order. Every tap gets words back that say
 * why. There is no score and no "wrong": a card that does not fit is only put aside, and a child
 * can tap it again to hear the reason once more.
 */
import { useEffect, useRef, useState } from "react";
import type { Judge } from "@/practice/words/lesson";
import type { CardAct, CardView } from "@/practice/words/open";
import { cardLook } from "./card-look";
import { BulbIcon } from "./icons";

const CARD =
  "min-h-14 rounded-[18px] bg-white px-3 py-2 text-[#1b2540] shadow-[0_4px_0_#d9d4ec] ring-2 ring-[#d9d4ec] transition active:translate-y-0.5";

export function WordAct({
  act,
  onTap,
}: {
  act: CardAct;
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
  const look = (i: number) => cardLook(act.cards[i], tapped.includes(i), i === now);

  if (act.kind === "text")
    return (
      <div className="flex flex-col gap-2 rounded-[24px] bg-white p-3" data-testid="word-act">
        {act.cards.map((c, i) => (
          <button
            key={c.text}
            type="button"
            aria-pressed={tapped.includes(i)}
            onClick={() => tap(i)}
            className={`min-h-12 rounded-[14px] px-3 py-2 text-left text-xl leading-snug font-semibold text-[#1b2540] ring-1 ring-[#d9d4ec] active:bg-yellow-50 ${look(i).classes}`}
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
      : act.cards.length === 3 && longest <= 5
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
            className={`${CARD} ${longest > 14 ? "text-xl leading-snug font-bold" : "text-2xl font-extrabold"} relative ${look(i).classes}`}
          >
            {look(i).sign && (
              <span
                aria-hidden
                data-testid="card-sign"
                className="absolute -top-2 -right-1 flex h-8 w-8 items-center justify-center rounded-full bg-[#1b2540] text-xl leading-none font-black text-white"
              >
                {look(i).sign}
              </span>
            )}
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
  // The tapped card goes away: the next one to choose from gets the focus, never the page.
  const rest = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (placed.length > 0) rest.current?.querySelector("button")?.focus();
  }, [placed.length]);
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
        className={`flex gap-2 rounded-[22px] bg-white p-2 ring-1 ring-black/5 ${short ? "min-h-14 flex-wrap items-center justify-center" : placed.length ? "flex-col gap-1!" : "hidden"}`}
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
      <div
        ref={rest}
        className={short ? "flex flex-wrap justify-center gap-3" : "flex flex-col gap-2"}
      >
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

const clueBox =
  "flex items-center gap-2 rounded-[20px] bg-[#fff8e1] px-3 py-2 text-left text-lg leading-snug font-semibold text-[#5c4300] ring-1 ring-[#ffc83d]";

export function Clue({ text }: { text: string }) {
  return (
    <p data-testid="clue" className={clueBox}>
      <BulbIcon className="h-6 w-6 shrink-0" /> <span>{text}</span>
    </p>
  );
}

/**
 * "Use your clue": the child holds the clue next to one answer at a time and decides. Nothing
 * here knows which answer is right.
 */
export function JudgeAct({
  act,
  onTap,
}: {
  act: Judge;
  onTap: (reply: string, done: boolean) => void;
}) {
  const [at, setAt] = useState(0);
  const [kept, setKept] = useState<number[]>([]);
  const [mine, setMine] = useState<number | null>(null);
  const [pairs, setPairs] = useState<[number, number][]>([]);
  const box = useRef<HTMLDivElement>(null);
  const item = act.items[at];
  const wide =
    "min-h-12 rounded-[16px] bg-white px-3 py-1.5 text-lg leading-snug font-bold text-[#1b2540] shadow-[0_3px_0_#d9d4ec] ring-2 ring-[#d9d4ec]";
  useEffect(() => {
    // The list has changed under the finger: the first of the new one gets the focus.
    if (mine !== null || pairs.length > 0) box.current?.querySelector("button")?.focus();
  }, [mine, pairs.length]);

  if (act.partners) {
    // Fewer partners after each pair, as with real cards. Nothing says whether a pair is right.
    const partners = act.partners;
    const choose = (i: number) => {
      if (mine === null) {
        setMine(i);
        return onTap(act.start!, pairs.length > 0);
      }
      const next: [number, number][] = [...pairs, [mine, i]];
      setPairs(next);
      setMine(null);
      const over = next.length === Math.min(act.items.length, partners.length);
      onTap(over ? act.end!.many! : act.end!.one, true);
    };
    const left = (mine === null ? act.items.map((x) => x.text) : partners)
      .map((text, i) => ({ text, i }))
      .filter(({ i }) => !pairs.some((p) => p[mine === null ? 0 : 1] === i));
    const over = pairs.length === Math.min(act.items.length, partners.length);
    return (
      <div className="flex flex-col gap-2" data-testid="word-act" ref={box}>
        <Clue text={act.clue} />
        {mine !== null && (
          <p className="rounded-[16px] bg-yellow-100 px-3 py-1.5 text-center text-xl font-extrabold text-[#1b2540]">
            {act.items[mine].text}
          </p>
        )}
        {over ? (
          <div
            data-testid="judge-kept"
            className="rounded-[20px] bg-white px-3 py-2 text-lg leading-snug font-bold text-[#1b2540] ring-1 ring-black/5"
          >
            <p>{act.kept}</p>
            <ul className="flex flex-col gap-1">
              {pairs.map(([a, b]) => (
                <li key={a}>
                  {act.items[a].text} – {partners[b]}
                </li>
              ))}
            </ul>
          </div>
        ) : (
          left.map(({ text, i }) => (
            <button
              key={`${mine === null}-${i}`}
              type="button"
              onClick={() => choose(i)}
              className={wide}
            >
              {text}
            </button>
          ))
        )}
      </div>
    );
  }

  const decide = (b: Judge["buttons"][number]) => {
    const now = b.keep ? [...kept, at] : kept;
    const over = at + 1 === act.items.length;
    setKept(now);
    setAt(at + 1);
    const { none, one, many } = act.end!;
    onTap(
      over ? ((now.length === 0 ? none : now.length === 1 ? one : many) ?? one) : b.reply,
      over,
    );
  };
  return (
    <div className="flex flex-col gap-2" data-testid="word-act">
      {act.about && (item || kept.length < 2) && (
        <p className="px-1 text-center text-lg leading-snug font-bold text-[#1b2540]">
          <Gap text={act.about} />
        </p>
      )}
      <Clue text={act.clue} />
      <div aria-live="polite" aria-atomic>
        {item ? (
          <p
            key={at}
            data-testid="judge-item"
            className="tutor-pop rounded-[20px] bg-white px-3 py-3 text-center text-xl leading-snug font-extrabold text-[#1b2540] ring-1 ring-black/5"
          >
            {item.emoji && (
              <span aria-hidden className="block text-5xl leading-tight">
                {item.emoji}
              </span>
            )}
            <span className={item.hideText ? "sr-only" : undefined}>
              <Gap text={item.text} />
            </span>
          </p>
        ) : (
          kept.length > 0 && (
            <div
              data-testid="judge-kept"
              className="rounded-[20px] bg-white px-3 py-3 text-lg leading-snug font-bold text-[#1b2540] ring-1 ring-black/5"
            >
              <p>{act.kept}</p>
              <ul className="flex flex-col gap-1">
                {kept.map((k) => (
                  <li key={k}>
                    <span aria-hidden>{act.items[k].emoji ?? "•"} </span>
                    <span className={act.items[k].hideText ? "sr-only" : undefined}>
                      {act.items[k].text}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )
        )}
      </div>
      {item && (
        <div className="grid grid-cols-3 gap-2">
          {act.buttons.map((b) => (
            <button key={b.text} type="button" onClick={() => decide(b)} className={wide}>
              {b.text}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** "The dogs ___ at the gate": a line to see, and words for a child who listens to the page. */
export function Gap({ text }: { text: string }) {
  const parts = text.split(/_{2,}/);
  return parts.map((part, i) => (
    <span key={i}>
      {i > 0 && (
        <>
          <span aria-hidden>___</span>
          <span className="sr-only">...</span>
        </>
      )}
      {part}
    </span>
  ));
}
