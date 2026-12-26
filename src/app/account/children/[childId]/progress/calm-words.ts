/**
 * The short words of the parent's web pages (founder, 25 December 2026: "severely overwhelmed with
 * all the text"). One line each; what is longer stands behind a fold, in progress-words.ts. DRAFT,
 * same wording rules as there, for the founder and a first-language Afrikaans reviewer.
 */
import type { Next, YouCan } from "@/dashboard/parent-progress";
import type { ParentLanguage } from "@/learning/engine/parent-words";
import type { Purpose } from "@/learning/planner/types";

type Offer = (n: string, x: string, day: string | null) => string;

const EN = {
  /** Under "What Wraggies is doing next": offered, never promised or done. */
  offer: {
    resume: (_n, x) => `Carry on with ${x}.`,
    diagnose: (n, x) => `A few questions to see where ${n} is with ${x}.`,
    teach: (_n, x) => `A short lesson on ${x}.`,
    independent_check: (n, x) => `Let ${n} try ${x} alone.`,
    retention_check: (n, x) => `A short check: does ${n} still know ${x}?`,
    transfer_check: (_n, x) => `A new kind of question on ${x}.`,
    practice: (_n, x) => `Practice on ${x}.`,
    test_preparation: (_n, x, day) => `Practice on ${x}${day ? ` for the test on ${day}` : ""}.`,
    explore: (_n, x) => `Something new to explore: ${x}.`,
  } satisfies Record<Purpose, Offer> as Record<Purpose, Offer>,
  checkUp: (x: string) => `A short check-up on ${x}, to keep it fresh.`,
  together: (n: string, x: string) => `If you like, ask ${n} to show you an example: ${x}.`,
  /** One line and the link; how, and that there is no rush, is on the page behind it. */
  asked: (x: string) => `Please help a little with: ${x}.`,
  next: "Next:",
  show: "Show",
  chat: (n: string) => `If you like, ask ${n} what they learnt.`,

  more: "More",
  about: "About these numbers",
  draftAfrikaans: null as string | null,
  shownAlone: (day: string) => `alone, ${day}`,
  stillKnows: (day: string) => `still knows it, ${day}`,
  notCompared: "Different tests, so do not compare the marks.",
  topics: (n: number) => (n === 1 ? "1 topic practised" : `${n} topics practised`),
  devices: (n: number) => (n === 1 ? "1 phone or tablet set up" : `${n} phones or tablets set up`),
  howPhones: "How does this work?",
  recent: (n: number) => `Show the last ${n}`,
  openSkill: (n: string) => `Open a skill to see what ${n} did and what we can say so far.`,
};
type CalmWords = typeof EN;

const AF: CalmWords = {
  offer: {
    resume: (_n, x) => `Gaan aan met ${x}.`,
    diagnose: (n, x) => `'n Paar vrae om te sien waar ${n} nou is met ${x}.`,
    teach: (_n, x) => `'n Kort les oor ${x}.`,
    independent_check: (n, x) => `Laat ${n} dit alleen probeer: ${x}.`,
    retention_check: (n, x) => `'n Kort kontrole: weet ${n} dit nog? ${x}.`,
    transfer_check: (_n, x) => `'n Nuwe soort vraag oor ${x}.`,
    practice: (_n, x) => `Oefening met ${x}.`,
    test_preparation: (_n, x, day) => `Oefening met ${x}${day ? ` vir die toets op ${day}` : ""}.`,
    explore: (_n, x) => `Iets nuuts om te verken: ${x}.`,
  },
  checkUp: (x) => `'n Kort kontrole oor ${x}, om dit vars te hou.`,
  together: (n, x) => `As u wil, vra ${n} om u 'n voorbeeld te wys: ${x}.`,
  asked: (x) => `Help asseblief 'n bietjie met: ${x}.`,
  next: "Volgende:",
  show: "Wys",
  chat: (n) => `As u wil, vra ${n} wat hulle geleer het.`,

  more: "Meer",
  about: "Meer oor hierdie getalle",
  draftAfrikaans: "Konsep: die Afrikaans word nog nagegaan.",
  shownAlone: (day) => `alleen, ${day}`,
  stillKnows: (day) => `weet dit nog, ${day}`,
  notCompared: "Verskillende toetse, so moenie die punte vergelyk nie.",
  topics: (n) => (n === 1 ? "1 onderwerp geoefen" : `${n} onderwerpe geoefen`),
  devices: (n) => (n === 1 ? "1 foon of tablet opgestel" : `${n} fone of tablette opgestel`),
  howPhones: "Hoe werk dit?",
  recent: (n) => `Wys die laaste ${n}`,
  openSkill: (n) => `Maak 'n vaardigheid oop om te sien wat ${n} gedoen het en wat ons al kan sê.`,
};

export const calmWords = (language: ParentLanguage): CalmWords => (language === "af" ? AF : EN);

/** What is offered next in one line; null where progress-words.ts already says it shortly. */
export function shortNext(next: Next, n: string, w: CalmWords, date: (day: string) => string) {
  if (next.kind !== "offer") return null;
  return next.purpose === "diagnose" && next.allAlone
    ? w.checkUp(next.title)
    : w.offer[next.purpose](n, next.title, next.testDay ? date(next.testDay) : null);
}

/** What the parent can do in one line; null where progress-words.ts already says it shortly. */
export const shortYou = (you: YouCan, n: string, w: CalmWords) =>
  you.kind === "asked"
    ? w.asked(you.title)
    : you.kind === "try_together"
      ? w.together(n, you.title)
      : you.kind === "chat"
        ? w.chat(n)
        : null;
