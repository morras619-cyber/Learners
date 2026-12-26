/**
 * What the counted answers can and cannot show (src/evidence/classes.ts). The website draws these
 * lines and the phone receives them, so the words live once. DRAFT English and Afrikaans, for the
 * founder and a first-language reader. Counts only: "after", never "because of".
 */
import type { Count, Tally } from "@/dashboard/parent-progress";
import { BRAIN_RULES } from "@/learning/brain";
import type { ParentLanguage } from "@/learning/engine/parent-words";

const DAYS = BRAIN_RULES.remembers.afterDays;

const EN = {
  taught: (right: number, of: number) =>
    `Straight after a lesson or an explanation: ${right} of ${of} right.`,
  later: (right: number, of: number) => `Alone after a break: ${right} of ${of} right.`,
  laterMeans: `After a break: ${DAYS} days or more without practice of it.`,
  unsure: (n: number) =>
    n === 1
      ? "For 1 answer we do not know if there was help, so it is under “With help or seen before”."
      : `For ${n} answers we do not know if there was help, so they are under “With help or seen before”.`,
  transfer: "In a new kind of task: Wraggies cannot see this yet.",
  school: "School results: Wraggies has none.",
  changed: {
    title: "Why some numbers are lower now",
    text: "Since 27 December 2026, “alone” counts only answers without recent teaching. No mark changed.",
  },
};
const AF: typeof EN = {
  taught: (right, of) => `Net ná 'n les of 'n verduideliking: ${right} van ${of} reg.`,
  later: (right, of) => `Alleen ná 'n blaaskans: ${right} van ${of} reg.`,
  laterMeans: `Ná 'n blaaskans: ${DAYS} dae of langer sonder om dit te oefen.`,
  unsure: (n) =>
    n === 1
      ? "By 1 antwoord weet ons nie of daar hulp was nie, so dit is onder “Met hulp of voorheen gesien”."
      : `By ${n} antwoorde weet ons nie of daar hulp was nie, so hulle is onder “Met hulp of voorheen gesien”.`,
  transfer: "In 'n nuwe soort taak: Wraggies kan dit nog nie sien nie.",
  school: "Skoolpunte: Wraggies het geen nie.",
  changed: {
    title: "Hoekom party getalle nou laer is",
    text: "Sedert 27 Desember 2026 tel net antwoorde sonder onlangse onderrig as “alleen”. Geen punt het verander nie.",
  },
};
const wordsIn = (language: ParentLanguage) => (language === "af" ? AF : EN);

/** What went well straight after teaching: under the bars, and first in the plain answer. */
export const taughtLine = ({ right, of }: Count, language: ParentLanguage) =>
  wordsIn(language).taught(right, of);

/**
 * `shown`: at most two lines, directly under the bars. A child who answered well after an
 * explanation must never read only as "alone 0 of 16". `folded`: behind the page's own fold.
 */
export type EvidenceLines = { shown: string[]; folded: string[] };
export function evidenceLines(
  c: Pick<Tally, "own" | "helped" | "kinds"> & { unmarked?: number },
  language: ParentLanguage,
): EvidenceLines {
  if (c.own.of + c.helped.of + (c.unmarked ?? 0) === 0) return { shown: [], folded: [] };
  const w = wordsIn(language);
  const { taught, later, unsure } = c.kinds;
  return {
    shown: [
      ...(taught.of > 0 ? [taughtLine(taught, language)] : []),
      ...(later.of > 0 ? [w.later(later.right, later.of)] : []),
    ],
    folded: [
      ...(later.of > 0 ? [w.laterMeans] : []),
      ...(unsure > 0 ? [w.unsure(unsure)] : []),
      w.transfer,
      w.school,
    ],
  };
}

/** One dated line, for a child whose older answers were told as "alone" before (child.ts). */
export const countedChange = (language: ParentLanguage) => wordsIn(language).changed;
