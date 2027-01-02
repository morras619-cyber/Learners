"use client";
/**
 * The look of the answer area on question screens. Without a provider the screens keep the
 * old look; inside <CalmSketchLook> (the intelligent homepage switch) they use the calm
 * Sketchbook parts: answers as flat sticky notes, plain paper keys, the ink Check button.
 * Only looks change here: what is sent and how it is marked stay the same.
 */
import { createContext, useContext, type ReactNode } from "react";
import type { GradeGroup } from "@/lib/grade-group";
import sk from "./sketch.module.css";
import type { StepTone } from "./Teaching";

export type QuestionLook = {
  choice: string;
  check: string;
  /** The one optional help before answering. */
  help: string;
  /** "Next" after an answer. */
  next: string;
  key: string;
  keyDelete: string;
  input: string;
  question: string;
  questionText: string;
  /** A teaching picture's board. */
  board: string;
  /** How a question works, after a second mistake. */
  explain: string;
  /** The grade group: Grades 1-3 read less, Grade 7 is spoken to as a senior. */
  grades?: GradeGroup;
  /** The child's own buddy beside the question (check-ups and journeys). */
  teacher?: ReactNode;
  /** What kind of step this is; "alone" steps say so honestly once help is given (FD-0077). */
  tone?: StepTone;
};

const CALM: QuestionLook = {
  choice: sk.answer,
  check: sk.check,
  help: sk.help,
  next: sk.check,
  key: sk.key,
  keyDelete: `${sk.key} ${sk.keyDelete}`,
  input: sk.answerInput,
  question: sk.question,
  questionText: sk.questionText,
  board: sk.board,
  explain: `${sk.example} text-xl`,
};

const Look = createContext<QuestionLook | null>(null);

/** The calm Sketchbook look, or null for the old look. */
export function useQuestionLook() {
  return useContext(Look);
}

export function CalmSketchLook({
  children,
  teacher,
  tone,
  grades,
}: {
  children: ReactNode;
  /** Shown still and neutral: no mood change or movement while answering (FD-0077). */
  teacher?: ReactNode;
  tone?: StepTone;
  grades?: GradeGroup;
}) {
  const quiet = teacher ? (
    <div className={sk.quiet} data-testid="question-buddy">
      {teacher}
    </div>
  ) : undefined;
  return (
    <Look.Provider value={{ ...CALM, teacher: quiet, tone, grades }}>{children}</Look.Provider>
  );
}
