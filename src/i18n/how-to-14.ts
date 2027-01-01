/** The fourteenth set of draft "how to" words, in the language of the lesson. */
import type { Messages } from "./en";
import { howTo14Af } from "./how-to-14-af";
import { howTo14En, type HowTo14Messages } from "./how-to-14-en";

export const howTo14For = (m: Pick<Messages, "places">): HowTo14Messages =>
  m.places[0] === "eenhede" ? howTo14Af : howTo14En;
