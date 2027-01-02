/**
 * The short words of the parent's web pages (founder, 25 December 2026: "severely overwhelmed with
 * all the text"). One line each; what is longer stands behind a fold, in progress-words.ts. DRAFT,
 * same wording rules as there, for the founder and a first-language Afrikaans reviewer.
 */
import type { Activity } from "@/dashboard/parent-activity";
import type { NamedFacts, Next, ParentProgress, YouCan } from "@/dashboard/parent-progress";
import { displayTitle } from "@/components/kids/title";
import type { ParentLanguage } from "@/learning/engine/parent-words";
import { pageWords } from "../learning/page-words";
import type { Reason } from "@/learning/planner/plan";
import type { Purpose } from "@/learning/planner/types";

const list = (xs: string[], and: string) =>
  xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} ${and} ${xs[xs.length - 1]}`;
type Offer = (n: string, x: string, day: string | null) => string;

const EN = {
  /** Under "What Wraggies is doing next": offered, never promised or done. */
  offer: {
    resume: (_n, x) => `Carry on with ${x}.`,
    diagnose: (n, x) => `A few questions to see where ${n} is with ${x}.`,
    teach: (_n, x) => `A short lesson on ${x}.`,
    independent_check: (n, x) => `${n} can try ${x} alone.`,
    retention_check: (n, x) => `A short check: does ${n} still know ${x}?`,
    transfer_check: (_n, x) => `A new kind of question on ${x}.`,
    practice: (_n, x) => `Practice on ${x}.`,
    test_preparation: (_n, x, day) => `Practice on ${x}${day ? ` for the test on ${day}` : ""}.`,
    explore: (_n, x) => `Something new to explore: ${x}.`,
  } satisfies Record<Purpose, Offer> as Record<Purpose, Offer>,
  checkUp: (x: string) => `A short check-up on ${x}, to keep it fresh.`,
  /** `needs`: why this topic is named. */
  together: (n: string, x: string, needs = false) =>
    `If you like, ask ${n} to show you an example: ${x}${needs ? " (still needs more teaching)" : ""}.`,
  /** One line and the link; how, and that there is no rush, is on the page behind it. */
  asked: (x: string) => `Please help a little with: ${x}.`,
  /** The other kind of request: a chat with the teacher, never help with the lesson itself. */
  askedTeacher: (n: string, x: string) =>
    `Please have a short chat with ${n}'s teacher about: ${x}.`,
  /** The heading of a real request; an idea never has it. */
  needHelp: "We need your help",
  next: "Next:",
  /** The plain answer, in counts only; the other groups follow with their own names. */
  alone: (n: string, k: number) => `${n} can do ${k} ${k === 1 ? "thing" : "things"} alone.`,
  remembered: (k: number) =>
    k === 1
      ? "1 skill shown alone and still remembered later."
      : `${k} skills shown alone and still remembered later.`,
  squares: "Each square is one topic or skill practised so far.",
  allAnswers: "All questions so far",
  periodAnswers: "Questions in this period",
  notMark: "Not a school mark.",
  latestTest: "Latest practice test",
  met: (k: number) =>
    k === 1
      ? "1 question in the latest test was not new to your child."
      : `${k} questions in the latest test were not new to your child.`,
  family: "Your family",
  lastActive: "Last active:",
  lockedHere: (n: string) =>
    `Closed for a while after too many wrong PINs. You can open it now on ${n}'s page.`,
  settings: "Settings",
  settingsFor: (n: string) => `Settings for ${n}`,
  school: "School",
  setUpNote: "For a shared device. You will be logged out here.",
  show: "Show",
  chat: (n: string) => `If you like, ask ${n} what they learnt.`,

  more: "More",
  about: "About these numbers",
  draftAfrikaans: null as string | null,
  shownAlone: (day: string) => `alone, ${day}`,
  stillKnows: (day: string) => `remembers it, ${day}`,
  /** What was done, never how well. */
  activity: (a: Activity) =>
    `${a.today ? "Today" : "So far"}: ${a.questions} ${a.questions === 1 ? "question" : "questions"} in ${list(a.subjects, "and")}.`,
  /** Between other children, in place of the longer sentence. */
  notKnown: (n: string) => `We don't know yet what ${n} can do alone.`,
  /** One topic with its status; `more`: how many others stand there too. */
  needs: (x: string, more: number) =>
    more === 0
      ? `${x} needs more teaching.`
      : `${x} and ${more} more ${more === 1 ? "topic" : "topics"} need more teaching.`,
  /** On a card between other children: the same as `noneAlone`, with the topic's own name. */
  noneAloneBut: (x: string, more: number, skills: boolean): string =>
    `Not sure of any ${skills ? "skill" : "topic"} alone yet; ${EN.needs(x, more)}`,
  /**
   * Practised, but no topic (or skill) is sure alone yet: the group's own word, with its count.
   * Not "nothing shown alone": single answers alone stand on the same page.
   */
  noneAlone: (group: "needs" | "learning", k: number, skills: boolean) => {
    const what = `${k} ${skills ? "skill" : "topic"}${k === 1 ? "" : "s"}`;
    const how =
      group === "needs"
        ? k === 1
          ? "needs more teaching"
          : "need more teaching"
        : "getting there";
    return `Not sure of any ${skills ? "skill" : "topic"} alone yet; ${what} ${how}.`;
  },
  /** Facts while nothing is known yet (parent-facts.ts). Each count says what it counts. */
  worked: (f: NamedFacts["worked"]) =>
    `${{ today: "Today", week: "This week", soFar: "So far" }[f.span]}: ${list(
      [
        ...f.topics.map(
          (t, i) =>
            `${t.questions}${i > 0 ? "" : t.questions === 1 ? " question" : " questions"} on ${t.title}${t.checkup ? " (check-up)" : ""}`,
        ),
        ...(f.more > 0 ? [`${f.more} more ${f.more === 1 ? "topic" : "topics"}`] : []),
      ],
      "and",
    )}.`,
  stuck: (xs: NamedFacts["stuck"]) =>
    `Not right at first, so far: ${xs
      .map(
        (x, i) =>
          `${x.title} (${x.notRight} of ${x.of}${i > 0 ? "" : ` ${x.of === 1 ? "question" : "questions"}`}${x.helped > 0 ? `; ${x.helped} then right after help` : ""})`,
      )
      .join(", ")}.`,
  rightFirst: (xs: NamedFacts["right"]) =>
    `So far, right at first: ${xs
      .map(
        (x, i) =>
          `${x.title} (${x.of} of ${x.of}${i > 0 ? "" : x.of === 1 ? " question" : " questions"})`,
      )
      .join(", ")}.`,
  opened: (xs: NamedFacts["lessons"]) =>
    `Lessons opened so far: ${xs
      .map((x) => `${x.title} (${x.times === 1 ? "once" : `${x.times} times`})`)
      .join(", ")}.`,
  checkUpsDone: (n: string, times: number, questions: number, day: string) =>
    times === 1
      ? `${n} did a check-up on ${day}: ${questions} questions.`
      : `${n} did ${times} check-ups, the last on ${day}: ${questions} questions in all.`,
  checkUpOn: (x: string, day: string, questions: number) =>
    `Check-up on ${day}: ${questions} questions on ${x}.`,
  /** Why the next step is not about the skill that needs more teaching: the planner's own rule. */
  whyFirst: {
    open_work: "It was already started, so it comes first.",
    test_very_soon: "There is a test on it very soon, so it comes first.",
    class_topic: "It is the class topic now, so it comes first.",
    difficulty: null,
    hard_round: null,
    test_check: "It was not all right yet in the practice test, so a few new questions come first.",
    just_checked: "Practice in the topic just checked comes before the next check-up.",
    look_back: "It is a short look back at older work.",
    brain_priority: null,
    brain_order: null,
  } as Record<Reason, string | null>,
  alsoNeeds: (x: string) => `${x} still needs more teaching too.`,
  /** What was hard, when it is not what comes next. Never a promise. */
  notNext: {
    none: (x: string) => `Not planned yet: ${x}.`,
    choice: (x: string) => `Also there to choose: ${x}.`,
    plan: (x: string) => `In the study plan for the test: ${x}.`,
  },
  /** The check-up page; its longer words are in src/i18n/parent/checkup.ts. */
  noCheckUp: (n: string) => `${n} has not finished a check-up yet.`,
  canCheck: "No check-up yet:",
  tryAtHome: "Something to try together, if you like",
  numbers: "What the check-up answers showed",
  sameWords:
    'Where "How it is going" has a word for a skill, it is the same word here. That page looks at all the work, so its word can be more careful than these check-up answers.',
  unknownMeans: `"We don't know yet" means we have not seen enough answers, on enough different days, to say anything fair. It is not a bad result.`,
  beforeAfter: (k: number) =>
    `"Before" and "after" numbers only appear once there are at least ${k} answers on each side.`,
  topics: (n: number) => (n === 1 ? "1 topic practised" : `${n} topics practised`),
  devices: (n: number) => (n === 1 ? "1 phone or tablet set up" : `${n} phones or tablets set up`),
  howPhones: "How does this work?",
  openSkill: (n: string) => `Open a skill to see what ${n} did and what we can say so far.`,
};
type CalmWords = typeof EN;

