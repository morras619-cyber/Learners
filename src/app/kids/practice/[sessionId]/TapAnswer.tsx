"use client";

/**
 * Answering a hand-written tap question (Stage 25a). Everything is tapping, with big buttons:
 * no dragging (hard on a small phone) and no typing, except one word in "spell it", which has
 * its own letter keyboard so the phone's keyboard (and its suggestions) never opens.
 *
 * The screen only builds the answer ("b", "a,c", "a:1,b:2", the word); the server marks it.
 */
import { useState } from "react";
import { BTN_CHECK, CHOICE, SOFT_SHADOW } from "@/components/kids/ui";
import { useQuestionLook } from "@/components/sketch/QuestionLook";

/**
 * A tap button that can be "chosen" (picked, or part of a pair). CHOICE has its own white
 * background and thin ring, which would hide the chosen look, so these set both themselves.
 */
const TAP =
  "min-h-16 w-full rounded-[20px] p-2 font-extrabold text-[#1b2540] transition active:translate-y-0.5";
const TAP_IDLE = "bg-white ring-1 ring-[#d9d4ec] shadow-[0_4px_0_#d9d4ec]";
const TAP_CHOSEN = "bg-[#d8f3ef] ring-4 ring-[#16756e] shadow-[0_2px_0_#16756e]";
import { Backspace, Check } from "@/components/kids/icons";
import type { TapView } from "@/questions/formats";
import type { Messages } from "@/i18n";

type Props = {
  tap: TapView;
  pending: boolean;
  onSend: (answer: string) => void;
  t: Messages["kids"];
  /** Stage 49a: one-tap choices already tried (greyed out, cannot be tapped). */
  ruledOut?: string[];
  /** Read out for a greyed-out choice ("already tried"). */
  triedLabel?: string;
};

/** One colour (and number) per matched pair, so a child sees which two belong together. */
const PAIR_COLOURS = [
  { card: "bg-[#d8f3ef] ring-4 ring-[#16756e]", badge: "bg-[#16756e]" },
  { card: "bg-[#fde7c8] ring-4 ring-[#b36b00]", badge: "bg-[#b36b00]" },
  { card: "bg-[#e4e0fb] ring-4 ring-[#5b4fc9]", badge: "bg-[#5b4fc9]" },
  { card: "bg-[#fbdde4] ring-4 ring-[#b8304f]", badge: "bg-[#b8304f]" },
  { card: "bg-[#dff1d2] ring-4 ring-[#3b7a1e]", badge: "bg-[#3b7a1e]" },
];

const LETTERS = "abcdefghijklmnopqrstuvwxyz".split("");
/** Letters Afrikaans words need beyond a-z. */
const AFRIKAANS_LETTERS = ["é", "è", "ê", "ë", "î", "ï", "ô", "û"];

function CheckButton({ disabled, label }: { disabled: boolean; label: string }) {
  const look = useQuestionLook();
  return (
    <button
      type="submit"
      disabled={disabled}
      className={look?.check ?? `${BTN_CHECK} disabled:opacity-50`}
    >
      <span
        className={`flex h-9 w-9 items-center justify-center rounded-full bg-white ${look ? "text-[#105b56]" : "text-[#21a03a]"}`}
      >
        <Check className="h-6 w-6" />
      </span>
      {label}
    </button>
  );
}

/** The pairs without the one starting at `left`. */
function without(pairs: Record<string, string>, left: string) {
  const next = { ...pairs };
  delete next[left];
  return next;
}

/** Calm look: a word too long for its card goes on below; ordinary words are never split. */
const LONG_WORDS = "[overflow-wrap:anywhere]";
/** Only in the two narrow columns of a match: a hyphen, and only in a long word. */
const NARROW_WORDS = `${LONG_WORDS} hyphens-auto [hyphenate-limit-chars:10_4_4]`;

const NOTE = "text-center text-lg font-semibold text-zinc-700";

export function TapAnswer({ tap, pending, onSend, t, ruledOut, triedLabel }: Props) {
  switch (tap.format) {
    case "choose_one":
    case "best_explanation":
    case "word_bank":
    case "true_false":
      return (
        <ChooseOne
          tap={tap}
          pending={pending}
          onSend={onSend}
          ruledOut={ruledOut}
          triedLabel={triedLabel}
        />
      );
    case "choose_all":
      return <ChooseAll tap={tap} pending={pending} onSend={onSend} t={t} />;
    case "order":
      return <PutInOrder tap={tap} pending={pending} onSend={onSend} t={t} />;
    case "match":
      return <Match tap={tap} pending={pending} onSend={onSend} t={t} />;
    case "spell":
      return <Spell tap={tap} pending={pending} onSend={onSend} t={t} />;
    case "build_word":
      return <BuildWord tap={tap} pending={pending} onSend={onSend} t={t} />;
  }
}

