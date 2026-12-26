/**
 * A question made by code must have exactly one true choice. Two older templates could break that:
 *
 * - "What is the value of the 4 in 4,4?" offers 0,4 and 4. Both are true, one was marked wrong.
 *   Such a number is drawn again until the digit stands in it once.
 * - A square was offered with "quadrilateral" beside "square", and a diameter with "chord" beside
 *   "diameter". The wider name is true too, so it is left out.
 *
 * The templates are part of the content version, so their files stay as they are and the fix sits
 * around them: loading this file replaces their `generate` in the running program. Every page and
 * route that can make a question loads it (fair-draw.test.ts follows the imports to check that).
 * The same start of the random numbers still gives the same question every time.
 */
import type { Messages } from "@/i18n/en";
import { digitStandsOnce, widerNames } from "./one-true";
import { seededRng, type Rng } from "./numbers";
import type { GeneratedQuestion } from "./template-kit";
import { TEMPLATES } from "./templates";

function withoutWiderNames(q: GeneratedQuestion, m: Messages): GeneratedQuestion {
  if (q.type !== "multiple_choice") return q;
  const wider = widerNames(q.visual, m);
  const choices = q.choices.filter((c) => c === q.answer || !wider.includes(c));
  return choices.length === q.choices.length ? q : { ...q, choices };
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
for (const key of ["name-shape", "circle-part"] as const) {
  around(key, (first) => (p, rng, m) => withoutWiderNames(first(p, rng, m), m));
}
