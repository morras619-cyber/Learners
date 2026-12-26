// G5.1 pictures for the D1 review player: the approved G4.1 base-ten blocks and the G4.2 number
// line, laid out for one D1 picture model inside one box on the chalkboard. Pure functions (no
// React), so the tests check every D1 picture in every G2 view without a browser.
//
// prepare.sh copies the two G4 modules next to this file and points the requires at them.
const BT = require("../../docs/design/intelligent-teaching/manipulatives/base-ten.cjs");
const NL = require("../../docs/design/intelligent-teaching/number-lines/number-line.cjs");

const CHALK = "#fff9df";
const LABEL_H = 30; // room under the rods for "10", "20" ...
const LABEL_TEXT_H = 22; // the numbers under the rods (18 px text)

/** The counts a blocks picture passes through in one scene: the picture itself, the ten loose
 * blocks before a "bundle" slides them into a rod, and every step of making tens. All of them
 * share one cube size, so nothing grows or shrinks while the child watches. */
function blockStates(m, makeTens = false) {
  const out = [{ tens: m.tens, loose: m.loose }];
  if (m.anim === "bundle" && m.tens > 0) out.push({ tens: m.tens - 1, loose: m.loose + 10 });
  if (makeTens) for (let t = 1; t * 10 <= m.loose; t++) out.push({ tens: m.tens + t, loose: m.loose - 10 * t });
  return out;
}

/**
 * Where each block is, for one count, at a scale shared by `states`. Block i sits in rod
 * floor(i / 10) while i < tens * 10, otherwise it is loose block i - tens * 10, so a ten that is
 * made keeps its own blocks: they slide from the pile into the rod (G4.1 rule: grouped units are
 * retired into one rod; the value never changes). Returns null if the blocks cannot be shown
 * with cubes of at least G4.1's smallest size. `interactive` keeps G4.1's 44 px tap areas
 * around every block (touch-counting); otherwise blocks sit closer and can be larger.
 */
