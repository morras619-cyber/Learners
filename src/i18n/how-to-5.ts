/** The fifth set of draft "how to" words, in the language of the lesson. */
import type { Messages } from "./en";
import { howTo5Af } from "./how-to-5-af";
import { howTo5En, type HowTo5Messages } from "./how-to-5-en";

export const howTo5For = (m: Pick<Messages, "places">): HowTo5Messages =>
  m.places[0] === "eenhede" ? howTo5Af : howTo5En;
