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
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { toLanguage } from "@/i18n/languages";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { messagesFor } from "@/i18n";
import { doItMessagesFor } from "@/i18n/do-it";
import { howToMessagesFor } from "@/i18n/how-to";
import { placeShortOf } from "@/practice/place-names";
import {
  actsFor,
  asksIn,
  pictureOf,
  type DoStep,
  type HandsOn,
  type Pic,
} from "@/practice/how-to/act";
import type { Visual as VisualData } from "@/practice/visuals";
import { Buddy } from "./Buddy";
import { Guide } from "./Guide";
import { askWords, describePic, replyWords } from "./lesson-words";
import type { TutorBuddy } from "./Tutor";
import { FitPicture } from "./FitPicture";
import { AnswerKeys, Hand, Picture } from "./TutorPics";
import { OwnPicture } from "./OwnPicture";
import { ReadToMe } from "./ReadToMe";
import { ArrowLeft, ArrowRight, Close } from "./icons";
import { usePracticeLook } from "./practice-look";
import { FractionText } from "./ui";
import { useWindowFocus } from "./window-focus";

/** A small phone (375 × 553): everything a little closer together, still 48 px to tap. */
const SHORT_BUTTON = "[@media(max-height:600px)]:min-h-12! [@media(max-height:600px)]:text-xl!";

/**
 * Very big letters on a small screen (200% on a phone): the buttons stand under each other at the
 * end of the step, so that they do not cover its words. Measured in letters, so no screen with
 * letters of the normal size gets here; SCREEN is the window that is measured.
 */
const SCREEN = "[container-type:size]";
const BIG_FOOT =
  "[@container_((max-height:26rem)_and_(max-width:26rem))_or_(max-height:14rem)]:static";
const BIG_BUTTON =
  "[@container_((max-height:26rem)_and_(max-width:26rem))_or_(max-height:14rem)]:basis-full";

/**
 * A phone on its side: while there is something to do, a long story scrolls in its own place (two
 * lines and the top of the next, so a child sees there is more), and the answers stay in sight.
 */
const STORY =
  "[@media(max-height:430px)]:max-h-[3.4rem] [@media(max-height:430px)]:overflow-y-auto";

