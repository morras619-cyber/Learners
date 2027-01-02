/** Moving the screen and the focus to what a child should look at next (calm question screens). */
import { useEffect, useRef } from "react";

/** Scrolls only as far as needed; without movement for who asked their phone for less of it. */
export function intoView(el: HTMLElement | null) {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el?.scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" });
}

/**
 * From the top of the page; under a long story, with this near the top (scroll-mt leaves the
 * question above it in sight). Focus, so it is read aloud.
 */
export function startHere(el: HTMLElement | null) {
  if (!el) return;
  el.focus({ preventScroll: true });
  window.scrollTo(0, 0);
  if (el.getBoundingClientRect().bottom > window.innerHeight) el.scrollIntoView({ block: "start" });
}

/** Back at the question with a tip: from the top of the page, or with the question at the top. */
export function withQuestion(tip: HTMLElement | null, question: HTMLElement | null) {
  if (!tip || !question) return;
  tip.focus({ preventScroll: true });
  window.scrollTo(0, 0);
  const card = question.closest("[data-question-card]");
  if (!card || card.getBoundingClientRect().bottom <= window.innerHeight) return;
  question.scrollIntoView({ block: "start" });
  // A long question with a big picture: the tip itself comes first.
  tip.scrollIntoView({ block: "nearest" });
}

/**
 * For the question itself: a new question starts at the top of the page with the focus on it, not
 * where the last button was (at the story, when there is one to read first). The answer box keeps the focus (it names the question itself).
 * `turn` counts the questions this card has shown; the first of a round leaves the focus alone.
 */
export function useNewQuestion(turn: number, on: boolean) {
  const ref = useRef<HTMLParagraphElement & HTMLHeadingElement>(null);
  useEffect(() => {
    if (!on) return;
    if (document.activeElement instanceof HTMLInputElement) window.scrollTo(0, 0);
    else {
      ref.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once for each question
  }, [turn]);
  return ref;
}
