/**
 * One more picture for the draft lessons: a small drawing made of lines, shapes and words (a shape
 * with its sides counted, a row of things, pizzas cut in pieces). A lesson file works out every
 * place; src/components/kids/TutorDraws.tsx only draws it. `lit` says how far the child is: a part
 * is there from `from` up to `to`. So one drawing can be counted, folded or cut, tap by tap.
 */
import type { DoStep, Act, Pic } from "./act";
import type { Option } from "./wrong-ideas";

export type P = [number, number];
/** Colours and lines, always the ones the app uses already (TutorDraws.tsx). */
export type Ink =
  | "shape" // the flat shapes of the questions
  | "solid" // the 3-D objects of the questions
  | "hidden" // a dashed edge at the back
  | "outline"
  | "pale"
  | "stick" // one stick, and the band round ten of them
  | "band"
  | "fine"
  | "a" // colours for pieces and squares
  | "b"
  | "c"
  | "line" // a plain dark line
  | "thin"
  | "lit" // what is being counted now
  | "spot" // a corner that is counted now
  | "glow" // a face or an area that is counted now
  | "fold" // a fold line, a mirror
  | "ring"
  | "word"
  | "soft" // a word that is less important
  | "good"; // the word or number that was found
export type Part = { ink: Ink; from?: number; to?: number } & (
  | { is: "poly"; pts: P[]; open?: boolean }
  | { is: "path"; d: string }
  | { is: "circle"; at: P; r: number }
  /** `n/d` is drawn as a fraction. */
  | { is: "text"; at: P; t: string; size?: number }
  /** A number that is being counted, in a round spot. It is counting, not an answer. */
  | { is: "count"; at: P; t: string }
  /** An arrow from the first point to the last. */
  | { is: "arrow"; pts: P[] }
);
export type Drawn = {
  kind: "drawn";
  w: number;
  h: number;
  parts: Part[];
  lit: number;
  /** The same for a child who listens; "{n}" is how far the child is. */
  alt: string;
  /** Where to tap to go on from `lit` 0, 1, 2 ...; the last one also for all that follow. */
  taps?: P[];
  /** Places that can be an answer, in the order of the options. */
  spots?: P[];
};
/** A question the lesson asks about its own example. The right answer comes back as `right`. */
export type Choose = { question: string; options: Option[]; right: number; spots?: boolean };

export const W = 340;
export const drawn = (h: number, alt: string, parts: Part[], more: Partial<Drawn> = {}): Drawn => ({
  kind: "drawn",
  w: W,
  h,
  alt,
  parts,
  lit: 0,
  ...more,
});
export const upToLit = (d: Drawn, lit: number): Drawn => ({ ...d, lit });

/** Two drawings that differ only in how far the child is, or in the sum written under them. */
const sameDrawing = (a: Pic, b: Drawn) => {
  const bare = (d: Drawn) => JSON.stringify({ ...d, lit: 0, mark: undefined });
  return a.kind === "drawn" && bare(a) === bare(b);
};

/** What the child does when the step says so itself: a question, or a tap for each new part. */
export function drawnAct(
  was: Pic,
  now: DoStep,
  pic: Pic,
): { act: Exclude<Act, { kind: "look" }>; weight: number } | null {
  if (now.choose) {
    const { question, options, right, spots = false } = now.choose;
    return {
      weight: 4,
      act: {
        kind: "pick",
        ask: "box",
        question,
        pic: now.before ?? (was.kind === "drawn" || pic.kind !== "drawn" ? was : pic),
        options,
        right,
        spots,
        after: pic,
      },
    };
  }
  if (!now.tap || pic.kind !== "drawn") return null;
  const start = sameDrawing(was, pic) && was.kind === "drawn" ? was.lit : 0;
  if (pic.lit <= start) return null;
  const frames = Array.from({ length: pic.lit - start + 1 }, (_, i) => upToLit(pic, start + i));
  return { weight: 2, act: { kind: "tap", ask: "drawn", n: now.tap, frames, taps: 0 } };
}

/** Everything a drawing prints that is not only counting. */
export const printedOn = (d: Drawn): string[] =>
  d.parts.flatMap((p) => (p.is === "text" ? [p.t] : []));

// ---------- Ready-made parts ----------

type When = { from?: number; to?: number };
export const poly = (ink: Ink, pts: P[], when: When = {}): Part => ({
  is: "poly",
  ink,
  pts,
  ...when,
});
export const open = (ink: Ink, pts: P[], when: When = {}): Part => ({
  is: "poly",
  ink,
  pts,
  open: true,
  ...when,
});
export const box = (ink: Ink, x: number, y: number, w: number, h: number, when: When = {}): Part =>
  poly(
    ink,
    [
      [x, y],
      [x + w, y],
      [x + w, y + h],
      [x, y + h],
    ],
    when,
  );
export const path = (ink: Ink, d: string, when: When = {}): Part => ({
  is: "path",
  ink,
  d,
  ...when,
});
/** A ring round a few things: a box with round corners. */
export const ringBox = (x: number, y: number, w: number, h: number, when: When = {}): Part =>
  path(
    "ring",
    `M${x + 14},${y} h${w - 28} a14,14 0 0 1 14,14 v${h - 28} a14,14 0 0 1 -14,14 h${28 - w} a14,14 0 0 1 -14,-14 v${28 - h} a14,14 0 0 1 14,-14 Z`,
    when,
  );
export const disc = (ink: Ink, at: P, r: number, when: When = {}): Part => ({
  is: "circle",
  ink,
  at,
  r,
  ...when,
});
export const text = (at: P, t: string, size = 24, when: When & { ink?: Ink } = {}): Part => ({
  is: "text",
  at,
  t,
  size,
  ...when,
  ink: when.ink ?? "word",
});
export const count = (at: P, n: number | string, when: When = {}): Part => ({
  is: "count",
  ink: "lit",
  at,
  t: String(n),
  ...when,
});
export const arrow = (pts: P[], when: When & { ink?: Ink } = {}): Part => ({
  is: "arrow",
  pts,
  ...when,
  ink: when.ink ?? "lit",
});

const r1 = (x: number) => Math.round(x * 10) / 10;
/** A slice of a round thing: piece `i` of `n`, starting at the top. */
export function slice(
  ink: Ink,
  [cx, cy]: P,
  r: number,
  i: number,
  n: number,
  when: When = {},
): Part {
  const at = (k: number): P => {
    const a = (2 * Math.PI * k) / n - Math.PI / 2;
    return [r1(cx + r * Math.cos(a)), r1(cy + r * Math.sin(a))];
  };
  const [[x1, y1], [x2, y2]] = [at(i), at(i + 1)];
  return path(
    ink,
    `M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${n === 1 ? 1 : 0} 1 ${x2},${y2} Z`,
    when,
  );
}
/** The middle of a set of points. */
export const middle = (pts: P[]): P => [
  r1(pts.reduce((s, p) => s + p[0], 0) / pts.length),
  r1(pts.reduce((s, p) => s + p[1], 0) / pts.length),
];
/** A point `by` further away from `c` than `p`. */
export function outward(p: P, c: P, by: number): P {
  const [dx, dy] = [p[0] - c[0], p[1] - c[1]];
  const len = Math.hypot(dx, dy) || 1;
  return [r1(p[0] + (dx / len) * by), r1(p[1] + (dy / len) * by)];
}
export const along = (a: P, b: P, t: number): P => [
  r1(a[0] + (b[0] - a[0]) * t),
  r1(a[1] + (b[1] - a[1]) * t),
];
