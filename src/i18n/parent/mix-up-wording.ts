/**
 * One mix-up's parent text in the check-up bank (data/diagnostics/grade6_fractions.json, frozen,
 * and compared word for word by the simulation) begins with "Struggles", a word a parent never
 * reads here. Only where a parent reads it, it is said as the Afrikaans already says it
 * (parent-content-af.ts, MIXED_CONVERSION). Everything else passes through unchanged.
 */
const BANK =
  "Struggles to count how many parts are in a mixed number (for example how many quarters are in 2 3/4).";
const SAID =
  "It is still hard to count how many parts are in a mixed number (for example how many quarters are in 2 3/4).";

export const mixUpForParent = (text: string) => text.replaceAll(BANK, SAID);
