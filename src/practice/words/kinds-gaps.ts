/**
 * Which small word fits the gap? (DRAFT, 1 January 2027, Grades 4 to 7): place words, words for
 * who owns it, near and far, who and whose, words that sound alike, question words, how-words and
 * the helper that tells the time. kinds-language.ts asks here when it does not know the gap. The
 * same promise: only the answers on the cards together decide which concept it is.
 */
import type { Ask } from "./kinds";

export const GAP_KINDS = [
  "place-word",
  "own-word",
  "point-word",
  "who-which",
  "sounds-alike",
  "ask-word",
  "how-word",
  "time-helper",
] as const;
type Known = (typeof GAP_KINDS)[number] | "time-verb" | "colon" | "semicolon" | "comma";
type Found = { kind: Known | "count-noun"; ask: string } | null;

const set = (s: string) => new Set(s.split("|"));
const PLACE = set("under|over|on|across|between|behind|onder|oor|op|tussen|deur|langs|agter");
const OWN_BEFORE = set("my|your|his|her|our|their|jou|sy|haar");
const OWN_ALONE = set("mine|yours|hers|ours|theirs|myne|joune|syne|hare");
const POINT = set("this|that|these|those|hierdie|daardie");
const WHO = set("who|which|whose|that|what|whom|who's|wat|wie|wie se|watter|waar|waarmee|hy|sy");
const ASK = set("who|what|which|whose|when|where|why|wie|wat|watter|waar|wanneer|waarmee|hoekom");
/** Real words that sound the same (or that children hear as the same) and mean something else. */
const ALIKE = [
  "hear|here",
  "blew|blue",
  "there|their|they're",
  "to|too|two",
  "pair|pear|pare",
  "know|no",
  "sail|sale",
  "lei|ly",
  "wei|wy",
  "ys|eis",
  "vee|fee",
  "reis|rys",
  "hart|hard",
].map(set);

export function gapAsk(q: Ask): Found {
  if (q.format !== "word_bank" || q.passage || q.grade < 4) return null;
  const p = q.prompt.trim();
  const low = (s: string) => s.toLocaleLowerCase("en").trim();
  const right = low(q.right[0] ?? "");
  const others = q.options.map(low).filter((o) => o !== right);
  const [before, after = ""] = p.split("___");
  const first = before.replace(/["'“‘ ]/g, "") === "";
  const next = low(/^\s*([\p{L}']+)/u.exec(after)?.[1] ?? "");

  // ---- marks
  if (others.every((o) => /^[?.!,:;]$/.test(o)) && !/["“]/.test(p)) {
    if (right === ":") return { kind: "colon", ask: "find" };
    if (right === ";") return { kind: "semicolon", ask: "find" };
    if (right === ",")
      return { kind: "comma", ask: /^\p{Lu}\p{L}+$/u.test(before) ? "call" : "list" };
    return null;
  }

  if (/^(much|many)$/.test(right) && others.some((o) => /^(much|many)$/.test(o)))
    return { kind: "count-noun", ask: "much" };
  if (ALIKE.some((g) => g.has(right) && others.some((o) => g.has(o))))
    return { kind: "sounds-alike", ask: "meaning" };
  if (
    first &&
    /\?/.test(after) &&
    ASK.has(right) &&
    others.every((o) => ASK.has(o) || o === "who's")
  )
    return { kind: "ask-word", ask: "word" };
  if (POINT.has(right) && others.some((o) => POINT.has(o)))
    return { kind: "point-word", ask: "one" };
  if (
    !first &&
    /^(who|whose|which|that|wat|wie|wie se)$/.test(right) &&
    others.every((o) => WHO.has(o))
  )
    return { kind: "who-which", ask: "one" };

  if (q.language === "af" && /^(sal|het)$/.test(right) && others.some((o) => /^(sal|het)$/.test(o)))
    return { kind: "time-helper", ask: right };

  if (OWN_ALONE.has(right) && next === "") return { kind: "own-word", ask: "alone" };
  if (
    OWN_BEFORE.has(right) &&
    next !== "" &&
    // "Sy" is also "she", and "haar" also "her": there somebody does something, or gets it.
    !/^(ge\p{L}+|vroeg|to|from|and|en|is|het)$/u.test(next) &&
    !(right === "sy" && !others.includes("hy")) &&
    others.some((o) => /^(me|i|him|he|she|its|hy|hom|ek|jy|sy|ons|dit)$/.test(o))
  )
    return { kind: "own-word", ask: "before" };

  if (PLACE.has(right) && !/\d|o'clock|uur\b/.test(after))
    return { kind: "place-word", ask: "one" };

  if (q.language !== "en") return null;
  if (
    /ly$/.test(right) &&
    others.some((o) => o.length > 2 && right.startsWith(o.slice(0, -1)) && !/ly$/.test(o))
  )
    return { kind: "how-word", ask: "doing" };
  if (/^(was|were|will be) \p{L}+ing$/u.test(right)) return { kind: "time-verb", ask: "busy" };
  if (/^(had|will have) (not )?\p{L}+$/u.test(right)) return { kind: "time-verb", ask: "earlier" };
  return null;
}
