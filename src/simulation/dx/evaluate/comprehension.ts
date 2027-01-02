/**
 * DX evaluation: do the comprehension follow-ups SEPARATE the causes of a wrong answer
 * (founder's refinement C)? Made-up learners, each with ONE known cause (or two), answer the
 * original question; when it is wrong, they answer every follow-up twice with new numbers.
 *
 * Two results:
 *   - the discrimination matrix: how often each follow-up is right, by true cause. If two causes
 *     give the same pattern, the follow-ups cannot tell them apart, whatever the rules say.
 *   - the accuracy of the system's conclusion (system/followups.ts) against the true cause.
 */
import { DIMENSIONS, profileSchema, type Dimension, type Level } from "../../learner/profile";
import { DxLearner, dxTraitsSchema, type DxTraits } from "../learner/dx-learner";
import {
  FOLLOWUPS,
  concludeComprehension,
  followup,
  type FollowupAnswer,
  type FollowupKind,
} from "../system/followups";

export type Cause = {
  name: string;
  /** The follow-up conditions that SHOULD help, if the follow-ups worked as designed. */
  expected: FollowupKind[];
  profile: Record<string, unknown> & { dims?: Partial<Record<Dimension, Level>> };
  traits?: Partial<DxTraits>;
};

/** Each made-up learner understands 'fraction of an amount' (every level high) except for the
 * cause named. "expected" is the DESIGN INTENT of the founder's table, written before running. */
export const CAUSES: Cause[] = [
  { name: "none (understands)", expected: [], profile: {} },
  {
    name: "reading (instructions)",
    expected: ["simpler-wording"],
    profile: { dims: { reading: "low" } },
  },
  { name: "vocabulary", expected: ["familiar-words"], profile: { dims: { vocabulary: "low" } } },
  { name: "abstract symbols", expected: ["picture"], profile: { dims: { abstract: "low" } } },
  {
    name: "concept (procedure only)",
    expected: ["bare"],
    profile: { dims: { conceptual: "low" } },
  },
  { name: "application (transfer)", expected: ["bare"], profile: { dims: { transfer: "low" } } },
  { name: "independence", expected: ["with-help"], profile: { dims: { independence: "low" } } },
  { name: "needs help", expected: ["with-help"], profile: {}, traits: { needsHelp: true } },
  {
    name: "question wording",
    expected: ["simpler-wording"],
    profile: {},
    traits: { wordingTrouble: true },
  },
  {
    name: "mix-up: of multiplies by bottom",
    expected: [],
    profile: { beliefs: ["OF_MULTIPLIES_BY_BOTTOM"] },
  },
  { name: "not taught", expected: [], profile: { notTaught: ["FR6-OF"] } },
  {
    name: "careless slips",
    expected: [],
    profile: { careless: true, dims: { procedural: "mid" } },
  },
  {
    name: "guesses when unsure + not taught",
    expected: [],
    profile: { notTaught: ["FR6-OF"], guesser: true },
  },
  { name: "forgets after 5 days", expected: [], profile: { forgetsAfterDays: 5 } },
  {
    name: "reading AND vocabulary (two causes)",
    expected: ["simpler-wording", "familiar-words"],
    profile: { dims: { reading: "low", vocabulary: "low" } },
  },
];

/** The follow-ups that point to ONE condition (the others, bare and concept, rule out the maths). */
export const DISTINGUISHING: FollowupKind[] = [
  "simpler-wording",
  "familiar-words",
  "picture",
  "with-help",
];

export const TRIALS = 80;
const ORDER: FollowupKind[] = [...FOLLOWUPS];

function learnerFor(c: Cause, i: number): DxLearner {
  const profile = profileSchema.parse({
    id: `C-${c.name}-${i}`,
    grade: 6,
    beliefs: [],
    ...c.profile,
    dims: { ...Object.fromEntries(DIMENSIONS.map((d) => [d, "high"])), ...(c.profile.dims ?? {}) },
  });
  return new DxLearner(profile, dxTraitsSchema.parse(c.traits ?? {}));
}

