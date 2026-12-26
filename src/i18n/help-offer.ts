/**
 * The words of the planner's own two offers (FD-0098): help on a topic, always with a change in the
 * teaching, and looking back at older work. They never say that something is hard, went wrong or is
 * being remembered: looking back is not a memory check. Grades 1 to 3 get only the heading and the
 * name. Draft words: the founder and a language reviewer still read them (open question 488).
 */
import type { HelpWay } from "@/learning/planner/plan";
import { toLanguage } from "./languages";

type Words = { title: string; line: (name: string) => string; action: string };
type HelpOffer = Record<HelpWay, Words> & { lookBack: Words };

const en: HelpOffer = {
  lesson: { title: "Let me show you", line: (t) => `See how it works: ${t}`, action: "Show me" },
  second_way: { title: "Another way", line: (t) => `A different way: ${t}`, action: "Show me" },
  smaller: { title: "Small steps", line: (t) => `One small step first: ${t}`, action: "Show me" },
  lookBack: {
    title: "Look back",
    line: (s) => `A few questions on older work: ${s}`,
    action: "Let's look",
  },
};
const af: HelpOffer = {
  lesson: { title: "Kom ek wys jou", line: (t) => `Kyk hoe dit werk: ${t}`, action: "Wys my" },
  second_way: { title: "Nog 'n manier", line: (t) => `'n Ander manier: ${t}`, action: "Wys my" },
  smaller: { title: "Klein stappies", line: (t) => `Eers een klein stap: ${t}`, action: "Wys my" },
  lookBack: {
    title: "Kyk terug",
    line: (s) => `'n Paar vrae oor ouer werk: ${s}`,
    action: "Kom ons kyk",
  },
};

export const helpOfferFor = (language: unknown): HelpOffer =>
  toLanguage(language) === "af" ? af : en;
