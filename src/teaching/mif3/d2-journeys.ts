/**
 * MIF3.3 demonstration D2 (Grade 6 decimal fractions): simulated learner journeys.
 *
 *   J1. Right alone after the first way (hundredths grid).
 *   J2. Not right alone after the first way, twice: the different way (zoom in on the line).
 *   J3. Tenths and hundredths are not secure: Wraggies investigates, steps back, then returns.
 *   J4. Clearly confused during the first way: Wraggies changes early.
 *
 * HONESTY (as for D1). The learners are scripted: every answer is written in advance, so the
 * journeys test Wraggies' ROUTING with the same default rule as D1 (reteach.ts), never whether
 * the teaching works. A wrong "which is bigger?" answer counts as the mix-up only when it fits
 * the shortcut the question was built to show ("pick the longer" or "pick the shorter").
 *
 * The step back uses PV-001, the only prerequisite the frozen r2 taxonomy lists under DEC-001,
 * with a new lesson on tenths and hundredths of one whole (INT-PV-001-C). Whether that is the
 * right step back is a teacher-review judgement (docs/open-questions.md 222). A journey that
 * ends a DEC-001 path checks with a question whose wrong option is the longer number, so a
 * child still using "longer is larger" cannot pass it.
 */
import type { AnswerFacts } from "@/learning/independence";
import { runScripted, type Journey } from "./d1-journeys";
import type { CheckAnswer, TeachingPlan } from "./reteach";

export const D2_PLAN: TeachingPlan = {
  difficulty: "DEC-001",
  methods: ["INT-DEC-001-A", "INT-DEC-001-B"],
  stepBack: { prerequisite: "PV-001", intervention: "INT-PV-001-C" },
};

const ALONE: AnswerFacts = { attempt: "first" };
/**
 * The form of a D2 later question, from its key (d2-decimals.cjs gives each task the same form;
 * scripts/review/mif3-d2.test.ts checks they agree): "dec.later.c*" compares two decimals,
 * "dec.later.h*" asks for hundredths, "dec.later.w*" asks the child to write the decimal,
 * "dec.transfer.*" and "tenth.transfer.*" use mass, length or money, "tenth.later.t*" asks the
 * hundredths in some tenths and "tenth.later.h*" counts hundredths.
 */
export function d2FormOf(questionKey: string): string {
  if (questionKey.startsWith("dec.transfer.") || questionKey.startsWith("tenth.transfer."))
    return "transfer";
  if (questionKey.startsWith("dec.later.c")) return "compare";
  if (questionKey.startsWith("dec.later.h")) return "hundredths";
  if (questionKey.startsWith("dec.later.w")) return "write";
  if (questionKey.startsWith("tenth.later.t")) return "tenths";
  if (questionKey.startsWith("tenth.later.h")) return "hundredths";
  throw new Error(`not a D2 later question: ${questionKey}`);
}
const answer = (questionKey: string, right: boolean, mixUpShown: boolean): CheckAnswer => ({
  questionKey,
  form: d2FormOf(questionKey),
  facts: ALONE,
  right,
  mixUpShown,
});
const right = (k: string) => answer(k, true, false);
/** Wrong in the way the question was built to show (for example 0,25 chosen over 0,3). */
const mixUp = (k: string) => answer(k, false, true);
/** Wrong, but not in a way that shows the mix-up (for example 3 typed for 38 hundredths). */
const wrong = (k: string) => answer(k, false, false);

const run = (
  id: string,
  title: string,
  summary: string,
  script: Parameters<typeof runScripted>[4],
) => runScripted(D2_PLAN, id, title, summary, script);

