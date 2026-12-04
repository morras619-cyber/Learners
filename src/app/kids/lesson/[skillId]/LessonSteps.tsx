"use client";

import { useState } from "react";
import { messagesFor } from "@/i18n";
import type { LessonScreen } from "@/diagnosis/import";
import { Visual } from "@/components/kids/Visual";
import {
  BackButton,
  BTN_DONE,
  BTN_PRIMARY,
  FractionText,
  HelperBubble,
  ProgressBar,
  TopBar,
} from "@/components/kids/ui";
import { finishLessonAction } from "../../checkup/actions";

/**
 * One screen of the lesson at a time, so there is little to read on each: the helper "says"
 * the step, with the picture below (docs/design/founder-mockup-lesson-screen.jpg).
 */
export function LessonSteps({
  skillId,
  title,
  backHref,
  steps,
  language,
}: {
  skillId: string;
  title: string;
  backHref: string;
  steps: LessonScreen[];
  language: string;
}) {
  const m = messagesFor(language);
  const dx = m.dx.ui;
  const [i, setI] = useState(0);
  const step = steps[i];
  const last = i === steps.length - 1;
  return (
    <div className="flex w-full flex-col items-center gap-5">
      <TopBar back={<BackButton href={backHref} label={dx.backToTopic} />}>
        <ProgressBar
          done={i + 1}
          total={steps.length}
          text={dx.lessonOf(i + 1, steps.length)}
          label={m.kids.progress}
        />
      </TopBar>
      <h1 className="text-3xl font-extrabold text-zinc-900">
        <span aria-hidden>📖</span> {title}
      </h1>
      <HelperBubble testId="lesson-step">
        <FractionText text={step.text} />
      </HelperBubble>
      {step.visual && <Visual visual={step.visual} language={language} />}
      {last ? (
        <form action={finishLessonAction.bind(null, skillId)} className="w-full">
          <button type="submit" className={BTN_DONE}>
            {dx.lessonDone}
          </button>
        </form>
      ) : (
        <button type="button" autoFocus onClick={() => setI(i + 1)} className={BTN_PRIMARY}>
          {dx.lessonNext}
        </button>
      )}
    </div>
  );
}
