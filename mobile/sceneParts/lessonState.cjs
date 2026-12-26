/**
 * What happens in a "Show me how" lesson when a child taps: no drawing here, so it can be tested on
 * its own. The server worked out everything that can be tapped and every word that is said
 * (src/lib/mobile-lesson.ts in the website); this only remembers where the child is. Nothing in it
 * is stored, sent or counted, and there is always a way on: "Show me", or a second wrong tap.
 */

/** Every picture kind this app draws. A kind that is not here is shown in the server's own words. */
const SCENE_KINDS = [
  "lines", "jumps", "ruler", "dots", "groups", "chart", "area", "areaGap", "bar", "visual", "anim",
  "sharing", "grouping", "blocks", "plates", "clock", "parts", "joined", "stars", "graph", "picto",
  "graphPiece", "drawn",
];
/** The question pictures PracticeVisual.js draws (its `nativeKinds`, tested equal). */
const VISUAL_KINDS = [
  "fractionBars", "fractionStrips", "dots", "pairs", "objects", "row", "barModel", "numberLine",
  "columns", "grid", "bars", "flow", "table", "placeValue", "roundLine", "clock", "pictograph",
  "tally", "barGraph", "shape", "angle", "circle", "transform", "lines", "bundles", "solid",
  "cuboid", "stickPattern", "pie",
];
/** Taps that have their own place in a picture. Any other tap gets a button under the picture. */
const TAP_ASKS = [
  "jump", "deal", "group", "row", "split", "colour", "takeColour", "cut", "together", "openTen",
  "openHundred", "openTenBlock", "openHundredBlock", "tieOnes", "makeTen", "makeHundred",
  "addSticks", "takeSticks", "addTens", "takeTens", "left", "right", "findDigit", "gap", "land",
  "plate", "sayPlate", "turn", "fives", "line", "side", "drawn",
];

/** What a step can point at in its picture (`mark`), all of them drawn. */
const MARKS = [
  "start", "land", "count", "far", "span", "spans", "rows", "row", "split", "all", "rest", "one", "part", "each",
  "open", "heads", "left", "names", "later", "worth", "called", "piece", "cols", "ten", "five", "sum",
];

const text = (x) => typeof x === "string";
const list = (x) => Array.isArray(x) && x.length > 0;
const optional = (x, good) => x === undefined || good(x);
/** `lines` is looked into here (`screen`), so it must be rows of words. The rest only gets drawn. */
const rows = (x) =>
  Array.isArray(x) && x.every((row) => Array.isArray(row) && row.every((t) => text(t?.text)));
const picture = (x) =>
  x === null ||
  (!!x && text(x.words) && text(x.picture?.kind) && (x.picture.kind !== "lines" || rows(x.picture.lines)));
function goodAct(a) {
  if (a === undefined) return true;
  if (!a || !text(a.say)) return false;
  if (a.kind === "tap") return list(a.frames) && a.frames.every(picture) && a.taps >= 1;
  return (
    a.kind === "pick" && picture(a.before) && list(a.options) &&
    a.options.every((o) => text(o?.text) && optional(o.reply, text)) && !!a.options[a.right]
  );
}
const goodStep = (s) =>
  !!s && text(s.say) && text(s.count) && text(s.part) && picture(s.show) && goodAct(s.act);
/** The lesson, when this app can play it; else null (then the steps in words are shown, as before). */
function playable(x) {
  const good =
    !!x && !!x.words && list(x.headings) && (x.prompt === null || text(x.prompt)) && list(x.ways) &&
    x.ways.every((way) => list(way) && way.every(goodStep));
  return good ? x : null;
}

const START = Object.freeze({ way: 0, i: 0, frame: 0, running: false, tried: [], done: [] });
const at = (state, i, way = state.way) => ({ ...state, way, i, frame: 0, tried: [], running: false });
const stepOf = (lesson, state) => lesson.ways[state.way][state.i];
/** What there is still to do at this step, or null. */
const todoOf = (lesson, state) =>
  state.done.includes(state.i) ? null : (stepOf(lesson, state).act ?? null);

function finish(state, act) {
  const over = { ...state, running: false, done: [...state.done, state.i] };
  // The next step says why: go straight on to it.
  return act?.goOn ? at(over, state.i + 1) : over;
}

