/**
 * Afrikaans questions of Huistaal and Eerste Addisionele Taal that no other rule knows (DRAFT,
 * 1 January 2027, UEI6). Afrikaans is taught in its own right here: open and closed syllables, d or
 * t at the end, two dots on a letter, het ... ge-, 'n or die, joined words and made words.
 *
 * Asked last, and only for Afrikaans. The same promise as in kinds.ts: a rule answers only when the
 * question itself settles which thinking it needs. Word meanings and facts ("Waar is die hond?",
 * f or v) have no rule here on purpose: a child knows them or learns them, no lesson works them out.
 */
import type { Ask } from "./kinds";
import { lettersAsk } from "./kinds-afr-letters";
import { formsAsk } from "./kinds-afr-forms";

/** Kinds of their own. The rules also use older kinds (plural-af, tense, rhyme and others). */
export const AFR_KINDS = [
  "letter-find",
  "sound-box",
  "sound-swap",
  "word-inside",
  "spell-end",
  "spell-length",
  "two-dots",
  "stand-in",
  "more-less",
  "built-word",
] as const;
type Older =
  | "plural-af"
  | "tense"
  | "rhyme"
  | "syllables"
  | "split-word"
  | "join-parts"
  | "same-letters"
  | "sentence-order"
  | "sentence-marks"
  | "sentence-job"
  | "before-noun"
  | "count-noun"
  | "compare"
  | "place-word"
  | "gap-word"
  | "main-idea"
  | "read-find";
export type AfrKind = (typeof AFR_KINDS)[number] | Older;
export type AfrAsk = { kind: AfrKind; ask: string };

export function afrAsk(q: Ask): AfrAsk | null {
  if (q.language !== "af" || !/^AFR(HL|FAL)$/.test(q.subject)) return null;
  return lettersAsk(q) ?? formsAsk(q);
}
/** For a lesson's own condition: only the questions that ask this. */
export const asksAfr =
  (kind: AfrKind, ...sides: string[]) =>
  (q: Ask): boolean => {
    const a = afrAsk(q);
    return a?.kind === kind && sides.includes(a.ask);
  };

/**
 * Which side of its kind a question asks, so that a later check can ask each side: start, middle or
 * end; -e or -s; past or future. Null where one side is fair, or where no rule here knows.
 */
export function afrSide(q: Ask): string | null {
  const a = afrAsk(q);
  if (!a) return null;
  switch (a.kind) {
    case "letter-find":
      return a.ask.split("-")[0] === "in" ? "middle" : a.ask.split("-")[0];
    case "tense": {
      if (a.ask !== "which-time")
        return { "make-past": "past", helper: "future", now: "present" }[a.ask] ?? null;
      const asked = /\b(verlede|teenwoordige|toekomende) tyd\b/.exec(q.prompt.toLowerCase())?.[1];
      // True or false, and matching: all three times are weighed.
      if (!asked || q.format === "true_false" || q.format === "match") return "which-time";
      return { verlede: "past", teenwoordige: "present", toekomende: "future" }[asked] ?? null;
    }
    case "plural-af":
    case "sound-box":
    case "sound-swap":
    case "spell-length":
    case "split-word":
    case "join-parts":
    case "same-letters":
    case "sentence-marks":
    case "built-word":
      return a.ask;
    case "before-noun":
      return a.ask === "any" ? "'n" : "die";
    default:
      return null;
  }
}
