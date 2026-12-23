// G4.1 Wraggies base-ten manipulatives: one generator for the unit cube, the tens rod and the
// hundreds flat. Design-standard tooling only (like ../review.py): nothing in the app imports it.
//
// Every object is built from the SAME unit cube, copied path for path from the founder-approved
// G2 drawing (../source/scene.html, function toy). A rod is 1 column x 10 rows of that cube and a
// flat is 10 columns x 10 rows, laid on one 26-unit pitch, so the maths is true by construction:
// 10 cubes are exactly as tall as a rod, and 10 rods side by side are exactly a flat.

/** One cube edge in logical units at scene scale 1 (the G2 phone-portrait reference). */
const U = 26;
/** Oblique depth of every cube (the G2 top and side faces): right and up. */
const D = { x: 7, y: 6.6 };
/** Corner radius of a front face (G2). */
const R = 4.2;

/** Five stops per material, in the G2 order: highlight, middle, low, edge, top face. */
const PALETTES = {
  // G2, approved: loose blocks (ones) are turquoise, rods (tens) are gold.
  one: ["#a4fff4", "#3adad1", "#0bb2ad", "#006d70", "#d6fff6"],
  ten: ["#ffed94", "#ffc339", "#ee8d0c", "#aa5003", "#fff3ae"],
  // Founder-approved (21 December 2026) for the hundreds flat: the Wraggies lavender accent
  // (docs/design/visual-direction.md, #8B80E8) built with the same five-stop recipe.
  hundred: ["#e9e4ff", "#b0a6f7", "#8b80e8", "#463b9e", "#f3f0ff"],
};
/** The kind each object is, and the material it is drawn in by default. */
const KINDS = {
  unit: { cols: 1, rows: 1, value: 1, palette: "one" },
  rod: { cols: 1, rows: 10, value: 10, palette: "ten" },
  flat: { cols: 10, rows: 10, value: 100, palette: "hundred" },
};
const STATES = ["neutral", "highlighted", "selected", "dimmed"];

/** Size of an object of cols x rows cubes, including its depth, in logical units. The height
 * uses the 7 lu box of the G2 cube (33 x 33), not the 6.6 lu face offset: anchors().base is the
 * face bottom, 0.4 lu above the box bottom. */
const sizeOf = (cols, rows) => ({ w: U * cols + D.x, h: U * rows + D.x });

/**
 * One cube, exactly the G2 drawing. (x, y) is the top-left of the cube's 33 x 33 box; its front
 * face starts 6.6 lower. `n` numbers the cube inside its object (0 at top-left, row by row).
 */
function cube(x, y, n, col, row, [, , low, dark, top], gradient) {
  return (
    `<g data-unit="${n}" data-col="${col}" data-row="${row}" transform="translate(${x} ${y})">` +
    `<path d="M2 7L8 1Q9 0 12 0H29Q33 0 33 4V24Q33 26 31 28L26 33H3Z" fill="${dark}"/>` +
    `<path d="M2 7L8 1Q9 0 12 0H29Q31 0 32 1L25 9Z" fill="${top}"/>` +
    `<path d="M25 9L32 2V24L25 31Z" fill="${low}"/>` +
    `<rect y="6.6" width="${U}" height="${U}" rx="${R}" fill="url(#${gradient})" stroke="${dark}" stroke-width=".8"/>` +
    `<path d="M2 15V11Q2 8.5 6 8.5H21" fill="none" stroke="white" stroke-opacity=".72" stroke-width="1.6" stroke-linecap="round"/>` +
    `</g>`
  );
}

/**
 * The cubes of one object, back to front (lowest row first, left to right) so that each cube's
 * front face covers the depth faces of the cube below and to its left, as in the G2 rod.
 */
function block(cols, rows, paletteName, id) {
  const p = PALETTES[paletteName];
  const [hi, mid, low] = p;
  let out =
    `<defs><linearGradient id="${id}" x2=".28" y2="1"><stop stop-color="${hi}"/>` +
    `<stop offset=".5" stop-color="${mid}"/><stop offset="1" stop-color="${low}"/></linearGradient></defs>`;
  for (let r = rows - 1; r >= 0; r--)
    for (let c = 0; c < cols; c++) out += cube(U * c, U * r, r * cols + c, c, r, p, id);
  return out;
}

