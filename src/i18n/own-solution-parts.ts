/** The words of "Which part is confusing?", in the language of the lesson. */
import type { Messages } from "./en";
import { ownSolutionPartsAf } from "./own-solution-parts-af";
import { ownSolutionPartsEn, type OwnSolutionPartsMessages } from "./own-solution-parts-en";

export const ownSolutionPartsFor = (m: Pick<Messages, "places">): OwnSolutionPartsMessages =>
  m.places[0] === "eenhede" ? ownSolutionPartsAf : ownSolutionPartsEn;
