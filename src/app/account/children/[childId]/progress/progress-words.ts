/**
 * LE8 (#67 gap 15): the words of the parent's "How it is going" page and weekly page, in English
 * and Afrikaans (TypeScript checks that both have every part). The level names, dates and journey
 * labels are page-words.tsx's (OQ346), so both parent pages use the same words.
 *
 * DRAFT wording, for the founder, a teacher and a first-language Afrikaans reviewer. Parent
 * wording rules (docs/standards/educational-standards.md section 5): no percentages; never
 * "mastered", "proven", "diagnosed" or "struggling"; always "after" teaching, never "because of";
 * calm; the parent is asked to act only when there is a real reason.
 */
import type { Group, Next, YouCan } from "@/dashboard/parent-progress";
import type { Level } from "@/learning/brain";
import type { ParentLanguage } from "@/learning/engine/parent-words";
import type { Purpose, Situation } from "@/learning/planner/types";
import type { TeachingRecord } from "@/learning/teaching-record";

type OfferWords = (n: string, x: string, day: string | null) => string;

const s = (n: number, one: string, more: string) => `${n} ${n === 1 ? one : more}`;

const EN = {
  title: "How it is going",
  weekTitle: "One week",
  subjects: "By subject",
  group: {
    alone: "Can do alone",
    learning: "Getting there",
    needs: "Needs more teaching",
    unknown: "We don't know yet",
  } satisfies Record<Group, string> as Record<Group, string>,
  groupMeans: {
    alone: (n: string) => `${n} has shown this without help, more than once.`,
    learning: (n: string) => `${n} is learning this, but has not yet shown all of it alone.`,
    needs: () =>
      "Several answers on this were not right yet, so it needs more teaching. That is normal.",
    unknown: () => "We cannot say yet. We need more answers alone, on more than one day.",
  } as Record<Group, (n: string) => string>,
  /** "Getting there", when it was shown alone and the later check is still to come (#167). */
  waiting: {
    later: (n: string) =>
      `${n} has shown this without help. A later check will show whether it stays.`,
    due: (n: string) =>
      `${n} has shown this without help. It is now time for a short check, to see whether it stays.`,
  },
  /** Under the group's own sentence, when a topic in the group waits like that. */
  waitingHere: "Where it was already shown without help, a later check is still to come.",
  nothingYet: (n: string) =>
    `There is nothing to show yet. When ${n} has done a few activities, we can start to tell you more.`,
  noItems: "Too early to say anything about a topic here.",
  counted: "topics and skills practised so far",
  practisedOnly:
    "Only what your child has practised is shown. It is not a school mark, and not the whole year's work.",

  answers: "Answers",
  alone: "Alone",
  helped: "With help or seen before",
  right: (right: number, of: number) => (of === 0 ? "no answers" : `${right} of ${of} right`),
  key: { right: "right", notYet: "not right yet" },
  answersNote:
    "Alone: a first try, with no help, on a question that was new. With help or seen before: everything else, such as after a hint, after a lesson that day or an explanation in the same round, on a question seen before, or when we cannot be sure. Only answers alone can show what your child can do alone. The questions differ, so these numbers are not a mark.",

  improvedTitle: "Now shown alone",
  improved: (n: string, x: string, day: string, level: Level) =>
    level === "remembers_it"
      ? `${x}: ${n} still remembered it at a later check (${day}).`
      : `${x}: ${n} has now shown this alone (${day}).`,
  improvedNone: "It is too early to say.",
  improvedNoneWeek: "Nothing new was shown alone this week. That is fine.",

  taughtTitle: "What was taught, and how it went",
  taughtNone: "No lessons to report yet.",
  taught: (x: string, day: string) => `${x}: a lesson on ${day}.`,
  before: "Alone, before the lesson:",
  after: "Alone, on another day after it:",
  verdict: {
    improved_after_teaching: (n: string) => `${n} did better alone after the lesson.`,
    not_improved_yet: () => "Not there yet. It may need another lesson.",
    not_checked_another_day: (n: string) =>
      `We have not yet seen enough answers from ${n} alone on another day, so we cannot say how it went.`,
    no_gap_before: () =>
      "Going well. We had not seen a difficulty before the lesson, so we cannot say it improved.",
  } as Record<TeachingRecord["verdict"], (n: string) => string>,
  /** The first answers after the lesson looked better, but the numbers do not bear it out. */
  mixed: "The answers since the lesson are mixed, so we cannot say yet that it got better.",
  laterGood: "Still right at a later check.",
  whole: "See everything Wraggies knows",

  nextTitle: "What Wraggies is doing next",
  offer: {
    resume: (n, x) => `Next, ${n} can carry on with ${x}.`,
    diagnose: (n, x) => `Next, Wraggies will offer a few questions to see where ${n} is with ${x}.`,
    teach: (_n, x) => `Next, Wraggies will offer a short lesson on ${x}.`,
    independent_check: (n, x) => `Next, Wraggies will let ${n} try ${x} alone.`,
    retention_check: (n, x) =>
      `Next, Wraggies will offer a short check: does ${n} still know ${x}?`,
    transfer_check: (n, x) => `Next, Wraggies will let ${n} use ${x} in a new kind of question.`,
    practice: (_n, x) => `Next, Wraggies will offer practice on ${x}.`,
    test_preparation: (_n, x, day) =>
      `Next, Wraggies will offer practice on ${x}${day ? ` for the test on ${day}` : ""}.`,
    explore: (_n, x) => `Next, Wraggies will offer something new to explore: ${x}.`,
  } satisfies Record<Purpose, OfferWords> as Record<Purpose, OfferWords>,
  /** The routine check-up on a topic already shown alone: no "to see where they are". */
  checkUp: (x: string) => `Next, Wraggies will offer a short check-up on ${x}, to keep it fresh.`,
  choice: (n: string) => `${n} chooses whether to do it, or something else.`,
  none: {
    first_login: (n) => `Next, ${n} can choose any subject to begin.`,
    completed: () => "Everything we planned is done for now.",
    nothing_due: (n) => `Nothing is due now. ${n} can choose any subject.`,
    safeguard_rest: () =>
      "One skill is resting for now, so it is not offered. Everything else is open.",
    holiday: (n) => `It is a holiday, so nothing is planned. ${n} can still choose anything.`,
  } as Partial<Record<Situation, (n: string) => string>>,
  noneOther: (n: string) => `We have no suggestion now. ${n} can choose any subject.`,
  off: (n: string) =>
    `You have switched daily suggestions off, so Wraggies suggests nothing. ${n} chooses.`,
  unavailable: "We cannot show the next step now. Please look again later.",

  youTitle: "What you can do",
  you: {
    asked: (_n: string, x: string) =>
      `Please help a little with this: ${x}. We explain what to do. There is no rush.`,
    /** Wraggies has done what it can: the teacher is asked, never a lesson from the parent. */
    askedTeacher: (n: string, x: string) =>
      `Please have a short chat with ${n}'s teacher about this: ${x}. There is no rush.`,
    askedLink: "See how you can help",
    check: (n: string, count: number) =>
      `${s(count, "written answer", "written answers")} from ${n} can only be checked by you.`,
    checkLink: "Check the answers",
    together: (n: string, x: string, needs = false) =>
      `If you like, ask ${n} to show you one example of this and talk about it: ${x}${needs ? " (still needs more teaching)" : ""}. A few minutes is enough.`,
    tried: (n: string, x: string) =>
      `Wraggies has shown this in more than one way, and ${n} still finds it hard: ${x}. A few calm minutes together, or a word with the teacher, will help most now.`,
    chat: (n: string) => `If you like, ask ${n} to tell you about something new they learnt.`,
    nothing: "You do not need to do anything now.",
  },

  week: {
    of: (from: string, to: string) => `${from} to ${to}`,
    link: "See the week",
    all: "See how it is going overall",
    before: "The week before",
    after: "The next week",
    nothing: (n: string) => `Nothing to show for ${n} this week. A break is fine.`,
    did: "Topics practised",
    context: (sessions: number, minutes: number) =>
      `${s(sessions, "session", "sessions")}, about ${s(minutes, "minute", "minutes")}. Time spent is not the same as learning.`,
    taughtNone: "No lessons this week.",
  },
  notYetLater: (day: string) =>
    `At a later check (${day}) this was not all right yet. That can happen. It may need a little more practice.`,
  slipped: (day: string) =>
    `This was shown alone on ${day}, but not in the latest answers. That can happen, and Wraggies keeps an eye on it.`,
  how: "What do these words mean?",
  open: (n: string) => `How ${n} is getting on`,
};

