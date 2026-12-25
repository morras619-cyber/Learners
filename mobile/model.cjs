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
    "Berei voor vir jou volgende skooltoets.",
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
    "Organiseer jou leertyd.",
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
module.exports = { centres, questions };
