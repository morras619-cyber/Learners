"use client";

import { useEffect, useState } from "react";
import { messagesFor } from "@/i18n";
import type { LessonScreen } from "@/diagnosis/import";
import { Visual } from "@/components/kids/Visual";
import {
  BTN_DONE,
  BTN_PRIMARY,
  FractionText,
  HelperBubble,
  IconTile,
  ProgressBar,
  SOFT_SHADOW,
} from "@/components/kids/ui";
import { ArrowRight, BookIcon, Check } from "@/components/kids/icons";
import { finishLessonAction, openLessonAction } from "../../checkup/actions";

/**
 * One screen of the lesson at a time, so there is little to read on each: the helper "says"
 * the step, with the picture below (docs/design/founder-mockup-lesson-screen.jpg).
 */
export function LessonSteps({
  skillId,
  title,
  steps,
  language,
  explanation,
  finishAction,
}: {
  skillId: string;
  /** A teaching sitting's own "I've got it" (I3), already bound; the topic's lesson by default. */
  finishAction?: () => Promise<void>;
  title: string;
  /** 2 = "Learn it another way". */
  explanation: 1 | 2;
  steps: LessonScreen[];
  language: string;
}) {
  const m = messagesFor(language);
  const dx = m.dx.ui;
  const [i, setI] = useState(0);
  // MIF1.2: the topic's lesson is recorded as opened (a teaching sitting records its own).
  useEffect(() => {
    if (!finishAction) void openLessonAction(skillId, explanation);
  }, [finishAction, skillId, explanation]);
  const step = steps[i];
  const last = i === steps.length - 1;
  return (
    <div className="flex w-full flex-col items-center gap-5">
      <ProgressBar
        done={i + 1}
        total={steps.length}
        text={dx.lessonOf(i + 1, steps.length)}
        label={m.kids.progress}
      />
      <div className="flex w-full items-center gap-3 text-left">
        <IconTile tone="sky">
          <BookIcon className="h-9 w-9" />
        </IconTile>
        <h1 className="text-brand-teal text-3xl leading-tight font-black">
          {title}
          {explanation === 2 && (
            <span className="block text-lg font-bold text-zinc-600">{dx.learnOtherWay}</span>
          )}
        </h1>
      </div>
      <HelperBubble testId="lesson-step">
        <FractionText text={step.text} />
      </HelperBubble>
      {step.visual && (
        <div className={`w-full rounded-[28px] bg-white p-4 ring-1 ring-black/5 ${SOFT_SHADOW}`}>
          <Visual visual={step.visual} language={language} />
        </div>
      )}
      {last ? (
        <form
          action={finishAction ?? finishLessonAction.bind(null, skillId, explanation)}
          className="w-full"
        >
          <button type="submit" className={BTN_DONE}>
            <Check className="h-7 w-7" /> {dx.lessonDone}
          </button>
        </form>
      ) : (
        <button type="button" autoFocus onClick={() => setI(i + 1)} className={BTN_PRIMARY}>
          {dx.lessonNext} <ArrowRight className="h-7 w-7" />
        </button>
      )}
    </div>
  );
}
