"use client";

/**
 * The worked solution of the child's own question (src/practice/own-solution), on the page itself:
 * the answer, and the first step right under it, as soon as the answer may be seen. The main button
 * goes on step by step and the answer stays in sight; the way out is there at every step, and nothing
 * has to be read to the end. Only for kinds with such a solution; the others keep the short why.
 *
 * From where the other way is offered, "Which part is confusing?" is there too: five things to choose
 * from, in the place of the step. One of them is the other way; the rest are short lessons that the
 * server makes when they are tapped (own-parts.ts), and that come back to the right step here.
 *
 * Nothing here is stored or marked: looking is not an answer, and not a lesson on record. Only which
 * part to fetch is sent.
 */
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { messagesFor } from "@/i18n";
import { howToMessagesFor } from "@/i18n/how-to";
import { answerWaitFor } from "@/i18n/answer-wait";
import { questionCalmFor } from "@/i18n/question-calm";
import { actsFor, endPicture, type DoStep } from "@/practice/how-to/act";
import type { PartLesson } from "@/practice/own-parts";
import type { PartChoices } from "@/practice/own-solution";
import { placeShortOf } from "@/practice/place-names";
import { useQuestionLook } from "@/components/sketch/QuestionLook";
import { FitPicture } from "./FitPicture";
import { ArrowLeft, Close } from "./icons";
import { describePic } from "./lesson-words";
import { usePracticeLook } from "./practice-look";
import { ReadToMe } from "./ReadToMe";
import type { TutorBuddy } from "./Tutor";
import { TutorDo } from "./TutorDo";
import { Picture } from "./TutorPics";
import { FractionText } from "./ui";

export type Solved = {
  steps: DoStep[];
  another?: DoStep[];
  /** From this step of the first way the other way is offered too. */
  wayFrom?: number;
  onesHeading?: string;
  grade: number;
  parts?: PartChoices;
};

/** After this long the child may hear that it did not open; if it still comes, it opens. */
const SLOW_MS = 1000;
const LATE_MS = 10_000;

type Props = Solved & {
  /** "Here is how.", or what happened with the last try. */
  title: string;
  answer: string;
  language: string;
  /** The way out, at every step: "Try a new one", or "Next". */
  leave: string;
  onLeave: () => void;
  /** This question is over ("shown", "twin_wrong" or "wrong"); left out: a new one waits. */
  ended?: string;
  buddy: TutorBuddy;
  /** Fetches one part as a lesson; `second`: the child came from the second way. */
  onPart: (key: string, second: boolean) => Promise<PartLesson | null>;
};

