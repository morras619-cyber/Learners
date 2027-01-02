"use client";

/**
 * The answers of one test, a card at a time (founder, FD-0143): the parent swipes sideways, taps a
 * number, or uses the arrows. The cards are the server's; the swiping is the browser's own
 * (scroll-snap), so without JavaScript the row still swipes and the numbers still open their card.
 * This part only keeps the place, the height and the tab order, and the ticks not yet saved.
 */
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { Icon } from "@/app/account/dashboard/[childId]/Icon";
import { ResultIcon } from "@/components/parent/ResultMark";
import type { AnswerState } from "@/exams/answer-state";

export type DeckItem = {
  n: number;
  state: AnswerState;
  /** "Question 3 of 20", and the same with its word. */
  position: string;
  label: string;
  /** Not reached by the child: it has a number, and no card. */
  card: boolean;
  missed: boolean;
};
type Words = Record<"glance" | "previous" | "next" | "cards" | "filter" | "all" | "missed", string>;

/** Ticks a parent made and has not saved, by test and question, while the browser is open. */
const unsaved = new Map<string, string[]>();
const boxes = (form: Element) => [
  ...form.querySelectorAll<HTMLInputElement>('input[type="checkbox"]'),
];
const cardOf = (n: number) => document.getElementById(`answer-${n}`);

