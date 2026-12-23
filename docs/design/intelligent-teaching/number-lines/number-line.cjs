// G4.2 Wraggies number lines: one pure module for to-scale number lines, tick marks and labels,
// jumps and their animation, magnified views, highlighting, counting and learner placement.
// Design-standard tooling only (like ../manipulatives/base-ten.cjs): nothing in the app imports it
// yet. Nothing here knows about any one lesson: every value comes from the caller.
//
// Exactness. Every value is held as a whole number of grid steps (1 / den of one). With the
// default den of 1000, whole numbers, tenths and hundredths are exact, so 0,1 + 0,2 lands on
// exactly the same point as 0,3. Fractions use their own den (for example 12 for halves, thirds,
// quarters and sixths) and are passed as { n, d }. A value that is not on the grid is refused,
// never rounded.

/** Default grid: thousandths of one. */
const DEN = 1000;
/** Smallest gap between neighbouring tick marks, in screen px. */
const MIN_TICK_GAP = 6;
/** A jump narrower than this cannot be seen or counted: the line needs a magnified view. */
const MIN_JUMP_PX = 14;
/** Tap areas (same rule as G4.1): 48 px when there is room, never below 44 px. */
const MIN_TARGET = 44;
const CHILD_TARGET = 48;
/** Below this gap between allowed values even slide-and-snap is too fine: place on a magnified
 * line instead. */
const MIN_SLIDE_GAP = 8;
/** Label width estimate: characters x font px x this (Fredoka SemiBold digits and signs). */
const CHAR = 0.58;

/** Colours. Jumps and counted marks use the G4.1 place-value materials, so a jump of ten is the
 * gold of a tens rod and a jump of one the turquoise of a unit cube. Colour is never the only
 * cue: every finished jump also carries its size ("+10") in chalk, and an arrowhead shows its
 * direction. */
const COLOURS = {
  chalk: "#fff9df",
  chalkSoft: "#fff9df99",
  hundred: "#b0a6f7",
  ten: "#ffc339",
  one: "#3adad1",
  part: "#a4fff4",
  glow: "#ffe36e",
  zoom: "#e9e4ff",
};

// ---- exact values ------------------------------------------------------------------------------
/** A value as whole grid steps. Accepts a finite number or a fraction { n, d } of whole numbers
 * (d must divide den). Anything else, or anything off the grid, is refused. */
function toGrid(v, den = DEN) {
  if (!Number.isInteger(den) || den <= 0) throw new Error(`grid ${den} must be a positive whole number`);
  if (typeof v === "object" && v !== null) {
    if (!Number.isInteger(v.n) || !Number.isInteger(v.d) || v.d <= 0) throw new Error(`${v.n}/${v.d} is not a fraction of whole numbers`);
    if (den % v.d !== 0) throw new Error(`${v.n}/${v.d} is not on a grid of 1/${den}`);
    return (v.n * den) / v.d || 0;
  }
  if (typeof v !== "number" || !Number.isFinite(v)) throw new Error(`${v} is not a number`);
  const g = Math.round(v * den);
  if (Math.abs(g - v * den) > 1e-6) throw new Error(`${v} is not on a grid of 1/${den}`);
  return g || 0; // never −0
}
const fromGrid = (g, den = DEN) => g / den;

const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
/** True when g / den has a finite decimal (the reduced denominator has only 2s and 5s). */
function terminates(g, den) {
  let d = den / gcd(g || den, den);
  for (const p of [2, 5]) while (d % p === 0) d /= p;
  return d === 1;
}
const minus = (s) => s.replace("-", "−");
/** Digits of a whole number with a space between thousands (1 000, 25 000). */
const thousands = (s) => s.replace(/\B(?=(\d{3})+(?!\d))/g, " ");

/**
 * South African school notation: decimal comma (0,5), the minus sign, a space between thousands
 * (1 000), fractions as n/d and mixed numbers as 1 1/4. A value with no finite decimal (1/3) is
 * always written as a fraction, never rounded.
 */
function format(g, den = DEN, { fractions = false } = {}) {
  if (fractions || !terminates(g, den)) {
    const whole = Math.trunc(g / den);
    const rest = Math.abs(g - whole * den);
    if (rest === 0) return minus(thousands(String(whole)));
    const k = gcd(rest, den);
    const frac = `${rest / k}/${den / k}`;
    if (whole === 0) return g < 0 ? `−${frac}` : frac;
    return `${minus(thousands(String(whole)))} ${frac}`;
  }
  // Decimals: as many places as the value needs, never more.
  let places = 0;
  while (places < 6 && Math.abs(Math.round((g / den) * 10 ** places) - (g / den) * 10 ** places) > 1e-9) places++;
  const [int, dec] = Math.abs(g / den)
    .toFixed(places)
    .split(".");
  return (g < 0 ? "−" : "") + thousands(int) + (dec ? `,${dec}` : "");
}

// ---- the line ----------------------------------------------------------------------------------
/**
 * A line from min to max drawn from x0 to x0 + w at height y. Positions are linear in the grid,
 * so equal differences always have equal lengths: the scale is never stretched or squeezed.
 */
