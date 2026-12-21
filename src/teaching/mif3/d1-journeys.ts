/**
 * MIF3.2 demonstration D1: simulated learner journeys (founder, 21 December 2026).
 *
 *   J1. Right alone after the first way.
 *   J2. Not right alone after the first way, twice: the different way (number line).
 *   J3. An earlier skill is missing: Wraggies investigates, steps back, then returns.
 *   J4. Clearly confused during the first way: Wraggies changes early.
 *
 * HONESTY. These learners are scripted: every answer below is written in advance. A scripted
 * learner "improves" only because we wrote it so. The journeys therefore test Wraggies'
 * ROUTING (does it wait for independent evidence, investigate, change the method, step back,
 * return), never whether the teaching works. Titles and summaries say what happened in the
 * script, not what a child learned. Only real children, with consent and teachers, can show
 * whether the teaching works.
 *
 * Every later-check answer names the real question it answers (a task in the D1 lessons), and
 * a journey never asks the same question twice, so no answer is familiar.
 */
import type { AnswerFacts } from "@/learning/independence";
import {
  nextStep,
  type CheckAnswer,
  type Decision,
  type Round,
  type TeachingPlan,
} from "./reteach";

export const D1_PLAN: TeachingPlan = {
  difficulty: "PV-001",
  methods: ["INT-PV-001-A", "INT-PV-001-B"],
  stepBack: { prerequisite: "CNT-001", intervention: "INT-CNT-001-A" },
};

const ALONE: AnswerFacts = { attempt: "first" };
const right = (questionKey: string): CheckAnswer => ({
  questionKey,
  facts: ALONE,
  right: true,
  mixUpShown: false,
});
/** Wrong, with the answer that shows the r2 error pattern (for example "3" for the 3 in 38). */
const mixUp = (questionKey: string): CheckAnswer => ({
  questionKey,
  facts: ALONE,
  right: false,
  mixUpShown: true,
});

/** A lesson, then a later check in another sitting. */
type Lesson = Round & { kind: "lesson"; day: number; checkDay: number; story: string };
/** A short probe of the earlier skill, asked because Wraggies chose to investigate. */
type Probe = {
  kind: "probe";
  day: number;
  probe: NonNullable<Round["prerequisiteProbe"]>;
  story: string;
};
type Scripted = Lesson | Probe;

export type JourneyStep = Scripted & { decision: Decision };
export type Journey = {
  id: string;
  title: string;
  summary: string;
  steps: JourneyStep[];
  end: Decision;
};

/** Every question key the journeys use, for the check that each is a real D1 task. */
export function journeyQuestionKeys(journeys: Journey[]): string[] {
  return journeys.flatMap((j) =>
    j.steps.flatMap((s) =>
      s.kind === "lesson" ? s.laterCheck.map((a) => a.questionKey) : s.probe.questionKeys,
    ),
  );
}

function run(id: string, title: string, summary: string, script: Scripted[]): Journey {
  const steps: JourneyStep[] = [];
  const rounds: Round[] = [];
  let decision = nextStep(D1_PLAN, rounds);
  let day = 0;
  for (const s of script) {
    // The script must follow Wraggies' own decision: a journey never forces a step.
    if (s.kind === "probe") {
      if (decision.kind !== "investigate")
        throw new Error(`${id}: the script probes, Wraggies chose ${JSON.stringify(decision)}`);
      rounds[rounds.length - 1] = { ...rounds[rounds.length - 1], prerequisiteProbe: s.probe };
    } else {
      if (!("intervention" in decision) || decision.intervention !== s.intervention)
        throw new Error(
          `${id}: the script teaches ${s.intervention}, Wraggies chose ${JSON.stringify(decision)}`,
        );
      // The later check is always in a later sitting than the lesson.
      if (!(s.checkDay > s.day)) throw new Error(`${id}: the check must come after the lesson`);
      rounds.push({
        intervention: s.intervention,
        guided: s.guided,
        laterCheck: s.laterCheck,
      });
    }
    if (s.day <= day) throw new Error(`${id}: days must move forward`);
    day = s.kind === "lesson" ? s.checkDay : s.day;
    decision = nextStep(D1_PLAN, rounds);
    steps.push({ ...s, decision });
  }
  return { id, title, summary, steps, end: decision };
}

