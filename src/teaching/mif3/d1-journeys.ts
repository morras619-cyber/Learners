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
/**
 * The form of a D1 later question, from its key (the script, d1-place-value.cjs, gives each task
 * the same form; scripts/review/mif3-d1.test.ts checks they agree): "pv2.later.38" asks what a
 * digit stands for, "pv2.later.8o3t" asks the child to type how many blocks, "pv2.transfer.*"
 * types sticks or beads, and the counting step back types loose blocks (ones) or tens.
 */
export function d1FormOf(questionKey: string): string {
  if (questionKey.startsWith("pv2.transfer.")) return "transfer";
  // "pv2.later.24.ones" (G5.1A) asks what the ones digit stands for.
  if (/^pv2\.later\.\d+(\.ones)?$/.test(questionKey)) return "meaning";
  if (questionKey.startsWith("pv2.later.")) return "count";
  if (/^cnt\.later\.\d0$/.test(questionKey)) return "tens";
  if (questionKey.startsWith("cnt.later.")) return "ones";
  throw new Error(`not a D1 later question: ${questionKey}`);
}
const right = (questionKey: string): CheckAnswer => ({
  questionKey,
  form: d1FormOf(questionKey),
  facts: ALONE,
  right: true,
  mixUpShown: false,
});
/** Wrong, with the answer that shows the r2 error pattern (for example "3" for the 3 in 38). */
const mixUp = (questionKey: string): CheckAnswer => ({
  questionKey,
  form: d1FormOf(questionKey),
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
export type Scripted = Lesson | Probe;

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

/**
 * Plays a scripted journey against a teaching plan, refusing any script that does not follow
 * Wraggies' own decisions (shared with D2, d2-journeys.ts).
 */
export function runScripted(
  plan: TeachingPlan,
  id: string,
  title: string,
  summary: string,
  script: Scripted[],
): Journey {
  const steps: JourneyStep[] = [];
  const rounds: Round[] = [];
  let decision = nextStep(plan, rounds);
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
    decision = nextStep(plan, rounds);
    steps.push({ ...s, decision });
  }
  return { id, title, summary, steps, end: decision };
}
const run = (id: string, title: string, summary: string, script: Scripted[]) =>
  runScripted(D1_PLAN, id, title, summary, script);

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
            "Watched the ten blocks become one ten and the 4 light up with the four tens; made two tens from 23 without help. Guided: the 2 stands for 2 tens; picked 35 and 40. Day 4, alone: chose 3 tens for the 3 in 38; typed 38 for 3 tens and 8 loose blocks.",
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
            "Made the tens from 23; guided: right for the 2 in 23, picked 8 blocks for 35 before the simpler picture, then 40. Day 4, alone: chose 3 loose blocks for the 3 in 38 (the mix-up); typed 38.",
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
            "Probe of counting: typed 8 for 8 loose blocks and 30 for three tens. Counting looks secure.",
        },
        {
          kind: "lesson",
          intervention: "INT-PV-001-A",
          day: 6,
          checkDay: 9,
          guided: { asked: 3, rightFirstTime: 3 },
          laterCheck: [mixUp("pv2.later.7o2t"), mixUp("pv2.later.29")],
          story:
            "Builds again and gets every guided check right. Day 9, alone: typed 9 for 2 tens and 7 loose blocks (tens and ones added); chose 2 loose blocks for the 2 in 29. Right with the blocks, not alone.",
        },
        {
          kind: "lesson",
          intervention: "INT-PV-001-B",
          day: 10,
          checkDay: 13,
          guided: { asked: 3, rightFirstTime: 3 },
          laterCheck: [right("pv2.later.47"), right("pv2.later.9o2t")],
          story:
            "Counted the big jumps 10, 20, 30, 40 and the small jumps to 46 on the magnified line. Guided: 2 big and 8 small jumps to 28; picked the line to 24. Day 13, alone: chose 4 tens for the 4 in 47; typed 29 for 2 tens and 9 loose blocks.",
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
            "Needed the hand twice to make the tens from 23, and counted the blocks from 1 again after each ten. Day 4, alone: chose 3 loose blocks for the 3 in 38; typed 11 for 3 tens and 8 loose blocks (tens and ones added).",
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
            "Probe of counting: typed 7 for 8 blocks after recounting, and 3 for three tens. Counting is not secure.",
        },
        {
          kind: "lesson",
          intervention: "INT-CNT-001-A",
          day: 6,
          checkDay: 9,
          guided: { asked: 2, rightFirstTime: 1 },
          laterCheck: [right("cnt.later.6"), right("cnt.later.40")],
          story:
            "Watched Wraggies count 7 and say the last number; touched and counted 10 blocks alone; counted tens 10, 20, 30. Guided: 9 right; 2 for two tens before the help, then 20. Day 9, alone: typed 6 for 6 blocks and 40 for four tens.",
        },
        {
          kind: "lesson",
          intervention: "INT-PV-001-A",
          day: 10,
          checkDay: 13,
          guided: { asked: 3, rightFirstTime: 3 },
          laterCheck: [right("pv2.later.7o2t"), right("pv2.later.29")],
          story:
            "Makes the tens from 23 without help. Guided: all right. Day 13, alone: typed 27 for 2 tens and 7 loose blocks; chose 2 tens for the 2 in 29.",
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
            "Guided: chose 2 loose blocks for the 2 in 23 twice (Wraggies explained why), 8 blocks for 35, 4 blocks for 40. Day 4, alone: chose 3 loose blocks for the 3 in 38; typed 12 for 3 tens and 9 loose blocks.",
        },
        {
          kind: "probe",
          day: 5,
          probe: {
            difficulty: "CNT-001",
            gapShown: false,
            questionKeys: ["cnt.later.8", "cnt.later.30"],
          },
          story: "Probe of counting: typed 8 and 30. Counting looks secure.",
        },
        {
          kind: "lesson",
          intervention: "INT-PV-001-B",
          day: 6,
          checkDay: 9,
          guided: { asked: 3, rightFirstTime: 2 },
          laterCheck: [right("pv2.later.47"), right("pv2.later.3o4t")],
          story:
            "Counted big jumps to 40, then the small jumps on the magnified line. Guided: 2 big jumps right; 2 for the small jumps to 28 before help, then 8. Day 9, alone: chose 4 tens for the 4 in 47; typed 43 for 4 tens and 3 loose blocks.",
        },
      ],
    ),
  ];
}