function line({ min, max, x = 0, y = 0, w, den = DEN }) {
  const gMin = toGrid(min, den);
  const gMax = toGrid(max, den);
  if (!(gMax > gMin)) throw new Error("max must be greater than min");
  if (!(w > 0) || !Number.isFinite(w)) throw new Error("the line needs a positive width");
  const px = w / (gMax - gMin); // screen px per grid step
  return {
    den,
    gMin,
    gMax,
    x0: x,
    x1: x + w,
    y,
    w,
    /** px per whole one */
    unit: px * den,
    /** Screen x of a value (number or fraction). */
    at: (v) => x + (toGrid(v, den) - gMin) * px,
    /** Screen x of a grid value. */
    atG: (g) => x + (g - gMin) * px,
    /** The grid value under a screen x (not snapped). */
    gridAt: (sx) => gMin + (sx - x) / px,
  };
}

/** Candidate tick steps in grid units, coarse to fine: powers of ten of one, within the grid. */
function stepsFor(den) {
  const out = [];
  for (let p = 6; p >= -6; p--) {
    const s = den * 10 ** p;
    if (Number.isInteger(s) && s >= 1) out.push(s);
  }
  return out;
}
const isDecimalGrid = (den) => /^10*$/.test(String(den));

/**
 * How tall each tick is (2 tallest, 1 middle, 0 short), from its VALUE, never from how many
 * steps it is from the start. On a fraction line the whole numbers are tallest and the halves
 * middle. Otherwise the tallest marks are the smallest power of ten that is at least two steps
 * (tens when counting in ones or fives, ones when counting in tenths), and the middle marks are
 * the halves of those (fives, halves).
 */
function levelOf(L, s, fractions) {
  if (fractions || !isDecimalGrid(L.den)) {
    const half = L.den / 2;
    const halves = Number.isInteger(half) && half % s === 0 && half > s;
    return (g) => (g % L.den === 0 ? 2 : halves && g % half === 0 ? 1 : 0);
  }
  const big = [...stepsFor(L.den)].reverse().find((p) => p >= 2 * s && p % s === 0);
  const mid = big && big / 2 > s && (big / 2) % s === 0 ? big / 2 : null;
  return (g) => (big && g % big === 0 ? 2 : mid && g % mid === 0 ? 1 : 0);
}

/** Label strides to try, finest first. Fraction lines put wholes before odd multiples. */
function strides(L, s, fractions) {
  if (fractions || !isDecimalGrid(L.den)) {
    const out = [];
    for (let k = 1; k * s <= L.den; k++) if (L.den % (k * s) === 0) out.push(k * s);
    for (const k of [2, 5, 10, 20, 50, 100, 200, 500, 1000]) out.push(L.den * k);
    return out.filter((v) => v % s === 0);
  }
  return [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].map((k) => s * k);
}

/**
 * Tick marks and labels. With `step` (number or fraction) the ticks are exactly that step;
 * otherwise the finest power-of-ten step whose marks stay at least MIN_TICK_GAP apart, with no
 * more than maxIntervals of them. Both ends of the line always have a mark. Labels go on the
 * finest stride whose text does not collide (never finer than `labelEvery`, when given), and on
 * both ends (a neighbour gives way to an end).
 */
function ticks(L, { step, fontPx = 16, labelGap = 10, fractions = false, minGap = MIN_TICK_GAP, maxIntervals = 50, labelEvery } = {}) {
  const pxPerG = L.w / (L.gMax - L.gMin);
  let s;
  if (step !== undefined) s = toGrid(step, L.den);
  else {
    // Never more than maxIntervals marks by default (0 to 10 shows ones, not tenths); a lesson
    // that wants every one on 0 to 100 asks for step 1.
    const candidates = stepsFor(L.den).filter((c) => (L.gMax - L.gMin) / c <= maxIntervals);
    s = candidates.filter((c) => c * pxPerG >= minGap).pop() ?? candidates[0];
  }
  if (!(s > 0)) throw new Error("tick step must be positive");
  const level = levelOf(L, s, fractions);
  const first = Math.ceil(L.gMin / s) * s;
  const list = [];
  for (let g = first; g <= L.gMax; g += s) list.push({ g, x: L.atG(g), level: level(g) });
  // The ends always have a mark, even when they are not on the step.
  if (list[0]?.g !== L.gMin) list.unshift({ g: L.gMin, x: L.x0, level: 1, end: true });
  if (list[list.length - 1].g !== L.gMax) list.push({ g: L.gMax, x: L.x1, level: 1, end: true });
  const text = (g) => format(g, L.den, { fractions });
  const widthOf = (g) => text(g).length * fontPx * CHAR;
  const fits = (gs) =>
    gs.every((g, i) => i === 0 || L.atG(g) - widthOf(g) / 2 >= L.atG(gs[i - 1]) + widthOf(gs[i - 1]) / 2 + labelGap);
  let labelled = [];
  // labelEvery (optional) is the finest label stride a lesson allows, e.g. 10 for a lesson about
  // tens: the marks stay as they are, only the labels thin out.
  const minStride = labelEvery === undefined ? 0 : toGrid(labelEvery, L.den);
  for (const stride of strides(L, s, fractions).filter((v) => v >= minStride && v % (minStride || 1) === 0)) {
    const gs = list.filter((t) => !t.end && t.g % stride === 0).map((t) => t.g);
    if (gs.length && fits(gs)) {
      labelled = gs;
      break;
    }
  }
  // Both ends are labelled; a neighbour that would collide gives way to the end.
  for (const end of [L.gMin, L.gMax]) {
    if (labelled.includes(end)) continue;
    let tryAdd = [...labelled, end].sort((a, b) => a - b);
    while (tryAdd && !fits(tryAdd)) {
      const others = tryAdd.filter((g) => g !== L.gMin && g !== L.gMax);
      if (!others.length) tryAdd = null;
      else {
        const nearest = others.reduce((a, b) => (Math.abs(b - end) < Math.abs(a - end) ? b : a));
        tryAdd = tryAdd.filter((g) => g !== nearest);
      }
    }
    if (tryAdd) labelled = tryAdd;
  }
  const labels = labelled.map((g) => ({ g, x: L.atG(g), text: text(g), w: widthOf(g) }));
  return { step: s, gap: s * pxPerG, ticks: list, labels };
}

