/** The ninth set of draft "how to" words, in the language of the lesson. */
import type { Messages } from "./en";
import { howTo9Af } from "./how-to-9-af";
import { howTo9En, type HowTo9Messages } from "./how-to-9-en";

export const howTo9For = (m: Pick<Messages, "places">): HowTo9Messages =>
  m.places[0] === "eenhede" ? howTo9Af : howTo9En;
