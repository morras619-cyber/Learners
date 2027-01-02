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
import { lettersAsk, plainAsk, soundAsked } from "./kinds-afr-letters";
import { formsAsk } from "./kinds-afr-forms";
import { moreAsk } from "./kinds-afr-more";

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
  // kinds-afr-more.ts
  "gap-build",
  "word-count",
  "speech-marks",
  "belongs",
  "sound-twins",
  "clash-pair",
  "stem-word",
  "hyphen",
  "strong-form",
  "reflex",
  "word-job",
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
  | "word-order"
  | "order-events"
  | "sentence-marks"
  | "sentence-job"
  | "before-noun"
  | "count-noun"
  | "compare"
  | "place-word"
  | "gap-word"
  | "main-idea"
  | "read-find"
  | "abc"
  | "adj-form"
  | "joining"
  | "passive";
export type AfrKind = (typeof AFR_KINDS)[number] | Older;
export type AfrAsk = { kind: AfrKind; ask: string };

export function afrAsk(q: Ask): AfrAsk | null {
  if (q.language !== "af" || !/^AFR(HL|FAL)$/.test(q.subject)) return null;
  return lettersAsk(q) ?? formsAsk(q) ?? moreAsk(q);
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
  const p = plainAsk(q.prompt);
  const right = plainAsk(q.right[0] ?? "");
  switch (a.kind) {
    case "letter-find": {
      // Y is one letter with the sound of ei.
      const y = a.ask === "in-one" && soundAsked(q)?.letters === "y";
      return y ? "middle-pair" : (FOUND[a.ask] ?? null);
    }
    case "tense":
      if (a.ask !== "which-time")
        return (
          { "make-past": "past", helper: "future", now: "present", "to-now": "present" }[a.ask] ??
          null
        );
      // True or false, and matching: all three times are weighed.
      if (q.format === "true_false" || q.format === "match") return "which-time";
      return TIMES.find(([, re]) => re.test(p))?.[0] ?? "which-time";
    case "more-less":
      return /\bmeer\b/.test(p) ? "more" : /\bminder\b/.test(p) ? "less" : (MORE[right] ?? null);
    case "sentence-job":
      return /vraag|vrae/.test(p) ? "question" : /bevel/.test(p) ? "command" : "statement";
    case "sentence-marks":
      if (a.ask === "name-word") return a.ask;
      return /hoofletter/.test(right) ? "capital" : "end-mark";
    case "stand-in":
      if (a.ask === "whose") return a.ask;
      // Matching who with hy, sy and hulle has no one right word: hy or sy is the hard part.
      return /^(hy|sy)?$/.test(right) ? "hy-sy" : right;
    case "sound-box":
      return a.ask === "spot" ? "place" : a.ask;
    case "plural-af":
    case "sound-swap":
    case "spell-length":
    case "split-word":
    case "join-parts":
    case "same-letters":
    case "word-order":
    case "built-word":
      return a.ask;
    case "before-noun":
      return a.ask === "known" ? "die" : "'n";
    default:
      return null;
  }
}
const FOUND: Record<string, string> = {
  "start-1": "start-one",
  "start-2": "start-blend",
  "start-3": "start-blend",
  "end-1": "end-letters",
  "end-2": "end-letters",
  "end-t": "end-letters",
  "end-part": "end-part",
  "in-one": "middle-short",
  "in-short": "middle-short",
  "in-long": "middle-long",
  "in-pair": "middle-pair",
  "in-three": "middle-pair",
};
const TIMES: [string, RegExp][] = [
  ["past", /\bverlede tyd\b|\b(al|reeds|gister) gebeur\b|\bvan gister\b/],
  ["future", /\btoekomende tyd\b|\bgebeur later\b|\bnog gebeur\b|\bvertel van môre/],
  ["present", /\bteenwoordig(e tyd)?\b|\bnou( gebeur)?\?$/],
];
/** "Lebo het ___." asks for the word itself. */
const MORE: Record<string, string | undefined> = { meer: "more", minder: "less" };