/**
 * The inner SVG of one object in one state, placed with its top-left at (x, y).
 * `palette` may override the material (e.g. ten turquoise cubes in a column before they become
 * a gold rod). `cols`/`rows` may override the shape only for an in-between storyboard frame.
 */
function object(kind, { x = 0, y = 0, state = "neutral", palette, cols, rows, label } = {}) {
  const k = KINDS[kind];
  const c = cols ?? k.cols;
  const r = rows ?? k.rows;
  const { w, h } = sizeOf(c, r);
  const paletteName = palette ?? k.palette;
  // One gradient per material, identical wherever it is defined, so ids never clash when several
  // SVGs share one page and the output is byte-for-byte reproducible.
  const id = `g4-${paletteName}`;
  const lift = state === "selected" ? -4 : 0;
  const pad = 5;
  const ring =
    state === "highlighted"
      ? // G2 ".toy.next": thin cream ring, soft gold glow, faint cream fill.
        `<rect x="${-pad}" y="${-pad}" width="${w + 2 * pad}" height="${h + 2 * pad}" rx="12" fill="#fff7ba" fill-opacity=".13" stroke="#ffcb45" stroke-opacity=".55" stroke-width="7" filter="url(#g4glow)"/>` +
        `<rect x="${-pad}" y="${-pad}" width="${w + 2 * pad}" height="${h + 2 * pad}" rx="12" fill="none" stroke="#fffbd7" stroke-width="2"/>`
      : state === "selected"
        ? // Picked up: lifted 4 units with a thicker cream ring (shape cue, not only colour).
          `<rect x="${-pad}" y="${-pad + lift}" width="${w + 2 * pad}" height="${h + 2 * pad}" rx="12" fill="#fff7ba" fill-opacity=".1" stroke="#fffbd7" stroke-width="3.5"/>`
        : "";
  const body = block(c, r, paletteName, id);
  const dim = state === "dimmed" ? ` filter="url(#g4dim)"` : "";
  return (
    `<g data-kind="${kind}" data-value="${k.value}" data-state="${state}"${label ? ` aria-label="${label}"` : ""} transform="translate(${x} ${y})">` +
    ring +
    `<g transform="translate(0 ${lift})"${dim}>${body}</g></g>`
  );
}

/** Filters shared by every scene: the G2 dimmed ("past") look and the highlight glow. */
const FILTERS =
  `<defs><filter id="g4dim"><feColorMatrix type="saturate" values=".77"/>` +
  `<feComponentTransfer><feFuncR type="linear" slope=".77"/><feFuncG type="linear" slope=".77"/><feFuncB type="linear" slope=".77"/></feComponentTransfer></filter>` +
  `<filter id="g4glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter></defs>`;

/** A transparent master: one object, one state, with room for the ring and the lift. */
function master(kind, state = "neutral", palette) {
  const k = KINDS[kind];
  const { w, h } = sizeOf(k.cols, k.rows);
  const m = 10;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w + 2 * m}" height="${h + 2 * m}" viewBox="${-m} ${-m} ${w + 2 * m} ${h + 2 * m}">` +
    FILTERS +
    object(kind, { state, palette }) +
    `</svg>`
  );
}

/** Any arrangement of objects (in logical units) as one SVG with a transparent background. */
function scene(items, width, height) {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
    FILTERS +
    items.map((it) => (it.raw ? it.raw : object(it.kind, it))).join("") +
    `</svg>`
  );
}

/**
 * Anchor points of an object in its own logical units (origin = top-left of its bounding box,
 * which is the top-left of the back depth edge). The front face of the cube at (col, row) starts
 * at (26 col, 26 row + 6.6). Renderers place, snap and point at objects through these anchors only.
 */
function anchors(kind) {
  const k = KINDS[kind];
  const { w, h } = sizeOf(k.cols, k.rows);
  const face = { x: 0, y: D.y, w: U * k.cols, h: U * k.rows };
  return {
    box: { x: 0, y: 0, w, h },
    face,
    centre: { x: face.x + face.w / 2, y: face.y + face.h / 2 },
    base: { x: face.x + face.w / 2, y: face.y + face.h },
    top: { x: face.x + face.w / 2, y: 0 },
    cube: (col, row) => ({ x: U * col + U / 2, y: D.y + U * row + U / 2 }),
  };
}


