/**
 * Three mix-ups' parent texts in the check-up bank (data/diagnostics/grade6_fractions.json,
 * frozen, and compared word for word by the simulation) say something a parent should not read
 * here: one begins with "Struggles", and two claim to know the cause. Only where a parent reads
 * them, they are said as below; the Afrikaans (parent-content-af.ts) says the same. The words must
 * also be true of a finished journey and of a mix-up the child has grown out of, so never "still".
 * Everything else passes through unchanged.
 */
const SAID: readonly (readonly [bank: string, parent: string])[] = [
  [
    "Struggles to count how many parts are in a mixed number (for example how many quarters are in 2 3/4).",
    "Mixes up how many parts are in a mixed number (for example how many quarters are in 2 3/4).",
  ],
  [
    "takes 1/4 from 3/4 because it is easier, instead of breaking a whole into quarters.",
    "takes 1/4 from 3/4, instead of breaking a whole into quarters.",
  ],
  [
    "The fraction work itself may be fine: the difficulty is in reading the story.",
    "The fraction work itself may be fine: it may be reading the story that is hard.",
  ],
];

export const mixUpForParent = (text: string) =>
  SAID.reduce((said, [bank, parent]) => said.replaceAll(bank, parent), text);