function ask(l: DxLearner, kind: FollowupKind, seed: number, day: number): FollowupAnswer {
  const q = followup(kind, seed);
  const r = l.answer(q.view, {
    skill: "FR6-OF",
    category: q.category,
    day,
    activity: q.hint ? "guided" : "independent",
    hint: q.hint,
    attempt: 0,
  });
  const correct =
    r.raw !== null &&
    (q.view.kind === "choice" ? r.raw === q.right : Number(r.raw) === Number(q.right));
  return { kind, correct, notSure: r.raw === null };
}

export type CauseResult = {
  cause: Cause;
  trials: number;
  /** Trials where the original was wrong (only these go on to follow-ups). */
  wrong: number;
  /** Per follow-up: right answers / answers, over the trials with a wrong original. */
  rightRate: Record<string, number>;
  outcomes: Record<string, number>;
  /** Conditions recorded as helping, by how often. */
  helped: Record<string, number>;
  /** Trials where bare AND concept were right both times (the maths itself ruled out). */
  mathsRuledOut: number;
  /** Trials whose recorded distinguishing conditions equal the design intent. */
  asIntended: number;
  /** Trials that recorded a distinguishing condition NOT in the design intent. */
  misleading: number;
  /** Of trials right on the new story alone: right again 8 days later. */
  retained: { of: number; right: number };
  questions: number;
};

export function runComprehension(trials = TRIALS, reps = 2): CauseResult[] {
  return CAUSES.map((c) => {
    const res: CauseResult = {
      cause: c,
      trials,
      wrong: 0,
      rightRate: {},
      outcomes: {},
      helped: {},
      mathsRuledOut: 0,
      asIntended: 0,
      misleading: 0,
      retained: { of: 0, right: 0 },
      questions: 0,
    };
    const tallies = new Map<string, { right: number; n: number }>();
    for (let i = 0; i < trials; i++) {
      const l = learnerFor(c, i);
      const seed = (k: number) => i * 1000 + k;
      const first = ask(l, "original", seed(0), 0);
      res.questions++;
      if (first.correct) {
        // Retention among learners who managed alone on day 0.
        const later = ask(l.fork(), "later", seed(900), 8);
        res.retained.of++;
        if (later.correct) res.retained.right++;
        continue;
      }
      res.wrong++;
      const answers: FollowupAnswer[] = [first];
      let k = 1;
      for (const kind of [...ORDER, "new-story" as const]) {
        for (let rep = 0; rep < reps; rep++) {
          const a = ask(l, kind, seed(k++), 0);
          answers.push(a);
          res.questions++;
          const t = tallies.get(kind) ?? { right: 0, n: 0 };
          t.n++;
          if (a.correct) t.right++;
          tallies.set(kind, t);
        }
      }
      const conc = concludeComprehension(answers);
      res.outcomes[conc.outcome] = (res.outcomes[conc.outcome] ?? 0) + 1;
      for (const h of conc.helped) res.helped[h] = (res.helped[h] ?? 0) + 1;
      if (conc.helped.includes("bare") && conc.helped.includes("concept")) res.mathsRuledOut++;
      const exp = new Set(c.expected);
      const got = conc.helped.filter((h) => DISTINGUISHING.includes(h));
      if (got.length === exp.size && got.every((h) => exp.has(h))) res.asIntended++;
      if (got.some((h) => !exp.has(h))) res.misleading++;
    }
    for (const [k, t] of tallies) res.rightRate[k] = t.right / t.n;
    return res;
  });
}

/** Pairs of causes no follow-up separates: every follow-up's right-rate differs by < `gap`. */
export function inseparable(results: CauseResult[], gap = 0.25): [string, string][] {
  const usable = results.filter((r) => r.wrong >= 10);
  const out: [string, string][] = [];
  for (let i = 0; i < usable.length; i++)
    for (let j = i + 1; j < usable.length; j++) {
      const a = usable[i];
      const b = usable[j];
      const kinds = [...ORDER, "new-story"];
      if (kinds.every((k) => Math.abs((a.rightRate[k] ?? 0) - (b.rightRate[k] ?? 0)) < gap))
        out.push([a.cause.name, b.cause.name]);
    }
  return out;
}
