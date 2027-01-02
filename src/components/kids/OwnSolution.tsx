"use client";

/**
 * The worked solution of the child's own question (src/practice/own-solution), on the page itself:
 * the answer, and the first step right under it, as soon as the answer may be seen. The main button
 * goes on step by step and the answer stays in sight; the way out is there at every step, and nothing
 * has to be read to the end. Only for kinds with such a solution; the others keep the short why.
 *
 * From where the other way is offered, "Which part is confusing?" is there too: five things to choose
 * from, in the place of the step. One of them is the other way; the rest are short lessons that came
 * along with the solution (own-parts.ts), and that go back to the right step here.
 *
 * Nothing here is stored or marked: looking is not an answer, and not a lesson on record. Nothing
 * is sent either, so all of it works without internet.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import { messagesFor } from "@/i18n";
import { howToMessagesFor } from "@/i18n/how-to";
import { questionCalmFor } from "@/i18n/question-calm";
import { actsFor, endPicture, type DoStep } from "@/practice/how-to/act";
import type { LessonPart, Parts } from "@/practice/own-solution";
import { placeShortOf } from "@/practice/place-names";
import { useQuestionLook } from "@/components/sketch/QuestionLook";
import { FitPicture } from "./FitPicture";
import { ArrowLeft } from "./icons";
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
  parts?: Parts;
};

/** A quick second tap on "Next step" must not land on the way out that came in its place. */
const REST_MS = 350;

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
  const otherWay = ways.length > 1 && (last || second || i >= (wayFrom ?? Infinity));
  const link = `min-h-12 leading-tight font-bold ${otherWay ? "flex-1" : "px-1"} ${
    otherWay && parts && !last ? "text-base" : "text-lg"
  }`;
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
  /** `focus`: the button that was tapped goes away, so the keyboard goes to the step. */
  function go(to: number, way = second, focus = way !== second || to === 0) {
    setSecond(way);
    setI(to);
    if (focus) setBack((b) => ({ n: b.n + 1, toStep: true }));
  }

  const [lesson, setLesson] = useState<LessonPart | null>(null);
  // Its last step is about the child's own number, in the way the child came from.
  const home = lesson && (second ? lesson.back.another : lesson.back.steps);
  const choices = useRef<HTMLParagraphElement>(null);
  const partButton = useRef<HTMLButtonElement>(null);
  const says = useRef<HTMLParagraphElement>(null);
  const [back, setBack] = useState({ n: 0, toStep: false });
  // What is on the screen now, since when: the way out does nothing for a moment after a change.
  const since = useRef(-Infinity);
  const here = `${second}-${i}-${choosing}-${!!lesson}`;
  const was = useRef(here);
  useLayoutEffect(() => {
    if (was.current !== here) since.current = performance.now();
    was.current = here;
  }, [here]);
  const out = () => {
    if (performance.now() - since.current >= REST_MS) onLeave();
  };
  useEffect(() => {
    if (choosing) choices.current?.focus({ preventScroll: true });
  }, [choosing]);
  // Back in the solution: at the button where the child left it, else at the step.
  useEffect(() => {
    if (!back.n) return;
    const to = back.toStep ? says.current : (partButton.current ?? says.current);
    to?.focus({ preventScroll: true });
  }, [back]);
  function toSolution(to = i) {
    setChoosing(false);
    setLesson(null);
    go(to, second, false);
    setBack((b) => ({ n: b.n + 1, toStep: false }));
  }
  function pick(item: Parts["items"][number]) {
    if ("steps" in item) return setLesson(item);
    toSolution();
    go(0, !second);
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
          <PartList parts={parts} heading={choices} onPick={pick} onClose={() => toSolution()} />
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
              onClick={() => (last ? out() : go(i + 1))}
              className={`${look?.next ?? part.main} min-h-12! min-w-0 flex-1`}
            >
              {last ? leave : questionCalmFor(language).nextStep}
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-around gap-2">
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
                onClick={out}
                className={`${link} ${part.link}`}
              >
                {leave}
              </button>
            )}
          </div>
        </>
      )}
      {lesson && home && parts && (
        <TutorDo
          heading={lesson.label}
          prompt={lesson.prompt}
          steps={[...lesson.steps, home.bridge]}
          another={lesson.another && [...lesson.another, home.bridge]}
          wayFrom={lesson.steps.length - 1}
          handsOn={{ grade, ask: true }}
          example
          buddy={props.buddy}
          language={language}
          onClose={() => toSolution()}
          // Never past steps that the child has not seen yet.
          finish={{ label: parts.backTo, go: () => toSolution(Math.min(i, home.at)) }}
        />
      )}
    </section>
  );
}

/** The five choices in the place of the step: big to tap, and one tap back to the solution. */
function PartList({
  parts,
  heading,
  onPick,
  onClose,
}: {
  parts: Parts;
  heading: RefObject<HTMLParagraphElement | null>;
  onPick: (item: Parts["items"][number]) => void;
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
      <p
        id="which-part"
        ref={heading}
        tabIndex={-1}
        className="text-xl leading-snug font-extrabold outline-none"
      >
        {parts.title}
      </p>
      {parts.items.map((x) => (
        <button
          key={x.key}
          type="button"
          data-testid={`part-${x.key}`}
          onClick={() => onPick(x)}
          className={`${look.quiet} min-h-12! text-lg! leading-tight`}
        >
          {x.label}
        </button>
      ))}
      <button
        type="button"
        data-testid="part-back"
        onClick={onClose}
        className={`${look.main} min-h-12! text-lg! leading-tight`}
      >
        {parts.backTo}
      </button>
    </div>
  );
}
