/** The thirteenth set of draft "how to" words, in the language of the lesson. */
import type { Messages } from "./en";
import { howTo13Af } from "./how-to-13-af";
import { howTo13En, type HowTo13Messages } from "./how-to-13-en";

export const howTo13For = (m: Pick<Messages, "places">): HowTo13Messages =>
  m.places[0] === "eenhede" ? howTo13Af : howTo13En;
