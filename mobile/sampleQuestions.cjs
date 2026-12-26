// A-SAF-2 (CAR1 SEC-20, NAV-03): made-up sample questions with local answer indexes for the
// sample learner (App.js, preview tools only). Never bundled into a store build: model.cjs loads
// it only when EXPO_PUBLIC_PREVIEW_TOOLS=1, and index.js loads App.js only then too.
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
module.exports = { questions };
