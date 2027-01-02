"use client";
/**
 * Who explains in a lesson window. Soft Mint: the child's own buddy, standing still (the picture of
 * the step is what moves). The look before it keeps the Wraggies lion.
 */
import { useQuestionLook } from "@/components/sketch/QuestionLook";
import { AnimalArt } from "./animals/AnimalArt";
import css from "./mint.module.css";
import { Mascot } from "./ui";

export function Guide({
  avatarKey,
  happy = false,
  className,
}: {
  avatarKey: string;
  /** The end of a lesson, or the child's own turn. */
  happy?: boolean;
  className: string;
}) {
  if (!useQuestionLook()) return <Mascot className={className} />;
  return (
    <span className={`${css.guide} ${className}`} data-animal={avatarKey} aria-hidden>
      <AnimalArt animal={avatarKey} mood={happy ? "happy" : "idle"} px={56} face />
    </span>
  );
}
