"use client";
/**
 * The looks of the parts around a question and in the lesson windows, in one place: the look
 * before the intelligent homepage switch (OLD) and Soft Mint (MINT, FD-0133), which is used
 * inside <CalmSketchLook>. Looks only, never a size, a word or what a part does.
 */
import { useQuestionLook } from "@/components/sketch/QuestionLook";
import sk from "@/components/sketch/sketch.module.css";
import css from "./mint.module.css";
import { BTN_DONE, BTN_PRIMARY, BTN_QUIET, SOFT_SHADOW } from "./ui";

const NAVY = "text-[#1b2540]";
const LILAC_BUTTON =
  "flex min-h-12 items-center gap-2 rounded-full bg-[#e4e0fb] px-4 text-xl font-extrabold text-[#2d2670] ring-2 ring-[#8b80e8]/60 transition active:scale-95 disabled:opacity-60";
const KEY_RING = "ring-1 ring-[#d9d4ec]";
const ROUND_CLOSE = "rounded-full bg-white/10 ring-1 ring-white/30 active:bg-white/20";
const MAIN = `${css.main} min-h-16 w-full gap-2 px-4 text-2xl`;
const QUIET = `${css.quiet} min-h-14 w-full gap-2 px-3 text-xl`;

const OLD = {
  mint: false,
  words: NAVY,
  soft: "text-zinc-700",
  /** Beside the shared main button: in the middle of a wide screen. */
  act: "",
  // ---- Around the question
  passage: `rounded-[20px] bg-white ${NAVY} ${KEY_RING}`,
  picture: `rounded-[24px] bg-white ${KEY_RING}`,
  /** "Show me how" inside a tip. */
  lessonButton: `mx-auto mt-3 ${LILAC_BUTTON}`,
  hint: "rounded-[20px] bg-[#fff8e1] text-[#5c4300] ring-1 ring-[#ffc83d]",
  again: "rounded-[22px] bg-[#fff8e1] text-[#5c4300] ring-2 ring-[#ffc83d]",
  firstMove: "rounded-[20px] bg-[#fff8e1] text-[#5c4300]",
  hintOpen: "rounded-[22px] bg-[#efedfd] text-[#3d3480] ring-1 ring-[#8b80e8]/40",
  mixUp: "rounded-2xl bg-[#fff1d6]",
  link: "rounded-full text-[#2d2670] underline underline-offset-4",
  startAgain: "text-[#2d2670] underline",
  // ---- After an answer
  result: (right: boolean) =>
    `rounded-[24px] bg-white text-zinc-900 ring-2 ${SOFT_SHADOW} ${right ? "ring-green-500" : "ring-brand-coral"}`,
  sign: (right: boolean) => `rounded-full text-white ${right ? "bg-green-500" : "bg-brand-coral"}`,
  levelUp: "rounded-[22px] bg-[#efedfd] text-[#2d2670] ring-1 ring-[#8b80e8]/40",
  saved: `rounded-[24px] bg-white ring-1 ring-black/5 ${SOFT_SHADOW}`,
  reason: `rounded-[24px] bg-[#efedfd] ring-2 ring-[#8b80e8]/60 ${SOFT_SHADOW}`,
  reasonWords: "text-[#2d2670]",
  // ---- Answers made by tapping
  tap: `rounded-[20px] ${NAVY} transition active:translate-y-0.5`,
  tapIdle: "bg-white ring-1 ring-[#d9d4ec] shadow-[0_4px_0_#d9d4ec]",
  tapChosen: "bg-[#d8f3ef] ring-4 ring-[#16756e] shadow-[0_2px_0_#16756e]",
  /** One colour (and number) per matched pair, so a child sees which two belong together. */
  pairs: [
    { card: "bg-[#d8f3ef] ring-4 ring-[#16756e]", badge: "bg-[#16756e]" },
    { card: "bg-[#fde7c8] ring-4 ring-[#b36b00]", badge: "bg-[#b36b00]" },
    { card: "bg-[#e4e0fb] ring-4 ring-[#5b4fc9]", badge: "bg-[#5b4fc9]" },
    { card: "bg-[#fbdde4] ring-4 ring-[#b8304f]", badge: "bg-[#b8304f]" },
    { card: "bg-[#dff1d2] ring-4 ring-[#3b7a1e]", badge: "bg-[#3b7a1e]" },
  ],
  tick: (on: boolean) =>
    `ring-2 ${on ? "bg-[#16756e] text-white ring-[#16756e]" : "bg-white ring-[#b9b3d4]"}`,
  order: `rounded-[22px] bg-white ${KEY_RING} ${SOFT_SHADOW}`,
  orderNumber: "bg-[#e4e0fb] text-[#2d2670]",
  orderPlaced: `rounded-[16px] bg-[#d8f3ef] ${NAVY} ring-2 ring-[#16756e]`,
  orderEmpty: "rounded-[16px] border-[#d9d4ec]",
  typed: "ring-brand-teal rounded-[20px] bg-white ring-4",
  wanted: "text-zinc-300",
  letter: `rounded-[14px] bg-white ${NAVY} shadow-[0_3px_0_#d9d4ec] ${KEY_RING} active:translate-y-0.5`,
  letterDelete: `rounded-[14px] bg-[#f3f1fb] shadow-[0_3px_0_#d9d4ec] ${KEY_RING}`,
  tile: `rounded-[18px] bg-white ${NAVY} shadow-[0_4px_0_#d9d4ec] ${KEY_RING} active:translate-y-0.5`,
  tileDelete: `rounded-[18px] bg-[#f3f1fb] shadow-[0_4px_0_#d9d4ec] ${KEY_RING}`,
  /** One box of a fraction; the chosen one has the thick edge. */
  box: (active: boolean) =>
    `rounded-2xl bg-white ${active ? "ring-brand-teal shadow-md ring-4" : "ring-2 ring-[#d9d4ec]"}`,
  boxWords: "text-zinc-600",
  cursor: "bg-brand-teal",
  fractionLine: "bg-[#1b2540]",
  nextKey:
    "bg-brand-teal rounded-[18px] text-white shadow-[0_4px_0_#0b3f3b] transition active:translate-y-0.5 active:shadow-[0_1px_0_#0b3f3b] disabled:bg-zinc-200 disabled:text-zinc-400 disabled:shadow-none",
  // ---- Small things beside it
  askToRead: "rounded-[20px] bg-[#e8f6f4] text-[#105b56]",
  wait: "rounded-[20px] bg-[#efedfd] text-[#2d2670]",
  sound: (on: boolean) =>
    `rounded-full ring-1 transition active:scale-95 ${on ? "bg-brand-teal ring-brand-teal text-white" : "bg-white text-zinc-600 ring-black/10"}`,
  // ---- The lesson windows
  over: "bg-[#0b3f3b]/60",
  window: "bg-brand-cream",
  windowOlder: "bg-[#f6f5f1]",
  head: "bg-brand-teal text-white",
  headSoft: "text-white/85",
  headWords: "text-white",
  close: ROUND_CLOSE,
  /** The part under the head, and the strip with the buttons that stays in sight. */
  body: "bg-inherit",
  foot: "bg-inherit",
  says: `rounded-[24px] bg-white ${NAVY} ring-1 ring-black/5 ${SOFT_SHADOW}`,
  /** What the guide says: an ordinary line, or "look again" after a tap that does not fit. */
  saying: (again: boolean) =>
    `bg-white ${NAVY} ring-1 ${SOFT_SHADOW} ${again ? "ring-[#ffc83d]" : "ring-black/5"}`,
  strip: `border-brand-teal border-l-4 bg-white ${NAVY}`,
  board: `rounded-[28px] bg-white ring-1 ring-black/5 ${SOFT_SHADOW}`,
  scene: (older: boolean) =>
    `bg-white ring-1 ring-black/5 ${older ? "rounded-xl" : `rounded-[24px] ${SOFT_SHADOW}`}`,
  stepOn: "bg-brand-teal",
  stepOff: "bg-[#e0dacb]",
  stepOffTutor: "bg-[#e6e0d2]",
  main: BTN_PRIMARY,
  done: BTN_DONE,
  quiet: BTN_QUIET,
  key: `rounded-[20px] bg-white ${NAVY} shadow-[0_4px_0_#d9d4ec] ring-2 transition active:translate-y-0.5`,
  keyRing: (right: boolean): string => (right ? "ring-green-500" : "ring-[#8b80e8]"),
  keySign: "text-green-600",
  notice: "contents",
  // ---- The word lessons
  card: `rounded-[18px] bg-white ${NAVY} shadow-[0_4px_0_#d9d4ec] ring-2 ring-[#d9d4ec] transition active:translate-y-0.5`,
  cardFlat: `rounded-[16px] bg-white ${NAVY} shadow-[0_3px_0_#d9d4ec] ring-2 ring-[#d9d4ec]`,
  paper: `rounded-[20px] bg-white ${NAVY} ring-1 ring-black/5`,
  line: `rounded-[14px] ${NAVY} ring-1 ring-[#d9d4ec]`,
  /** An answer of the own question, shown but not to tap. */
  shown: "rounded-xl bg-[#f3f4f8]",
  clue: "rounded-[20px] bg-[#fff8e1] text-[#5c4300] ring-1 ring-[#ffc83d]",
  cardSign: "bg-[#1b2540] text-white",
};