function blockLayout(m, box, { states, labels = true, onesFirst = m.onesFirst, maxScale = 1.6, interactive = false } = {}) {
  const all = states ?? [{ tens: m.tens, loose: m.loose }];
  const labelH = labels ? LABEL_H : 0;
  // Only touch-counting taps block by block; other pictures are looked at, or tapped as a whole.
  const fit = (c, k) => BT.arrange({ tens: c.tens, ones: c.loose }, box, { labelH, maxScale: k, interactive });
  let scale = maxScale;
  for (const c of all) {
    const L = fit(c, maxScale);
    if (!L) return null;
    scale = Math.min(scale, L.scale);
  }
  const L = fit({ tens: m.tens, loose: m.loose }, scale);
  if (!L) return null;
  const s = L.scale;
  // G5.1A: G4.1's arrange() keeps the label row above each band, but the player writes "10 20 30"
  // under the rods, so the drawing moves up into that row. Otherwise, in a short picture box (a
  // phone held sideways, with digits above), the labels run off the bottom of the board.
  const up = (it) => ({ ...it, y: it.y - labelH, ...(it.hit && { hit: { ...it.hit, y: it.hit.y - labelH } }), ...(it.labelY != null && { labelY: it.labelY - labelH }) });
  const flip = (it) => (onesFirst ? { ...it, x: 2 * box.x + box.w - it.x - it.w, hit: it.hit && { ...it.hit, x: 2 * box.x + box.w - it.hit.x - it.hit.w } } : it);
  const mirror = (it) => flip(up(it));
  const items = L.items.map(mirror);
  const rods = items.filter((it) => it.kind === "rod");
  const units = items.filter((it) => it.kind === "unit");
  const cubes = [];
  rods.forEach((r, k) => {
    for (let row = 0; row < 10; row++) cubes.push({ i: k * 10 + row, x: r.x, y: r.y + row * BT.U * s, rod: k, row });
  });
  units.forEach((u, j) => cubes.push({ i: m.tens * 10 + j, x: u.x, y: u.y, loose: j, hit: interactive ? u.hit : undefined }));
  cubes.sort((a, b) => a.i - b.i);
  // Back to front, as G4.1 draws them: lower rows first, so each cube's face covers the depth
  // faces of the cube below it.
  const order = cubes
    .map((c) => c.i)
    .sort((a, b) => cubes[b].y - cubes[a].y || cubes[a].x - cubes[b].x);
  // Founder, 21 December 2026: pictures centred on the board. G4.1's arrange() keeps a slot for
  // every place shown (an empty Ones slot beside four tens, say) and starts at the top of the
  // box, so the drawing can sit left of centre or high up. Centre what is actually drawn: the
  // cubes, the numbers under the rods and any tap areas, inside the picture box.
  const boxPx = (BT.U + BT.D.x) * s;
  const xs = [];
  const ys = [];
  for (const c of cubes) {
    xs.push(c.x, c.x + boxPx);
    ys.push(c.y, c.y + boxPx);
    if (c.hit) xs.push(c.hit.x, c.hit.x + c.hit.w), ys.push(c.hit.y, c.hit.y + c.hit.h);
  }
  if (labels) for (const r of rods) ys.push(r.y + r.h + 4 + LABEL_TEXT_H);
  const dx = xs.length ? box.x + (box.w - (Math.max(...xs) - Math.min(...xs))) / 2 - Math.min(...xs) : 0;
  const dy = ys.length ? box.y + (box.h - (Math.max(...ys) - Math.min(...ys))) / 2 - Math.min(...ys) : 0;
  const move = (it) => ({
    ...it,
    x: it.x + dx,
    y: it.y + dy,
    ...(it.hit && { hit: { ...it.hit, x: it.hit.x + dx, y: it.hit.y + dy } }),
    ...(it.labelY != null && { labelY: it.labelY + dy }),
    ...(it.centre != null && { centre: it.centre + dx }),
    ...(it.slot && { slot: { ...it.slot, x: it.slot.x + dx } }),
  });
  cubes.forEach((c, k) => (cubes[k] = move(c)));
  const groups = L.groups.map(mirror).map(move);
  rods.forEach((r, k) => (rods[k] = move(r)));
  return {
    scale: s,
    cubePx: L.cubePx,
    // One cube's drawing box (33 x 33 lu) in px, and the G4.1 master's 10 lu margin.
    box: (BT.U + BT.D.x) * s,
    margin: 10 * s,
    cubes,
    order,
    rods: rods.map((r, k) => ({ ...r, k, labelY: r.y + r.h + 4, value: (k + 1) * 10 })),
    groups,
  };
}

/** The G4.1 master SVG for one cube: turquoise while loose, gold once it is part of a ten. */
const cubeSvg = (inRod) => BT.master("unit", "neutral", inRod ? "ten" : "one");

/**
 * A D1 number-line picture (end, big jumps of ten, small jumps of one) as a G4.2 scene. The
 * jumps run from 0; `progress` says how far each one has got (0 to 1); `light` lights the
 * stretch it names. Returns the G4.2 compose() result with a complete SVG.
 */
function lineScene(m, box, { fontPx = 18, progress } = {}) {
  const sizes = [...Array(m.big).fill(10), ...Array(m.small).fill(1)];
  const tens = m.big * 10;
  const highlight =
    m.light === "tens" && m.big ? [0, tens] : m.light === "ones" && m.small ? [tens, tens + m.small] : m.light === "both" && sizes.length ? [0, tens + m.small] : undefined;
  const spec = { min: 0, max: m.end, start: 0, jumps: sizes, progress: progress ?? sizes.map(() => 1), highlight, labelEvery: 10 };
  if (!sizes.length) spec.dot = 0;
  const r = NL.compose(spec, box, { fontPx });
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${box.x + box.w}" height="${box.y + box.h}" viewBox="0 0 ${box.x + box.w} ${box.y + box.h}" font-family="Fredoka_600SemiBold">` +
    r.svg +
    `</svg>`;
  return { ...r, svg };
}

/** How far each jump has got when `step` jumps of the counting plan have been counted: the last
 * one counted is `flight` (0 to 1) of the way, so it can be seen travelling along its arc. Mode
 * "on" counts the small jumps after every big one; other modes count the big jumps. */
