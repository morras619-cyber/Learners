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
