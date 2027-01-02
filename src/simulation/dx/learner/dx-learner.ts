/**
 * DIAGNOSTIC ACCURACY INVESTIGATION (DX), learner side: behaviour ADDED to the S1 learner, which
 * stays unchanged. A DxLearner wraps an S1 SimLearner and adds:
 *   - guess styles for taps (random, plausible, repeat) and typed answers (sum, copy, seen),
 *   - needing help (can do it with a hint, not alone),
 *   - trouble with question wording (understands the maths, misreads longer instructions),
 *   - reading two new question forms used by the confirmation questions (typed ordering and
 *     "write the bigger fraction"), by turning them into forms the S1 reader already knows,
 *   - a picture (a follow-up shows the amounts as a picture: modelled ONLY as removing the
 *     abstract-symbol demand; the simulation cannot test whether real pictures help children).
 *
 * Every rule here is a DECLARED ASSUMPTION (DX_RULES), not a fact about children. With the default
 * traits (random taps, sum guesses, no new behaviour) a DxLearner answers exactly as S1 does.
 *
 * Boundary (checked by a test): nothing here imports Learners code (`@/`) or the DX system side.
 */
import { z } from "zod";
import { SimLearner, type AnswerContext, type Response, type Why } from "../../learner/learner";
import { BELIEF_SKILL, skillTruth, type Belief, type Profile } from "../../learner/profile";
import type { QuestionView } from "../../learner/reader";
import { chance, hashSeed, pickOne, simRng, type SimRng } from "../../learner/rng";

export const DX_RULES = {
  /** Plausible tap guess: chance of taking the "most attractive" option (yes; the biggest number). */
  plausible: 0.75,
  /** Repeat tap guess: chance of tapping the same position as last time. */
  repeat: 0.85,
  /** Needs help: working without a hint, chance of not managing a question it could do with one. */
  needsHelpAlone: 0.7,
  /** Wording trouble: on an instruction of more than WORDED_FROM words, chance of misreading it. */
  wordingTrouble: 0.5,
  wordedFrom: 10,
} as const;

export const dxTraitsSchema = z.object({
  /** How it guesses on taps when it does not know (S1: random). */
  tapGuess: z.enum(["random", "plausible", "repeat"]).default("random"),
  /** How it guesses typed answers (S1: sum = adds two numbers from the question). */
  typedGuess: z.enum(["sum", "copy", "seen"]).default("sum"),
  /** Can do it with a hint but often not alone. */
  needsHelp: z.boolean().default(false),
  /** Understands, but misreads longer instructions. */
  wordingTrouble: z.boolean().default(false),
});
export type DxTraits = z.infer<typeof dxTraitsSchema>;
export const DEFAULT_TRAITS: DxTraits = dxTraitsSchema.parse({});

/** What a child sees in a DX question: an S1 view, plus whether a picture is shown. */
export type DxView = QuestionView & { picture?: boolean };

export type DxWhy =
  Why | "needs_help" | "wording" | "guess_plausible" | "guess_repeat" | "guess_copy" | "guess_seen";
export type DxResponse = { raw: string | null; why: DxWhy[]; belief: Belief | null };

/** The S1 learner's private state, copied to take a snapshot (a "fork") without changing it. */
type Inner = {
  beliefs: Set<Belief>;
  memory: Map<string, string>;
  lastPractised: Map<string, number>;
  forgotten: Set<string>;
};
const innerOf = (l: SimLearner) => l as unknown as Inner;

const ORDER_FORM = /^Write these fractions in order from smallest to biggest: (.+)\.$/;
const BIGGER_FORM = /^Write the bigger fraction: (\d+\/\d+) or (\d+\/\d+)\.$/;

function permutations<T>(xs: T[]): T[][] {
  if (xs.length <= 1) return [xs];
  return xs.flatMap((x, i) =>
    permutations([...xs.slice(0, i), ...xs.slice(i + 1)]).map((p) => [x, ...p]),
  );
}