// ---- jumps -------------------------------------------------------------------------------------
/** Which material a jump size is drawn in (by size, never by lesson). */
function materialOf(sizeG, den) {
  const a = Math.abs(sizeG);
  if (a >= 100 * den && a % (100 * den) === 0) return "hundred";
  if (a >= 10 * den && a % (10 * den) === 0) return "ten";
  if (a >= den && a % den === 0) return "one";
  return "part";
}

/**
 * A run of jumps from `start`, each of the given size (positive forward, negative back; zero is
 * refused). Each jump knows its exact from/to values and screen ends; the arc rises with its
 * width, within limits. Each knows whether its size label fits over it ("inline"), fits when
 * neighbouring labels take turns on two rows ("stagger"), or not at all ("none"); a jump that is
 * too narrow to see or to label needs a magnified view (needsZoom).
 */
function jumps(L, start, sizes, { maxH = 70, minH = 8, fractions = false, fontPx = 14 } = {}) {
  let g = toGrid(start, L.den);
  return sizes.map((size, i) => {
    const sg = toGrid(size, L.den);
    if (sg === 0) throw new Error(`jump ${i} has no size`);
    const from = g;
    const to = g + sg;
    if (from < L.gMin || to < L.gMin || from > L.gMax || to > L.gMax) throw new Error(`jump ${i} leaves the line`);
    g = to;
    const x1 = L.atG(from);
    const x2 = L.atG(to);
    const width = Math.abs(x2 - x1);
    const label = (sg > 0 ? "+" : "−") + format(Math.abs(sg), L.den, { fractions });
    const lw = label.length * fontPx * CHAR;
    const labelFit = width >= lw + 4 ? "inline" : 2 * width >= lw + 8 ? "stagger" : "none";
    const visible = width >= MIN_JUMP_PX;
    return {
      i,
      from,
      to,
      size: sg,
      x1,
      x2,
      width,
      h: Math.max(minH, Math.min(maxH, width * 0.45)),
      material: materialOf(sg, L.den),
      label,
      labelW: lw,
      labelFit,
      visible,
      needsZoom: !visible || labelFit === "none",
    };
  });
}

/**
 * Where a jump is at time t (0..1). The arc is a quadratic curve whose control point sits above
 * the middle, so the dot's x moves at a steady speed and its value is exact at both ends.
 * Returns the dot, the drawn part of the arc, and the value the dot is passing.
 */
function jumpAt(J, y, t) {
  const tt = Math.min(1, Math.max(0, t));
  const xm = (J.x1 + J.x2) / 2;
  const ym = y - 2 * J.h; // control point: the arc's top is at y - h
  const bx = (u) => (1 - u) ** 2 * J.x1 + 2 * u * (1 - u) * xm + u ** 2 * J.x2;
  const by = (u) => (1 - u) ** 2 * y + 2 * u * (1 - u) * ym + u ** 2 * y;
  // The drawn part of the arc from 0 to tt is itself a quadratic curve (de Casteljau split).
  const cx = (1 - tt) * J.x1 + tt * xm;
  const cy = (1 - tt) * y + tt * ym;
  return {
    x: bx(tt),
    y: by(tt),
    path: `M ${r(J.x1)} ${r(y)} Q ${r(cx)} ${r(cy)} ${r(bx(tt))} ${r(by(tt))}`,
    g: tt === 1 ? J.to : J.from + (J.to - J.from) * tt,
  };
}
const r = (n) => Math.round(n * 100) / 100;

/** Animation frames for reduced motion: no movement, one finished jump more per step. */
const reducedMotionFrames = (n) => Array.from({ length: n + 1 }, (_, k) => Array.from({ length: n }, (_, i) => (i < k ? 1 : 0)));

// ---- magnified view ----------------------------------------------------------------------------
/**
 * Does this line need a magnified view to show these jumps or this tick step? True when any
 * jump is too narrow to see (MIN_JUMP_PX) or to carry its label, or the requested step's marks
 * would be closer than the tick minimum.
 */
function needsMagnifier(L, js = [], step) {
  if (js.some((j) => j.needsZoom)) return true;
  if (step !== undefined) return toGrid(step, L.den) * (L.w / (L.gMax - L.gMin)) < MIN_TICK_GAP;
  return false;
}