function lineProgress(m, plan, step, flight = 1) {
  const n = m.big + m.small;
  if (!plan) return Array(n).fill(1);
  const done = plan.mode === "on" ? m.big + step : step;
  return Array.from({ length: n }, (_, k) => (k < done - 1 ? 1 : k === done - 1 ? flight : 0));
}

/** Label size for a number line this wide (px): larger boards get larger numbers. */
const lineFont = (w) => (w < 340 ? 16 : w < 500 ? 18 : 22);

/** What a screen reader says for a D1 number line: the line and the jumps on it, never where
 * they land (that can be the answer). */
function lineWords(m, locale = "en") {
  const af = locale === "af";
  const parts = [af ? `Getallelyn van 0 tot ${m.end}.` : `Number line from 0 to ${m.end}.`];
  if (m.big) parts.push(af ? `${m.big} ${m.big === 1 ? "sprong" : "spronge"} van 10.` : `${m.big} ${m.big === 1 ? "jump" : "jumps"} of 10.`);
  if (m.small) parts.push(af ? `${m.small} ${m.small === 1 ? "sprong" : "spronge"} van 1.` : `${m.small} ${m.small === 1 ? "jump" : "jumps"} of 1.`);
  return parts.join(" ");
}

/** The picture as authored, with nothing lit, counted, moving or summed (the later questions).
 * Digits stay: a meaning question names its number ("the 3 in 38"), so the board may show it. */
const still = (m) => {
  if (!m || typeof m !== "object") return m;
  const { light, count, anim, sum, ...rest } = m;
  return rest;
};

/** The teacher's pose: only from the authored frame (the scene's own pose, or the lesson's fixed
 * pose for a right answer, help or the explanation). The later questions always get none (the
 * neutral portrait), whatever happens, so the teacher can never hint at an answer. */
function teacherPose(mode, stMode, scenePose, responsePoses) {
  if (mode === "later") return null;
  const RP = responsePoses ?? {};
  if (stMode === "right") return RP.right ?? null;
  if (stMode === "help") return RP.help ?? null;
  if (stMode === "reveal") return RP.reveal ?? null;
  return scenePose ?? null;
}

/** Room kept clear at the right of the board's top row: the frame's leaf reaches about 80 px into
 * the board there (G2 mission frame), so the progress bar stops before it. */
const LEAF_W = 84;

/** Answer cards: side by side or one above the other, whichever gives the bigger cards, never
 * below 48 px. Every card in a question has the same size. Number-line cards must hold a whole
 * G4.2 line (with its magnified part) without problems: the largest card and label size that
 * does is chosen, and `fontPx` says which. */
function answerSize(options, room) {
  const n = options.length;
  const lines = options.filter((o) => o.kind === "line");
  if (lines.length) {
    const fits = (w, h, f) => lines.every((o) => lineScene(o, { x: 0, y: 0, w, h }, { fontPx: f }).problems.length === 0);
    let best = null;
    for (const h of [180, 160, 150, 140])
      for (const column of [true, false]) {
        const w = column ? Math.min(360, room.w - 16) : Math.min(360, (room.w - 12 * (n - 1)) / n - 16);
        const tall = column ? n * (h + 16) + 12 * (n - 1) : h + 16;
        if (tall > room.h || w < 120) continue;
        // G5.1A (founder): numbers as large as the card allows, up to 18 px; the line itself
        // stays to scale (G4.2 never stretches part of a line).
        for (const f of [18, 17, 16, 15, 14, 13, 12, 11])
          if (fits(w, h, f)) {
            if (!best || f > best.fontPx || (f === best.fontPx && w * h > best.w * best.h)) best = { w, h, column, fontPx: f };
            break;
          }
      }
    return best ?? { w: Math.min(360, room.w - 16), h: 140, column: true, fontPx: 11, tooSmall: true };
  }
  const tall = options.some((o) => o.kind === "blocks" && o.tens > 0);
  const want = tall ? 150 : 84;
  const side = { w: Math.min(150, (room.w - 12 * (n - 1)) / n - 16), h: Math.min(want, room.h - 16), column: false };
  const stacked = { w: Math.min(220, room.w - 16), h: Math.min(want, (room.h - 12 * (n - 1)) / n - 16), column: true };
  const pickSide = !room.column || Math.min(side.w, side.h) >= Math.min(stacked.w, stacked.h);
  return pickSide ? side : stacked;
}

