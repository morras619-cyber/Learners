// G5.1 pictures for the D1 review player: the approved G4.1 base-ten blocks and the G4.2 number
// line, laid out for one D1 picture model inside one box on the chalkboard. Pure functions (no
// React), so the tests check every D1 picture in every G2 view without a browser.
//
// prepare.sh copies the two G4 modules next to this file and points the requires at them.
const BT = require("../../docs/design/intelligent-teaching/manipulatives/base-ten.cjs");
const NL = require("../../docs/design/intelligent-teaching/number-lines/number-line.cjs");

const CHALK = "#fff9df";
const LABEL_H = 30; // room under the rods for "10", "20" ...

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
  const mirror = (it) => (onesFirst ? { ...it, x: 2 * box.x + box.w - it.x - it.w, hit: it.hit && { ...it.hit, x: 2 * box.x + box.w - it.hit.x - it.hit.w } } : it);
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
  const groups = L.groups.map(mirror);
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
    for (const h of [160, 150, 140])
      for (const column of [true, false]) {
        const w = column ? Math.min(360, room.w - 16) : Math.min(360, (room.w - 12 * (n - 1)) / n - 16);
        const tall = column ? n * (h + 16) + 12 * (n - 1) : h + 16;
        if (tall > room.h || w < 120) continue;
        for (const f of [14, 13, 12, 11])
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
const digitsHeight = (size, sum) => size * 1.05 + 5 + 4 + (sum ? size * 0.5 * 1.3 + 2 : 0);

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

function boardLayout(inner, { kind, options = [], model } = {}) {
  const compact = inner.h < 320;
  // The number pad's keys drop to 48 px tall (the child minimum) when the board is short.
  const padCompact = inner.h < 520;
  const top = 48; // the back button: 48 px, the child minimum
  const lineAnswers = kind === "ask" && options.some((o) => o.kind === "line");
  // Number-line answers need the board's full width, so they always go below the picture.
  const row = inner.w > inner.h * 1.15 && !lineAnswers;
  const pad = kind === "type" ? padSize(padCompact, row) : null;
  const footW = row ? Math.max(Math.round(inner.w * 0.46), pad ? pad.w + 8 : 0) : inner.w;
  const avail = inner.h - top;
  const digitSize = digitSizeFor(inner.h);
  const onTop = model && model.digits && model.kind !== "digits";
  const dh = onTop ? digitsHeight(digitSize, model.sum) : 0;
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

module.exports = {
  still,
  teacherPose,
  LEAF_W,
  padSize,
  answerSize,
  boardLayout,
  digitSizeFor,
  lineFont,
  lineWords, CHALK, LABEL_H, blockStates, blockLayout, cubeSvg, lineScene, lineProgress, NL, BT };