/** The rest of a long count goes by itself, slowly enough to follow. */
const NEXT_FRAME_MS = 420;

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
  /** From this step of the first way the other way is offered too, not only at the end. */
  wayFrom?: number;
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
  /** Not beside a question: there is no "Now you" at the end (LookTogether.tsx). */
  example?: boolean;
  /** The child changed to the other way of explaining (true), or back (false). */
  onWay?: (second: boolean) => void;
  /** `last`: the closing line, when the child went through the whole lesson. */
  onClose: (last?: string) => void;
  /** A lesson from inside a worked solution: what the last button says, and where it goes. */
  finish?: { label: string; go: () => void };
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
  const look = usePracticeLook();
  const howTo = howToMessagesFor(language);
  const words = doItMessagesFor(language);
  const { grade } = handsOn;
  const young = grade <= 3;
  const older = grade >= 7;

  const [second, setSecond] = useState(false);
  const steps = second && another ? another : props.steps;
  const yours = another !== undefined && !props.example;
  const acts = useMemo(
    // The second way works out the same example: its result is known, so only the choices on the
    // way are asked there (asksIn).
    () => actsFor(steps, grade, { ask: asksIn(handsOn, second), yours }),
    [steps, grade, handsOn, second, yours],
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
    : wrong
      ? (replyWords(wrong, words) ?? askWords(todo, words))
      : askWords(todo, words);
  const headings = [...placeShortOf(m)];
  if (onesHeading) headings[0] = onesHeading;
  const first = acts.findIndex((a) => a && a.kind !== "look");
  const part = mine ? words.you : first >= 0 && i >= first ? words.together : words.watch;

  const card = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  useWindowFocus(box);
  const nextRef = useRef<HTMLButtonElement>(null);
  const doing = todo !== null;
  // A long story that scrolls in its own place can be reached with the keyboard too.
  const story = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const check = () => {
      const el = story.current;
      if (!el) return;
      if (el.scrollHeight > el.clientHeight + 1 && getComputedStyle(el).overflowY === "auto")
        el.tabIndex = 0;
      else el.removeAttribute("tabindex");
    };
    check();
    // A phone that is turned, a window that is made smaller.
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, [i, doing, second]);
  // Very big letters: the buttons are under the step (BIG_FOOT), so the next step starts at its words.
  const foot = useRef<HTMLDivElement>(null);
  const says = useRef<HTMLDivElement>(null);
  const place = `${second}-${i}-${doing}-${tried.length}`;
  const was = useRef(place);
  useEffect(() => {
    if (was.current === place) return;
    was.current = place;
    if (foot.current && getComputedStyle(foot.current).position === "static")
      says.current?.scrollIntoView({ block: "start" });
  }, [place]);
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
    if (way !== second) props.onWay?.(way);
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
      ref={box}
      data-band={young ? "young" : older ? "older" : "middle"}
      className={`fixed inset-0 z-50 flex justify-center overflow-y-auto ${SCREEN} ${look.over}`}
    >
      <div
        ref={card}
        data-grades={young ? "young" : undefined}
        className={`flex h-fit min-h-dvh w-full max-w-md flex-col ${older ? look.windowOlder : look.window}`}
      >
        <div
          className={`flex items-start gap-2 px-4 py-2 [@media(max-height:600px)]:py-1 ${look.head}`}
        >
          <h2 id="tutor-title" className="min-w-0 flex-1 text-left">
            <span
              className={`block text-base font-bold ${look.headSoft} ${doing && !mine ? "[@media(max-height:430px)]:sr-only" : ""}`}
            >
              <span className="sr-only">{ui.title} </span>
              {mine ? ui.yourQuestion : heading}
              <span className="sr-only">: </span>
            </span>
            <span
              ref={story}
              data-testid="tutor-prompt"
              className={`block leading-snug font-extrabold whitespace-pre-line ${doing ? STORY : ""} ${
                prompt.length > 60
                  ? "text-lg [@media(max-height:600px)]:text-base"
                  : "text-2xl [@media(max-height:600px)]:text-lg"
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
            className={`flex h-12 w-12 shrink-0 items-center justify-center ${look.close}`}
          >
            <Close className="h-6 w-6" />
          </button>
        </div>

        <div
          className={`flex flex-1 flex-col gap-2.5 px-3 pt-2 [@media(max-height:600px)]:gap-1.5 [@media(max-height:600px)]:pt-1 ${look.body}`}
        >
          <div className="flex items-center gap-3">
            <p className={`text-base font-extrabold ${look.words}`} data-testid="tutor-part">
              {part}
            </p>
            <div className="flex h-2 flex-1 gap-1" aria-hidden>
              {steps.map((_, k) => (
                <span
                  key={k}
                  className={`flex-1 rounded-full ${k <= i ? look.stepOn : look.stepOff}`}
                />
              ))}
            </div>
            <p className="sr-only" data-testid="tutor-step">
              {ui.stepOf(i + 1, steps.length)}
            </p>
          </div>

          <div
            ref={says}
            className={`flex scroll-mt-1 items-center [@media(max-height:600px)]:[&_p]:py-1.5! ${look.mint ? "gap-2" : "gap-1"}`}
          >
            {/* One character: the lion shows, and at "Now you" the child's own animal takes over. In
                Soft Mint it is the child's own animal all the way. */}
            {!older &&
              (!look.mint && mine && buddy.avatarKey !== "lion" ? (
                <Buddy {...buddy} mood="happy" size="sm" />
              ) : (
                <Guide
                  avatarKey={buddy.avatarKey}
                  happy={mine}
                  className="h-14 w-14 shrink-0 [@media(max-height:600px)]:h-12 [@media(max-height:600px)]:w-12"
                />
              ))}
            <div aria-live="polite" aria-atomic className="min-w-0 flex-1">
              <p
                key={`${second}-${i}-${doing}-${tried.length}`}
                data-testid="tutor-says"
                data-state={wrong ? "look-again" : doing ? "ask" : "say"}
                className={`relative text-left font-bold ${
                  older
                    ? `px-3 py-2 text-xl ${look.strip}`
                    : `tutor-pop rounded-[22px] p-3 ${Math.max(longest, say.length) > 72 ? "text-lg" : young && longest <= 60 ? "text-2xl [@media(max-height:600px)]:text-xl" : "text-xl [@media(max-height:600px)]:text-lg"} leading-snug ${look.saying(!!wrong)}`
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
          <ReadToMe text={say} language={language} part="lesson" />

          <div
            key={`${second}-${i}`}
            data-testid="tutor-scene"
            style={{ "--room": keys ? "27dvh" : "34dvh" } as CSSProperties}
            className={`relative min-h-28 w-full flex-1 ${look.scene(older)}`}
          >
            <FitPicture words={mine && !!own}>
              {mine && own && ownVisual && (empty || isOwn) ? (
                <div
                  data-testid="own-question"
                  className="flex w-full flex-col gap-1.5 self-stretch"
                >
                  <p
                    className={`text-center leading-tight font-extrabold whitespace-pre-line ${look.words} ${own.length > 60 ? "text-base" : own.length < 30 ? "text-2xl" : "text-lg"}`}
                  >
                    <FractionText text={own} />
                  </p>
                  <OwnPicture visual={ownVisual} language={language} />
                </div>
              ) : empty ? (
                mine && own ? (
                  <div
                    className={`flex flex-col items-center gap-4 px-3 text-center font-extrabold ${look.words}`}
                  >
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
                  <p
                    aria-hidden
                    className={`px-3 text-center text-3xl font-extrabold ${look.words}`}
                  >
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
            </FitPicture>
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

          {(last || (!second && props.wayFrom !== undefined && i >= props.wayFrom)) &&
            another &&
            another.length > 0 &&
            !doing && (
              <button
                type="button"
                onClick={() => restart(!second)}
                className={`${look.quiet} ${SHORT_BUTTON}`}
              >
                {second ? howTo.firstWay : howTo.anotherWay}
              </button>
            )}

          {/* Always in sight, but for very big letters: a long step scrolls behind the buttons. */}
          <div
            ref={foot}
            className={`sticky bottom-0 z-10 -mx-3 mt-auto flex ${BIG_FOOT} ${props.finish && last && !doing ? "flex-wrap" : ""} gap-3 px-3 pt-1 pb-3 [@media(max-height:600px)]:pb-2 ${look.foot}`}
          >
            {last && !doing ? (
              <>
                <button
                  type="button"
                  onClick={() => restart(second)}
                  className={`${look.quiet} ${SHORT_BUTTON} flex-1 ${props.finish ? BIG_BUTTON : ""}`}
                >
                  {ui.again}
                </button>
                <button
                  ref={nextRef}
                  type="button"
                  onClick={() =>
                    props.finish ? props.finish.go() : onClose(mine ? step.say : undefined)
                  }
                  className={`${look.done} ${SHORT_BUTTON} relative flex-1 px-2! ${props.finish ? BIG_BUTTON : "whitespace-nowrap"}`}
                >
                  {young && <Hand />}
                  {props.finish?.label ?? ui.done}
                </button>
              </>
            ) : (
              <>
                {i > 0 && (
                  <button
                    type="button"
                    onClick={() => go(i - 1)}
                    aria-label={ui.back}
                    className={`${look.quiet} ${SHORT_BUTTON} w-16! shrink-0 px-0!`}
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
                    className={`${look.quiet} ${SHORT_BUTTON}`}
                  >
                    {words.showMe}
                  </button>
                ) : (
                  <button
                    ref={nextRef}
                    type="button"
                    onClick={() => go(i + 1)}
                    className={`${look.main} ${SHORT_BUTTON} relative whitespace-nowrap`}
                  >
                    {/* Grades 1 to 3: the hand always shows where to tap, with nothing to read. */}
                    {young && <Hand />}
                    {ui.next} <ArrowRight className="h-6 w-6 shrink-0" />
                  </button>
                )}
              </>
            )}
          </div>
        </div>
        {/* This window covers the page's own notice. */}
        <div className={look.notice}>
          <PrototypeBanner language={toLanguage(language)} compact />
        </div>
      </div>
    </div>
  );
}
