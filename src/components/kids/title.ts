/**
 * Curriculum topic names are often written in CAPITALS in the ATP ("COMMON FRACTIONS"). On child
 * screens we show them in ordinary sentence case ("Common fractions"), which is easier to read.
 * Display only: the stored wording is never changed (CLAUDE.md: imports never reword).
 * Words in capitals inside mixed names ("WHOLE NUMBERS: Division") are lowered the same way.
 */
const KEEP = new Set(["AOL", "RP", "SBA", "HIV", "AIDS", "ATP", "CAPS"]);
const PROPER: Record<string, string> = { JUNE: "June", MARCH: "March" };

export function displayTitle(title: string): string {
  if (!/[A-Z]{2}/.test(title)) return title;
  let first = true;
  return title.replace(/[A-Za-zÀ-ÿ0-9]+/g, (word) => {
    let out = word;
    const shouting = word.length > 1 && /[A-Z]/.test(word) && word === word.toUpperCase();
    if (shouting && !KEEP.has(word) && !/\d/.test(word)) out = PROPER[word] ?? word.toLowerCase();
    if (first && /^[a-zà-ÿ]/.test(out)) out = out[0].toUpperCase() + out.slice(1);
    first = false;
    return out;
  });
}
