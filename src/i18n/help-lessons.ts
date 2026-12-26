/**
 * "Show me how" lessons a child opened while practising, for the parent (second walk of 26 December
 * 2026: "No lessons this week" stood there after three of them). A count of what was opened, never
 * a claim that it was learnt. Draft: the Afrikaans still needs a language reviewer.
 */
export type HelpSpan = "week" | "month" | "soFar";
const EN: Record<HelpSpan, string> = { week: "this week", month: "this month", soFar: "so far" };
const AF: Record<HelpSpan, string> = {
  week: "hierdie week",
  month: "hierdie maand",
  soFar: "tot dusver",
};
/** `span` null: an earlier week or month, named at the top of the page. Null for none. */
export function helpLessons(language: unknown, name: string, count: number, span: HelpSpan | null) {
  if (count === 0) return null;
  if (language === "af")
    return `${name} het${span ? ` ${AF[span]}` : ""} by ${count === 1 ? "1 vraag" : `${count} vrae`} “Wys my hoe” oopgemaak.`;
  return `${name} opened “Show me how” on ${count === 1 ? "1 question" : `${count} questions`}${span ? ` ${EN[span]}` : ""}.`;
}