/** The next state after something happened: a tap, a chosen answer, a moment passed, a button. */
function after(lesson, state, event) {
  const act = todoOf(lesson, state);
  const last = lesson.ways[state.way].length - 1;
  const tick = () => {
    const frame = state.frame + 1;
    if (frame >= act.frames.length) return finish(state, act);
    // After a few taps the child has seen how it goes: the rest follows by itself.
    return { ...state, frame, running: state.running || frame >= act.taps };
  };
  switch (event.type) {
    case "tap":
      return act?.kind === "tap" && !state.running ? tick() : state;
    case "tick":
      return act?.kind === "tap" && state.running ? tick() : state;
    case "atOnce": // a phone that asks for less movement: the finished picture
      return act ? finish(state, act) : state;
    case "choose":
      if (act?.kind !== "pick" || state.tried.includes(event.k)) return state;
      // A second wrong tap: show it, and the step explains.
      return event.k === act.right || state.tried.length > 0
        ? finish(state, act)
        : { ...state, tried: [...state.tried, event.k] };
    case "showMe":
      if (!act) return state;
      return act.kind === "tap" ? { ...state, running: true } : finish(state, act);
    case "next":
      return act || state.i >= last ? state : at(state, state.i + 1);
    case "back":
      return state.i > 0 ? at(state, state.i - 1) : state;
    case "again":
      return { ...START, way: state.way };
    case "otherWay":
      return lesson.ways.length > 1 ? { ...START, way: 1 - state.way } : state;
    default:
      return state;
  }
}

/** Everything the screen shows now. `own`: the child's own question. */
function screen(lesson, state, own) {
  const step = stepOf(lesson, state);
  const todo = todoOf(lesson, state);
  const last = state.i === lesson.ways[state.way].length - 1;
  const line = step.show?.picture.kind === "lines" ? step.show.picture.lines : [];
  const isOwn = line.length === 1 && line[0][0]?.text === own;
  const mine = lesson.yours && (last || isOwn);
  const wrong = todo?.kind === "pick" ? todo.options[state.tried[state.tried.length - 1]] : undefined;
  return {
    step,
    todo,
    last,
    mine,
    /** The board shows the child's own question itself. */
    itself: mine && (!step.show || isOwn),
    wrong: !!wrong,
    say: !todo ? step.say : wrong?.reply || todo.say,
    part: mine ? lesson.words.you : step.part,
    show: !todo ? step.show : todo.kind === "tap" ? todo.frames[state.frame] : todo.before,
    /** Buttons under the picture; they stay a moment longer, with the right one marked. */
    keys: step.act?.kind === "pick" && !step.act.spots ? step.act : null,
  };
}

// ---------- Word lessons ----------

const goodCard = (c) => text(c?.text) && text(c.reply);
/** "Use your clue": the child decides about each answer, or puts pairs together. */
const goodJudge = (a) =>
  text(a.clue) && text(a.kept) && optional(a.about, text) && list(a.items) &&
  a.items.every((x) => text(x?.text) && optional(x.emoji, text)) && text(a.end?.one) &&
  optional(a.end.none, text) && optional(a.end.many, text) &&
  (a.partners === undefined
    ? list(a.buttons) && a.buttons.every((b) => text(b?.text) && text(b.reply))
    : list(a.partners) && a.partners.every(text) && text(a.start));
const goodWordAct = (a) =>
  a?.kind === "judge"
    ? goodJudge(a)
    : ["try", "text", "order"].includes(a?.kind) && optional(a.frame, text) && list(a.cards) && a.cards.every(goodCard);
/** A word lesson this app can play, or null. */
function playableWords(x) {
  const good =
    !!x && !!x.words && text(x.prompt) && list(x.ways) &&
    x.ways.every(
      (way) =>
        list(way) &&
        way.every(
          (s) =>
            text(s?.say) && text(s.count) &&
            optional(s.show, (show) => Array.isArray(show) && show.every(text)) &&
            optional(s.emoji, text) && optional(s.clue, text) && optional(s.act, goodWordAct),
        ),
    );
  return good ? x : null;
}

const WORDS_START = Object.freeze({
  way: 0, i: 0, reply: null, found: false, now: null, tapped: [], placed: [],
  // "Use your clue": the answer in front of the child, the ones kept, and the pairs made.
  at: 0, kept: [], mine: null, pairs: [],
});
const wordsAt = (state, i, way = state.way) => ({ ...WORDS_START, way, i });

