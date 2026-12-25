/**
 * My Calendar's study-plan words (LE5.02, LE5.13; #67 Q7-b and Q7-d). A separate module because
 * en.ts and af.ts are frozen. The Afrikaans still needs a language reviewer.
 */
const en = {
  suggested: "Suggested study",
  goOver: "Go over all the topics",
  /** Only on a verified date (src/lib/day-kind.ts); never a guess. */
  holiday: "Holiday",
  /** Always the same words: the app never says that a day was missed, or how many. */
  missedDay: "Missed a day? No problem. The plan changes by itself.",
};
export type CalendarPlanMessages = typeof en;
const af: CalendarPlanMessages = {
  suggested: "Voorgestelde studie",
  goOver: "Gaan deur al die onderwerpe",
  holiday: "Vakansie",
  missedDay: "’n Dag gemis? Geen probleem nie. Die plan verander vanself.",
};
export const calendarPlanMessagesFor = (language: string): CalendarPlanMessages =>
  language.startsWith("af") ? af : en;
