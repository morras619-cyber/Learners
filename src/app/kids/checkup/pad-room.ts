/**
 * How many digits fit in one answer box of the check-up's own number pad. Four was meant for the
 * parts of a fraction; "901 580 − 746 126" needs six, and a Grade 4 to 6 child could not type the
 * right answer (second walk, 26 December 2026).
 */
export const padRoom = (type: string) => (type === "fraction" ? 4 : 10);