/**
 * An option's face: its words, or (Grades 1-3) a big picture with or without its word. A
 * hidden word is still the button's name, so a screen reader says it.
 */
function Face({ o, showWords }: { o: TapView["options"][number]; showWords?: boolean }) {
  if (!o.emoji) return <>{o.text}</>;
  return (
    <span className="flex flex-col items-center gap-1">
      <span aria-hidden className="text-6xl leading-none">
        {o.emoji}
      </span>
      {showWords === false ? <span className="sr-only">{o.text}</span> : <span>{o.text}</span>}
    </span>
  );
}

/** One tap answers: choose one, best explanation, word bank, true or false. */
function ChooseOne({ tap, pending, onSend, ruledOut = [], triedLabel = "" }: Omit<Props, "t">) {
  const look = useQuestionLook();
  const twoShort = tap.format === "true_false";
  const pictures = tap.options.some((o) => o.emoji);
  // Calm: sentences start at the left, as in a book; short words stay in the middle.
  const sentences = look && !pictures && tap.options.some((o) => o.text.length > 28);
  // Grades 1 to 3: two pictures in a row, big enough to tap and to see.
  const two = twoShort || (pictures && look?.grades === "young");
  const cols = two ? "grid-cols-2" : pictures ? "grid-cols-3" : "grid-cols-1";
  return (
    <div className={`grid w-full gap-3 ${cols}`} data-testid="choices">
      {tap.options.map((o) => {
        const tried = ruledOut.includes(o.key);
        return (
          <button
            key={o.key}
            type="button"
            disabled={pending || tried}
            data-tried={tried || undefined}
            onClick={() => onSend(o.key)}
            className={`${look?.choice ?? CHOICE} px-4 ${twoShort ? "text-3xl" : pictures ? "py-3 text-2xl" : "text-xl"} ${sentences ? "text-left" : ""} ${tried ? "line-through opacity-40" : ""}`}
          >
            <Face o={o} showWords={tap.showWords} />
            {tried && <span className="sr-only"> ({triedLabel})</span>}
          </button>
        );
      })}
    </div>
  );
}

