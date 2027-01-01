/**
 * The end of a round of the shared skill step (planner/skill-check.ts): how many of these questions
 * the child did alone. Only the count: never that something is mastered, learnt or remembered. The
 * offers themselves use the words the home already has (home-en.ts), with the kind's name. Draft
 * words: the founder and a language reviewer still read them.
 */
import { toLanguage } from "./languages";

const en = (n: number) => `You did ${n} of these on your own.`;
const af = (n: number) => `Jy het ${n} hiervan op jou eie gedoen.`;

/** While it runs, and above the answers when it is done. */
export const atTheEnd = (language: unknown) =>
  toLanguage(language) === "af"
    ? { later: "Ná die laaste vraag kyk ons saam na al jou antwoorde.", title: "Jou antwoorde" }
    : { later: "After the last question we look at all your answers.", title: "Your answers" };

/** Null: nothing to say. None right is never said as a number. */
export const onYourOwnLine = (language: unknown, right: number | null | undefined) =>
  right ? (toLanguage(language) === "af" ? af : en)(right) : null;
