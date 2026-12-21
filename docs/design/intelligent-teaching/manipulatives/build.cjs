// G4.1 review builder: writes the transparent masters and the four review previews for the
// Wraggies base-ten manipulatives. Design-standard tooling only; nothing in the app imports it.
//
//   node docs/design/intelligent-teaching/manipulatives/build.cjs [--chromium /path/to/chromium]
//
// Needs Playwright with Chromium (already in the dev tools) and Python 3 for ../review.py, which
// rebuilds the approved G2 board offline. Makes no network requests.
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const crypto = require("node:crypto");
const { execFileSync } = require("node:child_process");
const B = require("./base-ten.cjs");

const HERE = __dirname;
const ROOT = path.resolve(HERE, "../../../..");
const MASTERS = path.join(HERE, "masters");
const PREVIEWS = path.join(HERE, "previews");
const BOARD_TEAL = "#0f5953"; // sampled from the approved G2 board workspace
const FONT = fs
  .readFileSync(path.join(ROOT, "src/app/kids/home/fonts/Fredoka_600SemiBold.ttf"))
  .toString("base64");

/** The G2 toy shadow, applied by the renderer (never baked into the SVG masters). */
const SHADOW = "drop-shadow(1px 5px 3px #00242092)";

/** Every master the standard defines: three objects x four states, plus the gold flat option. */
function masterList() {
  const list = [];
  for (const kind of Object.keys(B.KINDS))
    for (const state of B.STATES) list.push({ name: `${kind}-${state}`, svg: B.master(kind, state) });
  list.push({ name: "flat-neutral-gold-option", svg: B.master("flat", "neutral", "ten") });
  return list;
}

const page = (body, w, bg = BOARD_TEAL) =>
  `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:F;src:url(data:font/ttf;base64,${FONT})}
*{box-sizing:border-box;margin:0}
body{width:${w}px;background:${bg};color:#fff9df;font:18px/1.25 F,sans-serif;padding:28px}
h1{font-size:28px;margin-bottom:4px}
p.sub{opacity:.8;margin-bottom:22px}
.row{display:flex;align-items:flex-end;gap:34px;margin-bottom:26px;flex-wrap:wrap}
.cell{display:flex;flex-direction:column;align-items:center;gap:8px}
.cell svg{overflow:visible;filter:${SHADOW}}
.cap{font-size:17px;text-align:center}
.small{font-size:14px;opacity:.85;text-align:center}
.eq{font-size:44px;align-self:center;padding:0 4px}
.note{background:#fff7e6;color:#105b56;border-radius:14px;padding:10px 14px;font-size:15px;max-width:${w - 56}px}
</style><body>${body}</body>`;

const cell = (svg, cap, small = "") =>
  `<div class="cell">${svg}<div class="cap">${cap}</div>${small ? `<div class="small">${small}</div>` : ""}</div>`;

/** Count what a drawing really shows, from the SVG itself. */
function tally(svg) {
  const objects = B.inspect(svg);
  return {
    objects,
    faces: objects.reduce((n, o) => n + o.faces, 0),
    value: objects.reduce((n, o) => n + o.value, 0),
  };
}
function mustShow(svg, faces, value, what) {
  const t = tally(svg);
  if (t.faces !== faces || t.value !== value)
    throw new Error(`${what}: shows ${t.faces} cubes worth ${t.value}, expected ${faces} worth ${value}`);
  return t;
}

