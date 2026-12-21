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
  // PROPOSED for the hundreds flat (founder decision): the Wraggies lavender accent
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

/** Size of an object of cols x rows cubes, including its depth, in logical units. */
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

// ---- grouping storyboards ------------------------------------------------------------------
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
  const e = ease(Math.min(1, Math.max(0, t)));
  return Array.from({ length: 10 }, (_, n) => {
    const from = { x: (n % 2 ? 0.45 : -0.45) * U, y: 9 * U - (9 - n) * 1.7 * U };
    const to = { x: 0, y: n * U };
    return { x: mix(from.x, to.x, e), y: mix(from.y, to.y, e) };
  });
}
/** Ten rods becoming one flat: spread with gaps at t = 0, side by side on the pitch at t = 1. */
function rodsToFlat(t) {
  const e = ease(Math.min(1, Math.max(0, t)));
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
  object,
  master,
  scene,
  unitsToRod,
  rodsToFlat,
  inspect,
  FILTERS,
};
