/**
 * The words of Parent Dashboard V1.0 (issue #67), from the approved package (app.js), in English
 * and Afrikaans. The four groups, what they mean, and every sentence about a child are the words
 * the parent's other pages already use (progress-words.ts, calm-words.ts), not repeated here: the
 * package itself asks for the app's own terms wherever they differ from its examples.
 *
 * DRAFT wording: the Afrikaans still needs a first-language reviewer.
 */
import type { ParentLanguage } from "@/learning/engine/parent-words";

const EN = {
  /** The browser tab. */
  pageTitle: "Parent dashboard",
  nav: ["Overview", "Learning progress", "Exam preparation", "Calendar", "Reports"],
  navLong: ["Overview", "Learning progress", "Exam preparation", "Calendar", "Reports"],
  navShort: ["Overview", "Progress", "Exams", "Calendar", "Reports"],
  welcome: "Welcome back",
  help: "Help & guide",
  account: "Account",
  parent: "Parent",
  grade: (g: number) => `Grade ${g}`,
  language: "Language",
  notifications: "Notifications",
  newNotifications: "There is something for you",
  switchChild: "Switch child",
  selectChild: "Select child",
  parentAccount: "Parent account",
  close: "Close",
  moreInfo: "More information",
  insights: "View teaching insights",
  insightsTitle: "Teaching insights",
  gettingToKnow: (n: string) => `Getting to know ${n}`,
  gettingToKnowText: (n: string) =>
    `A few more questions done alone will help show what ${n} understands.`,
  overview: "Learning overview",
  explored: (n: number): string =>
    n === 1 ? "topic or skill explored" : "topics and skills explored",
  exploreProgress: "Explore learning progress",
  readGroups: "How to read these groups",
  groupsNote: "The chart counts topics and skills, not marks. Only what was practised is counted.",
  understanding: "Understanding over time",
  period: "Period",
  periods: ["This week", "Last 30 days", "This term", "This year"],
  subject: "Subject",
  allSubjects: "All subjects",
  clearer: "Building a clearer picture",
  clearerText:
    "We need comparable checks on different dates to show a trend. Practice alone can't tell us yet.",
  method:
    "This graph will compare the same kind of check on different dates: work done alone, work with help, and what was remembered later. Wraggies does not have such comparable checks yet, so no line is drawn. Practice questions differ from day to day, and a line through them could mislead you. What was shown alone, and what was remembered later, stands with each topic.",
  subjects: "Subjects",
  exploredCount: (n: number) => `${n} explored`,
  focus: (x: string) => `Focus on ${x}`,
  weekly: "Weekly activity",
  practised: (n: number): string => (n === 1 ? "question practised" : "questions practised"),
  alone: "alone",
  familiar: "with help or seen before",
  weeklyNote:
    "The total counts questions, each one once. A question seen before counts as familiar, even if no hint was used. Activity shows how much was practised, not how well.",
  ahead: "This day is still ahead.",
  noneThatDay: "No practice on this day. A break is fine.",
  helping: "How Wraggies is helping",
  showMe: (n: number) => `${n === 1 ? "question" : "questions"} with "Show me how" opened`,
  showMeNote: "So far. Opened help, not completed lessons.",
  now: "Now",
  earlier: "Earlier",
  recommended: "Recommended",
  events: {
    lesson: (x: string) => `Lesson: ${x}`,
    shown: (x: string) => `Shown alone: ${x}`,
    remembered: (x: string) => `Still remembered: ${x}`,
    journey: (x: string) => `Being taught step by step: ${x}`,
    finished: (x: string) => `Taught step by step: ${x}`,
  },
  notEnough: "There isn't enough to show yet. We'll show details when there are some.",
  teachingRecord: "Teaching record",
  topicDetails: "Topic details",
  remembered: (day: string) => `Still remembered at a later check on ${day}.`,
  upcoming: "Upcoming assessments",
  noTests: "No tests or exams on the calendar.",
  testsUnavailable: "We can't show the tests now. Please look again later.",
  addTest: "Add a test or exam",
  scopeSet: "Topics chosen",
  scopePending: "Topics not chosen yet",
  scope: "What the test covers",
  scopePendingText: "Nobody has chosen the topics yet. Ask the teacher what will be asked.",
  scopeSource:
    "The topics your family chose on the calendar. Check with the school that they are right.",
  preparation: "Preparation and next step",
  prepare: {
    needs: (x: string, more: number) =>
      `Needs more teaching first: ${x}${more > 0 ? ` and ${more} more` : ""}.`,
    learning: (x: string, more: number) =>
      `Getting there, not yet shown alone: ${x}${more > 0 ? ` and ${more} more` : ""}.`,
    unknown: (x: string, more: number) =>
      `We don't know yet how it goes with ${x}${more > 0 ? ` and ${more} more` : ""}. A few questions will show it.`,
    alone: "Every chosen topic was shown alone. A short look back keeps it fresh.",
    part: "What was practised of the chosen topics was shown alone. There may be more in them that we have not seen yet.",
    none: "Choose the topics, then Wraggies can help to prepare.",
  },
  practice: (marks: number, of: number, day: string) =>
    `${marks} of ${of} marks in the latest practice test in this subject, ${day}.`,
  practiceSoFar: (marks: number, of: number, day: string) =>
    `Latest practice test in this subject, ${day}: ${marks} of ${of} marks so far. This is not final.`,
  practiceUnmarked: (day: string) => `Latest practice test in this subject, ${day}: no marks yet.`,
  waiting: (n: number) =>
    n === 1 ? "1 answer still waits for you." : `${n} answers still wait for you.`,
  metBefore: (n: number) => (n === 1 ? "1 question was not new." : `${n} questions were not new.`),
  practiceNone: "No full practice test finished in this subject yet.",
  practiceNote: "Not a school mark.",
  /** What was finished on the test pages, on the calendar or not (#176). */
  finished: "Finished in Wraggies",
  finishedNone: "No practice test finished yet.",
  finishedNote:
    "Not school marks. One test does not show everything your child knows. More practice can still follow.",
  finishedKind: (kind: "test" | "exam" | "check", calendarTitle: string | null): string =>
    kind === "check"
      ? "Where are we? check, to see where to start"
      : calendarTitle
        ? `Practice test for: ${calendarTitle}`
        : "Practice test",
  /** What its questions were about: one or two by name, and how many more. */
  finishedAbout: (names: string, more: number) =>
    `About: ${names}${more > 0 ? ` and ${more} more` : ""}.`,
  finishedMarks: (marks: number, of: number) => `${marks} of ${of} marks`,
  finishedSoFar: (marks: number, of: number) => `${marks} of ${of} marks so far`,
  finishedUnmarked: "No marks yet",
  finishedAll: "All practice tests",
  openPreparation: "Open the preparation",
  viewSubject: "View subject",
  nextSteps: "Next steps",
  previousMonth: "Previous month",
  nextMonth: "Next month",
  calendarKey: "Underlined date: today. Dot: test or exam.",
  calendarNone: "No tests or exams this month.",
  openCalendar: "Open the whole calendar",
  report: "Weekly learning report",
  print: "Print or save PDF",
  through: (day: string) => `Up to ${day}`,
  reportCounted: "Topics and skills explored to date, by what we know",
  soFar: "Learning so far",
  needsSupport: "What still needs support",
  needsNone: "Nothing that we know of needs more teaching now.",
  needsUnknown: "It is too early to say.",
  teachingPractice: "Teaching and practice",
  weekPractice: (all: number, alone: number, helped: number) =>
    `${all === 1 ? "1 question" : `${all} questions`} this week: ${alone} alone, ${helped} with help or seen before.`,
  weekNone: "No practice yet this week. A break is fine.",
  nextStep: "Next step",
  comingUp: "Coming up",
  earlierWeeks: "Earlier weeks",
  children: "Your children",
  familyAccount: "Family account and settings",
  childSettings: (n: string) => `Settings for ${n}`,
  addChild: "Add a child",
  guide: "Parent guide",
  guideText: [
    "The overview shows what was practised and what we know so far. Tap a group, a subject, a day or a test to see more.",
    "Nothing here is a school mark, and Wraggies never guesses one. When we do not know enough, we say so.",
  ],
  footer: "Only what was practised in Wraggies. Not a school mark.",
  aboutNumbers: "About these numbers",
  asks: "Wraggies asks for your help",
  weeklyReport: "Weekly report",
  nothingNew: "Nothing needs you now.",
};
export type DashboardWords = typeof EN;

