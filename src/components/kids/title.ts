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

/**
 * The names of a list of topics as a child sees them. The ATP sometimes gives two topics of one
 * term the same name ("Time" and "Time"): they are different work, so they get a number, and the
 * child can tell which one they opened. Nothing is reworded.
 */
export function distinctTitles(
  topics: readonly { id: string; title: string }[],
  nameOf: (title: string) => string = displayTitle,
) {
  const names = topics.map((t) => nameOf(t.title));
  return new Map(
    topics.map((t, i) => {
      const same = names.filter((n) => n === names[i]).length;
      const nth = names.slice(0, i + 1).filter((n) => n === names[i]).length;
      return [t.id, same > 1 ? `${names[i]} (${nth})` : names[i]];
    }),
  );
}
