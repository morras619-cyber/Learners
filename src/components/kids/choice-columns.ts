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
