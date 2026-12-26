/** The eleventh set of draft "how to" words, in the language of the lesson. */
import type { Messages } from "./en";
import { howTo11Af } from "./how-to-11-af";
import { howTo11En, type HowTo11Messages } from "./how-to-11-en";

export const howTo11For = (m: Pick<Messages, "places">): HowTo11Messages =>
  m.places[0] === "eenhede" ? howTo11Af : howTo11En;