/** The new typed forms, read as S1 tap forms (the learner's own reading; the answer is then typed). */
function translate(view: DxView): QuestionView | null {
  let m = ORDER_FORM.exec(view.prompt);
  if (m) {
    const items = m[1].split(", ");
    const perms = permutations(items).map((p) => p.join(", "));
    return {
      prompt: "Which list goes from smallest to biggest?",
      kind: "choice",
      choices: perms.map((p) => ({ key: p, label: p })),
    };
  }
  m = BIGGER_FORM.exec(view.prompt);
  if (m) {
    return {
      prompt: "Which is bigger?",
      kind: "choice",
      choices: [
        { key: m[1], label: m[1] },
        { key: m[2], label: m[2] },
      ],
    };
  }
  return null;
}

const words = (prompt: string) => prompt.split(/\s+/).filter((w) => /[A-Za-z]/.test(w)).length;

export class DxLearner {
  readonly profile: Profile;
  readonly traits: DxTraits;
  private inner: SimLearner;
  /** Repeat guessing: the position last tapped, by number of options. */
  private lastPosition = new Map<number, number>();
  /** Seen guessing: answers shown by Learners, most recent last. */
  private seenAnswers: string[] = [];

  constructor(profile: Profile, traits: DxTraits = DEFAULT_TRAITS, inner?: SimLearner) {
    this.profile = profile;
    this.traits = traits;
    this.inner = inner ?? new SimLearner(profile);
  }

  heldBeliefs(): Belief[] {
    return this.inner.heldBeliefs();
  }

  forgottenSkills(): string[] {
    return [...innerOf(this.inner).forgotten];
  }

  /** A copy with the same state, so questions can be asked without changing this learner.
   * `profile` lets a picture follow-up remove the abstract-symbol demand (declared assumption). */
  fork(profile: Profile = this.profile): DxLearner {
    const copy = new SimLearner(profile);
    const from = innerOf(this.inner);
    const to = innerOf(copy);
    to.beliefs = new Set(from.beliefs);
    to.memory = new Map(from.memory);
    to.lastPractised = new Map(from.lastPractised);
    to.forgotten = new Set(from.forgotten);
    const f = new DxLearner(profile, this.traits, copy);
    f.lastPosition = new Map(this.lastPosition);
    f.seenAnswers = [...this.seenAnswers];
    return f;
  }

  answer(view: DxView, ctx: AnswerContext): DxResponse {
    if (view.picture) {
      const p = this.profile;
      const pictured = this.fork({ ...p, dims: { ...p.dims, abstract: "high" } });
      const r = pictured.answer({ ...view, picture: false }, ctx);
      // The picture question still counts as practice of this skill for this learner.
      innerOf(this.inner).lastPractised.set(ctx.skill, ctx.day);
      return r;
    }
    const rng = simRng(
      hashSeed(this.profile.id, view.prompt, ctx.day, ctx.activity, ctx.attempt, "dx"),
    );
    const t = this.traits;
    const alone = !ctx.hint && ctx.activity !== "guided";

    if (
      t.wordingTrouble &&
      words(view.prompt) >= DX_RULES.wordedFrom &&
      chance(rng, DX_RULES.wordingTrouble)
    ) {
      return this.notKnowing(view, rng, ["wording"]);
    }
    if (t.needsHelp && alone && this.couldDo(ctx.skill) && chance(rng, DX_RULES.needsHelpAlone)) {
      return this.notKnowing(view, rng, ["needs_help"]);
    }

    const translated = translate(view);
    const r: Response = this.inner.answer(translated ?? view, ctx);
    const out: DxResponse = { raw: r.raw, why: [...r.why], belief: r.belief };
    if (r.why.includes("guessed")) {
      const restyled = this.styledGuess(translated ?? view, rng, out.why, r.raw);
      out.raw = restyled;
    }
    return out;
  }

