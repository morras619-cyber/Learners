/**
 * MIX-UPS THAT ARE NEVER A FINDING (founder, 1 January 2027, FD-0124): "Wraggies must assess
 * curriculum understanding, not a child's character, morality, personality or personal beliefs."
 * A wrong tap on a made-up story can carry a label about conduct, belief, family or self-image. The
 * child still gets the question's own kind explanation and the topic is still taught and practised.
 * The label itself is not kept with the answer, and where an older answer kept it, nobody reads it:
 * not a parent's page, not the evening note, not a test report, not the plan, not the Brain.
 *
 * Life Skills and Life Orientation: every label, whatever it says, also of questions still to be
 * written. Elsewhere: the labels below. In doubt a label is on the list: a missing remark harms
 * nobody, a wrong one about a child does.
 */
const SUBJECTS = ["LS-", "LO-"];

export const PERSON_CODES: ReadonlySet<string> = new Set([
  // Kind, polite, honest or fair conduct in the language subjects.
  "KIND_UNKIND_MIXED",
  "MANIERE",
  "ONGESKIK",
  "ONVRIENDELIK",
  "UNKIND_CHOICE",
  // Seeing a prejudice, or what is thought of people.
  "BIAS_MISSED",
  "STEREOTYPE_MISSED",
  "SLAVERY_MINIMISED",
  "STATIC_SOCIETY",
  // How someone behaves in a class or a group, or what they care about.
  "ART_TOOL_SAFETY",
  "DANCE_CONVENTION_MISS",
  "EVALUATES_WITHOUT_CRITERIA",
  "IGNORES_IMPACT_ON_PEOPLE",
  "MISUSES_GROUP_FEEDBACK",
  "SKIPS_SHARED_ROLES",
  "WASTEFUL_USE",
  "WASTE_IS_SOMEONE_ELSES_JOB",
]);

/** `question`: its authored id. */
export const aboutThePerson = (question: string | null | undefined, code?: string | null) =>
  (!!question && SUBJECTS.some((s) => question.startsWith(s))) ||
  (!!code && PERSON_CODES.has(code));

/** The mix-up to keep with an answer: none where its label would be about the person. */
export const mixUpToKeep = (code: string | null, question: string | null | undefined) =>
  aboutThePerson(question, code) ? null : code;
