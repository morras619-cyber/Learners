// The checks and measurements behind PracticeVisual.js for the skill-gap journeys' pictures
// (D1 sticks and number lines, D2 decimal bars, hundred grids and place-value charts, D3 rows of
// dots and Terms/Number tables). Kept here so node tests can prove every lesson picture the
// server sends is drawn, never silently dropped. Pure functions: nothing is marked or stored.

const whole = (n, max) => Number.isInteger(n) && n >= 0 && n <= max;

/** Loose sticks in groups of five so a child can count them (website review B1): 12 is [5, 5, 2]. */
function looseGroups(ones) {
  if (!whole(ones, 1000)) return [];
  return Array.from({ length: Math.ceil(ones / 5) }, (_, g) => Math.min(5, ones - g * 5));
}

/** A bar's width on the website's fixed scale (MathsVisual.tsx: 9% a unit, never past the edge). */
function barWidth(length) {
  return Math.min(100, Math.max(0, length) * 9) + "%";
}

const cell = (c) => c === null || (typeof c === "string" && c.length <= 12);

/** Can PracticeVisual draw this picture as it came? (false: the words describing it are shown.) */
function pictureFits(v) {
  if (!v || typeof v !== "object") return false;
  switch (v.kind) {
    case "dots":
      // Up to the lessons' largest array (10 rows of 12; D3 uses 6 rows of 7).
      return whole(v.rows, 12) && whole(v.cols, 12) && v.rows * v.cols <= 120;
    case "bars":
      return (
        Array.isArray(v.bars) &&
        v.bars.length > 0 &&
        v.bars.every(
          (b) => Number.isFinite(b?.length) && b.length >= 0 && b.length <= 11 && b.label != null,
        )
      );
    case "bundles":
      return whole(v.hundreds ?? 0, 20) && whole(v.tens, 20) && whole(v.ones, 30);
    case "grid":
      return (
        whole(v.width, 20) &&
        whole(v.height, 20) &&
        v.width > 0 &&
        v.height > 0 &&
        Array.isArray(v.cells) &&
        v.cells.every(
          (c) => Array.isArray(c) && whole(c[0], v.width - 1) && whole(c[1], v.height - 1),
        )
      );
    case "numberLine":
      return (
        Array.isArray(v.numbers) &&
        v.numbers.length >= 2 &&
        v.numbers.every((n) => n === null || Number.isFinite(n)) &&
        Number.isFinite(v.step)
      );
    case "table":
      return (
        typeof v.top === "string" &&
        typeof v.bottom === "string" &&
        Array.isArray(v.columns) &&
        v.columns.length > 0 &&
        v.columns.every((c) => Array.isArray(c) && c.length === 2 && c.every(cell))
      );
    case "placeValue":
      return (
        Array.isArray(v.numbers) &&
        v.numbers.length > 0 &&
        v.numbers.every((n) => Number.isSafeInteger(n) && n >= 0 && String(n).length <= 9)
      );
    default:
      return false;
  }
}

/** The kinds above: the skill-gap journeys' lesson and question pictures. */
const JOURNEY_KINDS = ["dots", "bars", "bundles", "grid", "numberLine", "table", "placeValue"];

module.exports = { looseGroups, barWidth, pictureFits, JOURNEY_KINDS };
