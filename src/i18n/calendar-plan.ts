/**
 * My Calendar's study-plan words (LE5.02, LE5.13; #67 Q7-b and Q7-d). A separate module because
 * en.ts and af.ts are frozen. The Afrikaans still needs a language reviewer.
 */
const en = {
  suggested: "Suggested study",
  goOver: "Go over all the topics",
  /** Only on a verified date (src/lib/day-kind.ts); never a guess. */
  holiday: "Holiday",
  emptyWeek: "Nothing on this week.",
  /** The school's term (LE5.04), beside what the class and the child are busy with. */
  term: (n: number) => `School term ${n}`,
  schoolHoliday: "School holiday",
  back: (n: number, day: string) => `Term ${n} starts on ${day}.`,
  /** Two papers share today's session: above the second one. */
  andThis: "And this too:",
  /** On a paper's own day, above one round for the next paper. Never asked for. */
  ifYouWant: "Only if you want to. A rest is fine too.",
  /** Always the same words: the app never says that a day was missed, or how many. */
  missedDay: "Missed a day? No problem. The plan changes by itself.",
  /** #176: a book, story, play or poem; only some parts of a topic; a test nobody knows more of. */
  read: "Read in your own book",
  onlyParts: "The parts in your test",
  general: "Good practice for class",
};
export type CalendarPlanMessages = typeof en;
const af: CalendarPlanMessages = {
  suggested: "Voorgestelde leerwerk",
  goOver: "Gaan deur al die onderwerpe",
  holiday: "Vakansie",
  emptyWeek: "Niks hierdie week nie.",
  term: (n) => `Skoolkwartaal ${n}`,
  schoolHoliday: "Skoolvakansie",
  back: (n, day) => `Kwartaal ${n} begin op ${day}.`,
  andThis: "En dit ook:",
  ifYouWant: "Net as jy wil. Rus is ook goed.",
  missedDay: "’n Dag gemis? Geen probleem nie. Die plan verander vanself.",
  read: "Lees in jou eie boek",
  onlyParts: "Die dele in jou toets",
  general: "Goeie oefening vir die klas",
};
export const calendarPlanMessagesFor = (language: string): CalendarPlanMessages =>
  language.startsWith("af") ? af : en;
