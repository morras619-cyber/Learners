/**
 * A step that works something out while its drawing stays the same: the sum it says is written under
 * the drawing, so that there is something new to look at. Only what the step itself says.
 */
import { pictureOf, type DoStep } from "./act";

const NUM = "[−∛√]?\\d(?:[\\d\\u00a0 ]*\\d)?(?:[,/]\\d+)?[²³°%]?";
const GAP = "[ \\u00a0]";
const SUM = new RegExp(
  `${NUM}(?:${GAP}[+−×÷]${GAP}${NUM})*${GAP}=${GAP}${NUM}(?:${GAP}(?:cm²|cm|m|(?:r|res)${GAP}\\d+)(?![\\p{L}\\d]))?`,
  "gu",
);
/** Without the full stop of the sentence; "11:45 a.m." keeps its own. */
const unstopped = (t: string) => (/(?:[ap]\.m|[vn]m)\.$/.test(t) ? t : t.replace(/\.$/, ""));
/**
 * "So 34 × 6 = 204" without its "So". In Afrikaans the verb comes first after "Dus" ("Dus is 34 × 6
 * = 204"): then the sum alone, or else the whole sentence.
 */
const conclusion = (t: string) => {
  const rest = t.replace(/^So /, "").replace(/^Dus is (?=[^=]* = )/, "");
  return rest[0].toUpperCase() + rest.slice(1);
};
/** A line longer than this is reading, not looking. */
const SHORT = 38;

/**
 * "4 + 1 = 5" (one sum only); else what comes after the ":" ("a cylinder"); else a conclusion that
 * names a number or a picture ("√49 is 7"). Never half a sentence of talking ("Look at the ends").
 */
export function sumSaid(say: string): string | null {
  const parts = unstopped(say).split(/(?<![ap]\.m|[vn]m)[.?] /);
  const sums = say.match(SUM) ?? [];
  if (sums.length === 1) return sums[0];
  const inWords = parts.find((x) => x.includes(" = ") && x.length <= SHORT);
  if (!sums.length && inWords) return conclusion(inWords);
  const last = parts.at(-1)!;
  const after = last.split(": ").at(-1)!;
  if (after !== last) return after.length <= SHORT ? after : null;
  const so = conclusion(last);
  if (so.length > SHORT || (parts.length === 1 && !/^(?:So|Dus) /.test(last))) return null;
  if (!/[\d\u{1F300}-\u{1FFFF}⭐]/u.test(so)) return null;
  const fact = so.replace(/^(?:Again |Weer (?=\d))/, "");
  return fact[0].toUpperCase() + fact.slice(1);
}

/** "22" alone under a picture says nothing: then the short sentence that says what 22 is. */
function notBare(text: string | null | undefined, say: string): string | null {
  if (!text || !/^[\d\u00a0 ]+$/.test(text)) return text ?? null;
  const has = new RegExp(`(?<![\\d,/])${text}(?![\\d/])(?!,\\d)`);
  const said = unstopped(say).split(/[.?:] /);
  const about = said.filter((x) => has.test(x) && x.length <= SHORT && x !== text).at(-1);
  return about ? about[0].toUpperCase() + about.slice(1) : text;
}

/** The same, chosen by the lesson itself. */
export const under = (step: DoStep, text: string): DoStep => ({
  ...step,
  draw: { ...pictureOf(step), mark: { on: "sum", text } },
});

/** The first sentence of a conclusion, written under the drawing: "Johan has the most". */
export const concluded = (step: DoStep): DoStep =>
  under(step, conclusion(unstopped(step.say.split(". ")[0])));

/** The answer that the child chose, if it is the name of something: not "Yes". */
const named = ({ choose }: DoStep): string | undefined => {
  const text = choose?.options[choose.right].text;
  return text && !/^(?:yes|no|ja|nee)$/i.test(text) ? text : undefined;
};

export const withSums = (steps: DoStep[]): DoStep[] =>
  steps.map((s, i) => {
    if (i === 0 || i === steps.length - 1) return s;
    const pic = pictureOf(s);
    if (pic.kind !== "drawn" || pic.mark) return s;
    if (JSON.stringify(pic) !== JSON.stringify(pictureOf(steps[i - 1]))) return s;
    // A step with a question: its answer, once the child has found it.
    const text = notBare(sumSaid(s.say) ?? named(s), s.say);
    return text ? { ...s, draw: { ...pic, mark: { on: "sum", text } } } : s;
  });
