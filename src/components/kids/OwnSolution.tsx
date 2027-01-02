"use client";

/**
 * The worked solution of the child's own question (src/practice/own-solution), on the page itself:
 * the answer, and the first step right under it, as soon as the answer may be seen. The main button
 * goes on step by step and the answer stays in sight; the way out is there at every step, and nothing
 * has to be read to the end. Only for kinds with such a solution; the others keep the short why.
 *
 * Nothing here is sent, stored or marked: looking is not an answer, and not a lesson on record.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { messagesFor } from "@/i18n";
import { howToMessagesFor } from "@/i18n/how-to";
import { questionCalmFor } from "@/i18n/question-calm";
import { actsFor, endPicture, type DoStep } from "@/practice/how-to/act";
import { placeShortOf } from "@/practice/place-names";
import { useQuestionLook } from "@/components/sketch/QuestionLook";
import { FitPicture } from "./FitPicture";
import { ArrowLeft } from "./icons";
import { describePic } from "./lesson-words";
import { usePracticeLook } from "./practice-look";
import { ReadToMe } from "./ReadToMe";
import { Picture } from "./TutorPics";
import { FractionText } from "./ui";

export type Solved = {
  steps: DoStep[];
  another?: DoStep[];
  /** From this step of the first way the other way is offered too. */
  wayFrom?: number;
  onesHeading?: string;
  grade: number;
};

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
};

export function OwnSolution(props: Props) {
  const { title, answer, language, leave, onLeave, ended, grade, onesHeading, wayFrom } = props;
  const m = messagesFor(language);
  const howTo = howToMessagesFor(language);
  const look = useQuestionLook();
  const part = usePracticeLook();
  const ways = props.another?.length ? [props.steps, props.another] : [props.steps];
  const [second, setSecond] = useState(false);
  const [i, setI] = useState(0);
  const steps = ways[second ? 1 : 0];
  const acts = useMemo(() => actsFor(steps, grade, { ask: false }), [steps, grade]);
  const step = steps[i];
  const pic = endPicture(step, acts[i]);
  const empty = pic.kind === "lines" && pic.lines.length === 0;
  const last = i === steps.length - 1;
  const otherWay = ways.length > 1 && (last || (!second && i >= (wayFrom ?? Infinity)));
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
  }, [i, second]);
  function go(to: number, way = second) {
    setSecond(way);
    setI(to);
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
            className={`leading-snug font-bold ${step.say.length > 72 ? "text-lg" : "text-xl"}`}
          >
            <FractionText text={step.say} />
          </p>
          {!empty && <p className="sr-only">{describePic(pic, language, !!onesHeading)}</p>}
        </div>
        <ReadToMe text={step.say} language={language} part="lesson" />
        {!empty && (
          // The same height at every step, so that the buttons stay where they are.
          <div data-testid="solution-scene" className="relative h-[37dvh] max-h-96 min-h-44 w-full">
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
      </div>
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
      <div className="flex items-center justify-around gap-2">
        {otherWay && (
          <button
            type="button"
            onClick={() => go(0, !second)}
            className={`min-h-12 px-1 text-lg leading-tight font-bold ${part.link}`}
          >
            {second ? howTo.firstWay : howTo.anotherWay}
          </button>
        )}
        {!last && (
          <button
            type="button"
            data-testid={leaveId}
            onClick={onLeave}
            className={`min-h-12 px-1 text-lg leading-tight font-bold ${part.link}`}
          >
            {leave}
          </button>
        )}
      </div>
    </section>
  );
}
