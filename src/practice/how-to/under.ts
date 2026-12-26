/**
 * A step that works something out while its drawing stays the same: the sum it says is written under
 * the drawing, so that there is something new to look at. Only what the step itself says.
 */
import { pictureOf, type DoStep } from "./act";

const NUM = "[−∛√]?\\d(?:[\\d\\u00a0 ]*\\d)?(?:[,/]\\d+)?[²³°%]?";
const GAP = "[ \\u00a0]";
const SUM = new RegExp(
  `${NUM}(?:${GAP}[+−×÷]${GAP}${NUM})*${GAP}=${GAP}${NUM}(?:${GAP}(?:cm²|cm|m)(?!\\p{L}))?`,
  "gu",
);
/** A line longer than this is reading, not looking. */
const SHORT = 38;

/** "4 + 1 = 5" (one sum only); else what comes after the ":" ("a cylinder"); else the conclusion. */
export function sumSaid(say: string): string | null {
  const parts = say.replace(/\.$/, "").split(/[.?] /);
  const sums = say.match(SUM) ?? [];
  if (sums.length === 1) return sums[0];
  const inWords = parts.find((x) => x.includes(" = ") && x.length <= SHORT);
  if (!sums.length && inWords) return inWords;
  const last = parts.at(-1)!;
  const after = last.split(": ").at(-1)!;
  if (after !== last) return after.length <= SHORT ? after : null;
  const so = last.replace(/^So /, "");
  if (so.length > SHORT || (parts.length === 1 && so === last)) return null;
  return so[0].toUpperCase() + so.slice(1);
}

/** The same, chosen by the lesson itself. */
export const under = (step: DoStep, text: string): DoStep => ({
  ...step,
  draw: { ...pictureOf(step), mark: { on: "sum", text } },
});

export const withSums = (steps: DoStep[]): DoStep[] =>
  steps.map((s, i) => {
    if (i === 0 || i === steps.length - 1) return s;
    const pic = pictureOf(s);
    if (pic.kind !== "drawn" || pic.mark) return s;
    if (JSON.stringify(pic) !== JSON.stringify(pictureOf(steps[i - 1]))) return s;
    // A step with a question: its answer, once the child has found it.
    const text = sumSaid(s.say) ?? s.choose?.options[s.choose.right].text;
    return text ? { ...s, draw: { ...pic, mark: { on: "sum", text } } } : s;
  });