/** Digits written above a picture (ChalkDigits): their size and the height they take. */
const digitSizeFor = (innerH) => Math.round(Math.min(72, Math.max(44, innerH * 0.13)));
// G5.1A: +4 for the dashed outline when the digits can be tapped.
// The sum ("= 40 + 6") sits beside the digits, so it adds no height.
const digitsHeight = (size) => size * 1.05 + 5 + 4 + 4;

/**
 * How the chalkboard is shared for one screen: a top row (back, progress), the picture, and the
 * answers, number pad or arrow. Side by side when the board is wide (phones held sideways),
 * otherwise picture above. `picture` is the box the picture is drawn in, below any digits.
 */
/**
 * The number pad's size. Tall boards: 3 columns x 4 rows of 64 x 52 keys. Short boards (phones):
 * 4 columns x 3 rows of 48 px tall keys, 64 wide, or 48 wide when the pad shares the board side by
 * side. 48 px is the child minimum. Includes the typed box above the keys.
 */
function padSize(padCompact, row) {
  if (!padCompact) return { keyW: 64, keyH: 52, cols: 3, gap: 8, w: 3 * 64 + 2 * 8, h: 60 + 8 + 4 * 52 + 3 * 8 };
  const keyW = row ? 48 : 64;
  return { keyW, keyH: 48, cols: 4, gap: 6, w: 4 * keyW + 3 * 6, h: 50 + 6 + 3 * 48 + 2 * 6 };
}

/** Width of the side column of round buttons (64 px arrow, 60 px build keys) on a wide board. */
const BUTTON_COLUMN_W = 84;

function boardLayout(inner, { kind, options = [], model } = {}) {
  const compact = inner.h < 320;
  // The number pad's keys drop to 48 px tall (the child minimum) when the board is short.
  const padCompact = inner.h < 520;
  const top = 48; // the back button: 48 px, the child minimum
  const lineAnswers = kind === "ask" && options.some((o) => o.kind === "line");
  // Number-line answers need the board's full width, so they always go below the picture.
  const row = inner.w > inner.h * 1.15 && !lineAnswers;
  const pad = kind === "type" ? padSize(padCompact, row) : null;
  // A1 (founder: "more centered"): with no answers or number pad, the side column holds only
  // round buttons stacked one above the other, so it is narrow and the picture gets the board.
  const footW = !row ? inner.w : kind === "other" ? BUTTON_COLUMN_W : Math.max(Math.round(inner.w * 0.46), pad ? pad.w + 8 : 0);
  const avail = inner.h - top;
  const digitSize = digitSizeFor(inner.h);
  const onTop = model && model.digits && model.kind !== "digits";
  const dh = onTop ? digitsHeight(digitSize) : 0;
  // The least a picture needs: a number alone needs its digits; anything else a fair share.
  const pictureNeed = model && model.kind === "digits" ? digitsHeight(digitSize) + 8 : dh + avail * 0.4;
  let footH = 84;
  let room = null;
  if (kind === "ask") {
    room = { w: footW, h: row ? avail : Math.min(avail - pictureNeed - 8, 360), column: row };
    const a = answerSize(options, room);
    const n = options.length;
    footH = row ? avail : (a.column ? n * (a.h + 16) + 12 * (n - 1) : a.h + 16) + 8;
  } else if (kind === "type") footH = pad.h + 4;
  if (row) footH = avail;
  const pic = row ? { w: inner.w - footW - 8, h: avail } : { w: inner.w, h: avail - footH - 8 };
  return { top, row, compact, padCompact, pad, footW, footH, room, digitSize, picture: { x: 0, y: 0, w: pic.w, h: pic.h - dh } };
}

// ---- G5.1A ---------------------------------------------------------------------------------