function ChooseAll({ tap, pending, onSend, t }: Props) {
  const look = useQuestionLook();
  const words = look ? LONG_WORDS : "";
  const two = look?.grades === "young" && tap.options.some((o) => o.emoji);
  const [picked, setPicked] = useState<string[]>([]);
  const toggle = (k: string) =>
    setPicked((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k]));
  return (
    <form
      className="flex w-full flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        onSend(picked.join(","));
      }}
    >
      <p className={NOTE}>{t.tapAll}</p>
      <div
        className={`grid w-full gap-3 ${two ? "grid-cols-2" : "grid-cols-1"}`}
        data-testid="choices"
      >
        {tap.options.map((o) => {
          const on = picked.includes(o.key);
          return (
            <button
              key={o.key}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(o.key)}
              className={`${TAP} flex items-center gap-3 ${two ? "px-2 text-lg" : "px-4 text-left text-xl"} ${words} ${
                on ? TAP_CHOSEN : TAP_IDLE
              }`}
            >
              <span
                aria-hidden
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ring-2 ${
                  on ? "bg-[#16756e] text-white ring-[#16756e]" : "bg-white ring-[#b9b3d4]"
                }`}
              >
                {on && <Check className="h-5 w-5" />}
              </span>
              <Face o={o} showWords={tap.showWords} />
            </button>
          );
        })}
      </div>
      <CheckButton disabled={pending || picked.length === 0} label={t.checkAnswer} />
    </form>
  );
}

function PutInOrder({ tap, pending, onSend, t }: Props) {
  const look = useQuestionLook();
  const [order, setOrder] = useState<string[]>([]);
  const text = (k: string) => tap.options.find((o) => o.key === k)?.text ?? k;
  const left = tap.options.filter((o) => !order.includes(o.key));
  return (
    <form
      className="flex w-full flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        onSend(order.join(","));
      }}
    >
      <p className={NOTE}>{t.tapInOrder}</p>
      <ol
        aria-label={t.yourOrder}
        data-testid="your-order"
        className={`flex w-full flex-col gap-2 rounded-[22px] bg-white p-3 ring-1 ring-[#d9d4ec] ${SOFT_SHADOW}`}
      >
        {/* Calm: only the next empty place, not a list of empty boxes. */}
        {(look ? tap.options.slice(0, order.length + 1) : tap.options).map((_, i) => {
          const k = order[i];
          return (
            <li key={i} className="flex items-center gap-3">
              <span
                aria-hidden
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e4e0fb] text-xl font-extrabold text-[#2d2670]"
              >
                {i + 1}
              </span>
              {k ? (
                <button
                  type="button"
                  onClick={() => setOrder((o) => o.filter((x) => x !== k))}
                  className={`min-h-12 flex-1 rounded-[16px] bg-[#d8f3ef] px-3 text-left text-xl font-bold text-[#1b2540] ring-2 ring-[#16756e] ${look ? LONG_WORDS : ""}`}
                >
                  {text(k)}
                </button>
              ) : (
                <span className="min-h-12 flex-1 rounded-[16px] border-2 border-dashed border-[#d9d4ec]" />
              )}
            </li>
          );
        })}
      </ol>
      {left.length > 0 && (
        <div className="grid w-full grid-cols-1 gap-3" data-testid="choices">
          {left.map((o) => (
            <button
              key={o.key}
              type="button"
              onClick={() => setOrder((x) => [...x, o.key])}
              className={look ? `${look.choice} text-left text-xl` : `${CHOICE} px-4 text-xl`}
            >
              {o.text}
            </button>
          ))}
        </div>
      )}
      {order.length > 0 && left.length > 0 && (
        <button
          type="button"
          onClick={() => setOrder([])}
          className="min-h-12 text-lg font-bold text-[#2d2670] underline"
        >
          {t.startAgain}
        </button>
      )}
      <CheckButton disabled={pending || left.length > 0} label={t.checkAnswer} />
    </form>
  );
}

function Match({ tap, pending, onSend, t }: Props) {
  const [pairs, setPairs] = useState<Record<string, string>>({});
  const [chosen, setChosen] = useState<string | null>(null);
  const targets = tap.targets ?? [];
  const words = useQuestionLook() ? NARROW_WORDS : "";
  const pairNumber = (left: string) => Object.keys(pairs).indexOf(left);
  const leftOf = (right: string) => Object.keys(pairs).find((l) => pairs[l] === right);
  const done = tap.options.every((o) => pairs[o.key]);

  function tapLeft(k: string) {
    if (pairs[k]) {
      // Tapping a matched item undoes that pair.
      setPairs((p) => without(p, k));
    }
    setChosen(k);
  }
  function tapRight(r: string) {
    const holder = leftOf(r);
    if (!chosen) {
      if (holder) setPairs((p) => without(p, holder));
      return;
    }
    setPairs((p) => {
      const next = { ...p };
      if (holder) delete next[holder];
      next[chosen] = r;
      return next;
    });
    setChosen(null);
  }
  const look = (n: number, chosenNow: boolean) =>
    n >= 0 ? PAIR_COLOURS[n % PAIR_COLOURS.length].card : chosenNow ? TAP_CHOSEN : TAP_IDLE;
  const badge = (n: number) =>
    n >= 0 && (
      <span
        aria-hidden
        className={`absolute -top-2 -left-2 flex h-8 w-8 items-center justify-center rounded-full text-lg font-extrabold text-white ${
          PAIR_COLOURS[n % PAIR_COLOURS.length].badge
        }`}
      >
        {n + 1}
      </span>
    );

  return (
    <form
      className="flex w-full flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        onSend(
          Object.entries(pairs)
            .map(([l, r]) => `${l}:${r}`)
            .join(","),
        );
      }}
    >
      <p className={NOTE}>{t.tapToMatch}</p>
      <div className="grid w-full grid-cols-2 gap-3" data-testid="match">
        <div className="flex flex-col gap-3">
          {tap.options.map((o) => {
            const n = pairNumber(o.key);
            return (
              <button
                key={o.key}
                type="button"
                aria-pressed={chosen === o.key || n >= 0}
                onClick={() => tapLeft(o.key)}
                className={`${TAP} relative px-2 text-lg ${words} ${look(n, chosen === o.key)}`}
              >
                {badge(n)}
                {n >= 0 && <span className="sr-only">{n + 1}: </span>}
                {o.text}
              </button>
            );
          })}
        </div>
        <div className="flex flex-col gap-3">
          {targets.map((o) => {
            const holder = leftOf(o.key);
            const n = holder ? pairNumber(holder) : -1;
            return (
              <button
                key={o.key}
                type="button"
                aria-pressed={n >= 0}
                onClick={() => tapRight(o.key)}
                className={`${TAP} relative px-2 text-lg ${words} ${look(n, false)}`}
              >
                {badge(n)}
                {n >= 0 && <span className="sr-only">{n + 1}: </span>}
                {o.text}
              </button>
            );
          })}
        </div>
      </div>
      {Object.keys(pairs).length > 0 && (
        <button
          type="button"
          onClick={() => {
            setPairs({});
            setChosen(null);
          }}
          className="min-h-12 text-lg font-bold text-[#2d2670] underline"
        >
          {t.startAgain}
        </button>
      )}
      <CheckButton disabled={pending || !done} label={t.checkAnswer} />
    </form>
  );
}