export function OwnSolution(props: Props) {
  const { title, answer, language, leave, onLeave, ended, grade, onesHeading, wayFrom, parts } =
    props;
  const m = messagesFor(language);
  const howTo = howToMessagesFor(language);
  const look = useQuestionLook();
  const part = usePracticeLook();
  const ways = props.another?.length ? [props.steps, props.another] : [props.steps];
  const [second, setSecond] = useState(false);
  const [i, setI] = useState(0);
  const [choosing, setChoosing] = useState(false);
  const steps = ways[second ? 1 : 0];
  const acts = useMemo(() => actsFor(steps, grade, { ask: false }), [steps, grade]);
  const step = steps[i];
  const pic = endPicture(step, acts[i]);
  const empty = pic.kind === "lines" && pic.lines.length === 0;
  const last = i === steps.length - 1;
  const otherWay = ways.length > 1 && (last || (!second && i >= (wayFrom ?? Infinity)));
  const link =
    otherWay && parts && !last
      ? "min-h-12 min-w-0 flex-1 text-base leading-tight font-bold"
      : "min-h-12 px-1 text-lg leading-tight font-bold";
  const headings = [...placeShortOf(m)];
  if (onesHeading) headings[0] = onesHeading;

  const leaveId = ended ? "solution-leave" : "try-new";
  const box = useRef<HTMLElement>(null);
  const head = useRef<HTMLParagraphElement>(null);
  // The answer, the step and the buttons together on the screen.
  useEffect(() => {
    head.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, []);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const { top, bottom } = el.getBoundingClientRect();
    if (top < 0 || bottom > window.innerHeight) el.scrollIntoView({ block: "start" });
  }, [i, second, choosing]);
  function go(to: number, way = second) {
    setSecond(way);
    setI(to);
  }

  const [lesson, setLesson] = useState<PartLesson | null>(null);
  const [wait, setWait] = useState<"" | "slow" | "late">("");
  // A part that comes in after the child went on to something else stays closed.
  const asked = useRef(0);
  const timers = useRef<number[]>([]);
  const choices = useRef<HTMLParagraphElement>(null);
  const partButton = useRef<HTMLButtonElement>(null);
  const says = useRef<HTMLParagraphElement>(null);
  const [back, setBack] = useState(0);
  const still = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    setWait("");
  };
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  useEffect(() => {
    if (choosing) choices.current?.focus({ preventScroll: true });
  }, [choosing]);
  // Back in the solution: at the button where the child left it, else at the step.
  useEffect(() => {
    if (back) (partButton.current ?? says.current)?.focus({ preventScroll: true });
  }, [back]);
  function toSolution(to = i, way = second) {
    asked.current++;
    still();
    setChoosing(false);
    setLesson(null);
    go(to, way);
    setBack((n) => n + 1);
  }
  async function open(key: string) {
    if (key === "unsure") return toSolution(0, !second);
    const mine = ++asked.current;
    still();
    timers.current = [
      window.setTimeout(() => setWait("slow"), SLOW_MS),
      window.setTimeout(() => setWait("late"), LATE_MS),
    ];
    // Whatever goes wrong, the solution stays as it is and the part can be tapped again.
    const found = await props.onPart(key, second).catch((e) => {
      console.warn("Part not opened", e);
      return null;
    });
    if (mine !== asked.current) return;
    still();
    if (found) setLesson(found);
    else setWait("late");
  }

  return (
    <section
      ref={box}
      data-testid="own-solution"
      data-result={ended && "wrong"}
      data-outcome={ended}
      aria-label={title}
      className="flex w-full scroll-mt-1 flex-col gap-2"
    >
      <div className={`flex flex-col gap-2 px-3 py-2 ${part.reason} ${part.words}`}>
        <p ref={head} tabIndex={-1} className="text-lg leading-snug font-bold outline-none">
          {/* What happened is said once; the answer stays. */}
          {i === 0 && !second && <span className="block">{title}</span>}
          <span data-testid="right-answer" className="font-extrabold">
            {m.kids.rightAnswerWas} <FractionText text={answer} />
          </span>
        </p>
        {choosing && parts ? (
          <PartList
            parts={parts}
            heading={choices}
            wait={
              wait === "slow"
                ? answerWaitFor(language).wait
                : wait && questionCalmFor(language).partLater
            }
            onPick={open}
            onClose={() => toSolution()}
          />
        ) : (
          <>
            <div className="flex h-2 gap-1" aria-hidden>
              {steps.map((_, k) => (
                <span
                  key={k}
                  className={`flex-1 rounded-full ${k <= i ? part.stepOn : part.stepOff}`}
                />
              ))}
            </div>
            <div aria-live="polite" aria-atomic>
              <p className="sr-only" data-testid="solution-step">
                {m.tutorUi.stepOf(i + 1, steps.length)}
              </p>
              <p
                data-testid="solution-says"
                ref={says}
                tabIndex={-1}
                className={`leading-snug font-bold outline-none ${step.say.length > 72 ? "text-lg" : "text-xl"}`}
              >
                <FractionText text={step.say} />
              </p>
              {!empty && <p className="sr-only">{describePic(pic, language, !!onesHeading)}</p>}
            </div>
            <ReadToMe text={step.say} language={language} part="lesson" />
            {!empty && (
              // The same height at every step, so that the buttons stay where they are.
              <div
                data-testid="solution-scene"
                className="relative h-[37dvh] max-h-96 min-h-44 w-full"
              >
                <FitPicture key={`${second}-${i}`}>
                  <Picture
                    pic={pic}
                    last={pic}
                    headings={headings}
                    language={language}
                    big={grade <= 3}
                  />
                </FitPicture>
              </div>
            )}
          </>
        )}
      </div>
      {!choosing && (
        <>
          <div className="flex gap-2">
            {i > 0 && (
              <button
                type="button"
                onClick={() => go(i - 1)}
                aria-label={m.tutorUi.back}
                className={`${part.quiet} min-h-12! w-14! shrink-0 px-0!`}
              >
                <ArrowLeft className="h-7 w-7" />
              </button>
            )}
            <button
              type="button"
              data-testid={last ? leaveId : "solution-next"}
              onClick={() => (last ? onLeave() : go(i + 1))}
              className={`${look?.next ?? part.main} min-h-12! min-w-0 flex-1`}
            >
              {last ? leave : questionCalmFor(language).nextStep}
            </button>
          </div>
          <div className="flex items-center justify-around gap-1">
            {otherWay && (
              <button
                type="button"
                onClick={() => go(0, !second)}
                className={`${link} ${part.link}`}
              >
                {second ? howTo.firstWay : howTo.anotherWay}
              </button>
            )}
            {otherWay && parts && (
              <button
                ref={partButton}
                type="button"
                data-testid="which-part"
                onClick={() => setChoosing(true)}
                className={`${link} ${part.link}`}
              >
                {parts.title}
              </button>
            )}
            {!last && (
              <button
                type="button"
                data-testid={leaveId}
                onClick={onLeave}
                className={`${link} ${part.link}`}
              >
                {leave}
              </button>
            )}
          </div>
        </>
      )}
      {lesson && (
        <TutorDo
          {...lesson}
          handsOn={{ grade: lesson.grade, ask: true }}
          example
          buddy={props.buddy}
          language={language}
          onClose={() => toSolution()}
          finish={{ label: lesson.backTo, go: () => toSolution(lesson.at) }}
        />
      )}
    </section>
  );
}