// ---- arranging a number on the board ----------------------------------------------------------
/** Smallest tap target the child may get, in screen px: the G2/Apple floor. */
const MIN_TARGET = 44;
/** The app's child minimum (CLAUDE.md); used whenever there is room. */
const CHILD_TARGET = 48;

/** How far a highlighted or selected ring reaches outside the object box, in lu (5 lu ring
 * offset plus half of the 2-3.5 lu stroke), and the selected lift. Tap areas contain both. */
const RING = 6;
const LIFT = 4;
/** Smallest cube (front face) in screen px at which a whole number is still shown (measured choice,
 * open question 228). Below this a
 * rod reads as a stripe, so the player shows one place at a time instead (arrange returns null). */
const MIN_CUBE_PX = 6;
/** Group gaps tried, widest first, before the scene is made smaller. */
const GROUP_GAPS = [16, 12, 8];

/**
 * Lay out a number as hundreds flats, tens rods and loose ones inside a board area, the way the
 * G2 board does: one group per place, left to right (hundreds, tens, ones), each object its own
 * tap target. Everything is in screen px.
 *
 * - Every place from the highest non-zero digit down to the ones gets a labelled group. A zero
 *   place keeps an empty, labelled slot (305 shows an empty Tens slot), as on a place-value chart.
 * - Ones follow one ten-frame rule: a column of up to 5, filled top to bottom, then a second
 *   column beside it (6 to 9). Tens and hundreds stand in a row and wrap when there is no room.
 * - Tap areas tile without overlapping: neighbours may touch, and an edge belongs to the area on
 *   its right or below (half-open, see hitTest), so a tap always lands on exactly one object.
 *   Every tap area also contains the object's highlight ring and selected lift.
 * - Tap areas are 48 px (the app's child minimum) whenever the number fits at 80 % of full size
 *   or more; otherwise 44 px (the G2 floor) and the scene gets smaller.
 * - One band, left to right, is preferred. When it would be much smaller (below 80 % of the
 *   two-band size), the ones, or the tens and ones, move to a second band below. A lower band
 *   never starts to the left of the group above it that it follows (ones under or right of the
 *   tens), so the left-to-right reading of the digits survives.
 * Returns null when nothing fits with cubes of at least MIN_CUBE_PX: the player must then show
 * one place at a time.
 */
function arrange({ hundreds = 0, tens = 0, ones = 0 }, area, opts = {}) {
  const maxScale = opts.maxScale ?? 1;
  const labelH = opts.labelH ?? 0;
  const minCube = opts.minCubePx ?? MIN_CUBE_PX;
  // Width of each group's label in px (the player measures its own text); a group is never
  // narrower than its label, so labels never run into each other.
  const labelW = { flat: 0, rod: 0, unit: 0, ...opts.labelW };
  const counts = { flat: hundreds, rod: tens, unit: ones };
  // G5.1: a picture the child only looks at (a demonstration, an answer card) has no tap areas,
  // so its objects need only their ring and air between them, not 44 px each. Anything the child
  // taps object by object keeps the default.
  const passes =
    opts.interactive === false
      ? [{ T: 0, kMin: minCube / U }]
      : [
          { T: Math.max(opts.target ?? CHILD_TARGET, MIN_TARGET), kMin: maxScale * 0.8 },
          { T: MIN_TARGET, kMin: minCube / U },
        ];
  for (const { T, kMin } of passes) {
    const one = search(counts, area, T, kMin, maxScale, labelH, BANDINGS.slice(0, 1), labelW);
    const any = search(counts, area, T, kMin, maxScale, labelH, BANDINGS, labelW);
    const pick = one && (!any || one.scale >= 0.8 * any.scale - 1e-9) ? one : any;
    if (pick && pick.cubePx >= minCube - 1e-9) return pick;
  }
  return null;
}

