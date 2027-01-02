/** The fourth set of draft "how to" words, in the language of the lesson. */
import type { Messages } from "./en";
import { howTo4Af } from "./how-to-4-af";
import { howTo4En, type HowTo4Messages } from "./how-to-4-en";

export const howTo4For = (m: Pick<Messages, "places">): HowTo4Messages =>
  m.places[0] === "eenhede" ? howTo4Af : howTo4En;
