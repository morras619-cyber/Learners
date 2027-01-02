/**
 * What to do, in one short line, from the closing words of a "Show me how" lesson: "Now you try.
 * Start with the ones. Then the tens." loses its "Now you try." Only cuts; never adds words.
 * What goes with the first move stays with it: "Write it. Then write a 0 for every place after it."
 * cut in half would make the child write 4 for 400. Only the "what if" part goes ("The same? Then
 * compare the ones.", "Nowhere? Then they are equal."): it comes later, and it can say the answer.
 */

/** "Now you try.", "Now your numbers.", "Now your story.": said by a lesson, not by a tip. */
const LEAD = /^(Now you( try)?|Now your [\p{L}]+|Nou jy|Probeer nou self|Nou jou [\p{L}]+)\.$/u;
/** A question or a remark about the numbers is not yet something to do: one more sentence. */
const NOT_A_MOVE = /\?$|^(Yours?|The|Jou|Joune|Die|Hierdie|These)\b/;

/** Does a lesson turn to the child's own question here? */
export const turnsToYou = (say: string) => LEAD.test(say.match(/^[^.?!]+[.?!]/)?.[0] ?? "");

export function firstMove(closing: string): string {
  const said = closing.match(/[^.?!]+[.?!]+/g)?.map((x) => x.trim()) ?? [closing];
  const rest = said.filter((x, i) => i > 0 || !LEAD.test(x));
  if (rest.length === 0) return closing;
  const move = rest.findIndex((x) => !NOT_A_MOVE.test(x));
  const whatIf = rest.findIndex((x, i) => i > move && x.endsWith("?") && i < rest.length - 1);
  return rest.slice(0, move < 0 || whatIf < 0 ? rest.length : whatIf).join(" ");
}
