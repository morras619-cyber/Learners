/**
 * The approved practice-block decision cases (founder decision D4, #51 comment 8037734868;
 * spec 0.9.3), written as data BEFORE any block classifier exists. G4 (multi-block practice)
 * stays off in slice 1, and the existing one-practice-a-day rule and its run-wide test stay
 * until a separately approved, verified replacement. When A-B51-3 or later builds the
 * classifier, it must give `expected` for every case here; until then the classifier is
 * "not yet testable" and nothing here is a pass for the engine.
 *
 * Observable in the block only; no new number, cap or threshold. A block is 3 questions
 * (ENGINE_RULES.extraPractice.questions), as today.
 */
export type BlockOutcome = "P-a" | "P-b" | "P-c" | "P-d" | "P-e";

/** One question of a block, as observed. */
export type BlockQuestion = {
  /** Answered at all (false: the child stopped before it). */
  answered: boolean;
  /** Right at the first try, with no help before it. */
  firstTryRight: boolean;
  /** Right only after help (a supported answer: never independent evidence). */
  rightAfterHelp: boolean;
  /** The help given on it: 0 none, then lighter to heavier (the existing help order). */
  help: 0 | 1 | 2;
  /** The mix-up code its wrong answer showed, if any. */
  mixUp: string | null;
};

export type BlockCase = {
  name: string;
  /** The target the block practised ("other topic" cases use another one). */
  skill: string;
  questions: BlockQuestion[];
  /** The child chose to stop during the block. */
  stopped: boolean;
  /** The outcome, or "open" where it waits for the founder (open question 325). */
  expected: BlockOutcome | "open";
};

const q = (o: Partial<BlockQuestion>): BlockQuestion => ({
  answered: true,
  firstTryRight: false,
  rightAfterHelp: false,
  help: 0,
  mixUp: null,
  ...o,
});
const right = q({ firstTryRight: true });

/** D4's required cases, in its words. */
export const D4_REQUIRED = [
  "all right, no help",
  "all wrong, no code",
  "correct only after escalating help",
  "ambiguous",
  "repeated errors",
  "partial progress",
  "voluntary stop",
  "other-topic control",
] as const;

export const PRACTICE_BLOCK_CASES: readonly (BlockCase & {
  /** The D4 case it covers (null: an extra case, not named by D4). */
  required: (typeof D4_REQUIRED)[number] | null;
})[] = [
  {
    required: "all right, no help",
    name: "3 of 3 right first time, no help (S2: the all-right child is productive)",
    skill: "FR6-ADDSUB",
    questions: [right, right, right],
    stopped: false,
    expected: "P-a",
  },
  {
    required: "all wrong, no code",
    name: "every question answered, all wrong, no mix-up code, help did not rise: B2 first, never productive",
    skill: "FR6-ADDSUB",
    questions: [q({ help: 1 }), q({ help: 1 }), q({ help: 1 })],
    stopped: false,
    expected: "P-c",
  },
  {
    required: "correct only after escalating help",
    name: "each right only after more help than the one before: supported success, not productive performance",
    skill: "FR6-ADDSUB",
    questions: [
      q({ rightAfterHelp: true, help: 1 }),
      q({ rightAfterHelp: true, help: 2 }),
      q({ rightAfterHelp: true, help: 2 }),
    ],
    stopped: false,
    expected: "P-e",
  },
  {
    required: "ambiguous",
    name: "one right first time, one right after help, one wrong with no code: unclear",
    skill: "FR6-ADDSUB",
    questions: [right, q({ rightAfterHelp: true, help: 1 }), q({ help: 2 })],
    stopped: false,
    expected: "P-e",
  },
  {
    required: "repeated errors",
    name: "the same mix-up shown again after help",
    skill: "FR6-ADDSUB",
    questions: [
      q({ mixUp: "ADDS_TOPS_AND_BOTTOMS", help: 1 }),
      right,
      q({ mixUp: "ADDS_TOPS_AND_BOTTOMS", help: 1 }),
    ],
    stopped: false,
    expected: "P-b",
  },
  {
    required: "repeated errors",
    name: "nothing right and the same mix-up twice: B2 comes before repeated errors",
    skill: "FR6-ADDSUB",
    questions: [
      q({ mixUp: "ADDS_TOPS_AND_BOTTOMS", help: 1 }),
      q({ mixUp: "ADDS_TOPS_AND_BOTTOMS", help: 1 }),
      q({ help: 1 }),
    ],
    stopped: false,
    expected: "P-c",
  },
  {
    required: "partial progress",
    // Uncertain (open question 325): D4 names this case but not its outcome; P-a follows spec
    // 0.9.3 ("support that decreases across the block" is productive evidence). A-B51-3 must not
    // build against P-a until 325 is answered.
    name: "wrong first, then right after the lightest help, then right first time: help decreased",
    skill: "FR6-ADDSUB",
    questions: [q({ help: 1 }), q({ rightAfterHelp: true, help: 1 }), right],
    stopped: false,
    expected: "P-a",
  },
  {
    required: null,
    // Outcome left open (open question 325): D4 says supported success is never independent
    // evidence, but does not say whether it can make a block productive.
    name: "all right after the lightest help, help not rising",
    skill: "FR6-ADDSUB",
    questions: [
      q({ rightAfterHelp: true, help: 1 }),
      q({ rightAfterHelp: true, help: 1 }),
      q({ rightAfterHelp: true, help: 1 }),
    ],
    stopped: false,
    expected: "open",
  },
  {
    required: "voluntary stop",
    name: "the child stops after one right answer: the stop comes first, nothing inferred",
    skill: "FR6-ADDSUB",
    questions: [right, q({ answered: false }), q({ answered: false })],
    stopped: true,
    expected: "P-d",
  },
  {
    required: "voluntary stop",
    name: "the child stops after one wrong answer: still a stop, never B2 or a failed episode",
    skill: "FR6-ADDSUB",
    questions: [q({ help: 1 }), q({ answered: false }), q({ answered: false })],
    stopped: true,
    expected: "P-d",
  },
  {
    required: "other-topic control",
    name: "after P-b on adding, a block on comparing is judged on its own answers",
    skill: "FR6-COMPARE",
    questions: [right, right, right],
    stopped: false,
    expected: "P-a",
  },
];
