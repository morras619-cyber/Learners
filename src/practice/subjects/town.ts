/**
 * A small made-up town on a grid, as data. Which block, which direction and which way back are worked
 * out here; no sentence in a lesson says a block or a direction that code did not work out.
 *
 * Sources: CAPS Social Sciences Grades 4-6 (2011), page 27: alpha-numeric grid references, "reading
 * and giving grid references on a simple, large scale map", compass directions N, S, E and W on a map;
 * page 30: eight points of the compass. 2023-24 ATP Social Sciences Grade 4, page 2 (Term 2), Grade 5,
 * page 1, and Grade 7, page 1 (compass directions on a local sketch map; index and grid in a street
 * guide). Columns are letters from left to right and rows are numbers from top to bottom, as in the
 * stored questions of SSG-G4-T2-01-04.
 */
export const DIRS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"] as const;
export type Dir = (typeof DIRS)[number];
export type PlaceKey = "school" | "clinic" | "shop" | "dam" | "church" | "farm";
export type Place = { key: PlaceKey; block: string; name: string };

export const COLS = 5;
export const ROWS = 4;

export type TownScene = {
  kind: "town";
  places: Place[];
  /** Letters and numbers along the edge. */
  refs?: true;
  /** The compass, with its letters in the lesson's language. */
  compass?: Record<"N" | "E" | "S" | "W", string>;
  col?: string;
  row?: string;
  /** One block with a thick edge. */
  block?: string;
  walker?: string;
  /** The blocks walked through, from the start. */
  trail?: string[];
  /** Compass lines drawn from this block: stand here. */
  stand?: string;
  /** With the lines halfway too. */
  eight?: true;
};
/** A compass to fill in. */
export type RoseScene = {
  kind: "rose";
  letters: Record<Dir, string>;
  placed: Dir[];
  /** Where the eight places are, or only the four. */
  eight?: true;
  lit?: Dir;
};

export const at = (block: string) => ({
  c: block.charCodeAt(0) - 65,
  r: Number(block.slice(1)) - 1,
});
export const blockOf = (c: number, r: number) => `${String.fromCharCode(65 + c)}${r + 1}`;
export const LETTERS = Array.from({ length: COLS }, (_, c) => String.fromCharCode(65 + c));
export const NUMBERS = Array.from({ length: ROWS }, (_, r) => String(r + 1));
export const BLOCKS = NUMBERS.flatMap((n) => LETTERS.map((l) => `${l}${n}`));

export const STEP: Record<Dir, [number, number]> = {
  N: [0, -1],
  NE: [1, -1],
  E: [1, 0],
  SE: [1, 1],
  S: [0, 1],
  SW: [-1, 1],
  W: [-1, 0],
  NW: [-1, -1],
};
export const opposite = (d: Dir): Dir => DIRS[(DIRS.indexOf(d) + 4) % 8];

/** The block one step on, or null at the edge of the map. */
export function next(block: string, d: Dir): string | null {
  const { c, r } = at(block);
  const [x, y] = [c + STEP[d][0], r + STEP[d][1]];
  return x < 0 || y < 0 || x >= COLS || y >= ROWS ? null : blockOf(x, y);
}

/** The direction of `to` from `from`, only where it is exactly one of the eight; otherwise null. */
export function direction(from: string, to: string): Dir | null {
  const [a, b] = [at(from), at(to)];
  const [x, y] = [b.c - a.c, b.r - a.r];
  if (x === 0 && y === 0) return null;
  if (x !== 0 && y !== 0 && Math.abs(x) !== Math.abs(y)) return null;
  return DIRS.find((d) => STEP[d][0] === Math.sign(x) && STEP[d][1] === Math.sign(y))!;
}
/** Straight steps from one block to the next, both ends included. */
export function line(from: string, to: string): string[] {
  const d = direction(from, to);
  if (!d) return [];
  const out = [from];
  while (out[out.length - 1] !== to) out.push(next(out[out.length - 1], d)!);
  return out;
}

type Layout = Record<PlaceKey, string>;
/**
 * Six towns. In each, the dam is in one of the four main directions from the school, at least two blocks
 * away, and so is the farm from the clinic, but the other way (one pair across, one pair up and down); the
 * church is exactly halfway between two main directions from the shop. No other place lies even roughly
 * in the direction a lesson asks for: a child who taps "south-east" and is right must hear that it is
 * right. The tests check this for every town, direction and place.
 */
export const TOWNS: Layout[] = [
  { school: "A2", dam: "C2", clinic: "E3", farm: "E1", shop: "A3", church: "B4" },
  { school: "E1", dam: "C1", clinic: "E2", farm: "E4", shop: "C3", church: "A1" },
  { school: "C4", dam: "E4", clinic: "E3", farm: "E1", shop: "C2", church: "A4" },
  { school: "C3", dam: "A3", clinic: "E2", farm: "E4", shop: "A2", church: "B1" },
  { school: "A2", dam: "A4", clinic: "C4", farm: "E4", shop: "D2", church: "C1" },
  { school: "E4", dam: "E2", clinic: "C4", farm: "A4", shop: "B2", church: "C1" },
];
