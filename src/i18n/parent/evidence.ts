/**
 * What the counted answers can and cannot show, as lines under the bars (src/evidence/classes.ts).
 * The website draws them and the phone receives them, so the words live once. DRAFT English and
 * Afrikaans, for the founder and a first-language reader. Counts only: "after", never "because of".
 */
import type { Counted } from "@/dashboard/day-work";
import { BRAIN_RULES } from "@/learning/brain";
import type { ParentLanguage } from "@/learning/engine/parent-words";

const DAYS = BRAIN_RULES.remembers.afterDays;

const EN = {
  taught: (right: number, of: number) =>
    `Straight after a lesson or an explanation: ${right} of ${of} right. This shows the lesson was followed, not yet that it stays.`,
  later: (right: number, of: number) =>
    `After a break of ${DAYS} days or more, with no practice of it in between: ${right} of ${of} right.`,
  laterNone: "After a break, with no practice of it in between: nothing to see yet.",
  unsure: (n: number) =>
    n === 1
      ? "For 1 answer we do not know if there was help, so it is under “With help or seen before”."
      : `For ${n} answers we do not know if there was help, so they are under “With help or seen before”.`,
  transfer: "In a new kind of task: Wraggies cannot see this yet.",
  school: "School results: Wraggies has none.",
};
const AF: typeof EN = {
  taught: (right, of) =>
    `Net ná 'n les of 'n verduideliking: ${right} van ${of} reg. Dit wys die les is gevolg, nog nie dat dit bly nie.`,
  later: (right, of) =>
    `Ná 'n blaaskans van ${DAYS} dae of langer, sonder om dit intussen te oefen: ${right} van ${of} reg.`,
  laterNone: "Ná 'n blaaskans, sonder om dit intussen te oefen: nog niks te sien nie.",
  unsure: (n) =>
    n === 1
      ? "By 1 antwoord weet ons nie of daar hulp was nie, so dit is onder “Met hulp of voorheen gesien”."
      : `By ${n} antwoorde weet ons nie of daar hulp was nie, so hulle is onder “Met hulp of voorheen gesien”.`,
  transfer: "In 'n nuwe soort taak: Wraggies kan dit nog nie sien nie.",
  school: "Skoolpunte: Wraggies het geen nie.",
};

/** No lines where nothing was answered. */
export function evidenceLines(c: Counted, language: ParentLanguage): string[] {
  if (c.own.of + c.helped.of + c.unmarked === 0) return [];
  const w = language === "af" ? AF : EN;
  const { taught, later, unsure } = c.kinds;
  return [
    ...(taught.of > 0 ? [w.taught(taught.right, taught.of)] : []),
    later.of > 0 ? w.later(later.right, later.of) : w.laterNone,
    ...(unsure > 0 ? [w.unsure(unsure)] : []),
    w.transfer,
    w.school,
  ];
}
