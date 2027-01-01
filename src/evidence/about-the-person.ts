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
 * nobody, a wrong one about a child does. A label nobody has read yet stops the tests
 * (mix-up-codes-read.txt).
 */
const SUBJECTS = ["LS-", "LO-"];

export const PERSON_CODES: ReadonlySet<string> = new Set([
  // Kind, polite, honest or fair conduct in the language subjects.
  "KIND_UNKIND_MIXED",
  "MANIERE",
  "ONGESKIK",
  "ONVRIENDELIK",
  "UNKIND_CHOICE",
  // Choosing what is safe, healthy or careful: conduct, not knowledge of the language or subject.
  "DANCE_SAFETY_MISS",
  "DRAMA_SAFETY",
  "GESOND_KEUSE",
  "HEALTHY_CHOICE",
  "NOT_SUSTAINABLE",
  "RULE_NOT_KNOWN",
  "SOMS_VOEDSEL",
  "TROETELDIER",
  "WATER_SPAAR",
  "ONVEILIG",
  "SAFETY_ACTION_MIXED",
  "SAFETY_IGNORED",
  "TASTES_UNKNOWN_CHEMICALS",
  "UNSAFE_CHOICE",
  "UNSAFE_WITH_ELECTRICITY",
  "UNSAFE_WITH_FIRE",
  "VEILIGHEID",
  // What someone believes, or thinks right.
  "GERM_IDEA_MIXED",
  "HEALING_ONE_KIND",
  "HUMANS_NOT_ANIMALS",
  "IKS_MIXED",
  "ILLNESS_CAUSE_MIXED",
  "LEADER_EASY",
  "LEADER_PERFECT",
  "LEADER_POPULAR",
  "LEADER_POWER_ONLY",
  "ONE_SIDED_VIEW",
  "RULES_PURPOSE_MISSED",
  "THEFT_IS_RECYCLING",
  // Seeing a prejudice, or what is thought of people.
  "BIAS_MISSED",
  "STEREOTYPE_MISSED",
  "SLAVERY_MINIMISED",
  "STATIC_SOCIETY",
  "REFUGEE_NEEDS_MISSED",
  "VARIATION_MEANS_DIFFERENT_SPECIES",
  "WORK_IDEA_MIXED",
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
