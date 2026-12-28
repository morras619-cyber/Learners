/**
 * A round or challenge that became shorter than it was made (session.ts, `shorter`): there were no
 * more different questions, or one was taken out. Said while it runs and at its end, so the number
 * never changes in silence. A shorter mastery challenge can be done, but it is not the whole one, so
 * it gives no star. No reason and no blame: it says nothing about the child. A separate module
 * because en.ts and af.ts are frozen. The Afrikaans still needs a language reviewer.
 */
type Length = {
  total: number;
  planned: number;
  shorter: boolean;
  activity: string;
  completed: boolean;
};

/** Null where the round has all its questions. */
export function roundLengthLine(language: string | null | undefined, v: Length): string | null {
  if (!v.shorter) return null;
  const { total: n, planned, completed } = v;
  const star = v.activity === "mastery";
  if (language?.startsWith("af")) {
    const what = star ? "Hierdie uitdaging" : "Hierdie rondte";
    const count = `${n} ${n === 1 ? "vraag" : "vrae"}`;
    const line = completed
      ? `${what} was vandag korter: dit het ${count} gehad.`
      : `${what} is vandag korter: dit het ${count}.`;
    return star ? `${line} Vir die ster is al ${planned} nodig.` : line;
  }
  const what = star ? "This challenge" : "This round";
  const count = `${n} ${n === 1 ? "question" : "questions"}`;
  const line = completed
    ? `${what} was shorter today: it had ${count}.`
    : `${what} is shorter today: it has ${count}.`;
  return star ? `${line} The star needs all ${planned}.` : line;
}