/**
 * A second, larger line that shows exactly the part [a, b] of L, with the two guides that join
 * the part to its copy. The zoom factor is the ratio of the scales; both lines stay exact.
 */
function magnify(L, a, b, { x, y, w }) {
  const M = line({ min: { n: toGrid(a, L.den), d: L.den }, max: { n: toGrid(b, L.den), d: L.den }, x, y, w, den: L.den });
  return {
    line: M,
    range: [M.gMin, M.gMax],
    zoom: M.unit / L.unit,
    ends: [L.atG(M.gMin), L.atG(M.gMax)],
    // The part of the main line that is shown larger (drawn as a soft band on L).
    band: { x: L.atG(M.gMin), w: L.atG(M.gMax) - L.atG(M.gMin) },
  };
}

/**
 * The part to magnify for a run of jumps: round blocks (ten, then five, then two times the
 * smallest jump that needs it) that hold every such jump, chosen so each of them is wide enough
 * to see and to label on a magnified line of width `w`. When even the tightest block is not
 * enough, it is still returned and compose() reports the problem.
 */
function magnifyRange(L, js, { w = L.w } = {}) {
  const small = js.filter((j) => j.needsZoom);
  if (!small.length) return null;
  const unit = Math.min(...small.map((j) => Math.abs(j.size)));
  const lo = Math.min(...small.map((j) => Math.min(j.from, j.to)));
  const hi = Math.max(...small.map((j) => Math.max(j.from, j.to)));
  const need = Math.max(MIN_JUMP_PX, ...small.map((j) => (j.labelW + 8) / 2));
  let range;
  for (const k of [10, 5, 2, 1]) {
    const B = unit * k;
    let a = Math.floor(lo / B) * B;
    let b = Math.ceil(hi / B) * B;
    if (b === a) b = a + B;
    a = Math.max(a, L.gMin);
    b = Math.min(b, L.gMax);
    range = [fromGrid(a, L.den), fromGrid(b, L.den)];
    if ((w * unit) / (b - a) >= need) break;
  }
  return range;
}

// ---- highlighting and counting -----------------------------------------------------------------
/** A highlighted stretch of the line from a to b. */
function segment(L, a, b) {
  const x1 = L.at(a);
  const x2 = L.at(b);
  return { x: Math.min(x1, x2), w: Math.abs(x2 - x1) };
}

/** The values a count passes through, in order, from `from` (not said) to `to` in steps of
 * `step` (a positive size; the direction comes from from and to). */
function countSequence(L, from, to, step, { fractions = false } = {}) {
  const s = toGrid(step, L.den);
  if (!(s > 0)) throw new Error("count step must be positive");
  const a = toGrid(from, L.den);
  const b = toGrid(to, L.den);
  if (a === b) return [];
  if ((b - a) % s !== 0) throw new Error("the count does not land exactly on its end");
  const dir = Math.sign(b - a);
  const out = [];
  for (let g = a + dir * s; dir * (b - g) >= 0; g += dir * s) out.push({ g, x: L.atG(g), text: format(g, L.den, { fractions }) });
  return out;
}

// ---- learner placement -------------------------------------------------------------------------
/**
 * How the child marks a value on this line with a step of `step`.
 * - "tap": every allowed value has its own tap area, at least MIN_TARGET wide, side by side and
 *   never overlapping. Each area runs from above the line down over its label, so tapping the
 *   number works too. The end areas reach at most MIN_TARGET / 2 past the line.
 * - "slide": the marks are too close for separate areas, so one strip along the line takes the
 *   tap or drag and the dot snaps to the nearest allowed value; nudge() moves it one step (for
 *   the ±1 buttons beside the line).
 * - "magnify": even sliding is too fine (marks under MIN_SLIDE_GAP apart): place on a magnified
 *   line instead.
 */
function placement(L, step, { fontPx = 16, height = CHILD_TARGET } = {}) {
  const s = toGrid(step, L.den);
  if (!(s > 0)) throw new Error("placement step must be positive");
  const gap = s * (L.w / (L.gMax - L.gMin));
  const first = Math.ceil(L.gMin / s) * s;
  const values = [];
  for (let g = first; g <= L.gMax; g += s) values.push(g);
  const clamp = (g) => Math.min(values[values.length - 1], Math.max(values[0], g));
  const snap = (sx) => clamp(Math.round((L.gridAt(sx) - first) / s) * s + first);
  const nudge = (g, dir) => clamp(g + Math.sign(dir) * s);
  const top = L.y - 24;
  const h = Math.max(height, 24 + 14 + fontPx + 6);
  const half = MIN_TARGET / 2;
  if (gap >= MIN_TARGET) {
    const targets = values.map((g, i) => {
      const cx = L.atG(g);
      // Each value owns the space half way to its neighbours (half-open: [left, right)).
      const left = i === 0 ? Math.max(cx - gap / 2, L.x0 - half) : cx - gap / 2;
      const right = i === values.length - 1 ? Math.min(cx + gap / 2, L.x1 + half) : cx + gap / 2;
      return { g, hit: { x: left, y: top, w: right - left, h } };
    });
    return { mode: "tap", step: s, gap, targets, snap, nudge };
  }
  const strip = { x: L.x0 - half, y: top, w: L.w + MIN_TARGET, h };
  return { mode: gap >= MIN_SLIDE_GAP ? "slide" : "magnify", step: s, gap, strip, snap, nudge };
}

