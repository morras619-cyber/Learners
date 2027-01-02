/** The words of the worked solution of the child's own question, in the language of the lesson. */
import type { Messages } from "./en";
import { ownSolutionAf } from "./own-solution-af";
import { ownSolutionEn, type OwnSolutionMessages } from "./own-solution-en";

export const ownSolutionFor = (m: Pick<Messages, "places">): OwnSolutionMessages =>
  m.places[0] === "eenhede" ? ownSolutionAf : ownSolutionEn;