function Spell({ tap, pending, onSend, t }: Props) {
  // Calm: on a very narrow phone one key less in a row, so every key is still 48px wide.
  const look = useQuestionLook();
  const [word, setWord] = useState("");
  const keys = tap.wordLanguage === "af" ? [...LETTERS, ...AFRIKAANS_LETTERS] : LETTERS;
  return (
    <form
      className="flex w-full flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        onSend(word);
      }}
    >
      <p className={NOTE}>{t.spellIt}</p>
      <output
        data-testid="spelled"
        aria-label={t.yourAnswer}
        lang={tap.wordLanguage}
        className="ring-brand-teal flex min-h-16 w-full items-center justify-center rounded-[20px] bg-white text-4xl font-extrabold tracking-wide ring-4"
      >
        {word || <span className="text-zinc-300">?</span>}
      </output>
      <div
        role="group"
        aria-label={t.letters}
        lang={tap.wordLanguage}
        className={`grid w-full gap-2 ${look ? "grid-cols-5 min-[360px]:grid-cols-6" : "grid-cols-6"}`}
        data-testid="letters"
      >
        {keys.map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setWord((w) => (w.length < 20 ? w + k : w))}
            className="flex min-h-12 items-center justify-center rounded-[14px] bg-white text-2xl font-extrabold text-[#1b2540] shadow-[0_3px_0_#d9d4ec] ring-1 ring-[#d9d4ec] active:translate-y-0.5"
          >
            {k}
          </button>
        ))}
        <button
          type="button"
          aria-label={t.deleteKey}
          onClick={() => setWord((w) => w.slice(0, -1))}
          className="col-span-2 flex min-h-12 items-center justify-center rounded-[14px] bg-[#f3f1fb] shadow-[0_3px_0_#d9d4ec] ring-1 ring-[#d9d4ec]"
        >
          <Backspace className="h-7 w-7" />
        </button>
      </div>
      <CheckButton disabled={pending || word === ""} label={t.checkAnswer} />
    </form>
  );
}

/**
 * Make the word (Grades 1-3): tap the letter tiles in order. A tapped tile goes into the word
 * and greys out; the back key takes the last one off. Two tiles with the same letter are both
 * fine: the server marks the word they make.
 */
function BuildWord({ tap, pending, onSend, t }: Props) {
  const [used, setUsed] = useState<string[]>([]);
  const text = (k: string) => tap.options.find((o) => o.key === k)?.text ?? "";
  return (
    <form
      className="flex w-full flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        onSend(used.join(","));
      }}
    >
      <p className={NOTE}>{t.makeWord}</p>
      <output
        data-testid="built"
        aria-label={t.yourAnswer}
        className="ring-brand-teal flex min-h-20 w-full items-center justify-center rounded-[20px] bg-white text-5xl font-extrabold tracking-widest ring-4"
      >
        {used.length ? used.map(text).join("") : <span className="text-zinc-300">?</span>}
      </output>
      <div
        role="group"
        aria-label={t.letters}
        className="flex w-full flex-wrap justify-center gap-3"
        data-testid="tiles"
      >
        {tap.options.map((o) => {
          const gone = used.includes(o.key);
          return (
            <button
              key={o.key}
              type="button"
              disabled={gone}
              onClick={() => setUsed((u) => [...u, o.key])}
              className="flex min-h-16 min-w-16 items-center justify-center rounded-[18px] bg-white px-3 text-4xl font-extrabold text-[#1b2540] shadow-[0_4px_0_#d9d4ec] ring-1 ring-[#d9d4ec] active:translate-y-0.5 disabled:opacity-30"
            >
              {o.text}
            </button>
          );
        })}
        <button
          type="button"
          aria-label={t.deleteKey}
          disabled={used.length === 0}
          onClick={() => setUsed((u) => u.slice(0, -1))}
          className="flex min-h-16 min-w-16 items-center justify-center rounded-[18px] bg-[#f3f1fb] shadow-[0_4px_0_#d9d4ec] ring-1 ring-[#d9d4ec] disabled:opacity-40"
        >
          <Backspace className="h-8 w-8" />
        </button>
      </div>
      <CheckButton disabled={pending || used.length === 0} label={t.checkAnswer} />
    </form>
  );
}
