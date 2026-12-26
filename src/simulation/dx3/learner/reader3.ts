/**
 * PHASE 3, learner side: reading the one NEW question form, "Write these amounts in order from
 * smallest to biggest: 25% of 80, ...". Every other question goes to the unchanged DX learner.
 *
 * DECLARED ASSUMPTIONS (not facts about children):
 *   - The learner works out each amount as if asked "What is p% of W?" (so its own beliefs,
 *     slips and misreadings apply to each amount), then writes the amounts in order of ITS OWN
 *     answers.
 *   - Wording trouble and needing help apply once to the whole question, not to each amount.
 *   - If it cannot work out an amount: a non-guesser writes nothing ("not sure"); a guesser
 *     guesses by its typed-guess style: copy keeps the order shown, sum and seen write a random
 *     order.
 *
 * Boundary: imports only the learner side.
 */
import type { AnswerContext } from "../../learner/learner";
import { chance, hashSeed, simRng, type SimRng } from "../../learner/rng";
import {
  DX_RULES,
  DxLearner,
  type DxResponse,
  type DxView,
  type DxWhy,
} from "../../dx/learner/dx-learner";

export const AMOUNTS_ORDER = /^Write these amounts in order from smallest to biggest: (.+)\.$/;
const ITEM = /^(\d+)% of (\d+)$/;

const words = (prompt: string) => prompt.split(/\s+/).filter((w) => /[A-Za-z]/.test(w)).length;

type Inner = { inner: unknown };

/** A copy of the learner without wording trouble or needing help (applied once, above). */
function plainCopy(l: DxLearner): DxLearner {
  const f = l.fork();
  const inner = (f as unknown as Inner).inner as ConstructorParameters<typeof DxLearner>[2];
  return new DxLearner(f.profile, { ...f.traits, needsHelp: false, wordingTrouble: false }, inner);
}

function shuffled<T>(xs: T[], rng: SimRng): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Answer a question as phase 3's learner: the new form here, everything else unchanged. */
export function answer3(l: DxLearner, view: DxView, ctx: AnswerContext): DxResponse {
  const m = AMOUNTS_ORDER.exec(view.prompt);
  if (!m) return l.answer(view, ctx);
  const items = m[1].split(", ");
  const rng = simRng(
    hashSeed(l.profile.id, view.prompt, ctx.day, ctx.activity, ctx.attempt, "dx3-order"),
  );
  const why: DxWhy[] = [];
  const guess = (): DxResponse => {
    if (!l.profile.guesser) return { raw: null, why, belief: null };
    why.push("guessed");
    if (l.traits.typedGuess === "copy") {
      why.push("guess_copy");
      return { raw: items.join(", "), why, belief: null };
    }
    return { raw: shuffled(items, rng).join(", "), why, belief: null };
  };

  if (
    l.traits.wordingTrouble &&
    words(view.prompt) >= DX_RULES.wordedFrom &&
    chance(rng, DX_RULES.wordingTrouble)
  ) {
    why.push("wording");
    return guess();
  }
  if (l.traits.needsHelp && !ctx.hint && chance(rng, DX_RULES.needsHelpAlone)) {
    why.push("needs_help");
    return guess();
  }

  const values: { label: string; v: number }[] = [];
  let belief: DxResponse["belief"] = null;
  for (const label of items) {
    const im = ITEM.exec(label);
    if (!im) return guess();
    const r = plainCopy(l).answer(
      { prompt: `What is ${im[1]}% of ${im[2]}?`, kind: "number" },
      ctx,
    );
    if (r.raw === null || r.why.includes("guessed")) return guess();
    const v = Number(r.raw);
    if (!Number.isFinite(v)) return guess();
    if (r.belief) belief = r.belief;
    why.push(...r.why.filter((w) => !why.includes(w)));
    values.push({ label, v });
  }
  // Ties keep the order shown (a child has no reason to swap equal amounts).
  const ordered = values
    .map((x, i) => ({ ...x, i }))
    .sort((a, b) => a.v - b.v || a.i - b.i)
    .map((x) => x.label);
  return { raw: ordered.join(", "), why, belief };
}
