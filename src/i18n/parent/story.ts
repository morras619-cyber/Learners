/**
 * The words of the pictures on the parent's pages: the bars of a week or month, and what went well
 * and what needed help (src/dashboard/parent-story.ts). DRAFT, for the founder, a teacher and a
 * first-language Afrikaans reviewer; the parent wording rules of progress-words.ts. Numbers and
 * dates only where the child's own answers or the Brain's history have them; "alone" and "with
 * help" mean what the page explains (progress-words.ts, answersNote).
 */
import { shortDate } from "@/app/account/children/[childId]/progress/calm-words";
import type { Highlights, Named, WorkBar, WorkBars } from "@/dashboard/parent-story";
import type { Language } from "../languages";

const EN = {
  thisWeek: "This week",
  thisMonth: "This month",
  soFar: "So far",
  questions: (n: number) => (n === 1 ? "1 question" : `${n} questions`),
  alone: "alone",
  /** The same term as the bar of all answers (progress-words.ts). */
  helped: "with help or seen before",
  /** One bar, for a screen reader. */
  bar: (when: string, alone: number, helped: number) =>
    `${when}: ${alone + helped === 1 ? "1 question" : `${alone + helped} questions`}, ${alone} alone, ${helped} with help or seen before`,
  noneWeek: "No practice yet this week. A break is fine.",
  noneMonth: "No practice yet this month. A break is fine.",
  last: (day: string) => `Last practice: ${day}`,
  days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  /** Above a status the app already gave. */
  well: "Went well",
  help: "Needed help",
  /** Above plain numbers, where no status says so yet. */
  wellFacts: "Done alone",
  helpFacts: "With help or seen before",
  say: {
    remembers: (day: string) => `still remembered on ${day}`,
    shown: (day: string) => `shown alone on ${day}`,
    slipped: (day: string) => `shown alone on ${day}, but not in the latest answers`,
    later: (day: string) => `not all right yet at a check on ${day}`,
    alone: "can do this alone",
    needs: "needs more teaching",
    right: (right: number, of: number) => `${right} of ${of} right`,
    helped: (n: number) => (n === 1 ? "1 question" : `${n} questions`),
  },
  /** Where nothing is followed step by step: what a fair "better" needs. */
  growthNeeds:
    "To say what got better, we need answers alone on the same skill, on different days.",
  /** The check-up answers before and after practice on one skill (diagnosis/progression.ts). */
  before: "Before practice",
  after: "After practice",
  change: {
    improved: "More right after practice",
    no_clear_change: "No clear change yet",
    went_back: "Fewer right after practice, so it stays on the list",
  },
  changeTitle: "Check-up answers, before and after practice",
  changeNone: (n: number) =>
    `We show before and after once there are at least ${n} answers on each side of the practice.`,
  /** Under questions counted right and not: another try at one of them, not one more question. */
  rightAfter: (n: number) =>
    n === 1 ? "Then right after help: once." : `Then right after help: ${n} times.`,
  unmarked: (n: number) =>
    n === 1 ? "1 written answer is not marked yet." : `${n} written answers are not marked yet.`,
  answersFold: "Right and not right yet",
};
export type StoryWords = typeof EN;

const AF: StoryWords = {
  thisWeek: "Hierdie week",
  thisMonth: "Hierdie maand",
  soFar: "Tot nou toe",
  questions: (n) => (n === 1 ? "1 vraag" : `${n} vrae`),
  alone: "alleen",
  helped: "met hulp of voorheen gesien",
  bar: (when, alone, helped) =>
    `${when}: ${alone + helped === 1 ? "1 vraag" : `${alone + helped} vrae`}, ${alone} alleen, ${helped} met hulp of voorheen gesien`,
  noneWeek: "Nog geen oefening hierdie week nie. Dit is heeltemal reg om 'n blaaskans te vat.",
  noneMonth: "Nog geen oefening hierdie maand nie. Dit is heeltemal reg om 'n blaaskans te vat.",
  last: (day) => `Laaste oefening: ${day}`,
  days: ["Ma", "Di", "Wo", "Do", "Vr", "Sa", "So"],
  well: "Dit het goed gegaan",
  help: "Hier was hulp nodig",
  wellFacts: "Alleen gedoen",
  helpFacts: "Met hulp of voorheen gesien",
  say: {
    remembers: (day) => `op ${day} steeds onthou`,
    shown: (day) => `op ${day} sonder hulp gewys`,
    slipped: (day) => `op ${day} sonder hulp gewys, maar nie in die jongste antwoorde nie`,
    later: (day) => `toe ons dit op ${day} weer gevra het, was dit nog nie heeltemal reg nie`,
    alone: "kan dit alleen doen",
    needs: "het nog onderrig nodig",
    right: (right, of) => `${right} van ${of} reg`,
    helped: (n) => (n === 1 ? "1 vraag" : `${n} vrae`),
  },
  growthNeeds:
    "Voordat ons kan sê wat verbeter het, moet ons antwoorde sonder hulp oor dieselfde vaardigheid sien, op verskillende dae.",
  before: "Voor oefening",
  after: "Ná oefening",
  change: {
    improved: "Meer reg ná oefening",
    no_clear_change: "Nog geen duidelike verandering nie",
    went_back: "Minder reg ná oefening, dus bly dit op die lys",
  },
  changeTitle: "Antwoorde in kort toetse, voor en ná oefening",
  changeNone: (n) =>
    `Ons wys voor en ná sodra daar ten minste ${n} antwoorde aan elke kant van die oefening is.`,
  rightAfter: (n) =>
    n === 1
      ? "Ná hulp is dit een keer wel reg beantwoord."
      : `Ná hulp is dit ${n} keer wel reg beantwoord.`,
  unmarked: (n) =>
    n === 1
      ? "1 geskrewe antwoord is nog nie nagesien nie."
      : `${n} geskrewe antwoorde is nog nie nagesien nie.`,
  answersFold: "Reg en nog nie reg nie",
};
export const storyWords = (language: Language): StoryWords => (language === "af" ? AF : EN);

export const dayText = (day: string, language: Language) =>
  shortDate(new Date(`${day}T12:00:00Z`), language);

/** Under a bar: "Mon", or the days of that week of the month ("7–13"). */
export function barLabel(b: WorkBar, i: number, kind: WorkBars["kind"], language: Language) {
  if (kind === "week") return storyWords(language).days[i];
  const [a, z] = [Number(b.from.slice(8)), Number(b.to.slice(8))];
  return a === z ? `${a}` : `${a}–${z}`;
}
/** The same bar in one sentence. */
export const barSays = (b: WorkBar, language: Language) =>
  storyWords(language).bar(
    b.from === b.to
      ? dayText(b.from, language)
      : `${dayText(b.from, language)} – ${dayText(b.to, language)}`,
    b.alone,
    b.helped,
  );

export const headingOf = (h: Highlights, k: "well" | "help", language: Language) => {
  const t = storyWords(language);
  return h[k].judged ? t[k] : k === "well" ? t.wellFacts : t.helpFacts;
};
/** Why one thing is named: the status, or only the numbers. */
export const sayText = ({ say }: Named, language: Language) => {
  const w = storyWords(language).say;
  switch (say.kind) {
    case "alone":
    case "needs":
      return w[say.kind];
    case "right":
      return w.right(say.right, say.of);
    case "helped":
      return w.helped(say.count);
    default:
      return w[say.kind](dayText(say.day, language));
  }
};
