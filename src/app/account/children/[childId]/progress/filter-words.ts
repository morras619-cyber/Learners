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
  periods: { all: "Everything so far", month: "This month", week: "This week" } as Record<
    Period,
    string
  >,
  /** The groups are about now, whatever period is chosen. */
  now: "Only topics practised in this period are shown. The labels say where your child is now, from all the work so far.",
  nothing: (n: string) => `${n} did not practise this in this period. A break is fine.`,
  improvedNone: "Nothing to report for this choice. That does not mean nothing was learnt.",
  taughtNone: "No lessons to report for this choice.",
};
type FilterWords = typeof EN;
const AF: FilterWords = {
  show: "Kies wat u wil sien",
  subject: "Vak",
  allSubjects: "Alle vakke",
  period: "Tydperk",
  periods: { all: "Alles tot dusver", month: "Hierdie maand", week: "Hierdie week" },
  now: "Net onderwerpe wat in hierdie tydperk geoefen is, word gewys. Die etikette sê waar u kind nou is, uit al die werk tot dusver.",
  nothing: (n) => `${n} het dit nie in hierdie tydperk geoefen nie. 'n Blaaskans is reg.`,
  improvedNone: "Niks om vir hierdie keuse te vertel nie. Dit beteken nie dat niks geleer is nie.",
  taughtNone: "Geen lesse om van te vertel vir hierdie keuse nie.",
};
export const filterWords = (language: ParentLanguage): FilterWords => (language === "af" ? AF : EN);