const AF: CalmWords = {
  offer: {
    resume: (_n, x) => `Gaan aan met ${x}.`,
    diagnose: (n, x) => `'n Paar vrae om te sien hoe dit met ${x} gaan.`,
    teach: (_n, x) => `'n Kort les oor ${x}.`,
    independent_check: (n, x) => `${n} kan dit nou sonder hulp probeer: ${x}.`,
    retention_check: (n, x) => `Onthou ${n} dit nog? 'n Paar vrae oor ${x}.`,
    transfer_check: (_n, x) => `'n Nuwe soort vraag oor ${x}.`,
    practice: (_n, x) => `Oefening met ${x}.`,
    test_preparation: (_n, x, day) => `Oefening met ${x}${day ? ` vir die toets op ${day}` : ""}.`,
    explore: (_n, x) => `Iets nuuts om te ontdek: ${x}.`,
  },
  checkUp: (x) => `'n Kort toets oor ${x}, om dit vars te hou.`,
  together: (n, x, needs = false) =>
    `As u wil, vra ${n} om u 'n voorbeeld te wys: ${x}${needs ? " (het nog onderrig nodig)" : ""}.`,
  asked: (x) => `Help asseblief 'n bietjie hiermee: ${x}.`,
  askedTeacher: (n, x) => `Gesels asseblief kortliks met ${n} se onderwyser hieroor: ${x}.`,
  needHelp: "Ons het u hulp nodig",
  next: "Volgende:",
  alone: (n, k) => `${n} kan ${k} ${k === 1 ? "ding" : "dinge"} sonder hulp doen.`,
  remembered: (k) =>
    k === 1
      ? "1 vaardigheid is sonder hulp gewys en later nog onthou."
      : `${k} vaardighede is sonder hulp gewys en later nog onthou.`,
  squares: "Elke blokkie is een onderwerp of vaardigheid wat tot nou toe geoefen is.",
  allAnswers: "Alle vrae tot nou",
  periodAnswers: "Vrae in hierdie tydperk",
  notMark: "Nie 'n skoolpunt nie.",
  latestTest: "Jongste oefentoets",
  met: (k) =>
    k === 1
      ? "1 vraag in die jongste toets was nie vir u kind nuut nie."
      : `${k} vrae in die jongste toets was nie vir u kind nuut nie.`,
  family: "U gesin",
  lastActive: "Laas besig:",
  lockedHere: (n) =>
    `Die verkeerde PIN is te veel keer ingetik, dus is dit 'n ruk lank gesluit. U kan dit nou op ${n} se bladsy oopmaak.`,
  settings: "Instellings",
  settingsFor: (n) => `Instellings vir ${n}`,
  school: "Skool",
  setUpNote: "Vir 'n toestel wat julle deel. Ons meld u hier af.",
  show: "Wys",
  chat: (n) => `As u wil, vra ${n}: “Wat het jy nuuts geleer?”`,

  more: "Meer",
  about: "Meer oor hierdie getalle",
  draftAfrikaans: "Konsep: die Afrikaans word nog nagegaan.",
  shownAlone: (day) => `sonder hulp, ${day}`,
  stillKnows: (day) => `onthou dit, ${day}`,
  activity: (a) =>
    `${a.today ? "Vandag" : "Tot nou toe"}: ${a.questions} ${a.questions === 1 ? "vraag" : "vrae"} in ${list(a.subjects, "en")}.`,
  needs: (x, more) =>
    more === 0
      ? `Dit het nog onderrig nodig: ${x}.`
      : `Dit het nog onderrig nodig: ${x} en nog ${more} ${more === 1 ? "onderwerp" : "onderwerpe"}.`,
  noneAloneBut: (x, more, skills) =>
    `Ons weet nog nie watter ${skills ? "vaardighede" : "onderwerpe"} sonder hulp lukt nie; ${AF.needs(x, more).replace(/^D/, "d")}`,
  noneAlone: (group, k, skills) => {
    const what = `${k} ${skills ? (k === 1 ? "vaardigheid" : "vaardighede") : k === 1 ? "onderwerp" : "onderwerpe"}`;
    return `Ons weet nog nie watter ${skills ? "vaardighede" : "onderwerpe"} sonder hulp lukt nie; ${what} ${group === "needs" ? "het nog onderrig nodig" : "is op pad"}.`;
  },
  notKnown: (n) => `Ons weet nog nie wat ${n} sonder hulp kan doen nie.`,
  worked: (f) =>
    `${{ today: "Vandag", week: "Hierdie week", soFar: "Tot nou toe" }[f.span]}: ${list(
      [
        ...f.topics.map(
          (t, i) =>
            `${t.questions}${i > 0 ? "" : t.questions === 1 ? " vraag" : " vrae"} oor ${t.title}${t.checkup ? " (kort toets)" : ""}`,
        ),
        ...(f.more > 0 ? [`nog ${f.more} ${f.more === 1 ? "onderwerp" : "onderwerpe"}`] : []),
      ],
      "en",
    )}.`,
  stuck: (xs) =>
    `Tot nou toe nie met die eerste probeerslag reg nie: ${xs
      .map(
        (x, i) =>
          `${x.title} (${x.notRight} van ${x.of}${i > 0 ? "" : ` ${x.of === 1 ? "vraag" : "vrae"}`}${x.helped > 0 ? `; ${x.helped} daarna reg ná hulp` : ""})`,
      )
      .join(", ")}.`,
  rightFirst: (xs) =>
    `Tot nou toe met die eerste probeerslag reg: ${xs
      .map(
        (x, i) => `${x.title} (${x.of} van ${x.of}${i > 0 ? "" : x.of === 1 ? " vraag" : " vrae"})`,
      )
      .join(", ")}.`,
  opened: (xs) =>
    `Lesse tot nou toe oopgemaak: ${xs.map((x) => `${x.title} (${x.times} keer)`).join(", ")}.`,
  checkUpsDone: (n, times, questions, day) =>
    times === 1
      ? `${n} het op ${day} 'n kort toets gedoen: ${questions} vrae.`
      : `${n} het al ${times} keer 'n kort toets gedoen, laas op ${day}: altesaam ${questions} vrae.`,
  checkUpOn: (x, day, questions) => `Kort toets op ${day}: ${questions} vrae oor ${x}.`,
  whyFirst: {
    open_work: "Dit is reeds begin, dus kom dit eerste.",
    test_very_soon: "Daar is binnekort 'n toets oor die onderwerp, dus kom dit eerste.",
    class_topic: "Dit is nou die klas se onderwerp, dus kom dit eerste.",
    difficulty: null,
    hard_round: null,
    test_check: "Nie alles was in die oefentoets reg nie, dus kom 'n paar nuwe vrae eerste.",
    just_checked:
      "Ná 'n kort toets kom daar eers oefening oor daardie onderwerp, en dan die volgende toets.",
    look_back: "Dit is kort hersiening van ouer werk.",
    brain_priority: null,
    brain_order: null,
  },
  alsoNeeds: (x) => `Dit het ook nog onderrig nodig: ${x}.`,
  notNext: {
    none: (x) => `Nog nie beplan nie: ${x}.`,
    choice: (x) => `Kan ook gekies word: ${x}.`,
    plan: (x) => `In die studieplan vir die toets: ${x}.`,
  },
  noCheckUp: (n) => `${n} het nog nie 'n kort toets klaargemaak nie.`,
  canCheck: "Nog geen kort toets nie:",
  tryAtHome: "Iets om saam te probeer, as u wil",
  numbers: "Wat die antwoorde gewys het",
  sameWords:
    '\'n Vaardigheid het hier dieselfde beskrywing as by "Hoe dit gaan". Daardie bladsy kyk na al die werk, daarom kan die beskrywing versigtiger wees as wat hierdie antwoorde wys.',
  unknownMeans:
    '"Ons weet nog nie" beteken ons het nog nie genoeg antwoorde, op genoeg verskillende dae, gesien om iets billiks te sê nie. Dit is nie \'n slegte uitslag nie.',
  beforeAfter: (k) =>
    `Die getalle vir "vooraf" en "daarna" verskyn eers wanneer daar ten minste ${k} antwoorde aan elke kant is.`,
  topics: (n) => (n === 1 ? "1 onderwerp geoefen" : `${n} onderwerpe geoefen`),
  devices: (n) => (n === 1 ? "1 foon of tablet opgestel" : `${n} fone of tablette opgestel`),
  howPhones: "Hoe werk dit?",
  openSkill: (n) => `Maak 'n vaardigheid oop om te sien wat ${n} gedoen het en wat ons al kan sê.`,
};