export function d2Journeys(): Journey[] {
  return [
    run(
      "J1",
      "Scripted: right alone after the first way",
      "Scripted to shade and compare on the grid, then to answer two new questions of different kinds alone in a later sitting.",
      [
        {
          kind: "lesson",
          intervention: "INT-DEC-001-A",
          day: 1,
          checkDay: 4,
          guided: { asked: 4, rightFirstTime: 4 },
          laterCheck: [right("dec.later.c3v25"), right("dec.later.w12")],
          story:
            "Shaded 0,4 as 4 columns; picked 0,4 over 0,35, 30 hundredths for 0,3, 0,65 over 0,6 and the grid for 0,07. Day 4, alone: chose 0,3 over 0,25; typed 0,12 for 12 shaded squares.",
        },
      ],
    ),
    run(
      "J2",
      "Scripted: not right alone after the grid, twice; then the number line",
      "Scripted to be right with the grid in front of them but to fall back on 'longer is bigger' alone. Wraggies investigates (tenths and hundredths look fine), teaches the grid once more, then changes to zooming in on the number line.",
      [
        {
          kind: "lesson",
          intervention: "INT-DEC-001-A",
          day: 1,
          checkDay: 4,
          guided: { asked: 4, rightFirstTime: 4 },
          laterCheck: [mixUp("dec.later.c3v25"), right("dec.later.h38")],
          story:
            "Shaded 0,4 and compared on the grid. Day 4, alone: chose 0,25 over 0,3 (longer looks bigger); typed 38 for the shaded hundredths.",
        },
        {
          kind: "probe",
          day: 5,
          probe: {
            difficulty: "PV-001",
            gapShown: false,
            questionKeys: ["tenth.later.t5", "tenth.later.h14"],
          },
          story:
            "Probe of tenths and hundredths: typed 50 for 5 tenths and 14 for 14 shaded squares. That looks secure.",
        },
        {
          kind: "lesson",
          intervention: "INT-DEC-001-A",
          day: 6,
          checkDay: 9,
          guided: { asked: 4, rightFirstTime: 4 },
          laterCheck: [mixUp("dec.later.c4v38"), right("dec.transfer.kg4")],
          story:
            "Compares well on the grid again. Day 9, alone: chose 0,38 over 0,4; chose 0,4 kg as the heavier bag. Right with the grid, not alone.",
        },
        {
          kind: "lesson",
          intervention: "INT-DEC-001-B",
          day: 10,
          checkDay: 13,
          guided: { asked: 4, rightFirstTime: 4 },
          laterCheck: [right("dec.later.c6v59"), right("dec.later.w64")],
          story:
            "Saw 0,45 sit further from 0 than 0,3 in the magnified tenth; put a dot on 0,63; predicted 0,5 further than 0,25, found 0,72, chose 0,84 over 0,8 and the line for 0,05. Day 13, alone: chose 0,6 over 0,59; typed 0,64 for the dot.",
        },
      ],
    ),
    run(
      "J3",
      "Scripted: tenths and hundredths not secure; a step back, then the grid again",
      "Scripted not to be right alone after the grid. Wraggies investigates; the probe shows the child does not yet see 5 tenths as 50 hundredths, so Wraggies steps back, then returns to the grid.",
      [
        {
          kind: "lesson",
          intervention: "INT-DEC-001-A",
          day: 1,
          checkDay: 4,
          guided: { asked: 4, rightFirstTime: 2 },
          laterCheck: [mixUp("dec.later.c3v25"), wrong("dec.later.h38")],
          story:
            "Needed the hand to shade 0,4; 3 for the hundredths in 0,3 and 0,7 for 0,07 before the help. Day 4, alone: chose 0,25 over 0,3; typed 3 for 38 shaded hundredths (counted the columns only).",
        },
        {
          kind: "probe",
          day: 5,
          probe: {
            difficulty: "PV-001",
            gapShown: true,
            questionKeys: ["tenth.later.t5", "tenth.later.h14"],
          },
          story:
            "Probe: typed 5 for the hundredths in 5 tenths, and 1 for 14 shaded squares. Tenths and hundredths are not secure.",
        },
        {
          kind: "lesson",
          intervention: "INT-PV-001-C",
          day: 6,
          checkDay: 9,
          guided: { asked: 3, rightFirstTime: 2 },
          laterCheck: [right("tenth.transfer.r8"), right("tenth.later.h7")],
          story:
            "Watched one whole split into tenths, then hundredths; shaded 6 tenths. Guided: 6 for the hundredths in 6 tenths before help, then 60. Day 9, alone: typed 80 cents for R0,80; matched the grid of 7 small squares to 0,07.",
        },
        {
          kind: "lesson",
          intervention: "INT-DEC-001-A",
          day: 10,
          checkDay: 13,
          guided: { asked: 4, rightFirstTime: 4 },
          laterCheck: [right("dec.later.c4v38"), right("dec.later.w12")],
          story:
            "Shades 0,4 without help. Day 13, alone: chose 0,4 over 0,38 (the longer number is the wrong one); typed 0,12.",
        },
      ],
    ),
    run(
      "J4",
      "Scripted: clearly confused during the grid; an early change",
      "Scripted to get the guided checks wrong and not be right alone. The probe shows tenths and hundredths look fine, so Wraggies changes to the number line after one round instead of two.",
      [
        {
          kind: "lesson",
          intervention: "INT-DEC-001-A",
          day: 1,
          checkDay: 4,
          guided: { asked: 4, rightFirstTime: 1 },
          laterCheck: [mixUp("dec.later.c3v25"), mixUp("dec.later.c4v38")],
          story:
            "Guided: chose 0,35 over 0,4 twice (Wraggies explained why), 3 for the hundredths in 0,3, 0,6 over 0,65; right for 0,07. Day 4, alone: chose 0,25 and 0,38, the longer each time.",
        },
        {
          kind: "probe",
          day: 5,
          probe: {
            difficulty: "PV-001",
            gapShown: false,
            questionKeys: ["tenth.later.t5", "tenth.later.h14"],
          },
          story: "Probe: typed 50 and 14. Tenths and hundredths look secure.",
        },
        {
          kind: "lesson",
          intervention: "INT-DEC-001-B",
          day: 6,
          checkDay: 9,
          guided: { asked: 4, rightFirstTime: 3 },
          laterCheck: [right("dec.later.c6v59"), right("dec.later.h7")],
          story:
            "Saw where 0,45 and 0,3 sit on the line; put a dot on 0,63 after one hundredth shown. Guided: 0,25 before the help, then 0,5; found 0,72, 0,84 and 0,05. Day 9, alone: chose 0,6 over 0,59 (the longer number is the wrong one); typed 70 hundredths for 0,7.",
        },
      ],
    ),
  ];
}
