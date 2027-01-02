const items = [
  {
    base: "2/3",
    parts: 3,
    filled: 2,
    choices: ["4/6", "3/6", "2/6", "5/6"],
    correct: 0,
    hint: ["Split each third into two equal parts.", "Verdeel elke derde in twee gelyke dele."],
    explain: [
      "Multiply the numerator and denominator by 2: 2/3 = 4/6. The amount stays the same.",
      "Vermenigvuldig die teller en noemer met 2: 2/3 = 4/6. Die hoeveelheid bly dieselfde.",
    ],
  },
  {
    base: "1/4",
    parts: 4,
    filled: 1,
    choices: ["1/8", "3/8", "2/8", "4/8"],
    correct: 2,
    hint: ["Split each quarter into two equal parts.", "Verdeel elke kwart in twee gelyke dele."],
    explain: [
      "Multiply both numbers by 2: 1/4 = 2/8.",
      "Vermenigvuldig albei getalle met 2: 1/4 = 2/8.",
    ],
  },
  {
    base: "3/4",
    parts: 4,
    filled: 3,
    choices: ["3/8", "6/8", "5/8", "7/8"],
    correct: 1,
    hint: ["Split every quarter into two equal parts.", "Verdeel elke kwart in twee gelyke dele."],
    explain: [
      "Multiply both numbers by 2: 3/4 = 6/8.",
      "Vermenigvuldig albei getalle met 2: 3/4 = 6/8.",
    ],
  },
];
const initial = () => ({ index: 0, selected: null, help: 0, checked: false, done: false });
function transition(s, a) {
  if (a.type === "restart") return initial();
  if (s.done) return s;
  if (s.checked) {
    if (a.type !== "next") return s;
    return s.index + 1 === items.length
      ? { ...s, done: true }
      : { ...initial(), index: s.index + 1 };
  }
  switch (a.type) {
    case "select":
      return Number.isInteger(a.value) && a.value >= 0 && a.value < items[s.index].choices.length
        ? { ...s, selected: a.value }
        : s;
    case "hint":
      return { ...s, help: Math.max(1, s.help) };
    case "show":
    case "unsure":
      return { ...s, help: 2 };
    case "check":
      return s.selected === null ? s : { ...s, checked: true };
    default:
      return s;
  }
}
module.exports = { items, initial, transition };