export function AnswerDeck({
  testId,
  items,
  start,
  onlyMissed,
  links,
  words,
  children,
}: {
  testId: string;
  items: DeckItem[];
  /** The card to open at; null: the first one. */
  start: number | null;
  onlyMissed: boolean;
  /** The two choices as plain links; null where there is nothing to choose. */
  links: { all: string; missed: string } | null;
  words: Words;
  children: ReactNode;
}) {
  const cards = items.filter((x) => x.card);
  const first = (only: boolean) => cards.find((x) => !only || x.missed)?.n ?? 1;
  const [ready, setReady] = useState(false);
  const [missed, setMissed] = useState(onlyMissed);
  const [current, setCurrent] = useState(start ?? first(onlyMissed));
  const [said, setSaid] = useState("");
  const track = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLOListElement>(null);
  const top = useRef<HTMLDivElement>(null);
  /** Where a button or number is taking us: the cards passed on the way are not "here". */
  const going = useRef<number | null>(null);

  const shown = cards.filter((x) => !missed || x.missed);
  const at = shown.findIndex((x) => x.n === current);

  /** How far the row is scrolled when this card stands in its place. */
  const placeOf = useCallback((card: HTMLElement) => {
    const row = track.current!;
    const left = card.offsetLeft - row.offsetLeft;
    const middle = getComputedStyle(card).scrollSnapAlign.includes("center");
    return Math.min(
      middle ? left - (row.clientWidth - card.offsetWidth) / 2 : left,
      row.scrollWidth - row.clientWidth,
    );
  }, []);

  const arrive = useCallback((n: number, label: string) => {
    setCurrent(n);
    setSaid(label);
    // Past the top of the cards (after a long one): back to where this one starts.
    const box = top.current!;
    if (box.getBoundingClientRect().top < 0) box.scrollIntoView({ block: "start" });
  }, []);

  const go = useCallback(
    (n: number, smooth = true) => {
      const card = cardOf(n);
      const item = items.find((x) => x.n === n);
      if (!card || !item || !track.current) return;
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const left = placeOf(card);
      going.current = Math.abs(track.current.scrollLeft - left) > 2 ? n : null;
      track.current.scrollTo({ left, behavior: smooth && !still ? "smooth" : "instant" });
      arrive(n, item.label);
    },
    [items, placeOf, arrive],
  );

  // The browser's own swipe: once the row rests, the card in its place is the one we are at.
  useEffect(() => {
    const row = track.current!;
    let timer: ReturnType<typeof setTimeout>;
    const rest = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const aimed = going.current;
        going.current = null;
        if (aimed !== null) return;
        const near = items
          .filter((x) => x.card && (!missed || x.missed))
          .map((x) => ({ x, far: Math.abs(placeOf(cardOf(x.n)!) - row.scrollLeft) }))
          .sort((a, b) => a.far - b.far)[0];
        if (near) arrive(near.x.n, near.x.label);
      }, 110);
    };
    row.addEventListener("scroll", rest, { passive: true });
    return () => {
      clearTimeout(timer);
      row.removeEventListener("scroll", rest);
    };
  }, [items, missed, placeOf, arrive]);

  // First show: the card that was asked for, and ticks that were not saved yet.
  useEffect(() => {
    for (const form of track.current!.querySelectorAll("form")) {
      const kept = unsaved.get(`${testId}:${form.closest("li")?.id}`);
      if (kept) for (const box of boxes(form)) box.checked = kept.includes(box.value);
    }
    const hash = Number(/^#answer-(\d+)$/.exec(location.hash)?.[1]);
    const n = start ?? (items.some((x) => x.n === hash && x.card) ? hash : null);
    if (n !== null) {
      const card = cardOf(n);
      if (card) track.current!.scrollTo({ left: placeOf(card), behavior: "instant" });
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- known only in the browser
    if (n !== null) setCurrent(n);
    setReady(true);
    // Only when the page opens: later changes are the parent's own.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // A link to an answer anywhere on the page ("To check") opens its card here.
  useEffect(() => {
    const open = (e: globalThis.MouseEvent) => {
      const link = (e.target as Element).closest?.('a[href^="#answer-"]');
      const n = Number(link?.getAttribute("href")?.slice(8));
      const item = items.find((x) => x.n === n && x.card);
      if (!item || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      if (missed && !item.missed) setMissed(false);
      // After the cards that were hidden are back.
      requestAnimationFrame(() => {
        go(n);
        if (!top.current!.contains(link!)) {
          top.current!.scrollIntoView({ block: "start" });
          track.current!.focus({ preventScroll: true });
        }
      });
    };
    document.addEventListener("click", open);
    return () => document.removeEventListener("click", open);
  }, [items, missed, go]);

  // Only the card in view can be reached with Tab; the row is as high as that card.
  useEffect(() => {
    if (!ready) return;
    const row = track.current!;
    const card = cardOf(current);
    for (const el of row.querySelectorAll<HTMLElement>('li[id^="answer-"]')) {
      el.hidden = missed && !["wrong", "partly"].includes(el.dataset.state ?? "");
      if (el !== card && el.contains(document.activeElement)) row.focus({ preventScroll: true });
      el.inert = el !== card;
    }
    const number = strip.current?.querySelector<HTMLElement>('[aria-current="true"]');
    if (number && strip.current)
      strip.current.scrollTo({
        left: number.offsetLeft - strip.current.offsetLeft - strip.current.clientWidth / 2 + 24,
        behavior: "instant",
      });
    if (!card) return;
    const fit = () => {
      row.style.height = `${card.offsetHeight + 28}px`;
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(card);
    return () => watch.disconnect();
  }, [ready, current, missed, items]);

  // A turned phone or another window size: the same card stays in its place.
  useEffect(() => {
    const keep = () => {
      const card = cardOf(current);
      if (card) track.current?.scrollTo({ left: placeOf(card), behavior: "instant" });
    };
    addEventListener("resize", keep);
    return () => removeEventListener("resize", keep);
  }, [current, placeOf]);

  const step = (by: 1 | -1) => shown[at + by] && go(shown[at + by].n);
  const keys = (e: KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    step(e.key === "ArrowRight" ? 1 : -1);
  };
  const choose = (e: MouseEvent, only: boolean) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    setMissed(only);
    const keep = cards.find((x) => x.n === current && (!only || x.missed))?.n ?? first(only);
    requestAnimationFrame(() => requestAnimationFrame(() => go(keep, false)));
  };
  const arrow = (by: 1 | -1, place: string) => (
    <button
      type="button"
      aria-label={by === 1 ? words.next : words.previous}
      // Not "disabled": the focus would fall off the button at the last card.
      aria-disabled={!shown[at + by]}
      onClick={() => step(by)}
      className={`text-brand-teal place-items-center rounded-full bg-white shadow-[0_2px_10px_-2px_rgba(11,63,59,0.3)] hover:bg-[#f2f7f5] aria-disabled:cursor-default aria-disabled:opacity-35 ${place} ${ready ? "" : "invisible"}`}
    >
      <Icon name={by === 1 ? "chevron-right" : "chevron-left"} size={26} />
    </button>
  );

  return (
    <div ref={top} className="flex scroll-mt-2 flex-col" onKeyDown={keys} data-testid="deck">
      {links && (
        <nav aria-label={words.filter} className="mb-2 flex">
          <span className="flex max-w-full flex-wrap gap-1 rounded-2xl bg-[#dfe9e7] p-1">
            {([false, true] as const).map((only) => (
              <a
                key={String(only)}
                href={only ? links.missed : links.all}
                aria-current={missed === only ? "true" : undefined}
                onClick={(e) => choose(e, only)}
                className={`flex min-h-12 items-center rounded-xl px-4 text-base font-semibold ${
                  missed === only
                    ? "text-brand-teal-dark bg-white underline decoration-2 underline-offset-4 shadow-sm"
                    : "text-[#35504c]"
                }`}
              >
                {only ? words.missed : words.all}
              </a>
            ))}
          </span>
        </nav>
      )}
      <div className="z-10 bg-[#eff4f3] pt-2 [@media(min-height:560px)]:sticky [@media(min-height:560px)]:top-0">
        <div className="flex min-h-12 items-center justify-between gap-3 md:justify-center">
          {arrow(-1, "grid h-12 w-12 md:hidden")}
          <p className="text-brand-teal-dark text-center text-lg font-bold" data-testid="position">
            {items.find((x) => x.n === current)?.position}
          </p>
          {arrow(1, "grid h-12 w-12 md:hidden")}
        </div>
        <nav aria-label={words.glance} data-testid="glance">
          <ol ref={strip} className="flex overflow-x-auto overscroll-x-contain py-1">
            {items.map((x) => {
              const here = x.n === current;
              const look =
                "flex min-h-14 w-13 flex-col items-center justify-center gap-0.5 rounded-xl text-sm md:w-12";
              return (
                <li
                  key={x.n}
                  hidden={missed && !x.missed}
                  className="relative shrink-0 first:ml-auto last:mr-auto"
                >
                  {x.card ? (
                    <a
                      href={`#answer-${x.n}`}
                      aria-current={here ? "true" : undefined}
                      className={`${look} -outline-offset-2 ${here ? "text-brand-teal-dark bg-white font-extrabold shadow-[inset_0_0_0_2px_#105b56]" : "font-semibold text-zinc-700 hover:bg-white"}`}
                    >
                      <span className="sr-only">{x.label}</span>
                      <ResultIcon state={x.state} size={26} />
                      <span aria-hidden="true">{x.n}</span>
                    </a>
                  ) : (
                    <span className={`${look} font-semibold text-zinc-600`}>
                      <span className="sr-only">{x.label}</span>
                      <ResultIcon state={x.state} size={26} />
                      <span aria-hidden="true">{x.n}</span>
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      </div>
      <div className="md:grid md:grid-cols-[3.5rem_minmax(0,1fr)_3.5rem] md:gap-x-6">
        {arrow(-1, "mt-20 hidden h-14 w-14 md:grid")}
        <div className="@container min-w-0">
          <div
            ref={track}
            role="region"
            aria-label={words.cards}
            tabIndex={0}
            data-testid="cards"
            className="snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto overflow-y-hidden overscroll-x-contain rounded-2xl motion-safe:transition-[height] motion-safe:duration-200"
            onChange={(e) => {
              const form = (e.target as Element).closest("form");
              const id = form?.closest("li")?.id;
              if (form && id)
                unsaved.set(
                  `${testId}:${id}`,
                  boxes(form).flatMap((b) => (b.checked ? [b.value] : [])),
                );
            }}
            onSubmit={(e) => unsaved.delete(`${testId}:${(e.target as Element).closest("li")?.id}`)}
          >
            {children}
          </div>
        </div>
        {arrow(1, "mt-20 hidden h-14 w-14 md:grid")}
      </div>
      <p className="sr-only" aria-live="polite" data-testid="said">
        {said}
      </p>
    </div>
  );
}