const MINT: typeof OLD = {
  mint: true,
  words: css.words,
  soft: css.soft,
  act: "mx-auto",
  passage: css.sheet,
  picture: css.sheet,
  lessonButton: sk.help,
  hint: css.tip,
  again: css.tip,
  firstMove: css.tip,
  hintOpen: css.tip,
  mixUp: css.tip,
  link: css.link,
  startAgain: css.link,
  result: () => css.result,
  sign: () => css.sign,
  levelUp: css.news,
  saved: css.sheet,
  reason: css.sheet,
  reasonWords: css.words,
  tap: "",
  tapIdle: css.card,
  tapChosen: css.chosen,
  pairs: [css.pair1, css.pair2, css.pair3, css.pair4, css.pair5].map((tone) => ({
    card: `${css.pair} ${tone}`,
    badge: `${css.pairNumber} ${tone}`,
  })),
  tick: () => css.tick,
  order: css.sheet,
  orderNumber: css.number,
  orderPlaced: css.chosen,
  orderEmpty: css.empty,
  typed: css.typed,
  wanted: css.wanted,
  letter: css.card,
  letterDelete: `${css.card} ${css.deleteKey}`,
  tile: css.card,
  tileDelete: `${css.card} ${css.deleteKey}`,
  box: (active) => (active ? css.chosen : css.card),
  boxWords: css.soft,
  cursor: css.ink,
  fractionLine: css.ink,
  nextKey: css.nextKey,
  askToRead: css.news,
  wait: css.news,
  sound: () => css.small,
  over: css.over,
  window: `${sk.paper} ${css.window}`,
  windowOlder: `${sk.paper} ${css.window}`,
  head: css.words,
  headSoft: css.soft,
  headWords: css.words,
  close: css.close,
  body: "",
  foot: css.foot,
  says: css.says,
  saying: () => css.says,
  strip: css.strip,
  board: css.sheet,
  scene: () => css.sheet,
  stepOn: css.ink,
  stepOff: css.step,
  stepOffTutor: css.step,
  main: MAIN,
  done: MAIN,
  quiet: QUIET,
  key: css.card,
  keyRing: (right) => (right ? css.chosen : ""),
  keySign: css.words,
  notice: css.notice,
  card: css.card,
  cardFlat: css.card,
  paper: css.sheet,
  line: css.card,
  shown: css.shown,
  clue: css.tip,
  cardSign: `${css.ink} text-white`,
};

/** The look of this screen's parts: Soft Mint inside <CalmSketchLook>, else the look before it. */
export const usePracticeLook = () => (useQuestionLook() ? MINT : OLD);
