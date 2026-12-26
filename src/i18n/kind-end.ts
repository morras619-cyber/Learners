/**
 * Two lines for the end of a check-up. A check-up never says how it went, so its last screen is the
 * same for every child: no praise and no pity. A separate module because en.ts, af.ts and dx-en.ts
 * are frozen. The words after a day that did not go well are in journey-en.ts ("Good try!").
 * The Afrikaans still needs a language reviewer.
 */
const en = { thanks: "Thank you for trying!", checkupDone: "Check-up finished." };
export type KindEndMessages = typeof en;
const af: KindEndMessages = { thanks: "Dankie dat jy probeer het!", checkupDone: "Klaar!" };
export const kindEndMessagesFor = (language: string): KindEndMessages =>
  language.startsWith("af") ? af : en;
