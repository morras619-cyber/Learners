/** The second set of draft "how to" words, in the language of the lesson. */
import type { Messages } from "./en";
import { howTo2Af } from "./how-to-2-af";
import { howTo2En, type HowTo2Messages } from "./how-to-2-en";

/** Chosen by the message set itself, so a lesson is in one language and callers pass nothing new. */
export const howTo2For = (m: Pick<Messages, "places">): HowTo2Messages =>
  m.places[0] === "eenhede" ? howTo2Af : howTo2En;