/** The five choices in the place of the step: big to tap, and one tap back to the solution. */
function PartList({
  parts,
  heading,
  wait,
  onPick,
  onClose,
}: {
  parts: PartChoices;
  heading: RefObject<HTMLParagraphElement | null>;
  wait: string;
  onPick: (key: string) => void;
  onClose: () => void;
}) {
  const look = usePracticeLook();
  return (
    <div
      role="group"
      aria-labelledby="which-part"
      data-testid="part-list"
      onKeyDown={(e) => e.key === "Escape" && onClose()}
      className="flex flex-col gap-2"
    >
      <div className="flex items-center gap-2">
        <p
          id="which-part"
          ref={heading}
          tabIndex={-1}
          className={
            wait ? "sr-only" : "min-w-0 flex-1 text-xl leading-snug font-extrabold outline-none"
          }
        >
          {parts.title}
        </p>
        {/* In the place of the title, so that no choice moves away from under a finger. */}
        <div role="status" className={wait ? "min-w-0 flex-1" : "sr-only"}>
          {wait && (
            <p data-testid="part-wait" className="text-base leading-tight font-semibold">
              {wait}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={parts.backTo}
          className={`flex h-12 w-12 shrink-0 items-center justify-center ${look.close}`}
        >
          <Close className="h-6 w-6" />
        </button>
      </div>
      {parts.items.map(({ key, label }) => (
        <button
          key={key}
          type="button"
          data-testid={`part-${key}`}
          onClick={() => onPick(key)}
          className={`${look.quiet} min-h-12! text-lg! leading-tight`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