/** A number from a text (FNV-1a), for a seed. */
function hash(text) {
  let h = 2166136261;
  for (const ch of String(text)) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

/**
 * The order to show n answer cards in (founder-approved G5.1A): shuffled by a seed made from the
 * attempt and the question, so the right card is not always in the same place, yet the order
 * never changes within one attempt (going back, replaying or a re-render show the same order).
 * order[k] is the authored option shown in place k. The player records the order shown and maps
 * a tap back to the authored option, so marking is unchanged.
 */
/** The authored option a tap on place `place` chooses, when the cards are shown in `order`
 * (G5.1A). The player marks this option exactly as before, so shuffling never changes marking. */
const optionAt = (order, place) => (order ? order[place] : place);

function shuffleOrder(n, seed) {
  let x = hash(seed) || 1;
  const rand = () => {
    // xorshift32
    x ^= x << 13;
    x >>>= 0;
    x ^= x >>> 17;
    x ^= x << 5;
    x >>>= 0;
    return x / 4294967296;
  };
  const order = Array.from({ length: n }, (_, k) => k);
  for (let k = n - 1; k > 0; k--) {
    const j = Math.floor(rand() * (k + 1));
    [order[k], order[j]] = [order[j], order[k]];
  }
  return order;
}

/** Which part of the learning a screen belongs to, shown as a small sign on the board so the
 * three feel different (G5.1A): Wraggies shows, we do it together, your turn, on your own. */
const PHASE_SIGNS = {
  show: { icon: "eye-outline", en: "I show you", af: "Ek wys jou" },
  together: { icon: "people-outline", en: "Together", af: "Saam" },
  try: { icon: "star-outline", en: "Your turn", af: "Jou beurt" },
  alone: { icon: "person-outline", en: "On your own", af: "Op jou eie" },
};
const phaseSign = (mode, phase) => PHASE_SIGNS[mode === "later" ? "alone" : phase] ?? null;
/** The sign's width on a board this wide (px): with its word where the progress bar still keeps
 * 120 px, otherwise the icon alone (its words are still read out by a screen reader). */
const SIGN_GAP = 6;
function signSize(innerW, top = 48) {
  const free = innerW - top - Math.max(top, LEAF_W) - 2 * SIGN_GAP;
  return free - 140 >= 120 ? { w: 140, words: true } : { w: 40, words: false };
}

/** Building a number (G5.1A "build"): what the picture holds, as tens and ones. */
const parts = (m) => (m.kind === "line" ? { tens: m.big, ones: m.small } : { tens: m.tens, ones: m.loose });
const withParts = (m, tens, ones) => (m.kind === "line" ? { ...m, big: tens, small: ones } : { ...m, tens, loose: ones });
/** The largest a built picture may show: 50 (D1 range) or the end of its line; at most 9 ones,
 * so each place shows its own digit. */
const buildMax = (m) => (m.kind === "line" ? m.end : 50);

/** The picture after one building step: "ten" or "one" adds, "lessTen" or "lessOne" takes away.
 * A step that would go past the limits leaves the picture as it is (returns null). */
function buildStep(m, step) {
  const { tens, ones } = parts(m);
  const next = {
    ten: [tens + 1, ones],
    one: [tens, ones + 1],
    lessTen: [tens - 1, ones],
    lessOne: [tens, ones - 1],
  }[step];
  if (!next) return null;
  const [t, o] = next;
  if (t < 0 || o < 0 || o > 9 || t * 10 + o > buildMax(m)) return null;
  return withParts(m, t, o);
}

/** The one step Wraggies takes when the child asks for help: towards the number, a ten first. */
function buildHelpStep(m, target) {
  const { tens, ones } = parts(m);
  const T = Math.floor(target / 10);
  const O = target % 10;
  if (tens > T) return "lessTen";
  if (tens < T) return "ten";
  if (ones > O) return "lessOne";
  if (ones < O) return "one";
  return null;
}

/** The counts a built picture can pass through, so the cubes keep one size while it grows. */
const buildStates = (target) => [{ tens: Math.min(5, Math.floor(target / 10) + 1), loose: 9 }];

module.exports = {
  shuffleOrder,
  optionAt,
  phaseSign,
  PHASE_SIGNS,
  signSize,
  SIGN_GAP,
  buildStep,
  buildHelpStep,
  buildStates,
  parts,
  still,
  teacherPose,
  LEAF_W,
  padSize,
  answerSize,
  boardLayout,
  digitSizeFor,
  lineFont,
  lineWords, CHALK, LABEL_H, blockStates, blockLayout, cubeSvg, lineScene, lineProgress, NL, BT };