/** " en 2 ander onderwerpe", behind the topics that are named. */
const andOthers = (n: number) =>
  n > 0 ? ` en ${n} ander ${n === 1 ? "onderwerp" : "onderwerpe"}` : "";

const AF: DashboardWords = {
  pageTitle: "Oueroorsig",
  nav: ["Oorsig", "Leervordering", "Toetse en eksamens", "Kalender", "Verslae"],
  navLong: ["Oorsig", "Leervordering", "Toetsvoorbereiding", "Kalender", "Verslae"],
  navShort: ["Oorsig", "Vordering", "Toetse", "Kalender", "Verslae"],
  welcome: "Welkom terug",
  help: "Hulp en gids",
  account: "Rekening",
  parent: "Ouer",
  grade: (g) => `Graad ${g}`,
  language: "Taal",
  notifications: "Kennisgewings",
  newNotifications: "Daar is iets vir u",
  switchChild: "Kies ander kind",
  selectChild: "Kies kind",
  parentAccount: "Ouerrekening",
  close: "Sluit",
  moreInfo: "Meer inligting",
  insights: "Sien onderriginsigte",
  insightsTitle: "Onderriginsigte",
  gettingToKnow: (n) => `Ons leer ${n} ken`,
  gettingToKnowText: (n) => `Nog 'n paar vrae sonder hulp sal help wys wat ${n} verstaan.`,
  overview: "Leeroorsig",
  explored: (n) =>
    n === 1 ? "onderwerp of vaardigheid verken" : "onderwerpe en vaardighede verken",
  exploreProgress: "Verken leervordering",
  readGroups: "Wat die groepe beteken",
  groupsNote:
    "Die grafiek tel onderwerpe en vaardighede, nie punte nie. Net wat geoefen is, word getel.",
  understanding: "Begrip oor tyd",
  period: "Tydperk",
  periods: ["Dié week", "Laaste 30 dae", "Dié kwartaal", "Dié jaar"],
  subject: "Vak",
  allSubjects: "Alle vakke",
  clearer: "Ons kry 'n duideliker beeld",
  clearerText:
    "Ons het vergelykbare werk op verskillende datums nodig om 'n tendens te wys. Oefening alleen is nog nie genoeg nie.",
  method:
    "Hierdie grafiek sal dieselfde soort kontrole op verskillende datums vergelyk: werk sonder hulp, werk met hulp, en wat later onthou is. Wraggies het nog nie sulke vergelykbare kontroles nie, daarom is daar geen lyn nie. Oefenvrae verskil van dag tot dag, en 'n lyn daardeur kan u mislei. Wat alleen gewys is en wat later onthou is, staan by elke onderwerp.",
  subjects: "Vakke",
  exploredCount: (n) => `${n} verken`,
  focus: (x) => `Fokus op ${x}`,
  weekly: "Weekaktiwiteit",
  practised: (n) => (n === 1 ? "vraag geoefen" : "vrae geoefen"),
  alone: "alleen",
  familiar: "met hulp of voorheen gesien",
  weeklyNote:
    "Die totaal tel vrae, elkeen net een keer. 'n Vraag wat al gesien is, tel as bekend, al is geen wenk gebruik nie. Aktiwiteit wys hoeveel geoefen is, nie hoe goed nie.",
  ahead: "Dié dag lê nog voor.",
  noneThatDay: "Geen oefening op dié dag nie. 'n Blaaskans is reg.",
  helping: "Hoe Wraggies help",
  showMe: (n) => `${n === 1 ? "vraag" : "vrae"} waar "Wys my hoe" oopgemaak is`,
  showMeNote: "Tot dusver. Hulp oopgemaak, nie voltooide lesse nie.",
  now: "Nou",
  earlier: "Vroeër",
  recommended: "Aanbeveel",
  events: {
    lesson: (x) => `Les: ${x}`,
    shown: (x) => `Alleen gewys: ${x}`,
    remembered: (x) => `Steeds onthou: ${x}`,
    journey: (x) => `Word stap vir stap geleer: ${x}`,
    finished: (x) => `Stap vir stap geleer: ${x}`,
  },
  notEnough: "Daar is nog nie genoeg om te wys nie. Meer besonderhede sal later verskyn.",
  teachingRecord: "Onderrigrekord",
  topicDetails: "Onderwerpe",
  remembered: (day) => `Met 'n latere kontrole op ${day} steeds onthou.`,
  upcoming: "Komende assesserings",
  noTests: "Geen toetse of eksamens op die kalender nie.",
  testsUnavailable: "Ons kan nie nou die toetse wys nie. Kyk asseblief later weer.",
  addTest: "Voeg 'n toets of eksamen by",
  scopeSet: "Onderwerpe gekies",
  scopePending: "Onderwerpe nog nie gekies nie",
  scope: "Waaroor die toets gaan",
  scopePendingText:
    "Niemand het nog die onderwerpe gekies nie. Vra die onderwyser wat gevra gaan word.",
  scopeSource:
    "Die onderwerpe wat u gesin op die kalender gekies het. Maak by die skool seker dat dit reg is.",
  preparation: "Voorbereiding en volgende stap",
  prepare: {
    needs: (x, more) => `Dit het eers nog onderrig nodig: ${x}${andOthers(more)}.`,
    learning: (x, more) => `Op pad, maar nog nie alleen gewys nie: ${x}${andOthers(more)}.`,
    unknown: (x, more) =>
      `Ons weet nog nie hoe dit gaan met ${x}${andOthers(more)} nie. 'n Paar vrae sal dit wys.`,
    alone: "Elke gekose onderwerp is alleen gewys. 'n Kort terugkyk hou dit vars.",
    part: "Wat van die gekose onderwerpe geoefen is, is alleen gewys. Daar kan nog dele wees wat ons nie gesien het nie.",
    none: "Kies die onderwerpe, dan kan Wraggies help voorberei.",
  },
  practice: (marks, of, day) =>
    `${marks} uit ${of} punte in die jongste oefentoets in hierdie vak, ${day}.`,
  practiceSoFar: (marks, of, day) =>
    `Jongste oefentoets in hierdie vak, ${day}: ${marks} uit ${of} punte tot dusver. Dit is nog nie finaal nie.`,
  practiceUnmarked: (day) => `Jongste oefentoets in hierdie vak, ${day}: nog geen punte nie.`,
  waiting: (n) => (n === 1 ? "1 antwoord wag nog vir u." : `${n} antwoorde wag nog vir u.`),
  metBefore: (n) => (n === 1 ? "1 vraag was nie nuut nie." : `${n} vrae was nie nuut nie.`),
  practiceNone: "Nog geen volledige oefentoets in hierdie vak voltooi nie.",
  practiceNote: "Nie 'n skoolpunt nie.",
  finished: "In Wraggies voltooi",
  finishedNone: "Nog geen oefentoets voltooi nie.",
  finishedNote:
    "Nie skoolpunte nie. Een toets wys nie alles wat u kind ken nie. Nog oefening kan steeds volg.",
  finishedKind: (kind, calendarTitle) =>
    kind === "check"
      ? "Waar staan ons?-toets, om te sien waar om te begin"
      : calendarTitle
        ? `Oefentoets vir: ${calendarTitle}`
        : "Oefentoets",
  finishedAbout: (names, more) => `Oor: ${names}${andOthers(more)}.`,
  finishedMarks: (marks, of) => `${marks} uit ${of} punte`,
  finishedSoFar: (marks, of) => `${marks} uit ${of} punte tot dusver`,
  finishedUnmarked: "Nog geen punte nie",
  finishedAll: "Alle oefentoetse",
  openPreparation: "Maak die voorbereiding oop",
  viewSubject: "Sien vak",
  nextSteps: "Volgende stappe",
  previousMonth: "Vorige maand",
  nextMonth: "Volgende maand",
  calendarKey: "Onderstreepte datum: vandag. Kol: toets of eksamen.",
  calendarNone: "Geen toetse of eksamens dié maand nie.",
  openCalendar: "Maak die hele kalender oop",
  report: "Weeklikse leerverslag",
  print: "Druk of stoor as PDF",
  through: (day) => `Tot ${day}`,
  reportCounted: "Onderwerpe en vaardighede tot dusver verken, volgens wat ons weet",
  soFar: "Leerwerk tot dusver",
  needsSupport: "Waar hulp nog nodig is",
  needsNone: "Niks waarvan ons weet, het nou nog onderrig nodig nie.",
  needsUnknown: "Dit is nog te vroeg om te sê.",
  teachingPractice: "Onderrig en oefening",
  weekPractice: (all, alone, helped) =>
    `${all === 1 ? "1 vraag" : `${all} vrae`} dié week: ${alone} alleen, ${helped} met hulp of voorheen gesien.`,
  weekNone: "Nog geen oefening dié week nie. 'n Blaaskans is reg.",
  nextStep: "Volgende stap",
  comingUp: "Binnekort",
  earlierWeeks: "Vorige weke",
  children: "U kinders",
  familyAccount: "Gesinsrekening en instellings",
  childSettings: (n) => `Instellings vir ${n}`,
  addChild: "Voeg 'n kind by",
  guide: "Ouergids",
  guideText: [
    "Die oorsig wys wat geoefen is en wat ons tot dusver weet. Tik op 'n groep, 'n vak, 'n dag of 'n toets om meer te sien.",
    "Niks hier is 'n skoolpunt nie, en Wraggies raai nooit een nie. As ons nie genoeg weet nie, sê ons dit.",
  ],
  footer: "Net wat in Wraggies geoefen is. Nie 'n skoolpunt nie.",
  aboutNumbers: "Meer oor hierdie getalle",
  asks: "Wraggies vra u hulp",
  weeklyReport: "Weekverslag",
  nothingNew: "Niks wag nou vir u nie.",
};

