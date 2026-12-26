/** The seventh set of draft "how to" words, in the language of the lesson. */
import type { Messages } from "./en";
import { howTo7Af } from "./how-to-7-af";
import { howTo7En, type HowTo7Messages } from "./how-to-7-en";

export const howTo7For = (m: Pick<Messages, "places">): HowTo7Messages =>
  m.places[0] === "eenhede" ? howTo7Af : howTo7En;
