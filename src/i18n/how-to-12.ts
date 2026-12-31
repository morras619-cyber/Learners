/** The twelfth set of draft "how to" words, in the language of the lesson. */
import type { Messages } from "./en";
import { howTo12Af } from "./how-to-12-af";
import { howTo12En, type HowTo12Messages } from "./how-to-12-en";

export const howTo12For = (m: Pick<Messages, "places">): HowTo12Messages =>
  m.places[0] === "eenhede" ? howTo12Af : howTo12En;
