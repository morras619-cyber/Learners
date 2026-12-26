/**
 * The signs a phone's number keyboard may not have, for the grades that use them. One list for the
 * website (HomeworkDesk) and the phone app (src/lib/mobile-homework.ts).
 */
export const signsFor = (grade: number, of: string): string[] => [
  "+",
  "−",
  ...(grade >= 2 ? ["×"] : []),
  ...(grade >= 3 ? ["÷"] : []),
  ...(grade >= 4 ? ["/", ` ${of} `] : []),
  ...(grade >= 6 ? ["%", ",", "(", ")"] : []),
  ...(grade >= 7 ? ["²", "³", "√", "∛"] : []),
  // The missing number, and the = beside it.
  "□",
  "=",
];

/** Signs a child seldom needs: on the website they wait behind "More signs" (Grades 6 and 7). */
const SELDOM = ["%", ",", "(", ")", "²", "³", "√", "∛"];

/** The same signs in two groups: the everyday ones first, then the rest. Nothing is left out. */
export function signGroups(grade: number, of: string) {
  const all = signsFor(grade, of);
  return {
    first: all.filter((s) => !SELDOM.includes(s)),
    more: all.filter((s) => SELDOM.includes(s)),
  };
}
