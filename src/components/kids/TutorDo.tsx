"use client";

/**
 * "Show me how", where the child does the steps: I show you, we do it together, you try. The same
 * steps and pictures as Tutor.tsx; src/practice/how-to/act.ts works out what can be done at each
 * step. Shown only where draft lessons may be shown; else Tutor.tsx stays as it was.
 *
 * Nothing a child does here is sent, stored or marked. There is always a way on: "Show me" does the
 * step for the child, and after a second wrong tap the lesson shows and explains it.
 *
 * Grades 1 to 3: bigger things, fewer words, one question. Grade 7: no character, a thing is done
 * once and not piece by piece, and the hand that points waits.
 */
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { messagesFor } from "@/i18n";
import { doItMessagesFor, type DoItMessages } from "@/i18n/do-it";
import { howToMessagesFor } from "@/i18n/how-to";
import { howTo2For } from "@/i18n/how-to-2";
import { formatNumber as f } from "@/practice/numbers";
import { placeShortOf } from "@/practice/place-names";
import {
  actsFor,
  blocksOf,
  pictureOf,
  type Act,
  type DoStep,
  type HandsOn,
  type Pic,
} from "@/practice/how-to/act";
import type { Visual as VisualData } from "@/practice/visuals";
import { Buddy } from "./Buddy";
import { describeScene } from "./scene-words";
import type { TutorBuddy } from "./Tutor";
import { AnswerKeys, Picture } from "./TutorPics";
import { OwnPicture } from "./OwnPicture";
import { ArrowLeft, ArrowRight, Close } from "./icons";
import { BTN_DONE, BTN_PRIMARY, BTN_QUIET, FractionText, Mascot, SOFT_SHADOW } from "./ui";

/** The rest of a long count goes by itself, slowly enough to follow. */
const NEXT_FRAME_MS = 420;

/** The picture in words, and what the step points at in it. */
export function describePic(pic: Pic, language: string, sayOnes: boolean): string {
  const words = picWords(pic, language, sayOnes);
  const { mark } = pic;
  const texts = !mark
    ? []
    : mark.on === "spans"
      ? mark.spans.map((x) => x.text)
      : mark.on === "called"
        ? mark.names
        : mark.on === "cols"
          ? [...(mark.jumps ?? []).map((x) => x.text), ...(mark.text ? [mark.text] : [])]
          : "text" in mark && mark.text
            ? [mark.text]
            : [];
  const { shown } = howTo2For(messagesFor(language)).picture;
  return texts.length ? `${words} ${shown(texts.join(", "))}` : words;
}
function picWords(pic: Pic, language: string, sayOnes: boolean): string {
  const p = doItMessagesFor(language).picture;
  const inBlocks = (b: { hundreds: number; tens: number; ones: number }) =>
    p.blocks(f(b.hundreds), f(b.tens), f(b.ones));
  const more = howTo2For(messagesFor(language)).picture;
  switch (pic.kind) {
    case "drawn":
      return pic.alt.replaceAll("{n}", f(pic.lit));
    case "clock": {
      const { hour, minute, rim } = pic;
      const clock = { kind: "clock" as const, hour, minute };
      const words = describeScene({ kind: "visual", visual: clock }, language);
      return rim.length ? `${words} ${more.rim(rim.map((x) => f(x.n)).join(", "))}` : words;
    }
    case "parts":
      return more.parts(f(pic.total), f(pic.part), pic.open ? "?" : f(pic.total - pic.part));
    case "joined":
      return more.joined(pic.parts.map((x) => x.label).join(", "));
    case "stars":
      return describeScene(
        { kind: "visual", visual: { kind: "objects", count: pic.n, thing: "star" } },
        language,
      );
    case "graph":
    case "picto":
      return describeScene({ kind: "visual", visual: pic.graph }, language);
    case "graphPiece": {
      const { graph, bar, counted, from, worth } = pic;
      const words = describeScene({ kind: "visual", visual: graph }, language);
      const run = Array.from({ length: counted }, (_, i) =>
        f(worth ? (from + i + 1) * worth : i + 1),
      );
      return run.length ? `${words} ${more.piece(graph.bars[bar].label, run.join(", "))}` : words;
    }
    case "jumps": {
      const words = describeScene(pic, language);
      const seen = pic.notes?.slice(0, pic.shown + 1);
      return seen ? `${words} ${more.times(seen.join(", "))}` : words;
    }
    case "sharing":
      return p.sharing(f(pic.kids), f(pic.rounds), f(pic.total - pic.kids * pic.rounds));
    case "grouping": {
      const done = Math.min(pic.total, pic.made * pic.size);
      const loose = pic.total - done;
      const groups = describeScene({ kind: "groups", total: done, size: pic.size }, language);
      return [pic.made > 0 ? groups : "", loose > 0 ? p.dots(f(loose)) : ""].join(" ").trim();
    }
    case "plates": {
      const { count, filled, size, said = 0, total } = pic;
      const run = Array.from({ length: said }, (_, i) => f((i + 1) * size)).join(", ");
      const words = p.plates(f(count), f(filled), f(size));
      return run || total ? `${words} ${p.said(run || total!)}` : words;
    }
    case "blocks":
      return `${pic.text}. ${inBlocks(pic.blocks)}`;
    case "areaGap":
      return "";
    default: {
      const blocks = blocksOf(pic);
      const words = describeScene(pic, language, sayOnes).replace(
        /□/g,
        howToMessagesFor(language).picture.gap,
      );
      return blocks ? `${words}. ${inBlocks(blocks)}` : words;
    }
  }
}

