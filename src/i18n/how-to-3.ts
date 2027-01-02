/** The third set of draft "how to" words, in the language of the lesson. */
import type { Messages } from "./en";
import { howTo3Af } from "./how-to-3-af";
import { howTo3En, type HowTo3Messages } from "./how-to-3-en";

/** Chosen by the message set itself, so a lesson is in one language and callers pass nothing new. */
export const howTo3For = (m: Pick<Messages, "places">): HowTo3Messages =>
  m.places[0] === "eenhede" ? howTo3Af : howTo3En;
