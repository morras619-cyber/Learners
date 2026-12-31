/** The tenth set of draft "how to" words, in the language of the lesson. */
import type { Messages } from "./en";
import { howTo10Af } from "./how-to-10-af";
import { howTo10En, type HowTo10Messages } from "./how-to-10-en";

export const howTo10For = (m: Pick<Messages, "places">): HowTo10Messages =>
  m.places[0] === "eenhede" ? howTo10Af : howTo10En;
