/**
 * Pictures that help a child think about a question. Each one is a small description that
 * the child's screen draws (src/app/kids/practice/[sessionId]/Visual.tsx). They never
 * contain the answer itself.
 */
export type Visual =
  /** `rows` rows of `cols` dots (multiplication, or sharing for division). */
  | { kind: "dots"; rows: number; cols: number }
  /** Dots in pairs, to see if one is left over (odd or even). */
  | { kind: "pairs"; count: number }
  /** A number line with jumps; null is the missing number. */
  | { kind: "numberLine"; numbers: (number | null)[]; step: number; forwards: boolean }
  /** A number between two round numbers. */
  | { kind: "roundLine"; below: number; above: number; value: number }
  /** Numbers in a place-value chart; optionally one digit highlighted (place: 0 = units). */
  | { kind: "placeValue"; numbers: number[]; highlightPlace?: number }
  /** A sum written in columns, as on paper. */
  | { kind: "columns"; a: number; b: number; op: "+" | "−" }
  /** Two fractions shaded on one bar of `d` parts. */
  | { kind: "fractionBars"; a: number; b: number; d: number }
  /** One bar per fraction, cut into d equal parts with n coloured (check-ups and lessons). */
  | { kind: "fractionStrips"; strips: { n: number; d: number; label?: string }[] }
  /** A bar: the whole, with the known part and the missing part. */
  | { kind: "barModel"; part: number; total: number };

/** Small enough to draw as dots? */
export const DOTS_LIMIT = 40;