/** The largest scale (in steps of 0.01) at which one of the bandings fits. */
function search(counts, area, T, kMin, kMax, labelH, bandings, labelW) {
  for (let i = Math.round(kMax * 100); i >= Math.ceil(kMin * 100 - 1e-9); i--) {
    const k = i / 100;
    for (const gap of GROUP_GAPS)
      for (const banding of bandings) {
        const out = tryBands(banding, counts, area, k, T, gap, labelH, labelW);
        if (out) return out;
      }
  }
  return null;
}

// How the place groups may share the board: all in one band (left to right), or two bands.
const BANDINGS = [
  [["flat", "rod", "unit"]],
  [["flat", "rod"], ["unit"]],
  [["flat"], ["rod", "unit"]],
];
const ORDER = ["flat", "rod", "unit"];

const px = (v) => Math.round(v * 100) / 100;

function tryBands(banding, n, area, k, T, groupGap, labelH, labelW = {}) {
  const maxRows = { flat: Infinity, rod: Infinity, unit: 5 };
  // Places shown: from the highest non-zero one down to the ones (0 shows an empty Ones slot).
  const top = ORDER.findIndex((kind) => n[kind] > 0);
  const shown = ORDER.slice(top < 0 ? 2 : top);
  const cell = (kind) => {
    const { cols, rows } = KINDS[kind];
    const b = sizeOf(cols, rows);
    const side = Math.max(4, RING * k); // ring reach (and at least 4 px of air)
    return {
      w: b.w * k,
      h: b.h * k,
      tw: Math.max(b.w * k + 2 * side, T),
      th: Math.max(b.h * k + 2 * side + LIFT * k, T),
      side,
    };
  };
  const bands = banding.map((kinds) => kinds.filter((kind) => shown.includes(kind))).filter((kinds) => kinds.length);
  if (banding.length > 1 && bands.length < 2) return null;
  const minH = (kinds) => labelH + Math.max(...kinds.map((kind) => (n[kind] ? cell(kind).th : Math.max(T, cell(kind).tw))));
  let y0 = area.y;
  let left = area.h;
  const groups = [];
  const items = [];
  for (let bi = 0; bi < bands.length; bi++) {
    const rest = bands.slice(bi + 1).reduce((s, kinds) => s + minH(kinds) + groupGap, 0);
    const bandH = left - rest - labelH;
    const placed = [];
    for (const kind of bands[bi]) {
      const c = cell(kind);
      if (!n[kind]) {
        // An empty place: a labelled slot one tap area wide, with nothing to tap.
        const slot = Math.max(T, c.tw); // without tap areas, one object wide
        if (bandH < slot) return null;
        placed.push({ kind, n: 0, cols: 1, rows: 1, c, w: Math.max(slot, labelW[kind] ?? 0), inner: slot, h: slot, empty: true });
        continue;
      }
      const rowsFit = Math.min(maxRows[kind], Math.floor(bandH / c.th));
      if (rowsFit < 1) return null;
      // Ones: a column of up to 5 (ten-frame); 6-9 make a second column. Others: fewest columns.
      const rows = kind === "unit" ? Math.min(rowsFit, n[kind] > 5 ? 5 : n[kind]) : Math.ceil(n[kind] / Math.ceil(n[kind] / rowsFit));
      const cols = Math.ceil(n[kind] / rows);
      const inner = cols * c.tw;
      placed.push({ kind, n: n[kind], cols, rows, c, w: Math.max(inner, labelW[kind] ?? 0), inner, h: rows * c.th, columnFirst: kind === "unit" });
    }
    const totalW = placed.reduce((s, g) => s + g.w, 0) + groupGap * (placed.length - 1);
    if (totalW > area.w + 1e-6) return null;
    let x = area.x + (area.w - totalW) / 2;
    if (bi > 0) {
      // A lower band starts no further left than the group it follows in the band above.
      const follows = groups.filter((g) => ORDER.indexOf(g.kind) < ORDER.indexOf(placed[0].kind)).pop();
      if (follows) x = Math.max(x, follows.x);
      if (x + totalW > area.x + area.w + 1e-6) return null;
    }
    const y = y0 + labelH;
    for (const g of placed) {
      for (let i = 0; i < g.n; i++) {
        const col = g.columnFirst ? Math.floor(i / g.rows) : i % g.cols;
        const row = g.columnFirst ? i % g.rows : Math.floor(i / g.cols);
        // Edges are rounded to 1/100 px and shared exactly by neighbours, so no point falls
        // between two tap areas or inside both.
        const gx = x + (g.w - g.inner) / 2; // objects centred under a wider label
        const tx = px(gx + col * g.c.tw);
        const ty = px(y + row * g.c.th);
        const tw = px(gx + (col + 1) * g.c.tw) - tx;
        const th = px(y + (row + 1) * g.c.th) - ty;
        items.push({
          kind: g.kind,
          value: KINDS[g.kind].value,
          // Drawing centred across its target; vertically it leaves room for the lift above.
          x: tx + (tw - g.c.w) / 2,
          y: ty + (th - g.c.h + LIFT * k) / 2,
          w: g.c.w,
          h: g.c.h,
          hit: { x: tx, y: ty, w: tw, h: th },
        });
      }
      groups.push({ kind: g.kind, x, y, w: g.w, h: g.h, centre: x + g.w / 2, labelY: y0, empty: !!g.empty, slot: { x: x + (g.w - g.inner) / 2, w: g.inner } });
      x += g.w + groupGap;
    }
    const used = labelH + Math.max(...placed.map((g) => g.h)) + groupGap;
    y0 += used;
    left -= used;
  }
  return { scale: k, cubePx: U * k, target: T, groupGap, bands: bands.length, items, groups };
}

