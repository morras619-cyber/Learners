/**
 * What a child may type in a practice test besides letters and ordinary punctuation (audit WMI3,
 * item B4): the signs and numbers the memos themselves use, like 2%, 31 °C, R15 000, 1914-1918.
 *
 * The marking code (written.ts) is part of the content version and stays as it is. Before it
 * looks at an answer, `inWords` writes these signs as words it already takes ("2%" becomes
 * "2 per cent"). The child's own typing is what is stored and shown (exams/typed-answer.ts).
 *
 * "=" and "+" are taken in longer written answers only, which a parent always marks: in a short
 * answer the app marks itself, "Neo = not late" would get the mark for the word "is" that the
 * question asks for.
 *
 * Contact details stay out (contact.ts): no "@", no telephone number, no run of 5 or more digits,
 * unless it is clearly a number: thousands with a space (15 000), rand (R15000), or two years.
 *
 * Used on the server only, for the website and the phone alike.
 */
import { findContact } from "./contact";
import type { WrittenFormat } from "./written";

/** No digit just before or just after, also not across one space, dash, slash, point or comma. */
const START = String.raw`(?<!\p{N}[ \-/.,]?)`;
const END = String.raw`(?![ \-/.,]?\p{N})`;
/** 15 000 to 999 999; smaller ones need no help. */
const THOUSANDS = new RegExp(
  `${START}([1-9]\\d{1,2}) (\\d{3})(?=[.,]\\d{1,2}(?!\\p{N})|${END})`,
  "gu",
);
/** 1 200 000, 60 604 992 and 150 000 000: never nine digits that could be a telephone number. */
const MILLIONS = new RegExp(
  `${START}(?:([1-9]\\d?) (\\d{3}) (\\d{3})|([1-9]\\d\\d) (000) (000))${END}`,
  "gu",
);
/** 5 000 - 10 000 */
const RANGE = new RegExp(
  `${START}([1-9]\\d{0,2}) (\\d{3}) ?- ?([1-9]\\d{0,2}) (\\d{3})${END}`,
  "gu",
);
const RAND = new RegExp(
  `(?<![\\p{L}\\p{N}])([Rr]) ?([1-9]\\d{1,2})(\\d{3})(?=[.,]\\d{1,2}(?!\\p{N})|${END})`,
  "gu",
);
const YEARS = new RegExp(`${START}(1\\d{3}|20\\d{2}) ?- ?(1\\d{3}|20\\d{2})${END}`, "gu");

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

/** Something private, or numbers that could be: refused before anything else is looked at. */
export const contactIn = (text: string) => findContact(plain(text));

type Say = Record<"to" | "degrees" | "percent" | "is" | "and" | "plus", string>;
const SAY: Record<"en" | "af", Say> = {
  en: {
    to: " to ",
    degrees: " degrees",
    percent: " per cent",
    is: " is ",
    and: " and ",
    plus: " plus ",
  },
  af: {
    to: " tot ",
    degrees: " grade",
    percent: " persent",
    is: " is ",
    and: " en ",
    plus: " plus ",
  },
};
/** Never longer than what was typed, and never a word that a question could ask for. */
const SHORT: Say = { to: ";", degrees: "d", percent: "p", is: ":", and: ";", plus: ";" };

/**
 * The answer as the marking code can read it. `short`: when the words would make an answer too
 * long that fitted the box. A sign that is not taken here stays, and is then refused.
 */
export function inWords(
  raw: string,
  language: "en" | "af",
  format: WrittenFormat,
  short = false,
): string {
  const say = short ? SHORT : SAY[language];
  let text = plain(short ? raw.replace(/…/g, ".") : raw);
  // A pressed Enter in a short answer counts as a space.
  if (format !== "written") text = text.replace(/\s*[\r\n]+\s*/g, " ");
  text = text
    .replace(YEARS, (all, a: string, b: string) =>
      Number(a) < Number(b) ? `${a}${say.to}${b}` : all,
    )
    // A point keeps the parts together as one number for the check that follows.
    .replace(RANGE, `$1.$2${say.to}$3.$4`)
    .replace(MILLIONS, (all) => all.replace(/ /g, "."))
    .replace(THOUSANDS, "$1.$2")
    .replace(RAND, short ? "$2.$3" : "$1$2.$3")
    .replace(/ ?° ?C\b/g, say.degrees)
    .replace(/ ?°/g, say.degrees)
    // Only behind a number: "someone%40example" is no percentage.
    .replace(/(?<=\p{N}) ?%(?!\p{N})/gu, say.percent)
    .replace(/#(?=\p{L})/gu, "");
  if (format !== "written") return text;
  return text
    .replace(/ ?= ?/g, say.is)
    .replace(/ ?\+ ?(?=\P{N}|$)/gu, say.and)
    .replace(/ ?\+ ?/g, say.plus);
}

/** Letters, digits and ordinary punctuation: what the marking code takes (written.ts). */
const NOT_TAKEN = /[^\p{L}\p{M}\p{N}\s.,;:!?'"‘’“”()\-/]/u;

/** Why an answer was not taken, for one short line under the box. */
export type Refusal =
  | { kind: "contact" }
  | { kind: "date" }
  | { kind: "number" }
  | { kind: "between" }
  | { kind: "sign"; sign: string }
  | { kind: "other" };

/** `reason`: what the server said. Nothing here lets an answer through. */
export function refusal(
  reason: string,
  raw: string,
  language: "en" | "af",
  format: WrittenFormat,
): Refusal {
  const text = plain(raw);
  if (reason === "long_number") {
    if (contactIn(raw) === "contact") return { kind: "contact" };
    if (
      /(?<![\p{N}/-])(?:\d{1,2}[/-]\d{1,2}[/-]\d{4}|\d{4}[/-]\d{1,2}[/-]\d{1,2}|\d{1,2}\/\d{1,2}\/\d{2})(?![\p{N}/-])/u.test(
        text,
      )
    )
      return { kind: "date" };
    const run = text.match(/\p{N}{5,}/u)?.[0];
    if (!run) return { kind: "between" };
    return { kind: run.length <= 6 || /^\d{1,3}0{6}$/.test(run) ? "number" : "contact" };
  }
  if (reason !== "not_allowed") return { kind: "other" };
  if (/[@＠]/.test(text)) return { kind: "contact" };
  const sign = [...(inWords(raw, language, format).match(NOT_TAKEN)?.[0] ?? "")][0];
  return sign ? { kind: "sign", sign } : { kind: "other" };
}
