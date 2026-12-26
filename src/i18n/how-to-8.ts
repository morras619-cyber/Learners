/** The eighth set of draft "how to" words, in the language of the lesson. */
import type { Messages } from "./en";
import { howTo8Af } from "./how-to-8-af";
import { howTo8En, type HowTo8Messages } from "./how-to-8-en";

export const howTo8For = (m: Pick<Messages, "places">): HowTo8Messages =>
  m.places[0] === "eenhede" ? howTo8Af : howTo8En;
