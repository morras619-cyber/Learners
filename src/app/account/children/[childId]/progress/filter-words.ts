/**
 * The words of the subject and period choice on "How it is going" (LE8.37). DRAFT wording, like
 * progress-words.ts: for the founder and a first-language Afrikaans reviewer.
 */
import type { Period } from "@/dashboard/progress-filter";
import type { ParentLanguage } from "@/learning/engine/parent-words";

const EN = {
  show: "Choose what to see",
  subject: "Subject",
  allSubjects: "All subjects",
  period: "Period",
  periods: {
    all: "All so far",
    term: "This term",
    month: "This month",
    week: "This week",
  } as Record<Period, string>,
  /** In a school holiday: the term before it. */
  lastTerm: "Last term",
  /** The groups are about now, whatever period is chosen. */
  now: "Only topics practised in this period. The labels are about now, from all the work so far.",
  nothing: (n: string) => `No practice answers of ${n} to show for this period. A break is fine.`,
  improvedNone: "Nothing to report for this choice. That does not mean nothing was learnt.",
  taughtNone: "No lessons to report for this choice.",
  /** Lessons in steps that ended carry no date on this page, so a period does not show them. */
  taughtElsewhere:
    "Lessons in steps that are finished are not shown for a period. Choose “All so far” to see them.",
};
type FilterWords = typeof EN;
const AF: FilterWords = {
  show: "Kies wat u wil sien",
  subject: "Vak",
  allSubjects: "Alle vakke",
  period: "Tydperk",
  periods: {
    all: "Alles tot nou",
    term: "Hierdie kwartaal",
    month: "Hierdie maand",
    week: "Hierdie week",
  },
  lastTerm: "Vorige kwartaal",
  now: "Net onderwerpe wat in hierdie tydperk geoefen is. Die etikette is oor nou, uit al die werk tot dusver.",
  nothing: (n) =>
    `Geen oefenantwoorde van ${n} om vir hierdie tydperk te wys nie. 'n Blaaskans is reg.`,
  improvedNone: "Niks om vir hierdie keuse te vertel nie. Dit beteken nie dat niks geleer is nie.",
  taughtNone: "Geen lesse om van te vertel vir hierdie keuse nie.",
  taughtElsewhere:
    "Lesse in stappe wat klaar is, word nie vir 'n tydperk gewys nie. Kies “Alles tot nou” om hulle te sien.",
};
export const filterWords = (language: ParentLanguage): FilterWords => (language === "af" ? AF : EN);
