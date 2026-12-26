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

/** The sums in a sentence, for the picture next to it: "29 + 9 = 38". */
const sumsIn = (say: string) =>
  [...say.matchAll(/[\d√∛(][^:;.]*?=[^:;.]*?(?=[.;]|, (?:because|want) |, (?=[\d√∛(])|$)/g)].map(
    (x) => x[0].trim(),
  );

export function whyFor(q: Asked, language: string | undefined): Why | null {
  const m = messagesFor(language);
  const w = m.places[0] === "eenhede" ? whyAf : whyEn;
  const make = Object.hasOwn(KINDS, q.templateKey) ? KINDS[q.templateKey] : null;
  const says = make?.({ ...q, m, mq: m.mq, w });
  if (!says?.length) {
    const stored = storedReasons(q);
    return stored && { workedStep: stored.join(" ") };
  }
  const one = q.facts?.kind === "divide" && q.answer === "1"; // the drawn steps say "1 jumps"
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
