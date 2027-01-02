"use client";

import { useEffect, useState, type ReactNode } from "react";
import mint from "@/components/kids/mint.module.css";
import sk from "@/components/sketch/sketch.module.css";
import { messagesFor } from "@/i18n";
import type { LessonScreen } from "@/diagnosis/import";
import { ReadToMe } from "@/components/kids/ReadToMe";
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
  teacher,
}: {
  skillId: string;
  /**
   * The calm Sketchbook look (intelligent homepage switch): the child's own buddy, who
   * explains each step. Without it the lesson keeps its old look.
   */
  teacher?: ReactNode;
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
  const finish = finishAction ?? finishLessonAction.bind(null, skillId, explanation);
  if (teacher)
    return (
      <div className="flex w-full flex-col gap-5">
        <div className={mint.progress}>
          <ProgressBar
            done={i + 1}
            total={steps.length}
            text={dx.lessonOf(i + 1, steps.length)}
            label={m.kids.progress}
          />
        </div>
        <h1 className={`text-3xl leading-tight ${mint.name}`}>
          {title}
          {explanation === 2 && (
            <span className={`block text-lg font-bold ${mint.soft}`}>{dx.learnOtherWay}</span>
          )}
        </h1>
        {/* The buddy explains; the picture gets a big board (beside it on a computer). */}
        <div className={`${sk.lesson} ${step.visual ? sk.lessonWide : ""}`}>
          <div className={sk.teacher}>
            {teacher}
            <p className={`${sk.speech} ${mint.words}`} data-testid="lesson-step">
              <FractionText text={step.text} />
            </p>
          </div>
          <ReadToMe text={step.text} language={language} part="lesson" />
          {step.visual && (
            <div className={sk.board} data-testid="lesson-board">
              <Visual visual={step.visual} language={language} />
            </div>
          )}
        </div>
        <div className="mx-auto w-full max-w-xl">
          {last ? (
            <form action={finish}>
              <button type="submit" className={`${sk.check} mx-auto flex!`}>
                <Check className="h-7 w-7" /> {dx.lessonDone}
              </button>
            </form>
          ) : (
            <button
              type="button"
              autoFocus
              onClick={() => setI(i + 1)}
              className={`${sk.check} mx-auto flex!`}
            >
              {dx.lessonNext} <ArrowRight className="h-7 w-7" />
            </button>
          )}
        </div>
      </div>
    );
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
      <ReadToMe text={step.text} language={language} part="lesson" />
      {step.visual && (
        <div className={`w-full rounded-[28px] bg-white p-4 ring-1 ring-black/5 ${SOFT_SHADOW}`}>
          <Visual visual={step.visual} language={language} />
        </div>
      )}
      {last ? (
        <form action={finish} className="w-full">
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