/** What the child is asked to do, in one short line. */
export function askWords(act: Exclude<Act, { kind: "look" }>, words: DoItMessages): string {
  if (act.kind === "tap") return words.tap[act.ask](act.n ?? "");
  const q = act.question;
  switch (act.ask) {
    case "box":
      return q
        ? q.includes("□")
          ? `${q.replace(/ /g, "\u00a0")} ${words.pick.box}`
          : q
        : words.pick.box;
    case "near":
      return words.pick.near(q ?? "");
    case "digit":
      return `${q} ${words.tapIt}`;
    case "find":
      return q ? `${q} ${words.tapIt}` : words.pick.find;
    case "bar":
      return `${q} ${words.pick.bar}`;
    default:
      return words.pick[act.ask];
  }
}

/** Short answers to choose from, that the question itself does not name. */
const needed = (own: string, choices: string[] = []) =>
  choices.length > 1 &&
  choices.length <= 4 &&
  choices.every((c) => c.length <= 9) &&
  !/\d|□/.test(own);

type Props = {
  heading: string;
  prompt: string;
  steps: DoStep[];
  /** The second way; empty where there is none. */
  another?: DoStep[];
  onesHeading?: string;
  buddy: TutorBuddy;
  language: string;
  handsOn: HandsOn;
  /** The child's question on the screen behind, shown again at "Now you". */
  own?: string;
  /** The picture of that question (a clock, a graph, a table): shown again too. */
  ownVisual?: VisualData | null;
  /** The answers the child can choose from: some questions make no sense without them. */
  ownChoices?: string[];
  /** `last`: the closing line, when the child went through the whole lesson. */
  onClose: (last?: string) => void;
};

