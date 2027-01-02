/**
 * The Homework Helper's next steps (LE6.08, LE6.17): a fresh sum the child does alone, and a way on
 * when the app cannot help. Straight after an explanation the child is told what they did, never that
 * they can do it on their own (src/evidence/classes.ts). Draft words: a teacher and a first-language Afrikaans reader should
 * check them.
 */
import type { Refusal } from "@/homework/child";

const en = {
  tryNew: "Now try a new one on your own",
  alone: "On your own",
  aloneNote: "No example first this time. Just try. We don't keep score.",
  showOne: "Show me one like it",
  didAlone: "You worked out a new one, with no example this time.",
  wayOn: "You can also do this now:",
  topics: "See my Maths topics",
  open: "Go to what I have open",
  home: "Go to my page",
};
export type HomeworkNextMessages = typeof en;
const af: HomeworkNextMessages = {
  tryNew: "Probeer nou ’n nuwe een op jou eie",
  alone: "Op jou eie",
  aloneNote: "Hierdie keer eers geen voorbeeld nie. Probeer net. Ons hou nie telling nie.",
  showOne: "Wys my een soos dit",
  didAlone: "Jy het ’n nuwe een uitgewerk, hierdie keer sonder ’n voorbeeld.",
  wayOn: "Jy kan nou ook dít doen:",
  topics: "Kyk na my Wiskunde-onderwerpe",
  open: "Gaan na wat ek oop het",
  home: "Gaan na my bladsy",
};
export const homeworkNextFor = (language: unknown): HomeworkNextMessages =>
  language === "af" ? af : en;

/**
 * A door for a sum the app cannot help with: the child's Maths page (where the planner's one
 * invitation is), or the home page, which leads back to what is open. Null when the child only has
 * to look at the typed sum again.
 */
export function wayOn(why: Refusal, m: HomeworkNextMessages): { href: string; say: string } | null {
  // What is open may be resting, so the home page does not always show it.
  if (why === "check_open") return { href: "/kids/home", say: m.home };
  if (why === "in_practice") return { href: "/kids/home", say: m.open };
  if (why === "later_grade" || why === "too_big" || why === "not_yet")
    return { href: "/kids/subjects/MATH", say: m.topics };
  return null;
}
