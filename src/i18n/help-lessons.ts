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
  soFar: "tot nou toe",
};
/** Lessons started from a check-up or the topic page: also only that they were opened. */
export function openedLessons(
  language: unknown,
  name: string,
  count: number,
  span: HelpSpan | null,
) {
  if (count === 0) return null;
  if (language === "af")
    return `${name} het${span ? ` ${AF[span]}` : ""} ${count === 1 ? "1 les" : `${count} lesse`} oopgemaak.`;
  return `${name} opened ${count === 1 ? "1 lesson" : `${count} lessons`}${span ? ` ${EN[span]}` : ""}.`;
}
/** `span` null: an earlier week or month, named at the top of the page. Null for none. */
export function helpLessons(language: unknown, name: string, count: number, span: HelpSpan | null) {
  if (count === 0) return null;
  if (language === "af")
    return `${name} het${span ? ` ${AF[span]}` : ""} by ${count === 1 ? "1 vraag" : `${count} vrae`} “Wys my hoe” oopgemaak.`;
  return `${name} opened “Show me how” on ${count === 1 ? "1 question" : `${count} questions`}${span ? ` ${EN[span]}` : ""}.`;
}
/** Both, for one week or month; the span is only named in the one that includes today. */
export function lessonLines(d: {
  p: { language: unknown; child: { nickname: string } };
  kind: "week" | "month";
  after: string | null;
  helpLessons: number;
  opened: number;
}) {
  const span = d.after === null ? d.kind : null;
  const { language, child } = d.p;
  return (
    [
      openedLessons(language, child.nickname, d.opened, span),
      helpLessons(language, child.nickname, d.helpLessons, span),
    ]
      .filter((x) => x !== null)
      .join(" ") || null
  );
}
