/** How an answer note is laid out, so that every choice can be read in full on a small phone. */

/** The most characters without a place to break that fit beside another note at 320px. */
const FITS_BESIDE = 7;

/** What the browser may not break: "806 768 423," is one piece (non-breaking spaces). */
export const pieces = (text: string) => text.split(/[ \n]+|(?<=-)/);
const longestPiece = (text: string) => Math.max(...pieces(text).map((w) => w.length));

/** Two answers side by side, or one under the other when there are three or a piece is long. */
export const choiceColumns = (choices: string[] = []) =>
  choices.length === 3 || choices.some((c) => longestPiece(c) > FITS_BESIDE)
    ? "grid-cols-1"
    : "grid-cols-2";

/** Three this short ("130", "<") fit in one row, also at 320px. */
const THREE_BESIDE = 3;

/** An answer longer than this runs over a line on a phone: smaller letters, from the left. */
const ONE_LINE = 15;

/**
 * The calm look (founder's phone, 25 December 2026: number lists were crammed into two columns).
 * Two side by side only when every whole answer fits on one line there; otherwise one under the
 * other. Three very short ones share a row, so that a tip and the question fit above them. Lists and sentences are smaller (20px) and start at the left with digits of one width,
 * so they can be compared and all of them are on the screen together.
 */
export function calmChoices(choices: string[] = []) {
  const longest = Math.max(0, ...choices.map((c) => c.length));
  const columns =
    choices.length === 3 && longest <= THREE_BESIDE
      ? "grid-cols-3"
      : choices.length === 3 || longest > FITS_BESIDE
        ? "grid-cols-1"
        : "grid-cols-2";
  return { columns, words: longest > ONE_LINE ? "text-left text-xl tabular-nums" : "text-3xl" };
}
