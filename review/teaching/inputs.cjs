// Neutral answer entry for independent tasks (WUI5d): whole numbers, fractions, mixed numbers
// and yes/no, in English and Afrikaans. A pure reducer: it records what the child entered and
// whether every required box is filled. It never compares with an answer. Marking and evidence
// belong to the one existing system (the server marking module), never to this harness.

const DIGITS = { integer: 6, fraction: 4, mixed: 4 };
const SLOTS = {
  integer: ["value"],
  fraction: ["n", "d"],
  "mixed-or-fraction": ["whole", "n", "d"],
  "yes-no": ["choice"],
};
const REQUIRED = {
  integer: ["value"],
  fraction: ["n", "d"],
  // A proper or improper fraction is accepted as entered; the whole-number box is optional.
  "mixed-or-fraction": ["n", "d"],
  "yes-no": ["choice"],
};
const WORDS = {
  en: { yes: "Yes", no: "No", erase: "Erase", whole: "Whole number", n: "Numerator", d: "Denominator", value: "Answer" },
  af: { yes: "Ja", no: "Nee", erase: "Vee uit", whole: "Heelgetal", n: "Teller", d: "Noemer", value: "Antwoord" },
};

function start(input) {
  if (!SLOTS[input]) throw new Error("Unknown input " + input);
  const values = Object.fromEntries(SLOTS[input].map((k) => [k, ""]));
  return { input, values, active: input === "mixed-or-fraction" ? "n" : SLOTS[input][0] };
}

function limit(state) {
  return state.input === "integer" ? DIGITS.integer : DIGITS.fraction;
}

// Events: {type:"digit", digit}, {type:"erase"}, {type:"focus", slot}, {type:"choose", value}
function reduce(state, event) {
  const values = { ...state.values };
  const slots = SLOTS[state.input];
  switch (event.type) {
    case "digit": {
      if (state.input === "yes-no" || !/^[0-9]$/.test(event.digit)) return state;
      const now = values[state.active];
      if (now.length >= limit(state)) return state;
      values[state.active] = now + event.digit;
      return { ...state, values };
    }
    case "erase": {
      if (state.input === "yes-no") return { ...state, values: { choice: "" } };
      if (values[state.active]) values[state.active] = values[state.active].slice(0, -1);
      else {
        // An empty box steps back to the previous box, as children expect.
        const i = slots.indexOf(state.active);
        if (i > 0) return { ...state, active: slots[i - 1] };
      }
      return { ...state, values };
    }
    case "focus":
      return slots.includes(event.slot) && event.slot !== "choice"
        ? { ...state, active: event.slot }
        : state;
    case "choose":
      return state.input === "yes-no" && ["yes", "no"].includes(event.value)
        ? { ...state, values: { choice: event.value } }
        : state;
    default:
      return state;
  }
}

const complete = (state) => REQUIRED[state.input].every((k) => state.values[k] !== "");

// What the child entered, as plain text for the chalk desk and screen readers.
function describe(state, locale = "en") {
  const v = state.values;
  if (state.input === "yes-no") return v.choice ? WORDS[locale][v.choice] : "";
  if (state.input === "integer") return v.value;
  const fraction = v.n || v.d ? `${v.n || "?"}/${v.d || "?"}` : "";
  return [v.whole, fraction].filter(Boolean).join(" ");
}

module.exports = { SLOTS, REQUIRED, WORDS, start, reduce, complete, describe };