// ---- 1. comparison sheet ---------------------------------------------------------------------
function comparison() {
  const { U } = B;
  const flatH = B.sizeOf(10, 10).h;
  // Ten loose ones stacked beside the rod, then the rod, then the flat: same scale, same base.
  const stack = B.scene(
    Array.from({ length: 10 }, (_, n) => ({ kind: "unit", x: 0, y: (9 - n) * U })),
    B.sizeOf(1, 1).w,
    flatH,
  );
  mustShow(stack, 10, 10, "stack");
  const rod = B.scene([{ kind: "rod" }], B.sizeOf(1, 10).w, flatH);
  const tenRods = B.scene(
    Array.from({ length: 10 }, (_, n) => ({ kind: "rod", x: n * U })),
    B.sizeOf(10, 10).w,
    flatH,
  );
  mustShow(tenRods, 100, 100, "ten rods");
  const flat = B.scene([{ kind: "flat" }], B.sizeOf(10, 10).w, flatH);
  const gold = B.scene([{ kind: "flat", palette: "ten" }], B.sizeOf(10, 10).w, flatH);
  const unit = B.scene([{ kind: "unit" }], B.sizeOf(1, 1).w, B.sizeOf(1, 1).h);
  const states = (kind) =>
    B.STATES.map((s) => {
      const { w, h } = B.sizeOf(B.KINDS[kind].cols, B.KINDS[kind].rows);
      return cell(B.scene([{ kind, state: s }], w, h), s);
    }).join("");
  const body =
    `<h1>Wraggies base-ten blocks · G4.1 comparison (draft for review)</h1>` +
    `<p class="sub">Same scale throughout: one cube edge U = 26 logical units, depth 7 × 6.6, corner radius 4.2 (approved G2 cube).</p>` +
    `<div class="row">` +
    cell(unit, "1 one", "1 cube · 33 × 33") +
    cell(stack, "10 ones", "10 loose cubes") +
    `<div class="eq">=</div>` +
    cell(rod, "1 ten", "1 × 10 cubes · 33 × 267") +
    `<div style="width:60px"></div>` +
    cell(tenRods, "10 tens", "10 rods side by side") +
    `<div class="eq">=</div>` +
    cell(flat, "1 hundred", "10 × 10 cubes · 267 × 267") +
    `</div>` +
    `<div class="row">` +
    cell(flat, "Hundred · lavender (proposed)") +
    cell(gold, "Hundred · gold (alternative)") +
    `<div class="note" style="max-width:520px">Founder decision: the flat colour. Lavender is the Wraggies accent (#8B80E8) and keeps hundreds, tens and ones apart by colour <b>and</b> by shape. Gold matches the rods and says “a flat is made of tens”, but a gold flat beside gold rods is told apart by shape only. Coral is avoided: it means “try again”.</div>` +
    `</div>` +
    `<h1 style="font-size:22px">States: neutral · highlighted · selected · dimmed</h1>` +
    `<div class="row">${states("unit")}</div><div class="row">${states("rod")}</div><div class="row">${states("flat")}</div>`;
  return page(body, 1760);
}

// ---- 2. ten ones become one ten ----------------------------------------------------------------
function unitsToTen() {
  const { U } = B;
  const left = U; // room for the loose cubes that start left of the rod's place
  const top = 9 * 0.7 * U + 12; // room for the loose column, which starts taller than a rod
  const w = left + B.sizeOf(1, 1).w + U;
  const h = top + 10 * U + B.D.x + 8;
  const frames = [0, 0.45, 0.8, 1].map((t, i) => {
    const pos = B.unitsToRod(t);
    const svg = B.scene(
      pos
        .map((p, n) => ({ ...p, n }))
        .sort((a, b) => b.y - a.y) // draw lower cubes first so upper depth faces sit behind
        .map((p) => ({ kind: "unit", x: left + p.x, y: top + p.y })),
      w,
      h,
    );
    const t2 = mustShow(svg, 10, 10, `ones frame ${i}`);
    const cap = ["10 loose ones", "Slide together", "Nearly touching", "Touching: still 10 ones"][i];
    return cell(svg, cap, `counted: ${t2.faces} cubes = ${t2.value}`);
  });
  const rod = B.scene([{ kind: "rod", x: left, y: top }], w, h);
  const tr = mustShow(rod, 10, 10, "rod frame");
  const body =
    `<h1>10 ones = 1 ten</h1>` +
    `<p class="sub">Storyboard. Every frame is counted from the drawing itself: the value never changes. The colour turns gold only after the cubes touch.</p>` +
    `<div class="row">${frames.join("")}<div class="eq">→</div>${cell(rod, "1 ten", `counted: ${tr.faces} cubes = ${tr.value}`)}</div>` +
    `<div class="note">Regrouping is the same film backwards: the gold rod turns turquoise first, then its 10 cubes slide apart. Reduced motion: show the first and last frames only, with the same words.</div>`;
  return page(body, 1080);
}

