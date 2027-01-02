"use client";

/**
 * After a second mistake (calm look): only how it works, one step at a time, with one clear
 * button. The new question waits until the child asks for it (founder on a phone, 25 December
 * 2026). What is recorded, and the new question itself, are the same as before.
 */
import { useId, useState } from "react";
import { messagesFor } from "@/i18n";
import { questionCalmFor } from "@/i18n/question-calm";
import { useQuestionLook } from "@/components/sketch/QuestionLook";
import { BulbIcon } from "./icons";
import { usePracticeLook } from "./practice-look";
import { intoView, startHere } from "./into-view";
import { FractionText } from "./ui";
import { workedSteps } from "./worked-steps";

export function ExplainFirst({
  answer,
  workedStep,
  mixUp,
  language,
  onReady,
  onShowSteps,
}: {
  answer: string;
  workedStep: string;
  /** What the mistake usually comes from (check-ups and teaching), said first. */
  mixUp?: string | null;
  language: string;
  onReady: () => void;
  /** Opens the drawn steps of this question, where it has them. */
  onShowSteps?: () => void;
}) {
  const m = messagesFor(language);
  const words = questionCalmFor(language);
  const look = useQuestionLook();
  const part = usePracticeLook();
  const title = useId();
  const steps = [...(mixUp ? [mixUp] : []), ...workedSteps(workedStep, answer)];
  const [shown, setShown] = useState(1);
  const more = shown < steps.length;
  return (
    <>
      <section
        data-testid="help-explained"
        aria-labelledby={title}
        className={`${look?.explain} ${part.words} scroll-mt-32`}
      >
        <p id={title} ref={startHere} tabIndex={-1} className="text-2xl font-extrabold">
          {m.help.hereIsHow}
        </p>
        <p data-testid="right-answer" className="mt-1 font-bold">
          {m.kids.rightAnswerWas} <FractionText text={answer} />
        </p>
        <div aria-live="polite">
          {steps.slice(0, shown).map((s, i) => (
            <p
              key={i}
              data-testid="explained-step"
              ref={i > 0 ? intoView : undefined}
              className="mt-3 scroll-mb-28"
            >
              <FractionText text={s} />
            </p>
          ))}
        </div>
      </section>
      <button
        type="button"
        data-testid={more ? "next-step-shown" : "try-new"}
        onClick={more ? () => setShown(shown + 1) : onReady}
        className={look ? `${look.next} ${part.act}` : undefined}
      >
        {more ? words.nextStep : words.tryNew}
      </button>
      {onShowSteps && (
        <button type="button" onClick={onShowSteps} className={look?.help}>
          <BulbIcon /> {words.showSteps}
        </button>
      )}
    </>
  );
}
