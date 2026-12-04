"use client";

import { useState } from "react";
import { messagesFor } from "@/i18n";
import type { LessonScreen } from "@/diagnosis/import";
import { Visual } from "@/components/kids/Visual";
import { keepMixedTogether } from "@/diagnosis/fractions";
import { finishLessonAction } from "../../checkup/actions";

/** One step of the lesson at a time, so there is little to read on each screen. */
export function LessonSteps({
  skillId,
  steps,
  language,
}: {
  skillId: string;
  steps: LessonScreen[];
  language: string;
}) {
  const dx = messagesFor(language).dx.ui;
  const [i, setI] = useState(0);
  const step = steps[i];
  const last = i === steps.length - 1;
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <p className="w-full text-lg text-zinc-700">{dx.lessonOf(i + 1, steps.length)}</p>
      <p className="text-2xl font-semibold whitespace-pre-line" data-testid="lesson-step">
        {keepMixedTogether(step.text)}
      </p>
      {step.visual && <Visual visual={step.visual} language={language} />}
      {last ? (
        <form action={finishLessonAction.bind(null, skillId)} className="w-full">
          <button
            type="submit"
            className="min-h-16 w-full rounded-2xl bg-green-600 text-2xl font-bold text-white"
          >
            {dx.lessonDone}
          </button>
        </form>
      ) : (
        <button
          type="button"
          autoFocus
          onClick={() => setI(i + 1)}
          className="min-h-16 w-full rounded-2xl bg-blue-700 text-2xl font-bold text-white"
        >
          {dx.lessonNext}
        </button>
      )}
    </div>
  );
}