// ---- 3. ten tens become one hundred -----------------------------------------------------------
function tensToHundred() {
  const { U } = B;
  const w = Math.ceil(9 * 1.7 * U + B.sizeOf(1, 10).w + 8);
  const h = B.sizeOf(1, 10).h + 8;
  const frames = [0, 0.3, 1].map((t, i) => {
    const svg = B.scene(
      B.rodsToFlat(t).map((p) => ({ kind: "rod", x: p.x + 4, y: 4 })),
      i === 0 ? w : Math.ceil(B.rodsToFlat(t)[9].x + B.sizeOf(1, 10).w + 8),
      h,
    );
    const t2 = mustShow(svg, 100, 100, `tens frame ${i}`);
    const cap = ["10 tens", "Slide together", "Touching: still 10 tens"][i];
    return cell(svg, cap, `counted: ${t2.faces} cubes = ${t2.value}`);
  });
  const flat = B.scene([{ kind: "flat", x: 4, y: 4 }], B.sizeOf(10, 10).w + 8, h);
  const tf = mustShow(flat, 100, 100, "flat frame");
  const body =
    `<h1>10 tens = 1 hundred</h1>` +
    `<p class="sub">Storyboard at one scale. The ten rods close their gaps until they touch, then become one flat. Every frame shows exactly 100 cubes.</p>` +
    `<div class="row">${frames[0]}</div>` +
    `<div class="row">${frames[1]}${frames[2]}<div class="eq">→</div>${cell(flat, "1 hundred", `counted: ${tf.faces} cubes = ${tf.value}`)}</div>` +
    `<div class="note">Regrouping is the same film backwards: the flat splits into 10 touching gold rods, which then spread apart. The flat never splits straight into 100 ones.</div>`;
  return page(body, 1260);
}

// ---- 4. inside the approved teaching board ------------------------------------------------------
/** 1 hundred, 3 tens and 4 ones (134), laid out in logical units at scene scale 1. */
function boardScene(gap) {
  const { U } = B;
  const flat = B.sizeOf(10, 10);
  const rodW = B.sizeOf(1, 10).w;
  const items = [{ kind: "flat", x: 0, y: 0, state: "dimmed", label: "1 hundred, counted" }];
  const tensX = flat.w + gap;
  for (let i = 0; i < 3; i++)
    items.push({
      kind: "rod",
      x: tensX + i * (rodW + 13),
      y: 0,
      state: i === 0 ? "highlighted" : "neutral",
      label: "1 ten",
    });
  const onesX = tensX + 3 * rodW + 2 * 13 + gap;
  for (let i = 0; i < 4; i++)
    items.push({ kind: "unit", x: onesX + (i % 2) * (U + 20), y: flat.h - B.sizeOf(1, 1).h - Math.floor(i / 2) * (U + 20), label: "1 one" });
  const w = onesX + 2 * U + 20 + B.D.x;
  return { items, w, h: flat.h, columns: [flat.w / 2, tensX + (3 * rodW + 26) / 2, onesX + (2 * U + 20 + B.D.x) / 2] };
}

async function board(browser, dir, view, file) {
  const views = JSON.parse(fs.readFileSync(path.join(HERE, "../source/views.json"), "utf8"));
  const v = views[view];
  const tab = await browser.newPage({
    viewport: { width: v.width, height: v.height },
    deviceScaleFactor: 2,
  });
  await tab.route("**/*", (r) => (r.request().url().startsWith("file:") ? r.continue() : r.abort()));
  await tab.goto("file://" + path.join(dir, `${view}.html`));
  await tab.evaluate("document.fonts.ready");
  const s = boardScene(26);
  const svg = B.scene(s.items, s.w, s.h);
  mustShow(svg, 100 + 30 + 4, 134, "board scene");
  const result = await tab.evaluate(
    ({ svg, w, h, columns, shadow }) => {
      const slate = document.querySelector(".slate");
      const frame = getComputedStyle(document.querySelector(".frame"));
      const box = slate.getBoundingClientRect();
      const labels = [...document.querySelectorAll(".label")];
      const top0 = labels[0].getBoundingClientRect().top - box.top;
      const inner = {
        left: parseFloat(frame.borderLeftWidth) + 10,
        right: box.width - parseFloat(frame.borderRightWidth) - 10,
        bottom: box.height - parseFloat(frame.borderBottomWidth) - 14,
      };
      // Hide the G2 counting model; keep the board, frame, teacher, bubble and chalk number.
      document.querySelector("#model").style.visibility = "hidden";
      document.querySelector(".number").textContent = "134";
      document.querySelector("#copy").textContent = "Now count the tens.";
      const availW = inner.right - inner.left;
      const availH = inner.bottom - (top0 + 34);
      const k = Math.min(availW / w, availH / h, 1);
      const host = document.createElement("div");
      host.style.cssText = `position:absolute;left:${inner.left + (availW - w * k) / 2}px;top:${top0 + 40}px;width:${w * k}px;height:${h * k}px`;
      host.innerHTML = svg.replace("<svg ", `<svg style="width:100%;height:100%;overflow:visible;filter:${shadow}" `);
      slate.appendChild(host);
      const names = ["Hundreds", "Tens", "Ones"];
      columns.forEach((cx, i) => {
        const l = document.createElement("div");
        l.className = "label";
        l.textContent = names[i];
        l.style.cssText = `top:${top0}px;left:${inner.left + (availW - w * k) / 2 + cx * k - 60}px;width:120px`;
        slate.appendChild(l);
      });
      // Measure what the child would see and tap.
      const face = host.querySelector("[data-kind=unit] rect[y='6.6']").getBoundingClientRect();
      const objects = [...host.querySelectorAll("[data-kind]")].map((g) => {
        const r = g.getBoundingClientRect();
        return { kind: g.dataset.kind, w: r.width, h: r.height };
      });
      return { scale: k, cubeEdge: face.width, objects };
    },
    { svg, w: s.w, h: s.h, columns: s.columns, shadow: SHADOW },
  );
  await tab.screenshot({ path: path.join(PREVIEWS, file) });
  await tab.close();
  return { view, ...result };
}

