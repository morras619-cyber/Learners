/**
 * How the calm screens show a worked step: in short steps, and never the answer a second time.
 * Only the layout changes; every word comes from the question itself.
 */

/** Words that only point at the answer ("From smallest to biggest: ...", "So the answer is ..."). */
const POINTING = new Set(
  (
    "the right answer is it so this that number in order from to smallest biggest largest " +
    "die regte antwoord is dit dus so getal in volgorde van na tot kleinste grootste"
  ).split(" "),
);
const words = (text: string) =>
  text
    .toLowerCase()
    .split(/[\s,.:;!?"'“”‘’()]+/)
    .filter(Boolean);

/** Does this only say the answer again? "3 + 4 = 7" and "7 is odd" teach something; "It is 7" does not. */
export function repeatsAnswer(text: string, answer: string): boolean {
  const said = words(text).join(" ");
  const right = words(answer).join(" ");
  if (right === "" || !` ${said} `.includes(` ${right} `)) return said === "";
  const rest = ` ${said} `.replace(` ${right} `, " ").split(" ").filter(Boolean);
  return rest.every((w) => POINTING.has(w));
}

/** Up to this many letters is one easy look on a phone, however many sentences it has. */
const ONE_LOOK = 90;

/** The worked step as one or more short steps; empty when it only repeats the answer. */
export function workedSteps(text: string, answer: string): string[] {
  const whole = text.trim();
  if (whole === "" || repeatsAnswer(whole, answer)) return [];
  if (whole.length <= ONE_LOOK) return [whole];
  const steps: string[] = [];
  // A new sentence starts with a capital letter, a number or a quote; "3.5" and "bv. so" do not.
  for (const s of whole.split(/(?<=[.!?]["”’]?)\s+(?=["“‘’']?[A-ZÀ-Þ0-9])|\n+/)) {
    const last = steps[steps.length - 1];
    // Short sentences stay together, so a child does not tap for every few words.
    if (last && last.length + s.length < ONE_LOOK) steps[steps.length - 1] = `${last} ${s}`;
    else steps.push(s);
  }
  return steps;
}
