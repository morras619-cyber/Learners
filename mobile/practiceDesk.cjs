const { chalkExpression } = require("./chalkExpression.cjs");
// Token indices are local to this prompt. Keep punctuation and spacing verbatim,
// including decimal commas and the narrow spaces used in South African numbers.
function tokens(prompt) {
  return (
    prompt.match(
      /\d+(?:[\u00a0\u202f]\d{3})*(?:[.,:/]\d+)*|[\p{L}\p{M}]+(?:['’-][\p{L}\p{M}]+)*|\s+|./gu,
    ) || []
  );
}

// Use only the visible prompt and released hint. Never inspect answer options,
// marking data or passages. Prefer no emphasis to guessing an answer.
const quantities = new Set(
  (
    "each every altogether total left remaining equally shared together difference more less fewer double half equivalent equal longest shortest perimeter area " +
    "elke elk altesaam totaal oor oorbly ewe gelykop saam verskil meer minder dubbel helfte gelykwaardig gelykwaardige gelyke langste kortste omtrek oppervlakte"
  ).split(" "),
);
const directions = new Set(
  (
    "why when where who how which explain describe compare identify choose select order arrange match complete find calculate write first last before after except not false true main meaning " +
    "waarom hoekom wanneer waar wie hoe watter hoeveel verduidelik beskryf vergelyk identifiseer kies rangskik pas voltooi vind bereken skryf eerste laaste voor ná behalwe nie onwaar waar hoofgedagte betekenis"
  ).split(" "),
);
const stop = new Set(
  "this that these those then than they their with from your which what words word sentence answer read look question text passage about into have will does daar hierdie hulle woorde woord vraag lees kyk antwoord teks sin moet deur".split(
    " ",
  ),
);
function clues(parts, hint, maths) {
  const result = new Set();
  if (!hint) return result;
  const vocabulary = new Set(typeof hint === "string" ? tokens(hint.toLowerCase()) : []);
  const actions = [];
  parts.forEach((part, i) => {
    const term = part.toLowerCase();
    if (directions.has(term)) actions.push(i);
    if (maths && (/^\d/.test(term) || quantities.has(term))) result.add(i);
    else if (term.length >= 4 && !stop.has(term) && vocabulary.has(term) && /\p{L}/u.test(term))
      result.add(i);
  });
  if (!result.size || !maths) for (const i of actions.slice(0, 2)) result.add(i);
  return result;
}

// Keep the generated line separate from handwritten working. Directly editing
// that line turns it into ordinary working so later taps cannot overwrite it.
function move(state, next) {
  const { history, ...previous } = state;
  if (next === null) {
    if (!history.length) return state;
    return { ...history.at(-1), history: history.slice(0, -1) };
  }
  let updated;
  if (typeof next === "string") {
    const value = next.slice(0, 360);
    if (value === state.value) return state;
    updated = { ...previous, value };
    if (state.auto && !value.startsWith(state.auto)) updated.auto = "";
    if (!value && state.marks) updated.marks = [];
  } else {
    const { index, prompt, maths } = next;
    const marks =
      index === null
        ? []
        : state.marks.includes(index)
          ? state.marks.filter((i) => i !== index)
          : [...state.marks, index];
    const auto = maths ? chalkExpression(tokens(prompt), marks) : "";
    const notes = state.value.slice(state.auto.length);
    const value = state.auto
      ? auto
        ? auto + notes
        : notes.replace(/^\n/, "")
      : [auto, notes].filter(Boolean).join("\n");
    // Never truncate existing work to fit a newly marked quantity.
    updated = value.length > 360 ? { ...previous, marks } : { value, auto, marks };
  }
  return { ...updated, history: [...history.slice(-49), previous] };
}
// Older mobile practice responses omit activity. The server must still give
// explicit permission. Reject unknown assessment types even if misconfigured.
function allowsPracticeHelp(view) {
  return (
    view?.noHints === false &&
    (view.activity === undefined || ["round", "quick", "puzzle"].includes(view.activity)) &&
    (view.kind === undefined || view.kind === "practice")
  );
}
// A resumed round can come directly from Carry on. Use its subject code even
// when there is no selected subject. Conflicting metadata never enables the desk.
function allowsPracticeTools(view, entrySubject) {
  if (!allowsPracticeHelp(view)) return false;
  const codes = [view.topic?.subject?.code, entrySubject].filter((code) => code != null);
  return codes.length > 0 && codes.every((code) => code === "MATH");
}
module.exports = { tokens, clues, move, allowsPracticeHelp, allowsPracticeTools };
