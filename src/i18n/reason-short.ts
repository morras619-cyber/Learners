/**
 * "How did you choose your answer?" on one phone screen: short labels for the reasons a check-up
 * offers (decision 271). Only the words on the button are shorter: the code that is kept, and so
 * what the parent's download says, is the same. A code without a short label keeps its long one.
 * The phone has the same words (mobile/liveCheckup.cjs, checked by reason-short.test.ts).
 */
const en: Record<string, string> = {
  looked_at_top_numbers: "The top numbers",
  looked_at_bottom_numbers: "The bottom numbers",
  pictured_it: "A picture in my head",
  guessed: "I guessed",
  not_sure: "I'm not sure",
};
const af: Record<string, string> = {
  looked_at_top_numbers: "Die boonste getalle",
  looked_at_bottom_numbers: "Die onderste getalle",
  pictured_it: "’n Prent in my kop",
  guessed: "Ek het geraai",
  not_sure: "Ek is nie seker nie",
};
export const shortReasons = (language: unknown) => (language === "af" ? af : en);
export const shortReason = (language: unknown, c: { code: string; label: string }) =>
  shortReasons(language)[c.code] ?? c.label;
