/**
 * How much a child must read in one bubble. A sum, or a row of numbers to count, is one word: the
 * child looks at it and does not read it word by word.
 */
const N = "[R□?\\d](?:[\\d□?/]|,\\d)*(?: \\d{3})*(?: (?:mm|cm|m|km|g|kg|ml|l|ℓ|kl|c)\\b)?";
const SUM = new RegExp(`${N}(?: [+−×÷=<>] ${N})+`, "g");
const ROW = new RegExp(`${N}(?:, ${N})+`, "g");

export const countWords = (text: string) =>
  text
    .replace(/\u00a0/g, " ")
    .replace(SUM, "sum")
    .replace(ROW, "row")
    // 1 000 is one number.
    .replace(/(\d) (?=\d{3}\b)/g, "$1")
    .split(/\s+/)
    .filter((w) => /[\p{L}\d]/u.test(w)).length;