// ---- words (screen readers and read-aloud) -----------------------------------------------------
const WORDS = {
  en: { line: (a, b, s) => `Number line from ${a} to ${b}, marks every ${s}.`, on: (n) => `jump on ${n}`, back: (n) => `jump back ${n}` },
  af: { line: (a, b, s) => `Getallelyn van ${a} tot ${b}, merke elke ${s}.`, on: (n) => `spring ${n} vorentoe`, back: (n) => `spring ${n} terug` },
};
/** The line in words, for its accessibility label. */
function describe(L, T, locale = "en", { fractions = false } = {}) {
  const f = (g) => format(g, L.den, { fractions });
  return WORDS[locale].line(f(L.gMin), f(L.gMax), f(T.step));
}
/** One jump in words ("jump on 10", "spring 5 terug"). */
function jumpWords(j, den, locale = "en", { fractions = false } = {}) {
  const n = format(Math.abs(j.size), den, { fractions });
  return j.size > 0 ? WORDS[locale].on(n) : WORDS[locale].back(n);
}

// ---- drawing -----------------------------------------------------------------------------------
const ARC_STROKE = { hundred: 6, ten: 5, one: 3.5, part: 3 };
const TICK_H = [5, 8, 12];

/** SVG for one line with its ticks and labels (chalk on the G2 board). */
function drawLine(L, T, { fontPx = 16, dimBefore, glowTicks = [] } = {}) {
  let out = `<line x1="${r(L.x0)}" y1="${r(L.y)}" x2="${r(L.x1)}" y2="${r(L.y)}" stroke="${COLOURS.chalk}" stroke-width="3" stroke-linecap="round"/>`;
  for (const t of T.ticks) {
    const h = TICK_H[t.level];
    const glow = glowTicks.includes(t.g);
    out += `<line x1="${r(t.x)}" y1="${r(L.y - h)}" x2="${r(t.x)}" y2="${r(L.y + h)}" stroke="${glow ? COLOURS.glow : t.level ? COLOURS.chalk : COLOURS.chalkSoft}" stroke-width="${glow ? 3 : t.level === 2 ? 2.4 : 1.4}"/>`;
  }
  for (const l of T.labels) {
    const dim = dimBefore !== undefined && l.g < dimBefore;
    out += `<text x="${r(l.x)}" y="${r(L.y + 14 + fontPx)}" text-anchor="middle" font-size="${fontPx}" fill="${COLOURS.chalk}"${dim ? ' fill-opacity=".8"' : ""}>${l.text}</text>`;
  }
  return out;
}

/** Where each finished jump's size label goes: over the arc, or (when labels take turns) every
 * other one a row higher. Jumps whose label cannot fit get none here. */
function labelSpots(L, js, progress = js.map(() => 1), { fontPx = 14 } = {}) {
  const spots = [];
  js.forEach((J, k) => {
    if ((progress[k] ?? 0) < 1 || J.labelFit === "none") return;
    const raised = J.labelFit === "stagger" && J.i % 2 === 1;
    const y = L.y - J.h - 8 - (raised ? fontPx + 4 : 0);
    const x = (J.x1 + J.x2) / 2;
    spots.push({ j: J, x, y, raised, box: { x: x - J.labelW / 2, y: y - fontPx, w: J.labelW, h: fontPx + 4 } });
  });
  return spots;
}

/** SVG for jumps (each drawn up to its own progress, 0..1). A finished jump has an arrowhead at
 * the top of its arc pointing the way it went, and its size in chalk with a short underline in
 * the jump's colour. */