/** The object a tap at (x, y) selects, or -1. Areas are half-open: [x, x + w) by [y, y + h). */
function hitTest(layout, x, y) {
  return layout.items.findIndex((it) => x >= it.hit.x && x < it.hit.x + it.hit.w && y >= it.hit.y && y < it.hit.y + it.hit.h);
}

/** True when two rectangles share any area (touching edges do not count). */
const overlaps = (a, b) =>
  a.x < b.x + b.w - 1e-6 && b.x < a.x + a.w - 1e-6 && a.y < b.y + b.h - 1e-6 && b.y < a.y + a.h - 1e-6;

/** Every rule a layout must keep; returns a list of problems (empty when it is sound). */
function checkLayout(layout, area, expectedValue) {
  const problems = [];
  const its = layout.items;
  its.forEach((a, i) => {
    if (a.hit.w < MIN_TARGET - 0.011 || a.hit.h < MIN_TARGET - 0.011) problems.push(`target ${i} too small`);
    if (a.hit.x < area.x - 1e-6 || a.hit.y < area.y - 1e-6 || a.hit.x + a.hit.w > area.x + area.w + 1e-6 || a.hit.y + a.hit.h > area.y + area.h + 1e-6)
      problems.push(`target ${i} outside the board`);
    if (a.x < a.hit.x - 0.011 || a.y < a.hit.y - 0.011 || a.x + a.w > a.hit.x + a.hit.w + 0.011 || a.y + a.h > a.hit.y + a.hit.h + 0.011)
      problems.push(`drawing ${i} outside its target`);
    for (let j = i + 1; j < its.length; j++) if (overlaps(a.hit, its[j].hit)) problems.push(`targets ${i} and ${j} overlap`);
  });
  const k = layout.scale;
  its.forEach((a, i) => {
    // The highlight ring and the selected lift stay inside the tap area.
    const reach = RING * k;
    if (a.x - reach < a.hit.x - 0.011 || a.x + a.w + reach > a.hit.x + a.hit.w + 0.011 || a.y - reach - LIFT * k < a.hit.y - 0.011 || a.y + a.h + reach > a.hit.y + a.hit.h + 0.011)
      problems.push(`ring of ${i} outside its target`);
  });
  const total = its.reduce((s, it) => s + it.value, 0);
  if (total !== expectedValue) problems.push(`shows ${total}, expected ${expectedValue}`);
  // Each place shows its own digit (3 tens + 14 ones is not 44).
  const want = { flat: Math.floor(expectedValue / 100), rod: Math.floor(expectedValue / 10) % 10, unit: expectedValue % 10 };
  for (const kind of ORDER) {
    const got = its.filter((it) => it.kind === kind).length;
    if (got !== want[kind]) problems.push(`${got} ${kind}s, expected ${want[kind]}`);
  }
  // Reading order: each group starts no further left than the group of the place above it.
  const lefts = ORDER.map((kind) => layout.groups.find((g) => g.kind === kind)?.x);
  for (let i = 1; i < 3; i++)
    for (let j = 0; j < i; j++)
      if (lefts[i] !== undefined && lefts[j] !== undefined && lefts[i] < lefts[j] - 1e-6) problems.push(`${ORDER[i]} group left of ${ORDER[j]} group`);
  // Every place from the highest digit down has a labelled group, empty or not.
  const top = ORDER.findIndex((kind) => want[kind] > 0);
  for (const kind of ORDER.slice(top < 0 ? 2 : top)) if (!layout.groups.some((g) => g.kind === kind)) problems.push(`no ${kind} group`);
  return problems;
}

