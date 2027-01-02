"use client";
/**
 * Very big letters on a small screen (200% on a phone), for the lesson windows (TutorDo, WordTutor,
 * SubjectTutor): the buttons, which else stay in sight at the bottom, would cover the words of the
 * step. So there they stand under each other at the end of the step, and every next step or reply
 * starts at its words. Measured in letters, so a screen with letters of the normal size never gets
 * here: less than 26 by 26, or less than 14 high.
 */
import { useEffect, useRef, type RefObject } from "react";

/** On the window itself: its size is what is measured. */
export const SCREEN = "[container-type:size]";
/** On the row of buttons, next to `sticky`. */
export const BIG_FOOT =
  "[@container_((max-height:26rem)_and_(max-width:26rem))_or_(max-height:14rem)]:static [@container_((max-height:26rem)_and_(max-width:26rem))_or_(max-height:14rem)]:flex-wrap [@container_((max-height:26rem)_and_(max-width:26rem))_or_(max-height:14rem)]:grid-cols-1";
/** On a button that else shares its row. */
export const BIG_BUTTON =
  "[@container_((max-height:26rem)_and_(max-width:26rem))_or_(max-height:14rem)]:basis-full";

/** `place`: changes with every step and every reply; `says`: the words; `foot`: has BIG_FOOT. */
export function useWordsFirst(
  place: string,
  says: RefObject<HTMLElement | null>,
  foot: RefObject<HTMLElement | null>,
) {
  const was = useRef(place);
  useEffect(() => {
    if (was.current === place) return;
    was.current = place;
    if (foot.current && getComputedStyle(foot.current).position === "static")
      says.current?.scrollIntoView({ block: "start" });
  }, [place, says, foot]);
}