export const calmWords = (language: ParentLanguage): CalmWords => (language === "af" ? AF : EN);

/** What is offered next in one line; null where progress-words.ts already says it shortly. */
export function shortNext(next: Next, n: string, w: CalmWords, date: (day: string) => string) {
  if (next.kind !== "offer") return null;
  return next.purpose === "diagnose" && next.allAlone
    ? w.checkUp(next.title)
    : w.offer[next.purpose](n, next.title, next.testDay ? date(next.testDay) : null);
}

/**
 * Beside what comes next: what was hard and does not come next, with the planner's own reason where
 * it has a plain one. `said`: what the page already names as hard. Null when there is none.
 */
export function whyNext(p: ParentProgress, said: readonly string[] = []): string | null {
  const before = p.next.kind === "offer" || p.next.kind === "none" ? p.next.before : undefined;
  if (!before) return null;
  const w = calmWords(p.language);
  const x = displayTitle(before.title);
  const title = `${x.charAt(0).toUpperCase()}${x.slice(1)}`;
  const where = w.notNext[before.where ?? "none"](title);
  const reason = before.chosenBy && w.whyFirst[before.chosenBy];
  if (!reason) return where;
  if (said.some((s) => displayTitle(s) === x)) return reason;
  return `${reason} ${before.why === "needs" ? w.alsoNeeds(title) : where}`;
}

/** What the parent can do in one line; null where progress-words.ts already says it shortly. */
export const shortYou = (you: YouCan, n: string, w: CalmWords) =>
  you.kind === "asked"
    ? you.teacher
      ? w.askedTeacher(n, you.title)
      : w.asked(you.title)
    : you.kind === "try_together" && !you.tried
      ? w.together(n, you.title, you.needs)
      : you.kind === "chat"
        ? w.chat(n)
        : null;

/** "4 Dec", "4 Des.": the short day of these pages, the same way in both languages. */
export const shortDate = (d: Date, language: ParentLanguage) => {
  const day = pageWords(language).date(d);
  return day.replace(/^0/, "");
};
