/** The sixth set of draft "how to" words, in the language of the lesson. */
import type { Messages } from "./en";
import { howTo6Af } from "./how-to-6-af";
import { howTo6En, type HowTo6Messages } from "./how-to-6-en";

export const howTo6For = (m: Pick<Messages, "places">): HowTo6Messages =>
  m.places[0] === "eenhede" ? howTo6Af : howTo6En;