export function d1Journeys(): Journey[] {
  return [
    run(
      "J1",
      "Scripted: right alone after the first way",
      "Scripted to build the tens and answer the guided checks, then to answer two new questions alone in a later sitting.",
      [
        {
          kind: "lesson",
          intervention: "INT-PV-001-A",
          day: 1,
          checkDay: 4,
          guided: { asked: 3, rightFirstTime: 3 },
          laterCheck: [right("pv2.later.38"), right("pv2.later.8o3t")],
          story:
            "Guessed '4 blocks', made four tens and pressed 'No more tens' with 6 left, counted 10, 20, 30, 40, 41 … 46 and changed the guess to '40 blocks'. Guided: 20, 34, 'it is 4 tens'. Day 4, alone: 30 for the 3 in 38; 'no, 8 ones are not more than 3 tens'.",
        },
      ],
    ),
    run(
      "J2",
      "Scripted: not right alone after the first way, twice; then the number line",
      "Scripted to be right with the blocks in front of them but not alone. Wraggies investigates (counting looks fine), teaches the same way once more with new numbers, then changes to jumps on a number line.",
      [
        {
          kind: "lesson",
          intervention: "INT-PV-001-A",
          day: 1,
          checkDay: 4,
          guided: { asked: 3, rightFirstTime: 2 },
          laterCheck: [mixUp("pv2.later.38"), right("pv2.later.8o3t")],
          story:
            "Made the tens with the tray; guided: 20, then chose 43 for '4 ones and 3 tens' before help, then 'it is 4 tens'. Day 4, alone: '3' for the 3 in 38 (the mix-up).",
        },
        {
          kind: "probe",
          day: 5,
          probe: {
            difficulty: "CNT-001",
            gapShown: false,
            questionKeys: ["cnt.later.8", "cnt.later.30"],
          },
          story:
            "Probe of counting: 'no, Thabo need not count again'; 30 sticks for 10, 20, 30. Counting looks secure.",
        },
        {
          kind: "lesson",
          intervention: "INT-PV-001-A",
          day: 6,
          checkDay: 9,
          guided: { asked: 3, rightFirstTime: 3 },
          laterCheck: [mixUp("pv2.later.7o2t"), mixUp("pv2.later.29")],
          story:
            "Builds again with new numbers and gets every guided check right. Day 9, alone: 9 for '7 ones and 2 tens'; 2 for the 2 in 29. Right with the blocks, not alone.",
        },
        {
          kind: "lesson",
          intervention: "INT-PV-001-B",
          day: 10,
          checkDay: 13,
          guided: { asked: 3, rightFirstTime: 3 },
          laterCheck: [right("pv2.later.47"), right("pv2.later.9o2t")],
          story:
            "Guessed 46 is 'near 4', jumped in tens to 40, saw 4 small jumps stop at 4. Guided: 20, 24. Day 13, alone: 40 for the 4 in 47; 'no, 9 ones are not more than 2 tens'.",
        },
      ],
    ),
    run(
      "J3",
      "Scripted: counting not secure; a step back, then the first way again",
      "Scripted not to be right alone after the first way. Wraggies investigates; the probe shows the child counts again instead of saying how many, so Wraggies steps back to counting, then returns to the first way.",
      [
        {
          kind: "lesson",
          intervention: "INT-PV-001-A",
          day: 1,
          checkDay: 4,
          guided: { asked: 3, rightFirstTime: 2 },
          laterCheck: [mixUp("pv2.later.38"), mixUp("pv2.later.8o3t")],
          story:
            "Pressed 'No more tens' with 16 still loose and was asked again; started counting the blocks from 1 again. Day 4, alone: '3' for the 3 in 38; 'yes, 8 ones are more than 3 tens'.",
        },
        {
          kind: "probe",
          day: 5,
          probe: {
            difficulty: "CNT-001",
            gapShown: true,
            questionKeys: ["cnt.later.8", "cnt.later.30"],
          },
          story:
            "Probe of counting: 'yes, Thabo must count again' (CNT_RECOUNTS). Counting is not secure.",
        },
        {
          kind: "lesson",
          intervention: "INT-CNT-001-A",
          day: 6,
          checkDay: 9,
          guided: { asked: 2, rightFirstTime: 1 },
          laterCheck: [right("cnt.later.6"), right("cnt.later.40")],
          story:
            "Counted 7 blocks, chose 'I must count again' before help; counted out 10 and stopped; counted 10, 20, 30. Day 9, alone: 'no, Sipho need not count again'; 40 for 10, 20, 30, 40.",
        },
        {
          kind: "lesson",
          intervention: "INT-PV-001-A",
          day: 10,
          checkDay: 13,
          guided: { asked: 3, rightFirstTime: 3 },
          laterCheck: [right("pv2.later.7o2t"), right("pv2.later.29")],
          story:
            "Builds the tens again and stops with 6 left. Guided: all right. Day 13, alone: 27 for '7 ones and 2 tens'; 20 for the 2 in 29.",
        },
      ],
    ),
    run(
      "J4",
      "Scripted: clearly confused during the first way; an early change",
      "Scripted to get most guided checks wrong and not be right alone. The probe shows counting looks fine, so Wraggies changes to the number line after one round instead of two.",
      [
        {
          kind: "lesson",
          intervention: "INT-PV-001-A",
          day: 1,
          checkDay: 4,
          guided: { asked: 3, rightFirstTime: 0 },
          laterCheck: [mixUp("pv2.later.38"), mixUp("pv2.later.3t9o")],
          story:
            "Guided: 2 for the 2 in 23, 43 for '4 ones and 3 tens', 'the 4 is next to the 6'. Day 4, alone: '3' for the 3 in 38; 'no, 3 tens are not more than 9 ones'.",
        },
        {
          kind: "probe",
          day: 5,
          probe: {
            difficulty: "CNT-001",
            gapShown: false,
            questionKeys: ["cnt.later.8", "cnt.later.30"],
          },
          story:
            "Probe of counting: 'no, Thabo need not count again'; 30 sticks. Counting looks secure.",
        },
        {
          kind: "lesson",
          intervention: "INT-PV-001-B",
          day: 6,
          checkDay: 9,
          guided: { asked: 3, rightFirstTime: 2 },
          laterCheck: [right("pv2.later.47"), right("pv2.later.3o4t")],
          story:
            "Jumped to 40 and said 'I'm there' at 40; guided: 20, then 42 for '4 ones and 2 tens' before help. Day 9, alone: 40 for the 4 in 47; 43 for '3 ones and 4 tens'.",
        },
      ],
    ),
  ];
}
