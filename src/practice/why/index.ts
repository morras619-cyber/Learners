/**
 * DRAFT "why" explanations: what the child reads once the answer is on the screen.
 *
 * Many stored lines only repeated the answer ("So the answer is 228"), left out the step that
 * matters, or were wrong for some numbers (independent walk, 26 December 2026, H4, H5 and M9).
 * Stored questions and their templates are not changed: this layer looks at the question itself,
 * works the numbers out again and says why, in the child's language. It decides nothing about marks
 * or evidence. Null means: the stored words are fine, or this question is not one we understand.
 *
 * `src/practice/why/check.ts` holds the test that finds empty explanations; why.test.ts runs it over
 * many questions of every kind.
 */
import { messagesFor } from "@/i18n";
import { whyAf } from "@/i18n/why-af";
import { whyEn } from "@/i18n/why-en";
import type { Facts, TutorLine } from "../template-kit";
import type { Visual } from "../visuals";
import { KINDS } from "./kinds";

export type Asked = {
  templateKey: string;
  prompt: string;
  /** As it is kept with the question: digits, or the right choice. */
  answer: string;
  choices?: string[];
  workedStep: string;
  facts?: Facts;
  visual?: Visual;
};
/** `steps` only where the drawn steps must change too; else the stored pictures stay. */
export type Why = { workedStep: string; steps?: TutorLine[] };

/** 25, R25, 2,5, 3/4, 2 1/3, 4², √9, 25%, −3, (7 + 2), 3 kg 20 g or □: one piece of a sum. */
const UNIT = String.raw`(?: (?:mm|cm|m|km|g|kg|mℓ|ℓ|kℓ)(?!\p{L}))`;
const WHOLE = String.raw`\d+(?:[ \u00a0]\d{3}(?!\d))*`;
const PIECE = String.raw`(?:\(?(?:−(?=\d))?[√∛]?R?${WHOLE}(?:,\d+)?(?:[ \u00a0]\d+\/\d+|\/\d+)?[⁰¹²³⁴⁵⁶⁷⁸⁹]*%?\)?(?:${UNIT}(?: ${WHOLE}${UNIT})?)?|□)`;
const SUM = new RegExp(
  String.raw`(?<![\p{L}\d,/%]|[+−×÷=] |\d[ \u00a0]|\d kg |\d m |\d cm |\d km |\d ℓ )${PIECE}(?: [+−×÷] ${PIECE})*(?: = ${PIECE}(?: [+−×÷] ${PIECE})*)+(?![\d/])`,
  "gu",
);
/**
 * The sums in a sentence, for the picture next to it: "29 + 9 = 38". Whole sums and nothing else:
 * never half a sentence, and the R stays on both sides.
 */
export const sumsIn = (say: string) => [...say.matchAll(SUM)].map((x) => x[0].trim());

/** The reasons one by one. `grade`: Grades 1 to 3 get the short words. */
export function whySays(q: Asked, language: string | undefined, grade?: number): string[] | null {
  const m = messagesFor(language);
  const w = m.places[0] === "eenhede" ? whyAf : whyEn;
  const make = Object.hasOwn(KINDS, q.templateKey) ? KINDS[q.templateKey] : null;
  return make?.({ ...q, m, mq: m.mq, w, grade }) ?? null;
}

export function whyFor(q: Asked, language: string | undefined, grade?: number): Why | null {
  const says = whySays(q, language, grade);
  if (!says?.length) {
    const stored = storedReasons(q);
    return stored && { workedStep: stored.join(" ") };
  }
  // Drawn steps that say nothing: "1 jumps", "Break 20 into 20".
  const round = (n: number) => n > 9 && n % 10 === 0;
  const one =
    (q.facts?.kind === "divide" && q.answer === "1") ||
    (q.facts?.kind === "multiply" && (round(q.facts.a) || round(q.facts.b)));
  const pictures =
    !one && (q.facts?.kind !== "steps" || q.facts.steps.some((s) => s.visual ?? s.anim));
  if (pictures) return { workedStep: says.join(" ") };
  return {
    workedStep: says.join(" "),
    steps: says.map((say) => {
      const show = sumsIn(say).slice(0, 4).join("\n");
      return show ? { say, show } : { say };
    }),
  };
}

/**
 * Where the drawn steps held the reason and the line below the answer did not ("10 × 2 = 20"), the
 * child reads both: "Every side is multiplied by the scale factor. 10 × 2 = 20."
 */
function storedReasons(q: Asked): string[] | null {
  if (q.facts?.kind !== "steps") return null;
  const says = q.facts.steps.map((s) => s.say.trim());
  if (says.length < 2 || says.at(-1) !== q.workedStep.trim()) return null;
  if (says.some((s) => s.endsWith(":"))) return null;
  // "Each time, add 1. Each time, add 1. The missing number is 4." says it once.
  return says.filter((s, i) => !says.some((t, j) => j > i && t.startsWith(s)));
}
