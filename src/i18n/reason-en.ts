/**
 * Founder decision 271: English words around "How did you choose your answer?" in check-ups.
 * reason-af.ts has exactly the same shape (TypeScript checks it). Kept apart from en.ts and
 * dx-en.ts, which are frozen. The choices themselves are content
 * (data/diagnostics/grade6_fractions_ideas.json). Never a mark, never "right" or "wrong".
 */
export const reasonEn = {
  title: "How did you choose your answer?",
  intro: "Tap the one that fits best. It helps me teach you.",
  skip: "Skip",
  thanks: "Thank you for telling me!",
};

export type ReasonMessages = typeof reasonEn;
