/**
 * "1 year(s)" and "3 year(s)" as people say them: "1 year", "3 years". Only for the screen: the
 * question makers and the stored questions stay as they were reviewed.
 */
export const oneOrMore = (text: string) =>
  text.replace(
    /\b(\d+)((?: [a-z]+)? [a-z]+)\(s\)/g,
    (_, n: string, noun: string) => `${n}${noun}${n === "1" ? "" : "s"}`,
  );