function drawJumps(L, js, progress = js.map(() => 1), { fontPx = 14, labels = true } = {}) {
  let out = "";
  js.forEach((J, k) => {
    const p = progress[k] ?? 0;
    if (p <= 0) return;
    const at = jumpAt(J, L.y, p);
    const colour = COLOURS[J.material];
    out += `<path d="${at.path}" fill="none" stroke="${colour}" stroke-width="${ARC_STROKE[J.material]}" stroke-linecap="round"/>`;
    if (p >= 1) {
      const dir = Math.sign(J.x2 - J.x1) || 1;
      const a = Math.max(4, Math.min(10, J.width * 0.3));
      const xm = (J.x1 + J.x2) / 2;
      const yt = L.y - J.h;
      out += `<path d="M ${r(xm - dir * a)} ${r(yt - a * 0.7)} L ${r(xm + dir * a * 0.2)} ${r(yt)} L ${r(xm - dir * a)} ${r(yt + a * 0.7)}" fill="none" stroke="${colour}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
  });
  if (labels)
    for (const s of labelSpots(L, js, progress, { fontPx })) {
      out += `<text x="${r(s.x)}" y="${r(s.y)}" text-anchor="middle" font-size="${fontPx}" fill="${COLOURS.chalk}">${s.j.label}</text>`;
      out += `<rect x="${r(s.box.x + s.box.w * 0.2)}" y="${r(s.y + 2)}" width="${r(s.box.w * 0.6)}" height="2.5" rx="1.2" fill="${COLOURS[s.j.material]}"/>`;
    }
  return out;
}

/** The marker dot at x on line y. */
const drawDot = (x, y, rad = 9) =>
  `<circle cx="${r(x)}" cy="${r(y)}" r="${rad}" fill="${COLOURS.glow}" stroke="#8a5a00" stroke-width="2"/>`;

/** The soft band on the main line, the two dashed guides (from below the main labels to above
 * the magnified jumps) and the magnifying glass beside the start of the magnified line. */
function drawMagnifier(Z, { fontPx = 16, zoomLabel = false } = {}) {
  const M = Z.line;
  let out = `<rect x="${r(Z.band.x)}" y="${r(Z.mainY - 9)}" width="${r(Z.band.w)}" height="18" rx="4" fill="${COLOURS.zoom}" fill-opacity=".35"/>`;
  for (const gd of Z.guides)
    out += `<line x1="${r(gd.x1)}" y1="${r(gd.y1)}" x2="${r(gd.x2)}" y2="${r(gd.y2)}" stroke="${COLOURS.zoom}" stroke-width="1.6" stroke-dasharray="5 4"/>`;
  const g = Z.glass;
  out += `<g transform="translate(${r(g.x)} ${r(g.y)})" fill="none" stroke="${COLOURS.zoom}" stroke-width="2.4" stroke-linecap="round"><circle cx="8" cy="8" r="6.5"/><line x1="13" y1="13" x2="19" y2="19"/></g>`;
  if (zoomLabel)
    out += `<text x="${r(M.x0 - 2)}" y="${r(g.y - 4)}" text-anchor="end" font-size="${Math.round(fontPx * 0.8)}" fill="${COLOURS.zoom}">×${String(r(Z.zoom)).replace(".", ",")}</text>`;
  return out;
}

// ---- a whole scene ---------------------------------------------------------------------------
// Boxes that only touch do not overlap (0,5 px allowance for rounding).
const overlaps = (a, b) => a.x < b.x + b.w - 0.5 && b.x < a.x + a.w - 0.5 && a.y < b.y + b.h - 0.5 && b.y < a.y + a.h - 0.5;
/** Does the segment from (x1, y1) to (x2, y2) pass through the rectangle? (Sampled finely.) */
function crosses(seg, box) {
  for (let k = 0; k <= 80; k++) {
    const t = k / 80;
    const px = seg.x1 + (seg.x2 - seg.x1) * t;
    const py = seg.y1 + (seg.y2 - seg.y1) * t;
    if (px > box.x && px < box.x + box.w && py > box.y && py < box.y + box.h) return true;
  }
  return false;
}

/**
 * Lay out a complete number-line scene inside a box (screen px) and draw it as SVG. Nothing here
 * is specific to one lesson: the caller supplies the range, the start, the jumps and what to show.
 *
 * spec = {
 *   min, max, den?, step?        the line (step: tick step; default automatic)
 *   start?, jumps?: [sizes]      a run of jumps from start (forward positive, back negative)
 *   progress?: [0..1 per jump]   how far each jump is drawn (animation frame); default all done
 *   dot?: value                  a marker on the line (default: where the jumps have got to)
 *   highlight?: [a, b]           a highlighted stretch of the line
 *   glow?: [values]              ticks to light up (counting)
 *   fractions?: true             label as fractions
 *   magnify?: [a, b] | false     force or forbid the magnified view (default: when needed)
 *   place?: step                 the child places a value in steps of `step` (see placement())
 * }
 * options: fontPx (label size), zoomLabel (write the factor, "×10"; off by default because
 * multiplication comes later than the number line in the Foundation Phase).
 * Returns { svg, line, ticks, jumps, magnifier, magnifiedTicks, magnifiedJumps, at, placement,
 * problems } where problems lists anything that left the box, collided, or cannot be seen or
 * labelled (empty when sound).
 */
function compose(spec, box, { fontPx = 16, zoomLabel = false } = {}) {
  const den = spec.den ?? DEN;
  const jf = Math.round(fontPx * 0.85);
  const zf = Math.round(fontPx * 0.9);
  const fractions = !!spec.fractions;
  // Room each side for the end labels and, beside the magnified line, the glass.
  const labelPad = Math.max(fontPx * 1.6, 26);
  const x = box.x + labelPad;
  const w = box.w - 2 * labelPad;
  const start = spec.start ?? spec.min;
  // First pass without a magnifier to find the jumps' widths.
  const probe = line({ min: spec.min, max: spec.max, x, y: 0, w, den });
  const probeJumps = spec.jumps ? jumps(probe, start, spec.jumps, { fractions, fontPx: jf }) : [];
  let range = spec.magnify === false ? null : (spec.magnify ?? magnifyRange(probe, probeJumps));
  if (!range && spec.step !== undefined && spec.magnify !== false && needsMagnifier(probe, [], spec.step)) {
    const g = toGrid(spec.dot ?? start, den);
    const block = toGrid(spec.step, den) * 10;
    const a = Math.max(probe.gMin, Math.floor(g / block) * block);
    range = [fromGrid(a, den), fromGrid(Math.min(probe.gMax, a + block), den)];
  }
  const zoom = !!range;
  // Vertical layout from what the scene holds: room above the main line for its arcs and one or
  // two rows of size labels, its number labels below, then (when magnified) the guides, the
  // magnified arcs and labels, the magnified line and its labels at the bottom of the box.
  const rowsOf = (js) => (js.some((j) => j.labelFit === "stagger") ? 2 : js.length ? 1 : 0);
  const mainProbe = probeJumps.filter((j) => !(zoom && j.needsZoom));
  const zMaxH = Math.min(40, box.h * 0.1);
  let y;
  let my = null;
  let zRoom = 0;
  if (zoom) {
    const Mprobe = line({ min: range[0], max: range[1], x, y: 0, w, den });
    const zProbe = probeJumps
      .filter((j) => j.needsZoom && Math.min(j.from, j.to) >= Mprobe.gMin && Math.max(j.from, j.to) <= Mprobe.gMax)
      .map((j) => jumps(Mprobe, { n: j.from, d: den }, [{ n: j.size, d: den }], { maxH: zMaxH, fractions, fontPx: jf })[0]);
    my = box.y + box.h - (14 + zf + 4);
    zRoom = zMaxH + 8 + Math.max(1, rowsOf(zProbe)) * (jf + 4);
    const free = my - zRoom - (14 + fontPx + 6) - 16 - box.y;
    const want = 70 + 8 + Math.max(1, rowsOf(mainProbe)) * (jf + 4);
    y = box.y + Math.min(want, free);
  } else y = box.y + box.h * 0.66;
  const L = line({ min: spec.min, max: spec.max, x, y, w, den });
  const T = ticks(L, { step: zoom ? undefined : spec.step, fontPx, fractions, labelEvery: spec.labelEvery });
  // Room above the line for the arcs and their label rows.
  const archRoom = y - box.y - 8 - Math.max(1, rowsOf(mainProbe)) * (jf + 4);
  const J = spec.jumps ? jumps(L, start, spec.jumps, { maxH: Math.max(10, Math.min(70, archRoom)), fractions, fontPx: jf }) : [];
  const progress = spec.progress ?? J.map(() => 1);
  // Where the run has got to: the end of the last jump that has started, exactly.
  let atG = toGrid(start, den);
  let moving = null; // the jump in flight, if any
  J.forEach((j, i) => {
    const p = progress[i] ?? 0;
    if (p >= 1) atG = j.to;
    else if (p > 0) {
      atG = jumpAt(j, y, p).g;
      moving = { j, p };
    }
  });
  const dotG = spec.dot !== undefined ? toGrid(spec.dot, den) : spec.jumps ? atG : null;
  const glow = (spec.glow ?? []).map((v) => toGrid(v, den));
  const problems = [];
  let svg = "";
  if (spec.highlight) {
    const sg = segment(L, spec.highlight[0], spec.highlight[1]);
    svg += `<rect x="${r(sg.x)}" y="${r(y - 7)}" width="${r(sg.w)}" height="14" rx="7" fill="${COLOURS.glow}" fill-opacity=".45"/>`;
  }
  // The magnified view: where it goes and what it holds.
  let Z = null;
  let ZT = null;
  let ZJ = [];
  if (zoom) {
    Z = magnify(L, range[0], range[1], { x, y: my, w });
    const M = Z.line;
    // Jumps too small on the main line are drawn only on the magnified line, each from its own
    // start (never re-chained), so a split run is still drawn where it really is.
    const within = (j) => Math.min(j.from, j.to) >= M.gMin && Math.max(j.from, j.to) <= M.gMax;
    const small = J.filter((j) => j.needsZoom);
    for (const j of small) if (!within(j)) problems.push(`jump ${j.i} needs magnifying but lies outside the magnified part`);
    ZJ = small.filter(within).map((j) => ({ ...jumps(M, { n: j.from, d: den }, [{ n: j.size, d: den }], { maxH: zMaxH, fractions, fontPx: jf })[0], i: j.i }));
    const smallStep = small.map((j) => Math.abs(j.size));
    ZT = ticks(M, { step: smallStep.length ? { n: Math.min(...smallStep), d: den } : spec.step, fontPx: zf, labelGap: 6, fractions });
    // Guides from below the main labels to above the magnified jumps and their labels.
    const yTop = y + 14 + fontPx + 6;
    const yBottom = my - zRoom - 4;
    Z.mainY = y;
    Z.guides = [
      { x1: Z.ends[0], y1: yTop, x2: M.x0, y2: yBottom },
      { x1: Z.ends[1], y1: yTop, x2: M.x1, y2: yBottom },
    ];
    Z.glass = { x: M.x0 - 24, y: my - 30, w: 20, h: 20 };
    if (yBottom - yTop < 12) problems.push("no room between the main line and the magnified view");
    svg += drawMagnifier(Z, { fontPx, zoomLabel });
  }
  const zoomed = new Set(ZJ.map((j) => j.i));
  const mainIdx = J.map((_, i) => i).filter((i) => !zoomed.has(i));
  svg += drawLine(L, T, { fontPx, glowTicks: glow });
  svg += drawJumps(
    L,
    mainIdx.map((i) => J[i]),
    mainIdx.map((i) => progress[i] ?? 0),
    { fontPx: jf },
  );
  // The dot rides the arc while a jump is in flight; otherwise it sits on the line.
  if (dotG !== null) {
    if (moving && !zoomed.has(moving.j.i) && spec.dot === undefined) {
      const at = jumpAt(moving.j, y, moving.p);
      svg += drawDot(at.x, at.y, zoom ? 7 : 9);
    } else svg += drawDot(L.atG(dotG), y, zoom ? 7 : 9);
  }
  if (Z) {
    const M = Z.line;
    svg += drawLine(M, ZT, { fontPx: zf, glowTicks: glow });
    svg += drawJumps(
      M,
      ZJ,
      ZJ.map((j) => progress[j.i] ?? 0),
      { fontPx: jf },
    );
    if (dotG !== null && dotG >= M.gMin && dotG <= M.gMax) {
      const m = moving && zoomed.has(moving.j.i) && spec.dot === undefined ? ZJ.find((z) => z.i === moving.j.i) : null;
      if (m) {
        const at = jumpAt(m, M.y, moving.p);
        svg += drawDot(at.x, at.y, 9);
      } else svg += drawDot(M.atG(dotG), M.y, 9);
    }
  }

  // Placement: on the main line if its marks are far enough apart, else on the magnified line.
  let P = null;
  if (spec.place !== undefined) {
    P = placement(L, spec.place, { fontPx });
    if (P.mode === "magnify" && Z) P = { ...placement(Z.line, spec.place, { fontPx: zf }), on: "magnified" };
    if (P.mode === "magnify") problems.push("placement marks are too close even to slide");
  }

  // ---- checks: inside the box, nothing colliding, every jump seen and labelled ----
  const inBox = (b, what) => {
    if (b.x < box.x - 0.5 || b.x + b.w > box.x + box.w + 0.5 || b.y < box.y - 0.5 || b.y + b.h > box.y + box.h + 0.5) problems.push(`${what} outside the box`);
  };
  const tickLabelBoxes = (Ln, Tn, f) => Tn.labels.map((l) => ({ what: `label ${l.text}`, box: { x: l.x - l.w / 2, y: Ln.y + 14, w: l.w, h: f + 2 } }));
  const mainLabels = tickLabelBoxes(L, T, fontPx);
  inBox({ x: L.x0, y, w: L.w, h: 0 }, "line");
  for (const b of mainLabels) inBox(b.box, b.what);
  for (const i of mainIdx) {
    const j = J[i];
    inBox({ x: Math.min(j.x1, j.x2), y: y - j.h, w: j.width, h: j.h }, `jump ${i}`);
    if (j.labelFit === "none") problems.push(`jump ${i} has no room for its label`);
  }
  const spotBoxes = labelSpots(
    L,
    mainIdx.map((i) => J[i]),
    mainIdx.map(() => 1),
    { fontPx: jf },
  ).map((s) => ({ what: `jump ${s.j.i} label`, box: s.box }));
  for (const s of spotBoxes) inBox(s.box, s.what);
  let all = [...mainLabels, ...spotBoxes];
  if (Z) {
    const M = Z.line;
    const zLabels = tickLabelBoxes(M, ZT, zf).map((b) => ({ what: `magnified ${b.what}`, box: b.box }));
    for (const b of zLabels) inBox(b.box, b.what);
    for (const j of ZJ) {
      if (!j.visible) problems.push(`magnified jump ${j.i} is still too small to see`);
      if (j.labelFit === "none") problems.push(`magnified jump ${j.i} has no room for its label`);
    }
    const zSpots = labelSpots(
      M,
      ZJ,
      ZJ.map(() => 1),
      { fontPx: jf },
    ).map((s) => ({ what: `magnified jump ${s.j.i} label`, box: s.box }));
    for (const s of zSpots) inBox(s.box, s.what);
    const glass = { what: "magnifying glass", box: Z.glass };
    inBox(glass.box, glass.what);
    all = [...all, ...zLabels, ...zSpots, glass];
    for (const gd of Z.guides) for (const b of all) if (crosses(gd, b.box)) problems.push(`a guide crosses ${b.what}`);
  }
  for (let a = 0; a < all.length; a++)
    for (let b = a + 1; b < all.length; b++) if (overlaps(all[a].box, all[b].box)) problems.push(`${all[a].what} overlaps ${all[b].what}`);
  if (P?.targets) for (const t of P.targets) inBox(t.hit, `tap area for ${format(t.g, den, { fractions })}`);
  if (P?.strip) inBox(P.strip, "placement strip");
  return { svg, line: L, ticks: T, jumps: J, magnifier: Z, magnifiedTicks: ZT, magnifiedJumps: ZJ, at: atG, placement: P, problems };
}

module.exports = {
  compose,
  DEN,
  MIN_TICK_GAP,
  MIN_JUMP_PX,
  MIN_TARGET,
  CHILD_TARGET,
  MIN_SLIDE_GAP,
  COLOURS,
  toGrid,
  fromGrid,
  format,
  line,
  ticks,
  jumps,
  jumpAt,
  reducedMotionFrames,
  materialOf,
  needsMagnifier,
  magnify,
  magnifyRange,
  segment,
  countSequence,
  placement,
  describe,
  jumpWords,
  labelSpots,
  drawLine,
  drawJumps,
  drawDot,
  drawMagnifier,
};
