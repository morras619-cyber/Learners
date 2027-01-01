/**
 * Question forms that are no longer asked in the Grade 6 fractions check-up, practice or
 * teaching journeys, with the curriculum reason (founder decision, 10 December 2026, after the
 * CAPS review in docs/review/integration/i3-teacher-review.md, findings A2 and A3).
 *
 * The items stay in data/diagnostics/grade6_fractions.json because the frozen simulations and
 * their recorded results are built from that file; they are simply never served. The admin
 * status screen has no control for diagnostic items, so the retirement lives here.
 */
const CAPS_P227 =
  'CAPS Intermediate Phase Mathematics (2011), Grade 6, p.227: "It is not expected that learners know rules for simplifying fractions or for converting between mixed numbers and fraction forms."';

export const RETIRED_FORMS: Readonly<Record<string, string>> = {
  simplify: `Simplest form is Grade 7 work. ${CAPS_P227} 2023-24 ATP Grade 7, Term 1, p.1: "Use knowledge of multiples and factors to write fractions in the simplest form".`,
  "mixed-to-improper": `Converting mixed numbers to fractions is Grade 7 work. ${CAPS_P227} 2023-24 ATP Grade 7, Term 1, p.1: "Convert mixed numbers to common fractions in order to perform calculations with them".`,
  "improper-to-mixed": `Converting fractions to mixed numbers is Grade 7 work. ${CAPS_P227}`,
  "percent-story":
    'Discount story: Grade 7 work (2023-24 ATP Grade 7, Term 1, p.1: "Profit, loss and discount"; "discount" appears nowhere in CAPS Grades 4-6).',
  "percent-missing-whole":
    "Finding the whole from a percentage: not in any Grade 4-6 document (CAPS pp.226-227, 267; 2023-24 ATP Grade 6, p.2).",
  "of-missing-whole":
    'Finding the whole from a fraction of it ("3/4 of a number is 15"): not in any Grade 4-6 document (CAPS pp.226-227, 292; 2023-24 ATP Grade 6, p.2; 2026 ATP Grade 5, p.3).',
};

/**
 * Grade 6 decimals forms no longer asked (DRAFT, 1 January 2027, #6), for another reason: they ask
 * nothing wrong, but where the check-up drew them, a child who cannot compare decimals could be
 * called strong or pass the check a week later. Their marking is unchanged and every answer given
 * to them stays as it is. The generators stay too (generators-d.ts).
 */
export const RETIRED_DECIMALS: Readonly<Record<string, string>> = {
  "dec-compare-pair":
    "It cannot show a child who thinks 0,50 is more than 0,5. The check-up draws one form per category at random, so one such form leaves the whole category blind. Replaced by dec-sign, where the two can also be the same.",
  "dec-grid-decimal":
    "Place value only: nothing is compared, and two such forms were enough to pass the 2 of 3 of the check a week later.",
  "dec-digit-value":
    "Place value only: with it, one lucky answer was enough to pass the check a week later. The same question is asked in practice as dec-digit-place (a stored row never changes its use).",
  "dec-between":
    "It does not show a child who always picks the smaller number, or who thinks 0,50 is more than 0,5. Replaced by the dec-right kinds.",
  "dec-compare-story":
    "Only 1 pair in 11 shared its tenths, and none had a zero at the end. Replaced by dec-pair-story; a stored form's settings are never changed.",
  "dec-order":
    "A child who looks only at the tenths, or who thinks 0,50 is more than 0,5, always gets it right, and two of its choices are the same list forwards and backwards. Replaced by dec-four-in-order.",
};

export function isRetiredForm(form: string): boolean {
  return form in RETIRED_FORMS || form in RETIRED_DECIMALS;
}

/**
 * A question kind that moved to another category in its journey file. The import never removes a
 * row, so a database filled before the move still holds the old one beside the new. Served
 * twice, one kind of question would count as two kinds of evidence, so only the new row is asked.
 * Every answer already given to the old row stays as it is.
 * Add a line here whenever a "category" in data/journeys changes.
 */
export const MOVED_FROM: Readonly<Record<string, string>> = {
  // Grade 7 fractions of amounts: from "procedural" to "application" (#23, 31 December 2026).
  "j-g7-frac-of-check": "procedural",
};

/** Whether a stored question kind may still be asked. */
export function isServed(item: { category: string; generatorKey: string }): boolean {
  return !isRetiredForm(item.generatorKey) && MOVED_FROM[item.generatorKey] !== item.category;
}
