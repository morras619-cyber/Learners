/**
 * T1: a made-up learner who can be TAUGHT (founder, 10 December 2026: "Improve the simulated
 * learner model. Represent different responses to teaching").
 *
 * The S1 learner (../learner/) responds to help all-or-nothing and stays frozen. This is a
 * separate, smaller model: it does not work out fraction answers from beliefs; it decides, from a
 * hidden RESPONSE TYPE, how likely the learner is to answer a question right alone, with a hint,
 * on a question like the worked example, or in an unfamiliar story. When it gets a question
 * wrong, its known mix-up shows (or not), as a real child's might.
 *
 * Seven response types (the founder's list):
 *   immediate         understands immediately (either explanation works)
 *   after-another     the first explanation (A) does nothing; the different one (B) works
 *   guided-practice   explanations give a start; guided practice builds it up
 *   copies-example    can redo a question like the worked example, not a new one
 *   gradual           every lesson or practice adds a little
 *   forgets           understands, then forgets after some days without teaching
 *   never             does not improve despite repeated explanations
 *
 * LIMIT, stated plainly: we decided how these learners respond. The simulation can test the
 * teaching engine's DECISIONS (noticing failure, switching, fading help, verifying, checking
 * later). It cannot show that any explanation actually teaches a real child.
 *
 * Every number below is a declared assumption (TEACH_RULES), not a fact about children.
 * Deterministic: every answer's randomness comes from (learner, seed, question, day).
 * Internal development and testing only. Made-up learners; no real child.
 */
import type { Category } from "@/diagnosis/evidence";
import { hashSeed, simRng } from "../learner/rng";

export const RESPONSES = [
  "immediate",
  "after-another",
  "guided-practice",
  "copies-example",
  "gradual",
  "forgets",
  "never",
] as const;
export type Response = (typeof RESPONSES)[number];

export type Method = "A" | "B";
/** Support during guided practice, from most to least (the fading ladder). */
export const SUPPORTS = ["example", "hint-on-request", "hint-after-wrong", "none"] as const;
export type Support = (typeof SUPPORTS)[number];

/** The hidden settings of one learner. */
export type TeachProfile = {
  id: string;
  response: Response;
  /** The mix-up the learner holds at the start (an app mix-up code). */
  code: string;
  /** Chance of a careless wrong answer when it knows (0 to 0.2). */
  slip: number;
  /** Chance of tapping a choice at random when it does not know (0 to 1). */
  guesses: number;
  /** When it does not know and does not guess: chance its mix-up shows (0 to 1). */
  mixUpShows: number;
  /** gradual and guided-practice: teaching steps needed (2 to 8). */
  stepsNeeded: number;
  /** forgets: days without teaching before it forgets (2 to 10). */
  forgetAfterDays: number;
  /** copies-example: whether fading help (practice with little or no help) builds real
   * understanding; if false it never transfers. */
  learnsWhenHelpFades: boolean;
};

/** Declared assumptions, in one place. */
export const TEACH_RULES = {
  changes: ["2026-12-10: first version (T1, founder approval 10 December 2026)"],
  /** Chance of a right answer alone, on a new question, when understanding is full. */
  full: 0.95,
  /** Before any teaching. */
  start: 0.1,
  /** "Understands alone" truth: chance of a right new answer at least this. */
  understandsAt: 0.8,
  /** guided-practice: what an explanation alone gives. */
  guidedStart: 0.35,
  /** forgets: what is left after forgetting; a second teaching lasts this many times longer. */
  forgotten: 0.25,
  relearnLasts: 2,
  /** Right with help (hint or worked example shown first), by type. "+x" means current + x. */
  withHelp: {
    immediate: 0.95,
    "after-another": 0.5,
    "guided-practice": 0.85,
    "copies-example": 0.9,
    gradual: 0.3,
    forgets: 0.6,
    never: 0.35,
  } as Record<Response, number>,
  /** Unfamiliar story or application: how much of the skill carries over. */
  transfer: {
    immediate: 1,
    "after-another": 1,
    "guided-practice": 0.9,
    "copies-example": 0.9,
    gradual: 0.9,
    forgets: 1,
    never: 1,
  } as Record<Response, number>,
  /** A question like the worked example, for a learner who copies: right this often. */
  copiesExample: 0.95,
  /** A learner who tapped at random on a choice question: chance of "not sure" instead. */
  notSureWhenStuck: 0.1,
} as const;

/** What the learner is shown. The engine decides these; the learner reads only them. */
export type TeachQuestion = {
  key: string;
  form: string;
  category: Category;
  multipleChoice: boolean;
  /** Number of choices (tap questions). */
  choices: number;
  /** Mix-ups the question's answers can show. */
  couldShow: readonly string[];
  /** same-as-example: the numbers and setting of the worked example just shown;
   * new: new numbers; application: an unfamiliar story or context. */
  kind: "same-as-example" | "new" | "application";
};

