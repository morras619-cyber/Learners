/**
 * DX, system side: COMPREHENSION FOLLOW-UPS for one Grade 6 fraction question (simulation only).
 *
 * The original question carries several demands at once: long wording, a subject word, a story
 * with two steps, and symbols. After a wrong answer, each follow-up changes ONE demand (founder's
 * table, 10 December 2026), always with NEW NUMBERS and never showing the original answer:
 *
 *   simpler-wording   the instruction        (the long opening sentence removed)
 *   familiar-words    vocabulary             ("denominator" replaced by everyday words)
 *   picture           visual understanding   (the amounts shown as a picture)
 *   bare              the operation          (only the calculation: "What is 3/8 of 40?")
 *   concept           the concept            ("Which way gives 3/8 of 40?", tap)
 *   with-help         help                   (the same kind of question with a hint)
 *   new-story         application and independent performance (new story, new numbers, no help)
 *   later             delayed retention      (the same kind of question 8 days later, no help)
 *
 * What helped is recorded as an OBSERVED CONDITION ("right when the wording was simpler"), never
 * as a diagnosis of the child (no "reading problem"). One right follow-up proves nothing: a
 * condition is recorded only when it helped on TWO follow-ups with different numbers AND the
 * original kind of question was answered wrongly again (the difficulty repeats).
 *
 * The wording is a simulation draft: not reviewed by a teacher or the language reviewer.
 */
import type { Category } from "@/diagnosis/evidence";
import { pick, randomInt, seededRng } from "@/practice/numbers";
import type { ProbeView } from "./probes";

export const FOLLOWUPS = [
  "simpler-wording",
  "familiar-words",
  "picture",
  "bare",
  "concept",
  "with-help",
] as const;
export type FollowupKind = (typeof FOLLOWUPS)[number] | "original" | "new-story" | "later";

export const INVESTIGATES: Record<FollowupKind, string> = {
  original: "all demands at once",
  "simpler-wording": "the instruction",
  "familiar-words": "vocabulary",
  picture: "visual understanding",
  bare: "the operation (procedure)",
  concept: "the concept",
  "with-help": "whether help is enough",
  "new-story": "application, alone (does the difficulty repeat?)",
  later: "delayed retention",
};

export type FollowupQuestion = {
  kind: FollowupKind;
  view: ProbeView;
  category: Category;
  hint: boolean;
  right: string;
};

const NAMES = ["Thandi", "Sipho", "Lerato", "Pieter", "Naledi", "Ayanda", "Zanele", "Johan"];
const OPENINGS = [
  "On Saturday morning NAME walked to the market with an aunt to buy fruit and bread for the family.",
  "After school on Friday NAME went with a cousin to the busy shop near the taxi rank to buy things.",
  "During the long school holiday NAME helped a grandmother sell vegetables at the stall next to the road.",
];
const VOCAB = "Use the denominator to find one equal part first.";
const FAMILIAR = "First find what one of the equal parts is worth.";

/** One follow-up question with fresh numbers. */
export function followup(kind: FollowupKind, seed: number): FollowupQuestion {
  const rng = seededRng(seed);
  const d = pick(rng, [3, 4, 5, 6, 8]);
  const n = randomInt(rng, 1, d - 1);
  const W = d * randomInt(rng, 4, 12);
  const who = pick(rng, NAMES);
  const opening = pick(rng, OPENINGS).replace("NAME", who);
  const story = `${who} has R${W} and spends ${n}/${d} of it. How many rand are left?`;
  const left = String(W - (W * n) / d);
  const base = { kind, category: "application" as Category, hint: false, right: left };
  switch (kind) {
    case "original":
    case "new-story":
    case "later":
      return { ...base, view: { prompt: `${opening} ${VOCAB} ${story}`, kind: "number" } };
    case "with-help":
      return {
        ...base,
        hint: true,
        view: { prompt: `${opening} ${VOCAB} ${story}`, kind: "number" },
      };
    case "simpler-wording":
      return { ...base, view: { prompt: `${VOCAB} ${story}`, kind: "number" } };
    case "familiar-words":
      return { ...base, view: { prompt: `${opening} ${FAMILIAR} ${story}`, kind: "number" } };
    case "picture":
      return {
        ...base,
        view: { prompt: `${opening} ${VOCAB} ${story}`, kind: "number", picture: true },
      };
    case "bare":
      return {
        ...base,
        category: "procedural",
        right: String((W * n) / d),
        view: { prompt: `What is ${n}/${d} of ${W}?`, kind: "number" },
      };
    case "concept": {
      const right = `(${W} ÷ ${d}) × ${n}`;
      const options = [right, `${W} × ${d}`, `${W} ÷ ${d}`, `(${W} ÷ ${n}) × ${d}`];
      const unique = [...new Set(options)];
      return {
        ...base,
        category: "conceptual",
        right,
        view: {
          prompt: `Which way gives ${n}/${d} of ${W}?`,
          kind: "choice",
          choices: unique.map((label) => ({ key: label, label })),
        },
      };
    }
  }
}

export type FollowupAnswer = { kind: FollowupKind; correct: boolean; notSure: boolean };

export type ComprehensionConclusion = {
  /** Conditions under which the learner answered right twice while the original kind stayed wrong. */
  helped: FollowupKind[];
  /** Plain statement of the outcome. */
  outcome: "conditions_observed" | "difficulty_not_repeated" | "nothing_helped" | "insufficient";
  record: string[];
};

/**
 * The system's conclusion from the answers alone. `answers` holds the original, two of each
 * follow-up, and two "new-story" answers (the original kind again, alone).
 */
export function concludeComprehension(answers: FollowupAnswer[]): ComprehensionConclusion {
  const of = (k: FollowupKind) => answers.filter((a) => a.kind === k);
  const record: string[] = [];
  const again = of("new-story");
  const repeats = again.filter((a) => !a.correct).length;
  record.push(`original kind again, alone: ${again.length - repeats} of ${again.length} right`);
  if (repeats === 0) {
    record.push("the first wrong answer was not repeated: a slip or a guess cannot be ruled out");
    return { helped: [], outcome: "difficulty_not_repeated", record };
  }
  const helped: FollowupKind[] = [];
  let partial = 0;
  for (const k of FOLLOWUPS) {
    const xs = of(k);
    const right = xs.filter((a) => a.correct).length;
    record.push(`${k} (${INVESTIGATES[k]}): ${right} of ${xs.length} right`);
    if (xs.length >= 2 && right === xs.length) helped.push(k);
    else if (right > 0) partial++;
  }
  if (repeats < again.length) {
    record.push("the original kind was right once and wrong once: not consistent");
    return { helped, outcome: "insufficient", record };
  }
  if (helped.length) return { helped, outcome: "conditions_observed", record };
  return { helped, outcome: partial ? "insufficient" : "nothing_helped", record };
}
