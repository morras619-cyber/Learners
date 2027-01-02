const centres = [
  [
    "practice",
    "✏️",
    "Practice Centre",
    "Oefensentrum",
    "Build confidence, one skill at a time.",
    "Bou selfvertroue, een vaardigheid op ’n slag.",
    "#E4F1E8",
  ],
  [
    "exams",
    "📋",
    "Exam Centre",
    "Eksamensentrum",
    "Prepare for your next school test.",
    "Maak jou gereed vir jou volgende skooltoets.",
    "#FFF0CE",
  ],
  [
    "homework",
    "📷",
    "Homework Helper",
    "Huiswerkhulp",
    "Get help understanding your homework.",
    "Kry hulp om jou huiswerk te verstaan.",
    "#EEE9FC",
  ],
  [
    "world",
    "🌍",
    "Wraggies World",
    "Wraggies-wêreld",
    "Explore learning adventures.",
    "Verken leeravonture.",
    "#FBE6DE",
  ],
  [
    "plan",
    "📅",
    "Study plan",
    "Studieplan",
    "Organise your learning time.",
    "Beplan jou leertyd.",
    "#E2EFF9",
  ],
  // My Progress (LE2.14) in place of the clubhouse. The id stays "club": the home's layout uses it.
  [
    "club",
    "⭐",
    "My Progress",
    "My vordering",
    "What I can do",
    "Wat ek kan doen",
    "#F5E8D5",
  ],
];
// The made-up sample questions (with local answers) exist only in preview builds; the live app
// uses centres only, so a store build bundles none of them (A-SAF-2, CAR1 SEC-20, NAV-03).
const { questions } =
  process.env.EXPO_PUBLIC_PREVIEW_TOOLS === "1"
    ? require("./sampleQuestions.cjs")
    : { questions: [] };
/**
 * LE2.04, LE2.14: with the intelligent home on the server (`studyInCalendar` in the profile reply)
 * the study plan is inside My Calendar, as on the website, so the home has a My Calendar tile and
 * no Study plan tile. The home screens are pinned and read this one list, so the row in it is
 * changed. The id stays "plan": the home's layout and picture use it.
 */
const PLAN = centres.findIndex((c) => c[0] === "plan");
const STUDY_PLAN = centres[PLAN];
const MY_CALENDAR = [
  "plan",
  "📅",
  "My Calendar",
  "My kalender",
  "School dates and your study plan.",
  "Skooldatums en jou studieplan.",
  "#E2EFF9",
];
// "Learn & Practise" on the website's home; the same page as the Practice Centre.
const PRACTICE = centres.findIndex((c) => c[0] === "practice");
const PRACTICE_CENTRE = centres[PRACTICE];
const LEARN = ["practice", "✏️", "Learn & Practise", "Leer en oefen", ...PRACTICE_CENTRE.slice(4)];
function studyInCalendar(on) {
  centres[PLAN] = on ? MY_CALENDAR : STUDY_PLAN;
  centres[PRACTICE] = on ? LEARN : PRACTICE_CENTRE;
}
/** True while the server's intelligent home is on: the approved Sketchbook look everywhere. */
const intelligentHome = () => centres[PLAN] === MY_CALENDAR;
module.exports = { centres, questions, studyInCalendar, intelligentHome };
