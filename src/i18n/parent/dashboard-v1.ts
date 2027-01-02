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
  nav: ["Oorsig", "Vordering", "Toetse en eksamens", "Kalender", "Verslae"],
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
  switchChild: "Kies 'n ander kind",
  selectChild: "Kies 'n kind",
  parentAccount: "U rekening",
  close: "Maak toe",
  moreInfo: "Meer inligting",
  insights: "Sien wat ons opgemerk het",
  insightsTitle: "Wat ons opgemerk het",
  gettingToKnow: (n) => `Ons leer ${n} ken`,
  gettingToKnowText: (n) => `Nog 'n paar vrae sonder hulp sal ons help sien wat ${n} verstaan.`,
  overview: "Oorsig van die leerwerk",
  explored: (n) =>
    n === 1 ? "onderwerp of vaardigheid geoefen" : "onderwerpe en vaardighede geoefen",
  exploreProgress: "Sien die vordering per vak",
  readGroups: "Wat die groepe beteken",
  groupsNote:
    "Die grafiek tel onderwerpe en vaardighede, nie punte nie. Net wat geoefen is, word getel.",
  understanding: "Begrip met verloop van tyd",
  period: "Tydperk",
  periods: ["Hierdie week", "Laaste 30 dae", "Hierdie kwartaal", "Hierdie jaar"],
  subject: "Vak",
  allSubjects: "Alle vakke",
  clearer: "Ons kry 'n duideliker beeld",
  clearerText:
    "Om te wys hoe dit mettertyd verander, moet ons dieselfde soort vrae op verskillende dae vra. Gewone oefening alleen kan dit nog nie wys nie.",
  method:
    "Hierdie grafiek gaan dieselfde soort toets op verskillende dae vergelyk: werk sonder hulp, werk met hulp, en wat later onthou is. Wraggies het nog nie sulke toetse nie, daarom is daar nog nie 'n lyn nie. Oefenvrae verskil van dag tot dag, en 'n lyn daardeur kan 'n verkeerde indruk gee. Wat sonder hulp gewys is en wat later onthou is, staan by elke onderwerp.",
  subjects: "Vakke",
  exploredCount: (n) => `${n} geoefen`,
  focus: (x) => `Gee aandag aan ${x}`,
  weekly: "Oefening in die week",
  practised: (n) => (n === 1 ? "vraag geoefen" : "vrae geoefen"),
  alone: "alleen",
  familiar: "met hulp of voorheen gesien",
  weeklyNote:
    'Ons tel elke vraag net een keer. \'n Vraag wat u kind al gesien het, tel onder "met hulp of voorheen gesien", al is geen wenk gebruik nie. Dit wys hoeveel geoefen is, nie hoe goed dit gegaan het nie.',
  ahead: "Hierdie dag moet nog kom.",
  noneThatDay: "Geen oefening op hierdie dag nie. Dit is heeltemal reg om 'n blaaskans te vat.",
  helping: "Hoe Wraggies help",
  showMe: (n) => `${n === 1 ? "vraag" : "vrae"} waar "Wys my hoe" oopgemaak is`,
  showMeNote:
    "Tot nou toe. Dit tel hoe dikwels hulp oopgemaak is, nie lesse wat klaargemaak is nie.",
  now: "Nou",
  earlier: "Vroeër",
  recommended: "Ons stel voor",
  events: {
    lesson: (x) => `Les: ${x}`,
    shown: (x) => `Sonder hulp gewys: ${x}`,
    remembered: (x) => `Steeds onthou: ${x}`,
    journey: (x) => `Ons werk nou stap vir stap hieraan: ${x}`,
    finished: (x) => `Ons het stap vir stap hieraan gewerk: ${x}`,
  },
  notEnough: "Daar is nog te min om te wys. Ons wys meer sodra daar iets is.",
  teachingRecord: "Lesse en hulp tot nou toe",
  topicDetails: "Onderwerpe",
  remembered: (day) => `Toe ons dit op ${day} weer gevra het, is dit nog onthou.`,
  upcoming: "Toetse en eksamens wat kom",
  noTests: "Geen toetse of eksamens op die kalender nie.",
  testsUnavailable: "Ons kan die toetse nie nou wys nie. Kyk asseblief later weer.",
  addTest: "Voeg 'n toets of eksamen by",
  scopeSet: "Onderwerpe gekies",
  scopePending: "Onderwerpe nog nie gekies nie",
  scope: "Waaroor die toets gaan",
  scopePendingText:
    "Niemand het nog die onderwerpe gekies nie. Vra die onderwyser waaroor die toets gaan.",
  scopeSource:
    "Die onderwerpe wat u gesin op die kalender gekies het. Maak asseblief seker by die skool dat dit reg is.",
  preparation: "Voorbereiding en volgende stap",
  prepare: {
    needs: (x, more) => `Dit het eers nog onderrig nodig: ${x}${andOthers(more)}.`,
    learning: (x, more) => `Op pad, maar nog nie sonder hulp gewys nie: ${x}${andOthers(more)}.`,
    unknown: (x, more) =>
      `Ons weet nog nie hoe dit gaan met ${x}${andOthers(more)} nie. 'n Paar vrae sal dit wys.`,
    alone:
      "Elke onderwerp wat u gekies het, is al sonder hulp gewys. 'n Kort hersiening hou dit vars.",
    part: "Die dele van hierdie onderwerpe wat al geoefen is, is sonder hulp gewys. Daar is dalk nog dele wat ons nie gesien het nie.",
    none: "Kies die onderwerpe, dan kan Wraggies met die voorbereiding help.",
  },
  practice: (marks, of, day) =>
    `${marks} uit ${of} punte in die jongste oefentoets in hierdie vak (${day}).`,
  practiceSoFar: (marks, of, day) =>
    `Jongste oefentoets in hierdie vak, ${day}: ${marks} uit ${of} punte tot nou toe. Dit is nog nie finaal nie.`,
  practiceUnmarked: (day) => `Jongste oefentoets in hierdie vak, ${day}: nog geen punte nie.`,
  waiting: (n) =>
    n === 1 ? "1 antwoord wag nog dat u dit nasien." : `${n} antwoorde wag nog dat u dit nasien.`,
  metBefore: (n) =>
    n === 1 ? "1 vraag is al voorheen gesien." : `${n} vrae is al voorheen gesien.`,
  practiceNone: "Nog geen volledige oefentoets in hierdie vak klaargemaak nie.",
  practiceNote: "Nie 'n skoolpunt nie.",
  finished: "Klaar in Wraggies",
  finishedNone: "Nog geen oefentoets klaargemaak nie.",
  finishedNote:
    "Dit is nie skoolpunte nie. Een toets wys nie alles wat u kind weet nie. Daar kan altyd nog oefening volg.",
  finishedKind: (kind, calendarTitle) =>
    kind === "check"
      ? "Kort begintoets, om te sien waar om te begin"
      : calendarTitle
        ? `Oefentoets vir: ${calendarTitle}`
        : "Oefentoets",
  finishedAbout: (names, more) => `Oor: ${names}${andOthers(more)}.`,
  finishedMarks: (marks, of) => `${marks} uit ${of} punte`,
  finishedSoFar: (marks, of) => `${marks} uit ${of} punte tot nou toe`,
  finishedUnmarked: "Nog geen punte nie",
  finishedAll: "Alle oefentoetse",
  openPreparation: "Maak die voorbereiding oop",
  viewSubject: "Kyk na die vak",
  nextSteps: "Volgende stappe",
  previousMonth: "Vorige maand",
  nextMonth: "Volgende maand",
  calendarKey: "Onderstreepte datum: vandag. Kol: toets of eksamen.",
  calendarNone: "Geen toetse of eksamens hierdie maand nie.",
  openCalendar: "Maak die hele kalender oop",
  report: "Weekverslag",
  print: "Druk uit of stoor as PDF",
  through: (day) => `Tot ${day}`,
  reportCounted: "Onderwerpe en vaardighede wat tot nou toe geoefen is, volgens wat ons weet",
  soFar: "Hoe dit tot nou toe gaan",
  needsSupport: "Waar hulp nog nodig is",
  needsNone: "Sover ons weet, het niks nou nog onderrig nodig nie.",
  needsUnknown: "Dit is nog te vroeg om te sê.",
  teachingPractice: "Lesse en oefening",
  weekPractice: (all, alone, helped) =>
    `${all === 1 ? "1 vraag" : `${all} vrae`} hierdie week: ${alone} alleen, ${helped} met hulp of voorheen gesien.`,
  weekNone: "Nog geen oefening hierdie week nie. Dit is heeltemal reg om 'n blaaskans te vat.",
  nextStep: "Volgende stap",
  comingUp: "Binnekort",
  earlierWeeks: "Vorige weke",
  children: "U kinders",
  familyAccount: "Gesinsrekening en instellings",
  childSettings: (n) => `Instellings vir ${n}`,
  addChild: "Voeg 'n kind by",
  guide: "Gids vir ouers",
  guideText: [
    "Die oorsig wys wat geoefen is en wat ons tot nou toe weet. Tik op 'n groep, 'n vak, 'n dag of 'n toets om meer te sien.",
    "Niks hier is 'n skoolpunt nie, en Wraggies probeer nooit een raai nie. As ons nog nie genoeg weet nie, sê ons dit.",
  ],
  footer: "Dit wys net wat in Wraggies geoefen is. Dit is nie 'n skoolpunt nie.",
  aboutNumbers: "Meer oor hierdie getalle",
  asks: "Ons het u hulp nodig",
  weeklyReport: "Weekverslag",
  nothingNew: "U hoef nou niks te doen nie.",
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
