/**
 * Pictures for the history lessons, as data (DRAFT). Everything in them is made up for the lesson and
 * the screen says so: no real person's words, no real place's past. What comes first, how many years
 * lie between and what a drawing shows is worked out from this data.
 *
 * Sources for what is taught: CAPS Social Sciences Grades 4-6 (2011), page 17, and Senior Phase, page
 * 16: "Historical sources and evidence", "different points of view" and "Time and chronology ...
 * Timelines are often used to develop this concept"; 2023-24 ATP Social Sciences Grade 4, page 5
 * (Term 1): information from pictures, writing, stories and interviews, and objects.
 */
import type { PlaceKey } from "./town";

export type Building = Exclude<PlaceKey, "farm"> | "well";
export type Dated = { key: Building; year: number };

/** A line of time: long ago on the left. Five equal pieces, so many years each. */
export type TimeScene = {
  kind: "time";
  from: number;
  step: number;
  names: Record<Building, string>;
  /** On the line already, in any order. */
  events: Dated[];
  /** Cards under the line; one that is also on the line has left its place there empty. */
  cards?: Dated[];
  /** A card without a year. */
  loose?: string;
  /** The line without its years: only the events show where you are. */
  bare?: true;
  /** A yellow piece between two years, with the number of years when it is known. */
  lit?: [number, number];
  years?: true;
};
export const PIECES = 5;
export const endOf = (s: Pick<TimeScene, "from" | "step">) => s.from + PIECES * s.step;
/** The years where the pieces, or the spaces between events, begin and end. */
export const marksOf = (s: TimeScene): number[] =>
  s.bare
    ? [s.from, ...s.events.map((e) => e.year).sort((a, b) => a - b), endOf(s)]
    : Array.from({ length: PIECES + 1 }, (_, i) => s.from + i * s.step);

/** Three pictures of one street, in the order they hang on the wall. */
export type StreetScene = {
  kind: "street";
  items: { letter: string; has: Building[] }[];
  /** The letters in the order of time, as far as they are known. */
  placed: string[];
  names: Record<Building, string>;
};

/** A drawing of a street in 1926. Each part of it answers another question. */
export const PARTS = {
  date: "when",
  cart: "carry",
  shop: "buy",
  pump: "water",
} as const;
export type DrawingPart = keyof typeof PARTS;
export type DrawingScene = { kind: "drawing"; year: number; lit?: DrawingPart };

/** A clay pot: only the bottom was in the fire. */
export const POT = { bottom: "soot", handle: "clean", rim: "chipped" } as const;
export type PotScene = { kind: "pot"; lit?: keyof typeof POT };

/** Written sources to read: who, when, and the words. */
export type PagesScene = {
  kind: "pages";
  pages: { title: string; text: string }[];
  /** Read before: a very small screen shows only who wrote them. */
  known?: true;
};

/** Two children on two sides of one sign: a sun on one side, a moon on the other. */
export type SignScene = { kind: "sign"; names: [string, string] };

export type HistoryScene =
  TimeScene | StreetScene | DrawingScene | PotScene | PagesScene | SignScene;
