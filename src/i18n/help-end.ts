/**
 * After help, when the answer is still not right. It says nothing about the question itself: it
 * used to say "This one is tricky", also for 1 + □ = 2 (third walk, 26 December 2026), and that
 * tells a child that an easy sum is hard. A separate module because en.ts and af.ts are frozen; the
 * phone's own words are in mobile/tutorFlow.cjs (the same, see the test). The Afrikaans still needs
 * a language reviewer.
 */
const en = { stillNotRight: "Not right yet. Let's keep practising it." };
const af: typeof en = { stillNotRight: "Nog nie reg nie. Kom ons hou aan oefen." };
export const helpEndMessagesFor = (language: string): typeof en =>
  language.startsWith("af") ? af : en;