function tapCard(act, state, k) {
  const card = act.cards[k];
  if (!card || state.placed.includes(k)) return state;
  if (act.kind !== "order")
    return {
      ...state,
      now: k,
      tapped: state.tapped.includes(k) ? state.tapped : [...state.tapped, k],
      reply: card.reply,
      found: state.found || !!card.fits,
    };
  const turns = act.cards.filter((c) => c.place !== null).length;
  const next = act.cards.findIndex((c) => c.place === state.placed.length);
  // Two tiles with the same letter: either will do.
  if (next >= 0 && card.place !== null && card.text === act.cards[next].text) {
    const placed = [...state.placed, next];
    return { ...state, placed, reply: act.cards[next].reply, found: placed.length === turns };
  }
  return { ...state, reply: (card.fits && card.early) || card.reply };
}

/** Nothing here knows which answer is right: what is said follows from what the child chose. */
function decide(act, state, k) {
  const button = act.buttons[k];
  if (act.partners || !button || state.at >= act.items.length) return state;
  const kept = button.keep ? [...state.kept, state.at] : state.kept;
  const at = state.at + 1;
  const found = at === act.items.length;
  const { none, one, many } = act.end;
  const end = (kept.length === 0 ? none : kept.length === 1 ? one : many) ?? one;
  return { ...state, kept, at, found, reply: found ? end : button.reply };
}
const pairsOver = (act, pairs) => pairs.length === Math.min(act.items.length, act.partners.length);
function pair(act, state, k) {
  const { mine, pairs } = state;
  const side = mine === null ? 0 : 1;
  if (!act.partners || pairsOver(act, pairs) || pairs.some((p) => p[side] === k)) return state;
  if (mine === null)
    return act.items[k] ? { ...state, mine: k, reply: act.start, found: pairs.length > 0 } : state;
  if (act.partners[k] === undefined) return state;
  const next = [...pairs, [mine, k]];
  const reply = pairsOver(act, next) ? (act.end.many ?? act.end.one) : act.end.one;
  return { ...state, pairs: next, mine: null, reply, found: true };
}

/** A sign on a tapped card, so that colour is never the only clue (card-look.ts on the website). */
const cardSign = (card, tapped) =>
  !tapped || !card.mark ? null : card.mark === "yes" ? "✓" : "✗";
/** "The dogs ___ at the gate", for a child who listens. */
const spoken = (value = "") => value.replace(/_{2,}/g, "...");

function afterWords(lesson, state, event) {
  const steps = lesson.ways[state.way];
  switch (event.type) {
    case "card": {
      const { act } = steps[state.i];
      return act?.cards ? tapCard(act, state, event.k) : state;
    }
    case "decide":
    case "pair": {
      const { act } = steps[state.i];
      if (act?.kind !== "judge") return state;
      return event.type === "pair" ? pair(act, state, event.k) : decide(act, state, event.k);
    }
    case "next": // never locked: a child may look without trying
      return state.i < steps.length - 1 ? wordsAt(state, state.i + 1) : state;
    case "back":
      return state.i > 0 ? wordsAt(state, state.i - 1) : state;
    case "again":
      return wordsAt(state, 0);
    case "otherWay":
      return lesson.ways.length > 1 ? wordsAt(state, 0, 1 - state.way) : state;
    default:
      return state;
  }
}

/** 12345 -> "12 345", kept on one line (as formatNumber in the website). */
const num = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");

/** "2 3/4 of 8" -> ["", {whole: "2", top: "3", bottom: "4"}, " of 8"] (as FractionText on the website). */
function fractionParts(value) {
  const parts = [];
  let from = 0;
  for (const m of value.matchAll(/(\d+|□)(?:[ \u00a0](\d+)\/(\d+)|\/(\d+|□))/g)) {
    if (m.index > from) parts.push(value.slice(from, m.index));
    parts.push(
      m[2] === undefined
        ? { whole: "", top: m[1], bottom: m[4] }
        : { whole: m[1], top: m[2], bottom: m[3] },
    );
    from = m.index + m[0].length;
  }
  if (from < value.length) parts.push(value.slice(from));
  return parts;
}

module.exports = {
  SCENE_KINDS, VISUAL_KINDS, TAP_ASKS, MARKS, START, WORDS_START, playable, playableWords, after, screen,
  afterWords, pairsOver, cardSign, spoken, num, fractionParts,
};
