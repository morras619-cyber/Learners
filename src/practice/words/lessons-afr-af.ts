/**
 * The DRAFT Afrikaans lessons of UEI6 together, and which older lesson may stand next to a question
 * that only kinds-afr.ts knows.
 */
import { afrAsk, type AfrAsk } from "./kinds-afr";
import type { WordLesson, WordStep } from "./lesson";
import { AFR_FORM_LESSONS } from "./lessons-afr-forms-af";
import { AFR_LETTER_LESSONS } from "./lessons-afr-letters-af";
import { AFR_MORE_LESSONS } from "./lessons-afr-more-af";

/** The card that fits must not always be in the same place, also not in every second way. */
const spread = (steps: WordStep[], start: number) =>
  steps.map((step, i) => {
    if (step.act?.kind !== "try") return step;
    const { cards } = step.act;
    const at = cards.findIndex((c) => c.fits);
    const by = (at - ((start + i) % cards.length) + cards.length) % cards.length;
    return { ...step, act: { ...step.act, cards: [...cards.slice(by), ...cards.slice(0, by)] } };
  });
export const AFR_LESSONS_AF: WordLesson[] = [
  ...AFR_LETTER_LESSONS,
  ...AFR_FORM_LESSONS,
  ...AFR_MORE_LESSONS,
].map((l, n) => ({ ...l, steps: spread(l.steps, n), another: spread(l.another!, n) }));

/** The older plural lessons, by what they teach. */
const PLURALS: Record<string, string> = {
  "Meer as een lip: een p of twee?": "short-long",
  "Watter meervoud is reg gespel?": "short-long",
  "Meer as een: kom -e of -s by?": "s-or-e",
};
/** Asked in a way that the older lesson of the same kind does not fit: only the new one is given. */
const OWN_LESSON = (a: AfrAsk) =>
  [
    "sentence-order which",
    "sentence-order command",
    "same-letters letters",
    "same-letters in-line",
  ].includes(`${a.kind} ${a.ask}`) ||
  (a.kind === "plural-af" && a.ask === "which-more");

export const oldRule = (l: WordLesson): WordLesson => {
  const side = PLURALS[l.prompt];
  const old = !AFR_LESSONS_AF.some((x) => x.prompt === l.prompt);
  if (!old || !["plural-af", "sentence-order", "same-letters", "word-order"].includes(l.kind))
    return l;
  return {
    ...l,
    when: (q) => {
      const a = afrAsk(q);
      if (!a || a.kind !== l.kind) return l.when?.(q) ?? true;
      // "Vanaand kook Pa" is about the verb in the second place. The others ask something else.
      if (l.kind === "word-order")
        return a.ask === "second" && l.prompt.includes("'Vanaand kook Pa'");
      if (side) return side === a.ask;
      return !OWN_LESSON(a) && (l.when?.(q) ?? true);
    },
  };
};