export function TutorDo(props: Props) {
  const {
    heading,
    prompt,
    another,
    onesHeading,
    buddy,
    language,
    handsOn,
    own,
    ownVisual,
    ownChoices,
    onClose,
  } = props;
  const m = messagesFor(language);
  const ui = m.tutorUi;
  const howTo = howToMessagesFor(language);
  const words = doItMessagesFor(language);
  const { grade } = handsOn;
  const young = grade <= 3;
  const older = grade >= 7;

  const [second, setSecond] = useState(false);
  const steps = second && another ? another : props.steps;
  const yours = another !== undefined;
  const acts = useMemo(
    // The second way works out the same example: its answers are known, so it only acts out.
    () => actsFor(steps, grade, { ask: handsOn.ask && !second, yours }),
    [steps, grade, handsOn.ask, second, yours],
  );
  const [i, setI] = useState(0);
  const [done, setDone] = useState<number[]>([]);
  const [frame, setFrame] = useState(0);
  const [running, setRunning] = useState(false);
  const [tried, setTried] = useState<number[]>([]);

  const step = steps[i];
  const last = i === steps.length - 1;
  const act = acts[i];
  const todo = act && act.kind !== "look" && !done.includes(i) ? act : null;
  const isOwn =
    step.scene.kind === "lines" &&
    step.scene.lines.length === 1 &&
    step.scene.lines[0][0]?.text === own;
  const mine = yours && (last || isOwn);
  const shown = pictureOf(step);
  const empty = shown.kind === "lines" && shown.lines.length === 0;
  const final: Pic = !act
    ? shown
    : act.kind === "look"
      ? act.pic
      : act.kind === "tap"
        ? act.frames[act.frames.length - 1]
        : act.after;
  const pic = !todo ? final : todo.kind === "tap" ? todo.frames[frame] : todo.pic;
  const wrong = todo?.kind === "pick" ? todo.options[tried[tried.length - 1]] : undefined;
  // One size for the words of the whole lesson, both ways: they do not jump from step to step.
  const longest = Math.max(...[...props.steps, ...(another ?? [])].map((s) => s.say.length));
  const say = !todo
    ? step.say
    : (wrong?.tip ??
      (wrong?.why ? words.why[wrong.why](wrong.n ?? "", wrong.m ?? "") : askWords(todo, words)));
  const headings = [...placeShortOf(m)];
  if (onesHeading) headings[0] = onesHeading;
  const first = acts.findIndex((a) => a && a.kind !== "look");
  const part = mine ? words.you : first >= 0 && i >= first ? words.together : words.watch;

  const card = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const doing = todo !== null;
  // The keyboard goes where the work is: the place to tap, then "Next".
  useEffect(() => {
    if (!doing) nextRef.current?.focus({ preventScroll: true });
    else
      card.current
        ?.querySelector<HTMLButtonElement>("[data-act]:not(:disabled)")
        ?.focus({ preventScroll: true });
  }, [i, doing, second, tried.length, frame]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const finish = () => {
    setRunning(false);
    setDone((d) => [...d, i]);
  };
  const frames = todo?.kind === "tap" ? todo.frames.length - 1 : 0;
  useEffect(() => {
    if (!running) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = window.setTimeout(
      () => {
        if (still || frame + 1 >= frames) finish();
        else setFrame(frame + 1);
      },
      still ? 0 : NEXT_FRAME_MS,
    );
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one timer per frame
  }, [running, frame, frames]);

  function go(to: number, way = second) {
    setSecond(way);
    setI(to);
    setFrame(0);
    setTried([]);
    setRunning(false);
  }
  function restart(way: boolean) {
    setDone([]);
    go(0, way);
  }
  function tap() {
    if (todo?.kind !== "tap" || running) return;
    if (frame + 1 >= frames) finish();
    else {
      setFrame(frame + 1);
      if (frame + 1 >= todo.taps) setRunning(true);
    }
  }
  function choose(k: number) {
    if (todo?.kind !== "pick") return;
    if (k === todo.right) {
      finish();
      // The next step says why: go straight to it.
      if (todo.ask === "digit") go(i + 1);
    } else if (tried.length >= 1) {
      finish(); // a second wrong tap: show it, and the step explains
      if (todo.ask === "digit") go(i + 1);
    } else setTried([...tried, k]);
  }
  function showMe() {
    if (todo?.kind === "tap") setRunning(true);
    else if (todo) {
      finish();
      if (todo.ask === "digit") go(i + 1);
    }
  }

  const picture = empty ? "" : describePic(pic, language, onesHeading !== undefined);
  const keys = act?.kind === "pick" && !act.spots ? act : null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tutor-title"
      data-testid="tutor-do"
      data-band={young ? "young" : older ? "older" : "middle"}
      className="fixed inset-0 z-50 flex justify-center overflow-y-auto bg-[#0b3f3b]/60"
    >
      <div
        ref={card}
        className={`flex h-fit min-h-dvh w-full max-w-md flex-col ${older ? "bg-[#f6f5f1]" : "bg-brand-cream"}`}
      >
        <div className="bg-brand-teal flex items-start gap-2 px-4 py-2 text-white">
          <h2 id="tutor-title" className="min-w-0 flex-1 text-left">
            <span className="block text-base font-bold text-white/85">
              <span className="sr-only">{ui.title} </span>
              {mine ? ui.yourQuestion : heading}
              <span className="sr-only">: </span>
            </span>
            <span
              className={`block leading-snug font-extrabold whitespace-pre-line ${
                prompt.length > 60 ? "text-lg" : "text-2xl"
              }`}
            >
              {/* The board shows the question itself at "Now you". */}
              <FractionText text={mine ? "" : prompt} />
            </span>
          </h2>
          <button
            type="button"
            onClick={() => onClose()}
            aria-label={ui.close}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/30 active:bg-white/20"
          >
            <Close className="h-6 w-6" />
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-2.5 px-3 pt-2 pb-3">
          <div className="flex items-center gap-3">
            <p className="text-base font-extrabold text-[#1b2540]" data-testid="tutor-part">
              {part}
            </p>
            <div className="flex h-2 flex-1 gap-1" aria-hidden>
              {steps.map((_, k) => (
                <span
                  key={k}
                  className={`flex-1 rounded-full ${k <= i ? "bg-brand-teal" : "bg-[#e0dacb]"}`}
                />
              ))}
            </div>
            <p className="sr-only" data-testid="tutor-step">
              {ui.stepOf(i + 1, steps.length)}
            </p>
          </div>

          <div className="flex items-center gap-1">
            {/* One character: the lion shows, and at "Now you" the child's own animal takes over. */}
            {!older &&
              (mine && buddy.avatarKey !== "lion" ? (
                <Buddy {...buddy} mood="happy" size="sm" />
              ) : (
                <Mascot className="h-14 w-14 shrink-0" />
              ))}
            <div aria-live="polite" aria-atomic className="min-w-0 flex-1">
              <p
                key={`${second}-${i}-${doing}-${tried.length}`}
                data-testid="tutor-says"
                data-state={wrong ? "look-again" : doing ? "ask" : "say"}
                className={`relative text-left font-bold text-[#1b2540] ${
                  older
                    ? "border-brand-teal border-l-4 bg-white px-3 py-2 text-xl"
                    : `tutor-pop rounded-[22px] bg-white p-3 ${Math.max(longest, say.length) > 72 ? "text-lg" : young && longest <= 60 ? "text-2xl" : "text-xl"} leading-snug ring-1 ${SOFT_SHADOW} ${
                        wrong ? "ring-[#ffc83d]" : "ring-black/5"
                      }`
                }`}
              >
                <FractionText text={say} />
              </p>
              {picture && (
                <p className="sr-only" data-testid="tutor-picture-words">
                  {picture}
                </p>
              )}
            </div>
          </div>

          <div
            key={`${second}-${i}`}
            data-testid="tutor-scene"
            style={{ "--room": keys ? "27dvh" : "34dvh" } as CSSProperties}
            className={`flex min-h-44 w-full flex-1 items-center justify-center bg-white px-1.5 py-2 ring-1 ring-black/5 ${
              older ? "rounded-xl" : `rounded-[24px] ${SOFT_SHADOW}`
            }`}
          >
            {mine && own && ownVisual && (empty || isOwn) ? (
              <div data-testid="own-question" className="flex w-full flex-col gap-1.5 self-stretch">
                <p
                  className={`text-center leading-tight font-extrabold whitespace-pre-line text-[#1b2540] ${own.length > 60 ? "text-base" : own.length < 30 ? "text-2xl" : "text-lg"}`}
                >
                  <FractionText text={own} />
                </p>
                <OwnPicture visual={ownVisual} language={language} />
              </div>
            ) : empty ? (
              mine && own ? (
                <div className="flex flex-col items-center gap-4 px-3 text-center font-extrabold text-[#1b2540]">
                  <p
                    className={`whitespace-pre-line ${own.length > 60 || own.includes("\n") ? "text-2xl" : "text-4xl"}`}
                  >
                    <FractionText text={own} />
                  </p>
                  {/* "Which fraction is bigger?" says nothing without the fractions. */}
                  {needed(own, ownChoices) && (
                    <p
                      data-testid="own-choices"
                      className="flex flex-wrap justify-center gap-x-10 gap-y-2 text-3xl"
                    >
                      {ownChoices?.map((c) => (
                        <span key={c}>
                          <FractionText text={c} />
                        </span>
                      ))}
                    </p>
                  )}
                </div>
              ) : (
                <p aria-hidden className="px-3 text-center text-3xl font-extrabold text-[#1b2540]">
                  <FractionText text={prompt} />
                </p>
              )
            ) : (
              <Picture
                pic={pic}
                last={final}
                headings={headings}
                language={language}
                big={young}
                hit={
                  todo?.kind === "tap" && !running
                    ? { ask: todo.ask, label: askWords(todo, words), onTap: tap }
                    : undefined
                }
                spots={
                  todo?.kind === "pick" && todo.spots
                    ? { labels: todo.options.map((o) => o.text), tried, onPick: choose }
                    : undefined
                }
              />
            )}
          </div>

          {keys && (
            <AnswerKeys
              options={keys.options.map((o) => o.text)}
              tried={tried}
              right={todo ? null : keys.right}
              onPick={choose}
              label={words.choose}
            />
          )}

          {last && another && another.length > 0 && !doing && (
            <button type="button" onClick={() => restart(!second)} className={BTN_QUIET}>
              {second ? howTo.firstWay : howTo.anotherWay}
            </button>
          )}

          {/* On a very small phone the picture scrolls under the buttons; they always stay. */}
          <div
            className={`sticky bottom-0 z-10 -mx-3 -mb-3 flex gap-3 px-3 pt-1 pb-3 ${older ? "bg-[#f6f5f1]" : "bg-brand-cream"}`}
          >
            {last && !doing ? (
              <>
                <button
                  type="button"
                  onClick={() => restart(second)}
                  className={`${BTN_QUIET} flex-1`}
                >
                  {ui.again}
                </button>
                <button
                  ref={nextRef}
                  type="button"
                  onClick={() => onClose(mine ? step.say : undefined)}
                  className={`${BTN_DONE} flex-1 px-2! whitespace-nowrap`}
                >
                  {ui.done}
                </button>
              </>
            ) : (
              <>
                {i > 0 && (
                  <button
                    type="button"
                    onClick={() => go(i - 1)}
                    aria-label={ui.back}
                    className={`${BTN_QUIET} w-16! shrink-0 px-0!`}
                  >
                    <ArrowLeft className="h-7 w-7" />
                  </button>
                )}
                {doing ? (
                  <button
                    type="button"
                    onClick={showMe}
                    disabled={running}
                    data-testid="act-show-me"
                    className={BTN_QUIET}
                  >
                    {words.showMe}
                  </button>
                ) : (
                  <button
                    ref={nextRef}
                    type="button"
                    onClick={() => go(i + 1)}
                    className={`${BTN_PRIMARY} whitespace-nowrap`}
                  >
                    {ui.next} <ArrowRight className="h-6 w-6 shrink-0" />
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
