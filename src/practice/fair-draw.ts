/**
 * A question made by code must have exactly one true choice. Two older templates could break that:
 *
 * - "What is the value of the 4 in 4,4?" offers 0,4 and 4. Both are true, one was marked wrong.
 *   Such a number is drawn again until the digit stands in it once.
 * - A square was offered with "rectangle" beside "square", and a diameter with "chord" beside
 *   "diameter". The other name is true too, so a false name takes its place. For three equal sides
 *   that is always "right-angled", so some questions with two equal sides offer it as well.
 *
 * The templates are part of the content version, so their files stay as they are and the fix sits
 * around them: loading this file replaces their `generate` in the running program. Every page and
 * route that can make a question loads it (fair-draw.test.ts follows the imports to check that).
 * The same start of the random numbers still gives the same question every time.
 */
import type { Messages } from "@/i18n/en";
import "@/i18n/kabv-terms";
import { digitStandsOnce, NAME_KINDS, oneTrueName, rightAngledToo } from "./one-true";
import { seededRng, type Rng } from "./numbers";
import type { GeneratedQuestion } from "./template-kit";
import { TEMPLATES } from "./templates";

/** The names this lesson works with, from the settings of the question. */
function namesOf(key: string, p: unknown, { mq }: Messages): string[] {
  const { shapes = [], solids = [], parts = [] } = p as Record<string, string[] | undefined>;
  if (key === "name-shape") return shapes.map((x) => (mq.shapeName as Record<string, string>)[x]);
  if (key === "name-solid") return solids.map((x) => (mq.solidName as Record<string, string>)[x]);
  return parts.map((x) => (mq.circlePart as Record<string, string>)[x]);
}

const REDRAWS = 100;

type Any = { generate: (p: never, rng: Rng, m: Messages) => GeneratedQuestion };
const done = Symbol.for("learners.fair-draw");

function around(key: keyof typeof TEMPLATES, make: (first: Any["generate"]) => Any["generate"]) {
  const t = TEMPLATES[key] as unknown as Any & { [done]?: true };
  if (t[done]) return;
  t.generate = make(t.generate.bind(t));
  t[done] = true;
}

around("decimal-place-value", (first) => (p, rng, m) => {
  for (let i = 0; i < REDRAWS; i++) {
    const q = first(p, rng, m);
    if (digitStandsOnce(q.prompt)) return q;
  }
  // Only a source of random numbers that never changes comes here.
  for (let seed = 1; ; seed++) {
    const q = first(p, seededRng(seed), m);
    if (digitStandsOnce(q.prompt)) return q;
  }
});
for (const key of NAME_KINDS) {
  around(key, (first) => (p, rng, m) => {
    const q = first(p, rng, m);
    if (!("choices" in q)) return q;
    const choices =
      oneTrueName(key, q, namesOf(key, p, m), m) ??
      (key === "triangle-type" ? rightAngledToo(q, m) : null);
    return choices ? ({ ...q, choices } as GeneratedQuestion) : q;
  });
}
