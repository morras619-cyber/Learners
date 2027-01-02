/**
 * Grade 7 Creative Arts: the DBE publishes one plan per art form, and (as we understand the
 * CAPS) a learner takes two of the four. The parent chooses which two (founder decision,
 * Stage 21). A Grade 7 child with no choice saved yet sees all four.
 */
export const ART_FORMS = ["CADANCE", "CADRAMA", "CAMUSIC", "CAVISUAL"] as const;
export type ArtForm = (typeof ART_FORMS)[number];

export const ART_FORM_NAMES: Record<ArtForm, string> = {
  CADANCE: "Dance",
  CADRAMA: "Drama",
  CAMUSIC: "Music",
  CAVISUAL: "Visual Arts",
};

/** The grade whose Creative Arts are four separate subjects. */
export const ART_FORMS_GRADE = 7;

/** The art-form subjects this child does not take (none if no choice is saved). */
export function artFormsNotTaken(chosen: readonly string[] | undefined): string[] {
  if (!chosen || chosen.length === 0) return [];
  return ART_FORMS.filter((a) => !chosen.includes(a));
}
