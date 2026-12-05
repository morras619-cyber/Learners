/**
 * Curriculum topic names are often written in CAPITALS in the ATP ("COMMON FRACTIONS"). On child
 * screens we show them in ordinary sentence case ("Common fractions"), which is easier to read.
 * Display only: the stored wording is never changed (CLAUDE.md: imports never reword).
 * Names that are not all capitals are shown exactly as written.
 */
const KEEP = new Set(["AOL", "RP", "SBA", "HIV", "AIDS", "ATP", "CAPS"]);
const PROPER: Record<string, string> = { JUNE: "June", MARCH: "March" };

export function displayTitle(title: string): string {
  if (!/[A-Z]/.test(title) || title !== title.toUpperCase()) return title;
  let first = true;
  return title.replace(/[A-Za-zÀ-ÿ0-9]+/g, (word) => {
    let out: string;
    if (KEEP.has(word) || /\d/.test(word)) out = word;
    else if (PROPER[word]) out = PROPER[word];
    else out = word.toLowerCase();
    if (first && /^[a-zà-ÿ]/.test(out)) out = out[0].toUpperCase() + out.slice(1);
    first = false;
    return out;
  });
}