  sawAnswer(view: DxView, correctRaw: string) {
    this.seenAnswers.push(correctRaw);
    this.inner.sawAnswer(view, correctRaw);
  }

  afterHelp(skill: string) {
    this.inner.afterHelp(skill);
  }

  /** Whether the learner would know the skill at all (needing help only matters then). */
  private couldDo(skill: string): boolean {
    const s = innerOf(this.inner);
    if (s.forgotten.has(skill)) return false;
    return skillTruth({ ...this.profile, beliefs: [...s.beliefs] }, skill).state !== "gap";
  }

  private notKnowing(view: DxView, rng: SimRng, why: DxWhy[]): DxResponse {
    if (!this.profile.guesser) return { raw: null, why, belief: null };
    why.push("guessed");
    const v = translate(view) ?? view;
    // S1's own guess first (keeps the S1 random stream shape), then the style.
    const base =
      v.kind === "choice" && v.choices?.length
        ? pickOne(rng, v.choices).key
        : this.sumGuess(v, rng);
    return { raw: this.styledGuess(v, rng, why, base), why, belief: null };
  }

  private sumGuess(view: QuestionView, rng: SimRng): string {
    const nums = view.prompt.match(/\d+/g)?.map(Number) ?? [1];
    const a = pickOne(rng, nums);
    const b = pickOne(rng, nums);
    if (view.kind === "number") return String(a + b);
    return `${Math.min(a, b) || 1}/${Math.max(a, b) + 1}`;
  }

  /** Replace an S1 guess by this learner's guess style. Random taps and sum guesses keep S1's. */
  private styledGuess(
    view: QuestionView,
    rng: SimRng,
    why: DxWhy[],
    s1: string | null,
  ): string | null {
    const t = this.traits;
    if (view.kind === "choice" && view.choices?.length) {
      const cs = view.choices;
      if (t.tapGuess === "plausible" && chance(rng, DX_RULES.plausible)) {
        why.push("guess_plausible");
        const yes = cs.find((c) => c.key === "yes");
        if (yes) return yes.key;
        const big = (label: string) => Math.max(0, ...(label.match(/\d+/g)?.map(Number) ?? [0]));
        return [...cs].sort((a, b) => big(b.label) - big(a.label))[0].key;
      }
      if (t.tapGuess === "repeat") {
        const last = this.lastPosition.get(cs.length);
        if (last !== undefined && chance(rng, DX_RULES.repeat)) {
          why.push("guess_repeat");
          return cs[last].key;
        }
        const i = Math.max(
          0,
          cs.findIndex((c) => c.key === s1),
        );
        this.lastPosition.set(cs.length, i);
        return cs[i].key;
      }
      return s1;
    }
    if (t.typedGuess === "copy" || (t.typedGuess === "seen" && !this.seenAnswers.length)) {
      why.push("guess_copy");
      const found = view.prompt.match(/\d+\/\d+|\d+/g) ?? ["1"];
      const pick = pickOne(rng, found);
      return view.kind === "number" ? String(parseInt(pick, 10)) : pick;
    }
    if (t.typedGuess === "seen") {
      why.push("guess_seen");
      return this.seenAnswers[this.seenAnswers.length - 1];
    }
    return s1;
  }
}

/** What the learner TRULY is on a skill on a given day: S1's truth with the beliefs held that
 * day, forgetting, and the DX traits. Ground truth for the evaluator only. */
export function dayTruth(
  profile: Profile,
  traits: DxTraits,
  skill: string,
  held: readonly Belief[],
  forgotten: readonly string[],
) {
  const t = skillTruth({ ...profile, beliefs: [...held] }, skill);
  const forgot = forgotten.includes(skill);
  return {
    ...t,
    state: forgot ? ("gap" as const) : t.state,
    forgot,
    capableAlone: t.capableAlone && !forgot && !traits.needsHelp && !traits.wordingTrouble,
    heldBelief: held.find((b) => BELIEF_SKILL[b] === skill) ?? null,
  };
}