async function main() {
  fs.mkdirSync(MASTERS, { recursive: true });
  fs.mkdirSync(PREVIEWS, { recursive: true });
  const list = masterList();
  for (const m of list) fs.writeFileSync(path.join(MASTERS, `${m.name}.svg`), m.svg + "\n");

  const g2 = fs.mkdtempSync(path.join(os.tmpdir(), "wraggies-g2-"));
  execFileSync("python3", [path.join(HERE, "../review.py"), g2], { stdio: "inherit" });

  // Like ../review.py --chromium: use a given Chromium when Playwright's own build is absent.
  const at = process.argv.indexOf("--chromium");
  const { chromium } = require("playwright");
  const browser = await chromium.launch(at > 0 ? { executablePath: process.argv[at + 1] } : {});
  try {
    // PNG masters at 3x, transparent, with the G2 toy shadow, for quick use outside SVG.
    const tab = await browser.newPage({ deviceScaleFactor: 3 });
    for (const m of list) {
      await tab.setContent(
        `<body style="margin:0;background:transparent"><div id="m" style="display:inline-block;padding:2px 6px 10px 2px">${m.svg.replace("<svg ", `<svg style="display:block;filter:${SHADOW}" `)}</div></body>`,
      );
      await tab.locator("#m").screenshot({ path: path.join(MASTERS, `${m.name}@3x.png`), omitBackground: true });
    }
    await tab.close();
    // Sheets, at 2x.
    const sheet = await browser.newPage({ deviceScaleFactor: 2 });
    for (const [file, html] of [
      ["comparison.png", comparison()],
      ["units-to-ten.png", unitsToTen()],
      ["tens-to-hundred.png", tensToHundred()],
    ]) {
      await sheet.setViewportSize({ width: 1760, height: 800 });
      await sheet.setContent(html);
      await sheet.evaluate("document.fonts.ready");
      await sheet.locator("body").screenshot({ path: path.join(PREVIEWS, file) });
    }
    await sheet.close();
    // Inside the approved board, at the two references with the least and the most room.
    const boards = [];
    boards.push(await board(browser, g2, "phone-portrait", "board-phone-portrait.png"));
    boards.push(await board(browser, g2, "tablet-landscape", "board-tablet-landscape.png"));
    fs.writeFileSync(path.join(PREVIEWS, "board-measurements.json"), JSON.stringify(boards, null, 2) + "\n");
    for (const b of boards)
      console.log(`${b.view}: scene scale ${b.scale.toFixed(3)}, one cube edge ${b.cubeEdge.toFixed(1)} px`);
  } finally {
    await browser.close();
    fs.rmSync(g2, { recursive: true, force: true });
  }

  // Checksums of everything this builder writes.
  const files = [
    ...fs.readdirSync(MASTERS).map((f) => `masters/${f}`),
    ...fs.readdirSync(PREVIEWS).map((f) => `previews/${f}`),
  ].sort();
  const sums = files
    .map((f) => `${crypto.createHash("sha256").update(fs.readFileSync(path.join(HERE, f))).digest("hex")}  ${f}`)
    .join("\n");
  fs.writeFileSync(path.join(HERE, "SHA256SUMS"), sums + "\n");
  console.log(`wrote ${list.length} masters (SVG + PNG) and ${fs.readdirSync(PREVIEWS).length} preview files`);
}

if (require.main === module)
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });

module.exports = { masterList, comparison, unitsToTen, tensToHundred, boardScene, tally };