export type TeachAnswer = {
  correct: boolean;
  notSure: boolean;
  /** The mix-up code its answer matches, if any. */
  misconception: string | null;
};

type Event =
  | { day: number; what: "explain"; method: Method }
  | { day: number; what: "practise"; support: Support };

/**
 * One taught learner. Teaching events are recorded; the learner's skill on any day is worked out
 * from them, so the truth can be read on any day without side effects.
 */
export class TeachLearner {
  private events: Event[] = [];
  constructor(
    readonly profile: TeachProfile,
    readonly seed: number,
  ) {}

  explain(method: Method, day: number) {
    this.events.push({ day, what: "explain", method });
  }

  practise(support: Support, day: number) {
    this.events.push({ day, what: "practise", support });
  }

  /** Chance of a right answer ALONE on a NEW question on `day`, from the teaching so far. */
  skill(day: number): number {
    const p = this.profile;
    const past = this.events.filter((e) => e.day <= day);
    const explained = past.filter((e) => e.what === "explain");
    const steps = past.filter((e) => e.what === "practise");
    const full = TEACH_RULES.full;
    const start = TEACH_RULES.start;
    switch (p.response) {
      case "immediate":
        return explained.length > 0 ? full : start;
      case "after-another":
        return explained.some((e) => e.what === "explain" && e.method === "B") ? full : start;
      case "guided-practice": {
        if (explained.length === 0) return start;
        const guided = steps.filter((e) => e.what === "practise" && e.support !== "none").length;
        const per = (full - TEACH_RULES.guidedStart) / p.stepsNeeded;
        return Math.min(full, TEACH_RULES.guidedStart + guided * per);
      }
      case "copies-example": {
        if (!p.learnsWhenHelpFades || explained.length === 0) return start;
        // Only practice with little or no help, after an example was seen, builds understanding.
        const firstExample = steps.findIndex(
          (e) => e.what === "practise" && e.support === "example",
        );
        if (firstExample < 0) return start;
        const faded = steps
          .slice(firstExample + 1)
          .filter(
            (e) =>
              e.what === "practise" && (e.support === "hint-after-wrong" || e.support === "none"),
          ).length;
        return Math.min(full, start + faded * ((full - start) / 2));
      }
      case "gradual": {
        const n = explained.length + steps.length;
        return Math.min(full, start + n * ((full - start) / p.stepsNeeded));
      }
      case "forgets": {
        if (explained.length === 0) return start;
        const last = Math.max(...past.map((e) => e.day));
        const lasts = p.forgetAfterDays * (explained.length > 1 ? TEACH_RULES.relearnLasts : 1);
        return day - last >= lasts ? TEACH_RULES.forgotten : full;
      }
      case "never":
        return start;
    }
  }

  /** TRUTH, never shown to the engine: can the learner do new questions alone on `day`? */
  understandsAlone(day: number): boolean {
    return this.skill(day) >= TEACH_RULES.understandsAt - 1e-9;
  }

  /** TRUTH: would it still understand alone `later` days on, with no more teaching? */
  wouldRemember(day: number, later: number): boolean {
    return this.skill(day + later) >= TEACH_RULES.understandsAt - 1e-9;
  }

  /** Answer one question on `day`, alone or after help (a hint or a worked example first). */
  answer(q: TeachQuestion, day: number, helped: boolean): TeachAnswer {
    const p = this.profile;
    const rng = simRng(hashSeed(p.id, this.seed, q.key, day, helped ? "h" : "a"));
    let right = this.skill(day);
    if (q.kind === "application") right *= TEACH_RULES.transfer[p.response];
    if (q.kind === "same-as-example" && p.response === "copies-example" && this.events.length > 0)
      right = Math.max(right, TEACH_RULES.copiesExample);
    if (helped) {
      const h = TEACH_RULES.withHelp[p.response];
      right = Math.max(right, p.response === "gradual" ? Math.min(1, right + h) : h);
    }
    if (rng() < right) {
      if (rng() < p.slip) return { correct: false, notSure: false, misconception: null };
      return { correct: true, notSure: false, misconception: null };
    }
    // Does not know.
    if (q.multipleChoice && rng() < p.guesses) {
      if (rng() < TEACH_RULES.notSureWhenStuck)
        return { correct: false, notSure: true, misconception: null };
      const lucky = rng() < 1 / Math.max(2, q.choices);
      if (lucky) return { correct: true, notSure: false, misconception: null };
    }
    const shows = q.couldShow.includes(p.code) && rng() < p.mixUpShows;
    return { correct: false, notSure: false, misconception: shows ? p.code : null };
  }
}
