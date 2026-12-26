/**
 * What a child may type in a practice test besides letters and ordinary punctuation (audit WMI3,
 * item B4): the signs and numbers the memos themselves use, like 2%, 31 °C, R15 000, 1914-1918.
 *
 * The marking code (written.ts) is part of the content version and stays as it is. Before it
 * looks at an answer, `inWords` writes these signs as words it already takes ("2%" becomes
 * "2 per cent"). The child's own typing is what is stored and shown (exams/typed-answer.ts).
 *
 * Contact details stay out, as before: no "@", no telephone number, no run of 5 or more digits,
 * unless it is clearly a number: thousands with a space (15 000), rand (R15000), or two years.
 *
 * Used on the server only, for the website and the phone alike.
 */

/** No digit just before or just after, also not across one space, dash, slash, point or comma. */
const START = String.raw`(?<!\p{N}[ \-/.,]?)`;
const END = String.raw`(?![ \-/.,]?\p{N})`;
/** 15 000 to 999 999: never longer, so half a telephone number does not pass as a number. */
const THOUSANDS = new RegExp(
  `${START}([1-9]\\d{1,2}) (\\d{3})(?=[.,]\\d{1,2}(?!\\p{N})|${END})`,
  "gu",
);
const RAND = new RegExp(
  `(?<![\\p{L}\\p{N}])([Rr]) ?([1-9]\\d{1,2})(\\d{3})(?=[.,]\\d{1,2}(?!\\p{N})|${END})`,
  "gu",
);
const YEARS = new RegExp(`${START}(1\\d{3}|20\\d{2}) ?- ?(1\\d{3}|20\\d{2})${END}`, "gu");
/** 082 555 1234 and +27 82 555 1234, whatever stands between the parts. */
const TELEPHONE =
  /(?<!\p{N})(?:\+? ?27[^\p{L}\p{N}]{0,3}|0)\d{2}[^\p{L}\p{N}]{0,3}\d{3}[^\p{L}\p{N}]{0,3}\d{4}(?!\p{N})/u;

/** The same sign in one form: phones turn "-" into a long dash and "..." into one character. */
const plain = (text: string) =>
  text
    .normalize("NFC")
    .replace(/[\u00A0\u2007\u2009\u202F]/g, " ")
    .replace(/[\u2010-\u2015\u2212]/g, "-")
    .replace(/…/g, "...")
    .replace(/℃/g, "°C")
    .replace(/º/g, "°")
    .replace(/％/g, "%");

/** A telephone number, however it is written (also "082,555,1234"). */
export const isTelephone = (text: string) => TELEPHONE.test(plain(text));

const numbers = (text: string, to: string) =>
  text
    .replace(YEARS, (all, a: string, b: string) =>
      Number(a) < Number(b) ? `${a} ${to} ${b}` : all,
    )
    // A point keeps the two parts together as one number for the check that follows.
    .replace(THOUSANDS, "$1.$2")
    .replace(RAND, "$1$2.$3")
    // "10 000 - 20 000": a dash between two such numbers.
    .replace(/(?<=\p{N}\.\p{N}{3}) - (?=\p{N}{2,3}\.\p{N}{3}(?!\p{N}))/gu, ` ${to} `);

/** The answer as the marking code can read it. `oneLine`: a pressed Enter counts as a space. */
export function inWords(raw: string, language: "en" | "af", oneLine: boolean): string {
  const af = language === "af";
  let text = plain(raw);
  if (oneLine) text = text.replace(/\s*[\r\n]+\s*/g, " ");
  if (TELEPHONE.test(text)) return text;
  return numbers(text, af ? "tot" : "to")
    .replace(/ ?° ?C\b/g, af ? " grade" : " degrees")
    .replace(/ ?°/g, af ? " grade" : " degrees")
    .replace(/ ?%/g, af ? " persent" : " per cent")
    .replace(/ ?= ?/g, " is ")
    .replace(/ ?\+ ?(?=\P{N}|$)/gu, af ? " en " : " and ")
    .replace(/ ?\+ ?/g, " plus ")
    .replace(/#(?=\p{L})/gu, "");
}

/** Letters, digits, ordinary punctuation and the signs above; the rest is not sent. */
const NOT_TAKEN = /[^\p{L}\p{M}\p{N}\s.,;:!?'"‘’ʼ“”()\-/%°+=#]/u;

/** Why an answer was not taken, for one short line under the box. */
export type Refusal =
  | { kind: "contact" }
  | { kind: "date" }
  | { kind: "number" }
  | { kind: "sign"; sign: string }
  | { kind: "other" };

/** `reason`: what the server said. Nothing here lets an answer through. */
export function refusal(reason: string, raw: string): Refusal {
  const text = plain(raw);
  if (reason === "long_number") {
    if (TELEPHONE.test(text)) return { kind: "contact" };
    if (/(?<!\p{N})\d{1,4}[/-]\d{1,2}[/-]\d{1,4}(?!\p{N})/u.test(text)) return { kind: "date" };
    return { kind: "number" };
  }
  if (reason !== "not_allowed") return { kind: "other" };
  if (text.includes("@")) return { kind: "contact" };
  const sign = [...(text.match(NOT_TAKEN)?.[0] ?? "")][0];
  return sign ? { kind: "sign", sign } : { kind: "other" };
}
