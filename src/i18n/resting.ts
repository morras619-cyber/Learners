/**
 * Founder decision #95: one short line when part of a topic rests and the check-up leaves it out.
 * Never why, and never about the child. A separate module because en.ts and af.ts are frozen. The
 * Afrikaans still needs a language reviewer.
 */
const en = { skipped: "We skip the part that is resting." };
const af: typeof en = { skipped: "Ons slaan die deel oor wat nou rus." };
export const restingMessagesFor = (language: unknown): typeof en => (language === "af" ? af : en);