// ---- grouping storyboards ------------------------------------------------------------------
/** 0..1, and 0 for anything that is not a number. */
const clamp01 = (t) => (Number.isFinite(t) ? Math.min(1, Math.max(0, t)) : 0);
const ease = (t) => 1 - (1 - t) ** 3;
const mix = (a, b, t) => a + (b - a) * t;

/**
 * Ten loose unit cubes becoming one rod. t = 0: a loose, gently zig-zagging column with gaps
 * (1.7 U apart); t = 1: ten touching cubes on the 26-unit pitch, exactly where the rod's cubes
 * are. Neighbours stay at least one cube apart vertically in every frame, so no cube ever hides
 * another and every frame can be counted. Positions are the top-left of each cube box, relative
 * to the rod's own top-left (the bottom cube stays put; the others settle down onto it).
 */
function unitsToRod(t) {
  const e = ease(clamp01(t));
  return Array.from({ length: 10 }, (_, n) => {
    const from = { x: (n % 2 ? 0.45 : -0.45) * U, y: 9 * U - (9 - n) * 1.7 * U };
    const to = { x: 0, y: n * U };
    return { x: mix(from.x, to.x, e), y: mix(from.y, to.y, e) };
  });
}
/** Ten rods becoming one flat: spread with gaps at t = 0, side by side on the pitch at t = 1. */
function rodsToFlat(t) {
  const e = ease(clamp01(t));
  return Array.from({ length: 10 }, (_, n) => ({ x: mix(n * 1.7 * U, n * U, e), y: 0 }));
}

// ---- verification ---------------------------------------------------------------------------
/**
 * Reads an SVG produced here and reports every object it holds: kind, value, number of cube
 * faces, the columns and rows they fill, and whether every face has the same size and sits on
 * the 26-unit pitch. Used by the tests and the preview builder; nothing is taken on trust.
 */
function inspect(svg) {
  const objects = [];
  const re = /<g data-kind="(\w+)" data-value="(\d+)" data-state="(\w+)"[^>]*>/g;
  const starts = [...svg.matchAll(re)];
  starts.forEach((m, i) => {
    const chunk = svg.slice(m.index, starts[i + 1]?.index ?? svg.length);
    const cubes = [...chunk.matchAll(/<g data-unit="(\d+)" data-col="(\d+)" data-row="(\d+)" transform="translate\(([\d.-]+) ([\d.-]+)\)">/g)];
    const faces = [...chunk.matchAll(/<rect y="6.6" width="([\d.]+)" height="([\d.]+)"/g)];
    const cols = new Set(cubes.map((c) => c[2])).size;
    const rows = new Set(cubes.map((c) => c[3])).size;
    objects.push({
      kind: m[1],
      value: Number(m[2]),
      state: m[3],
      faces: faces.length,
      cols,
      rows,
      unique: new Set(cubes.map((c) => c[1])).size,
      sameSize: faces.every((f) => Number(f[1]) === U && Number(f[2]) === U),
      onPitch: cubes.every((c) => Number(c[4]) === U * Number(c[2]) && Number(c[5]) === U * Number(c[3])),
    });
  });
  return objects;
}

module.exports = {
  U,
  D,
  R,
  PALETTES,
  KINDS,
  STATES,
  sizeOf,
  anchors,
  arrange,
  checkLayout,
  hitTest,
  RING,
  LIFT,
  MIN_CUBE_PX,
  overlaps,
  MIN_TARGET,
  CHILD_TARGET,
  object,
  master,
  scene,
  unitsToRod,
  rodsToFlat,
  inspect,
  FILTERS,
};
