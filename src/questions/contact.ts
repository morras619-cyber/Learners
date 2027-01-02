/**
 * Is there a telephone number, an ID number or an email address in what a child typed?
 *
 * Whatever stands between the digits is taken away first (spaces, points, brackets, and every
 * sign the answer box takes: % + = ° # and the R of rand), so no sign can hide a number. Only
 * letters end a number. Kept apart from typed-signs.ts, which decides how signs are read.
 *
 * It rather refuses a sum too many than lets a number through: "12 500 + 1994" is asked for a
 * word between the numbers. A plain list ("0, 5, 10, 15") and round numbers are left alone.
 */

export type Contact = "contact" | "numbers";

/** Signs that could not be sent before; with them, a web or email address is refused too. */
const NEW_SIGNS = /[+=%°#]/;
const ADDRESS = /[\p{L}\p{N}]\.(?:com|org|net|co\.za)(?![\p{L}\p{N}])/iu;

/** How a number without its first 0 is usually split. */
const SPLITS = new Set(
  "9 2-7 5-4 6-3 3-6 2-3-4 3-2-4 2-4-3 3-3-3 2-3-1-3 2-2-2-3 3-2-2-2 1-1-1-1-1-1-1-1-1".split(" "),
);

type Group = { digits: string; before: string };

/** The groups of digits in each stretch without letters, with what stands before each. */
function stretches(text: string): Group[][] {
  const noUnits = text
    .normalize("NFKC")
    .replace(/° ?\p{L}(?!\p{L})/gu, "°")
    .replace(/(?<!\p{L})[Rr](?=[^\p{L}\p{N}]{0,2}\p{N})/gu, "");
  return noUnits
    .split(/\p{L}+/u)
    .map((s) => [...s.matchAll(/(\P{N}*)(\p{N}+)/gu)].map((m) => ({ before: m[1], digits: m[2] })));
}

const isTimes = (gs: Group[]) =>
  gs.length % 2 === 0 &&
  gs.every((g, i) =>
    i % 2 === 0
      ? /^([01]\d|2[0-3])$/.test(g.digits)
      : g.before === ":" && /^[0-5]\d$/.test(g.digits),
  );

/** "27, 30, 45, 60, 100": numbers that only go up or only go down, with a comma and a space. */
function isOrdered(gs: Group[]) {
  const n = gs.map((g) => Number(g.digits));
  const each = (f: (a: number, b: number) => boolean) =>
    n.every((x, i) => i === 0 || f(n[i - 1], x));
  return gs.length >= 5 && isList(gs) && (each((a, b) => a < b) || each((a, b) => a > b));
}
const isList = (gs: Group[]) => gs.slice(1).every((g) => /^[,;] $/.test(g.before));

/** 100 200 300, or 12 500 - 8 000. */
const isRound = (gs: Group[]) =>
  gs.every((g) => g.digits.endsWith("0")) ||
  gs.slice(1).every((g) => g.digits.length === 1 || /^\d00$/.test(g.digits));

/** An ID number: a birth date, four digits, then 0 or 1, then 8 or 9, and the last digit. */
const ID = /^(?:19|20)?\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{4}[01][89]\d$/;

function check(gs: Group[], tail: boolean): Contact | null {
  const all = gs.map((g) => g.digits).join("");
  if (all.length < 9 || all.length > 15) return null;
  const single = gs.every((g) => g.digits.length === 1);
  if (/^0[1-8]\d{8}$/.test(all) && (gs[0].digits.length > 1 || single))
    return tail || isOrdered(gs) ? null : "contact";
  if (/^(?:00)?270?[1-8]\d{8}$/.test(all)) return isOrdered(gs) ? null : "contact";
  if (ID.test(all) && !isList(gs)) return "contact";
  if (/^[1-8]\d{8}$/.test(all) && SPLITS.has(gs.map((g) => g.digits.length).join("-")))
    return isList(gs) || isRound(gs) ? null : "numbers";
  return null;
}

/**
 * "contact": a telephone number, ID number or address. "numbers": nine digits that could be a
 * telephone number without its 0, or a sum. null: neither.
 */
export function findContact(text: string): Contact | null {
  if (NEW_SIGNS.test(text) && ADDRESS.test(text)) return "contact";
  let found: Contact | null = null;
  for (const gs of stretches(text)) {
    if (isTimes(gs)) continue;
    for (let from = 0; from < gs.length; from++)
      for (let to = from + 1; to <= gs.length; to++) {
        const part = gs.slice(from, to);
        // "12,05 13,10 14,20": 05 is the end of an amount, not the start of a number.
        const tail =
          from > 0 &&
          part[0].digits.length === 2 &&
          /^[.,:]$/.test(part[0].before) &&
          !part.some((g) => NEW_SIGNS.test(g.before));
        const x = check(part, tail);
        if (x === "contact") return x;
        found ??= x;
      }
  }
  return found;
}
