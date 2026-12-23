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
  [
    "club",
    "🏡",
    "My clubhouse",
    "My klubhuis",
    "Make your own learning space.",
    "Maak jou eie leerplek.",
    "#F5E8D5",
  ],
];
const questions = [
  {
    a: "Which fraction equals 1/2?",
    b: "Watter breuk is gelyk aan 1/2?",
    choices: ["2/4", "1/4", "3/4"],
    correct: 0,
    explain: [
      "Multiply both 1 and 2 by 2 to get 2/4.",
      "Vermenigvuldig 1 en 2 albei met 2 om 2/4 te kry.",
    ],
  },
  {
    a: "What is 1/4 + 2/4?",
    b: "Wat is 1/4 + 2/4?",
    choices: ["3/8", "3/4", "2/4"],
    correct: 1,
    explain: [
      "Add the numerators; keep the denominator 4.",
      "Tel die tellers bymekaar; hou die noemer 4.",
    ],
  },
  {
    a: "Which fraction is greater?",
    b: "Watter breuk is groter?",
    choices: ["1/8", "1/4", "1/2"],
    correct: 2,
    explain: [
      "One half is larger than one quarter or one eighth.",
      "Een helfte is groter as een kwart of een agtste.",
    ],
  },
];
module.exports = { centres, questions };
