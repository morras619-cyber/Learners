/**
 * Food chains as data (DRAFT), Natural Sciences and Technology.
 *
 * 2026 ATP Natural Sciences and Technology Grade 5, page 1 (Term 1, "Food chains"): a food chain
 * "describes the feeding relationships between plants and animals", "starts with a plant", then the
 * animal that eats the plant, then the animal that eats that animal, "with up to four organisms each",
 * and it "includes the transfer of energy". Which animal eats what is our own example: a teacher must
 * check it.
 */
import type { EN } from "./words-en";

export type Living = keyof typeof EN.food.names;
export const LIVING: Living[] = [
  "rose",
  "aphid",
  "spider",
  "reed",
  "caneRat",
  "python",
  "lettuce",
  "snail",
  "duck",
  "caracal",
];
/** Who eats whom. The chains and the order of every tap follow from this. */
export const EATS: Partial<Record<Living, Living>> = {
  aphid: "rose",
  spider: "aphid",
  caneRat: "reed",
  python: "caneRat",
  snail: "lettuce",
  duck: "snail",
  caracal: "duck",
};
/** From what makes its own food up to this eater. */
export const chainTo = (last: Living): Living[] => {
  const food = EATS[last];
  return food ? [...chainTo(food), last] : [last];
};

export type FoodScene = {
  kind: "food";
  names: Record<Living, string>;
  /** How many places the chain has, and what is on them from the left. */
  places: number;
  chain: Living[];
  /** Not in the chain yet; null where a card was taken away. */
  loose: (Living | null)[];
  arrows?: true;
  /** This arrow, counted from 0, is asked about. */
  lit?: number;
  /** The sun shines on the first one. */
  sun?: true;
  gone?: Living;
};
