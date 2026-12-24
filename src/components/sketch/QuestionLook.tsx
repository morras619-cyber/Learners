"use client";
/**
 * The look of the answer area on question screens. Without a provider the screens keep the
 * old look; inside <CalmSketchLook> (the intelligent homepage switch) they use the calm
 * Sketchbook parts: answers as flat sticky notes, plain paper keys, the ink Check button.
 * Only looks change here: what is sent and how it is marked stay the same.
 */
import { createContext, useContext, type ReactNode } from "react";
import sk from "./sketch.module.css";

export type QuestionLook = {
  choice: string;
  check: string;
  /** "Next" after an answer. */
  next: string;
  key: string;
  keyDelete: string;
  input: string;
  question: string;
  questionText: string;
  /** A teaching picture's board. */
  board: string;
  /** The child's own buddy beside the question (check-ups and journeys). */
  teacher?: ReactNode;
};

const CALM: QuestionLook = {
  choice: sk.answer,
  check: sk.check,
  next: sk.check,
  key: sk.key,
  keyDelete: `${sk.key} ${sk.keyDelete}`,
  input: sk.answerInput,
  question: sk.question,
  questionText: sk.questionText,
  board: sk.board,
};

const Look = createContext<QuestionLook | null>(null);

/** The calm Sketchbook look, or null for the old look. */
export function useQuestionLook() {
  return useContext(Look);
}

export function CalmSketchLook({
  children,
  teacher,
}: {
  children: ReactNode;
  teacher?: ReactNode;
}) {
  return <Look.Provider value={teacher ? { ...CALM, teacher } : CALM}>{children}</Look.Provider>;
}
