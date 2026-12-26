/**
 * Founder decision #114: what a child reads when the next step would be "Learn it another way" and
 * that lesson is held back. Never why. The same first explanation is not repeated: practice with
 * hints comes next, and a grown-up may help. A separate module because dx-en.ts is frozen. The
 * Afrikaans still needs a language reviewer.
 */
const en = {
  why: "Practise with hints. A grown-up can help you too.",
  end: "Not yet, and that's OK. Next we'll practise with hints. A grown-up can help you too.",
};
const af: typeof en = {
  why: "Oefen met wenke. 'n Grootmens kan jou ook help.",
  end: "Nog nie, en dis reg so. Volgende keer oefen ons met wenke. 'n Grootmens kan jou ook help.",
};
export const heldLessonMessagesFor = (language: unknown): typeof en =>
  language === "af" ? af : en;