export type ProgressWords = typeof EN;

const AF: ProgressWords = {
  title: "Hoe dit gaan",
  weekTitle: "Een week",
  subjects: "Per vak",
  group: {
    alone: "Kan dit alleen doen",
    learning: "Op pad",
    needs: "Het nog onderrig nodig",
    unknown: "Ons weet nog nie",
  },
  groupMeans: {
    alone: (n) => `${n} het dit al meer as een keer sonder hulp gewys.`,
    learning: (n) => `${n} leer dit nou, maar het nog nie alles sonder hulp gewys nie.`,
    needs: () =>
      "Verskeie antwoorde hieroor was nog nie reg nie, dus het dit nog onderrig nodig. Dit is heeltemal normaal.",
    unknown: () =>
      "Ons kan nog nie sê nie. Ons moet eers nog antwoorde sonder hulp sien, op meer as een dag.",
  },
  waiting: {
    later: (n) => `${n} het dit sonder hulp gewys. Ons vra dit later weer, om te sien of dit bly.`,
    due: (n) =>
      `${n} het dit sonder hulp gewys. Dit is nou tyd om dit weer te vra, om te sien of dit bly.`,
  },
  waitingHere: "Wat al sonder hulp gewys is, vra ons later weer.",
  nothingYet: (n) =>
    `Daar is nog niks om te wys nie. Sodra ${n} 'n bietjie geoefen het, kan ons u meer vertel.`,
  noItems: "Dit is nog te vroeg om iets oor 'n onderwerp te sê.",
  counted: "onderwerpe en vaardighede tot nou toe geoefen",
  practisedOnly:
    "Ons wys net wat u kind geoefen het. Dit is nie 'n skoolpunt nie, en ook nie die hele jaar se werk nie.",

  answers: "Antwoorde",
  alone: "Alleen",
  helped: "Met hulp of voorheen gesien",
  right: (right, of) => (of === 0 ? "geen antwoorde nie" : `${right} van ${of} reg`),
  key: { right: "reg", notYet: "nog nie reg nie" },
  answersNote:
    "Alleen: die eerste probeerslag, sonder hulp, by 'n nuwe vraag. Met hulp of voorheen gesien: al die ander antwoorde, byvoorbeeld ná 'n wenk, ná 'n les op dieselfde dag of 'n verduideliking in dieselfde rondte, by 'n vraag wat al gesien is, of as ons nie seker is nie. Net die antwoorde onder “Alleen” kan wys wat u kind sonder hulp kan doen. Die vrae verskil, dus is hierdie getalle nie 'n punt nie.",

  improvedTitle: "Nou sonder hulp gewys",
  improved: (n, x, day, level) =>
    level === "remembers_it"
      ? `${x}: ${n} het dit nog onthou toe ons dit later weer gevra het (${day}).`
      : `${x}: ${n} het dit nou sonder hulp gewys (${day}).`,
  improvedNone: "Dit is nog te vroeg om te sê.",
  improvedNoneWeek: "Niks nuuts is hierdie week sonder hulp gewys nie. Dit is heeltemal normaal.",

  taughtTitle: "Die lesse, en hoe dit daarna gegaan het",
  taughtNone: "Daar was nog nie lesse nie.",
  taught: (x, day) => `${x}: 'n les op ${day}.`,
  before: "Sonder hulp, voor die les:",
  after: "Sonder hulp, op 'n ander dag daarna:",
  verdict: {
    improved_after_teaching: (n) => `Ná die les het dit sonder hulp beter gegaan met ${n}.`,
    not_improved_yet: () => "Dit is nog nie reg nie. Dit het dalk nog 'n les nodig.",
    not_checked_another_day: (n) =>
      `Ons het nog te min antwoorde van ${n} sonder hulp op 'n ander dag gesien. Ons kan dus nog nie sê hoe dit gegaan het nie.`,
    no_gap_before: () =>
      "Dit gaan goed. Ons het ook voor die les geen probleem gesien nie, dus kan ons nie sê dat dit verbeter het nie.",
  },
  mixed:
    "Ná die les was party antwoorde reg en ander nie, dus kan ons nog nie sê dat dit beter gaan nie.",
  laterGood: "Nog steeds reg toe ons dit later weer gevra het.",
  whole: "Sien alles wat Wraggies weet",

  nextTitle: "Wat Wraggies volgende gaan doen",
  offer: {
    resume: (n, x) => `Nou kan ${n} met ${x} voortgaan.`,
    diagnose: (n, x) => `Nou stel Wraggies 'n paar vrae voor, om te sien hoe dit met ${x} gaan.`,
    teach: (_n, x) => `Nou stel Wraggies 'n kort les oor ${x} voor.`,
    independent_check: (n, x) => `Nou kan ${n} dit sonder hulp probeer: ${x}.`,
    retention_check: (n, x) => `Nou wil ons kyk of ${n} dit nog onthou: ${x}.`,
    transfer_check: (n, x) => `Nou kan ${n} dit in 'n nuwe soort vraag gebruik: ${x}.`,
    practice: (_n, x) => `Nou stel Wraggies oefening met ${x} voor.`,
    test_preparation: (_n, x, day) =>
      `Nou stel Wraggies oefening met ${x} voor${day ? `, vir die toets op ${day}` : ""}.`,
    explore: (_n, x) => `Nou stel Wraggies iets nuuts voor om te ontdek: ${x}.`,
  },
  checkUp: (x) => `Nou stel Wraggies 'n kort toets oor ${x} voor, om dit vars te hou.`,
  choice: (n) => `${n} kies self: dit, of iets anders.`,
  none: {
    first_login: (n) => `${n} kan nou enige vak kies om mee te begin.`,
    completed: () => "Alles wat ons beplan het, is vir eers klaar.",
    nothing_due: (n) => `Niks wag nou nie. ${n} kan enige vak kies.`,
    safeguard_rest: () =>
      "Een vaardigheid rus vir eers, dus stel ons dit nie nou voor nie. Al die ander werk is oop.",
    holiday: (n) => `Dit is vakansie, daarom is niks beplan nie. ${n} kan steeds enigiets kies.`,
  },
  noneOther: (n) => `Ons het nou nie 'n voorstel nie. ${n} kan enige vak kies.`,
  off: (n) => `U het voorstelle afgeskakel, dus stel Wraggies niks voor nie. ${n} kies self.`,
  unavailable: "Ons kan nie nou die volgende stap wys nie. Kyk asseblief later weer.",

  youTitle: "Wat u kan doen",
  you: {
    asked: (_n, x) =>
      `Help asseblief 'n bietjie hiermee: ${x}. Ons verduidelik wat om te doen. Daar is geen haas nie.`,
    askedTeacher: (n, x) =>
      `Gesels asseblief kortliks met ${n} se onderwyser hieroor: ${x}. Daar is geen haas nie.`,
    askedLink: "Sien hoe u kan help",
    check: (n, count) =>
      `${n} het ${s(count, "geskrewe antwoord", "geskrewe antwoorde")} wat net u kan nasien.`,
    checkLink: "Sien die antwoorde na",
    together: (n, x, needs = false) =>
      `As u wil, vra ${n} om u een voorbeeld hiervan te wys en gesels daaroor: ${x}${needs ? " (het nog onderrig nodig)" : ""}. 'n Paar minute is genoeg.`,
    tried: (n, x) =>
      `Wraggies het dit al op meer as een manier verduidelik, maar dit is nog moeilik vir ${n}: ${x}. 'n Paar rustige minute saam, of 'n geselsie met die onderwyser, sal nou die meeste help.`,
    chat: (n) => `As u wil, vra ${n}: “Wat het jy nuuts geleer?”`,
    nothing: "U hoef nou niks te doen nie.",
  },

  week: {
    of: (from, to) => `${from} tot ${to}`,
    link: "Sien die week",
    all: "Sien hoe dit oor die algemeen gaan",
    before: "Die vorige week",
    after: "Die volgende week",
    nothing: (n) =>
      `Daar is hierdie week niks van ${n} om te wys nie. Dit is heeltemal reg om 'n blaaskans te vat.`,
    did: "Wat geoefen is",
    context: (sessions, minutes) =>
      `${s(sessions, "sessie", "sessies")}, omtrent ${s(minutes, "minuut", "minute")}. Tyd is nie dieselfde as leer nie.`,
    taughtNone: "Geen lesse hierdie week nie.",
  },
  notYetLater: (day) =>
    `Toe ons dit later weer gevra het (${day}), was dit nog nie heeltemal reg nie. Dit kan gebeur. Dit het dalk nog 'n bietjie oefening nodig.`,
  slipped: (day) =>
    `Dit is op ${day} sonder hulp gewys, maar nie in die jongste antwoorde nie. Dit kan gebeur, en Wraggies hou dit dop.`,
  how: "Wat beteken hierdie woorde?",
  open: (n) => `Hoe dit met ${n} gaan`,
};

export const progressWords = (language: ParentLanguage): ProgressWords =>
  language === "af" ? AF : EN;

export function nextText(next: Next, n: string, w: ProgressWords, date: (day: string) => string) {
  switch (next.kind) {
    case "offer":
      return `${
        next.purpose === "diagnose" && next.allAlone
          ? w.checkUp(next.title)
          : w.offer[next.purpose](n, next.title, next.testDay ? date(next.testDay) : null)
      } ${w.choice(n)}`;
    case "none":
      return (w.none[next.situation] ?? w.noneOther)(n);
    case "off":
      return w.off(n);
    case "unavailable":
      return w.unavailable;
  }
}

export function youText(you: YouCan, n: string, w: ProgressWords) {
  switch (you.kind) {
    case "asked":
      return (you.teacher ? w.you.askedTeacher : w.you.asked)(n, you.title);
    case "check_answers":
      return w.you.check(n, you.count);
    case "try_together":
      return you.tried ? w.you.tried(n, you.title) : w.you.together(n, you.title, you.needs);
    case "chat":
      return w.you.chat(n);
    case "nothing":
      return w.you.nothing;
  }
}
