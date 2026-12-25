// A-SAF-2 (CAR1 SEC-20, NAV-03): the sample learner's made-up daily missions, with local answer
// indexes. Preview tools only: daily.cjs loads this file only when EXPO_PUBLIC_PREVIEW_TOOLS=1, so
// Metro leaves it out of store builds.
const missions = [
  [
    "Fraction Adventure",
    "Breukavontuur",
    "Which fraction equals 1/2?",
    "Watter breuk is gelyk aan 1/2?",
    ["2/4", "1/4", "3/4"],
    0,
    "Multiply both numbers by 2.",
    "Vermenigvuldig albei getalle met 2.",
    "pizza",
  ],
  [
    "Number Explorer",
    "Getalverkenner",
    "What is 24 × 5?",
    "Wat is 24 × 5?",
    ["100", "120", "140"],
    1,
    "20 × 5 + 4 × 5 = 120.",
    "20 × 5 + 4 × 5 = 120.",
    "practice",
  ],
  [
    "Science Discovery",
    "Wetenskapontdekking",
    "Which state of matter is water vapour?",
    "Watter toestand van materie is waterdamp?",
    ["Solid", "Liquid", "Gas"],
    2,
    "Water vapour is a gas.",
    "Waterdamp is ’n gas.",
    "world",
  ],
  [
    "Time Detective",
    "Tydspeurder",
    "How many minutes are in 2 hours?",
    "Hoeveel minute is daar in 2 uur?",
    ["60", "120", "200"],
    1,
    "Each hour has 60 minutes.",
    "Elke uur het 60 minute.",
    "plan",
  ],
];
module.exports = { missions };