export const dashboardWords = (language: ParentLanguage): DashboardWords =>
  language === "af" ? AF : EN;

/** Fixed names, so that the server and every browser write a date the same way. */
const NAMES = {
  en: {
    months:
      "January February March April May June July August September October November December".split(
        " ",
      ),
    short: "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" "),
    days: "Monday Tuesday Wednesday Thursday Friday Saturday Sunday".split(" "),
    shortDays: "Mon Tue Wed Thu Fri Sat Sun".split(" "),
  },
  af: {
    months:
      "Januarie Februarie Maart April Mei Junie Julie Augustus September Oktober November Desember".split(
        " ",
      ),
    short: "Jan Feb Mrt Apr Mei Jun Jul Aug Sep Okt Nov Des".split(" "),
    days: "Maandag Dinsdag Woensdag Donderdag Vrydag Saterdag Sondag".split(" "),
    shortDays: "Ma Di Wo Do Vr Sa So".split(" "),
  },
};
/** 0 is Monday. `day`: "YYYY-MM-DD", a calendar day without a time of day. */
export const weekdayOf = (day: string) => (new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7;
export const dayNames = (language: ParentLanguage) => NAMES[language].shortDays;
export const monthName = (month: string, language: ParentLanguage) =>
  `${NAMES[language].months[Number(month.slice(5, 7)) - 1]} ${month.slice(0, 4)}`;
export const monthShort = (day: string, language: ParentLanguage) =>
  NAMES[language].short[Number(day.slice(5, 7)) - 1];
/** "9 Jun", or with `long`: "Tuesday 9 June 2026"; `weekday`: "Tue 9 Jun". */
export function dayText(
  day: string,
  language: ParentLanguage,
  how: "short" | "weekday" | "long" = "short",
) {
  const n = NAMES[language];
  const d = Number(day.slice(8));
  const m = Number(day.slice(5, 7)) - 1;
  if (how === "long") return `${n.days[weekdayOf(day)]} ${d} ${n.months[m]} ${day.slice(0, 4)}`;
  return `${how === "weekday" ? `${n.shortDays[weekdayOf(day)]} ` : ""}${d} ${n.short[m]}`;
}
