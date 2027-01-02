// G4.2 review builder: writes the number-line review previews. Design-standard tooling only;
// nothing in the app imports it.
//
//   node docs/design/intelligent-teaching/number-lines/build.cjs [--chromium /path/to/chromium]
//
// Needs Playwright with Chromium and Python 3 for ../review.py (the approved G2 board, offline).
// Makes no network requests. Every example below is an example of the standard, not a lesson.
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const crypto = require("node:crypto");
const { execFileSync } = require("node:child_process");
const N = require("./number-line.cjs");
const { VIEWS, measureArea, page } = require("../manipulatives/build.cjs");

const HERE = __dirname;
const PREVIEWS = path.join(HERE, "previews");
const svgBox = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="F, sans-serif">${body}</svg>`;

/** Throw if a composed scene broke a rule; previews are never written from a broken scene. */
function must(scene, what) {
  if (scene.problems.length) throw new Error(`${what}: ${scene.problems.join("; ")}`);
  return scene;
}

// ---- 1. scales: one standard, many ranges ------------------------------------------------------
const SCALES = [
  { title: "0 to 10 (counting, Grade 1)", spec: { min: 0, max: 10 } },
  { title: "0 to 20", spec: { min: 0, max: 20 } },
  { title: "0 to 100 in ones (asked for: step 1)", spec: { min: 0, max: 100, step: 1, magnify: false } },
  { title: "0 to 1 000 (Grade 3-4)", spec: { min: 0, max: 1000 } },
  { title: "Part of a line: 30 to 50", spec: { min: 30, max: 50 } },
  { title: "Tenths: 0 to 1", spec: { min: 0, max: 1 } },
  { title: "Hundredths: 2,3 to 2,5", spec: { min: 2.3, max: 2.5 } },
  { title: "Integers: −10 to 10 (Grade 7)", spec: { min: -10, max: 10 } },
  { title: "Quarters: 0 to 2 (fractions)", spec: { min: 0, max: 2, den: 12, step: { n: 1, d: 4 }, fractions: true } },
];

function scales() {
  const W = 620;
  const H = 96;
  const rows = SCALES.map(({ title, spec }) => {
    const s = must(N.compose(spec, { x: 0, y: 0, w: W, h: H }), title);
    const gap = s.ticks.gap.toFixed(1);
    return `<div class="cap" style="text-align:left;margin-top:6px">${title} · every step ${gap} px, the same along the whole line</div>${svgBox(W, H, s.svg)}`;
  });
  return page(
    `<h1>One number line, any range</h1><p class="sub">Ticks, labels and spacing are worked out from the range and the width; equal differences are always equal lengths. Decimals use a comma.</p>${rows.join("")}`,
    W + 56,
  );
}

// ---- 2. jumps: storyboards ---------------------------------------------------------------------
function storyboard(title, spec, frames, w = 296, h = 230) {
  const cells = frames.map(({ progress, cap }) => {
    const s = must(N.compose({ ...spec, progress }, { x: 0, y: 0, w, h }), `${title}: ${cap}`);
    return `<div class="cell">${svgBox(w, h, s.svg)}<div class="small">${cap} · dot at ${N.format(s.at, s.line.den)}</div></div>`;
  });
  return `<h2 style="font-size:20px;margin:10px 0 6px">${title}</h2><div class="row" style="gap:18px">${cells.join("")}</div>`;
}

const all = (n, upto, part = 1) => Array.from({ length: n }, (_, i) => (i < upto ? 1 : i === upto ? part : 0));

function jumpsSheet() {
  const tensOnes = { min: 0, max: 100, step: 1, start: 0, jumps: [10, 10, 10, 10, 1, 1, 1, 1, 1, 1] };
  const body =
    storyboard("Tens then ones, with a magnified view (e.g. 0 to 46)", tensOnes, [
      { progress: all(10, 0, 0), cap: "start" },
      { progress: all(10, 1, 0.5), cap: "first ten, half way" },
      { progress: all(10, 4, 0), cap: "4 tens" },
      { progress: all(10, 7, 0), cap: "4 tens, 3 ones" },
      { progress: all(10, 10), cap: "done" },
    ]) +
    storyboard("Hundreds (e.g. 250 + 300)", { min: 0, max: 1000, start: 250, jumps: [100, 100, 100] }, [
      { progress: all(3, 0, 0), cap: "start" },
      { progress: all(3, 3), cap: "done" },
    ]) +
    storyboard("Tenths (e.g. 1,4 + 0,3)", { min: 0, max: 2, start: 1.4, jumps: [0.1, 0.1, 0.1] }, [
      { progress: all(3, 0, 0), cap: "start" },
      { progress: all(3, 3), cap: "done" },
    ]) +
    storyboard("Back across a ten (e.g. 23 − 8 as 23 − 3 − 5)", { min: 0, max: 30, start: 23, jumps: [-1, -1, -1, -5] }, [
      { progress: all(4, 3, 0), cap: "back to 20" },
      { progress: all(4, 4), cap: "done" },
    ]) +
    `<div class="note">Each jump is drawn in the colour of its place-value block (tens gold, ones turquoise, hundreds lavender), carries its size ("+10") and stands higher the longer it is, so colour is never the only cue. The dot's value is exact at the end of every jump.</div>`;
  return page(`<h1>Jumps</h1><p class="sub">Storyboards at phone width (296 px). The same code draws every range.</p>${body}`, 1660);
}

// ---- 3. inside the approved G2 board -----------------------------------------------------------
async function board(browser, dir, view, spec, file, copy, extra = {}) {
  const views = JSON.parse(fs.readFileSync(path.join(HERE, "../source/views.json"), "utf8"));
  const v = views[view];
  const tab = await browser.newPage({ viewport: { width: v.width, height: v.height }, deviceScaleFactor: 2 });
  await tab.route("**/*", (r) => (r.request().url().startsWith("file:") ? r.continue() : r.abort()));
  await tab.goto("file://" + path.join(dir, `${view}.html`));
  await tab.evaluate("document.fonts.ready");
  const a = await measureArea(tab);
  // The number line uses the whole workspace below the number (no group labels).
  const area = { x: a.x, y: a.y, w: a.w, h: a.h };
  const fontPx = view.startsWith("phone") ? 15 : 18;
  const scene = must(N.compose(spec, area, { fontPx }), `${view} ${file}`);
  let targets = "";
  if (scene.placement) {
    const P = scene.placement;
    if (P.mode === "tap")
      for (const t of P.targets)
        targets += `<rect x="${t.hit.x}" y="${t.hit.y}" width="${t.hit.w}" height="${t.hit.h}" fill="none" stroke="#ffe36e" stroke-width="1.5" stroke-dasharray="4 3"/>`;
    else targets += `<rect x="${P.strip.x}" y="${P.strip.y}" width="${P.strip.w}" height="${P.strip.h}" rx="8" fill="none" stroke="#ffe36e" stroke-width="1.5" stroke-dasharray="4 3"/>`;
    extra.mode = P.mode;
    extra.gap = +P.gap.toFixed(1);
  }
  await tab.evaluate(
    ({ svg, number, copy }) => {
      const slate = document.querySelector(".slate");
      document.querySelector("#model").style.visibility = "hidden";
      for (const l of document.querySelectorAll(".label")) l.style.visibility = "hidden";
      document.querySelector(".number").textContent = number;
      document.querySelector("#copy").textContent = copy;
      const host = document.createElement("div");
      host.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none";
      host.innerHTML = svg;
      slate.appendChild(host);
    },
    {
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" style="position:absolute;inset:0;overflow:visible" font-family="F, sans-serif">${scene.svg}${targets}</svg>`,
      number: extra.number ?? N.format(scene.at, scene.line.den),
      copy,
    },
  );
  await tab.screenshot({ path: path.join(PREVIEWS, file) });
  await tab.close();
  return {
    view,
    file,
    area,
    unitPx: +scene.line.unit.toFixed(2),
    magnified: !!scene.magnifier,
    zoom: scene.magnifier ? +scene.magnifier.zoom.toFixed(2) : null,
    ...(extra.mode ? { placement: extra.mode, gap: extra.gap } : {}),
  };
}

async function main() {
  fs.mkdirSync(PREVIEWS, { recursive: true });
  const g2 = fs.mkdtempSync(path.join(os.tmpdir(), "wraggies-g2-"));
  execFileSync("python3", [path.join(HERE, "../review.py"), g2], { stdio: "inherit" });
  const at = process.argv.indexOf("--chromium");
  const { chromium } = require("playwright");
  const browser = await chromium.launch(at > 0 ? { executablePath: process.argv[at + 1] } : {});
  try {
    const sheet = await browser.newPage({ deviceScaleFactor: 2 });
    for (const [file, html] of [
      ["scales.png", scales()],
      ["jumps.png", jumpsSheet()],
    ]) {
      await sheet.setViewportSize({ width: 1700, height: 800 });
      await sheet.setContent(html);
      await sheet.evaluate("document.fonts.ready");
      await sheet.locator("body").screenshot({ path: path.join(PREVIEWS, file) });
    }
    await sheet.close();
    const tensOnes = { min: 0, max: 100, step: 1, start: 0, jumps: [10, 10, 10, 10, 1, 1, 1, 1, 1, 1] };
    const out = [];
    for (const view of VIEWS)
      out.push(await board(browser, g2, view, tensOnes, `board-${view}.png`, "4 jumps of ten, then 6 jumps of one."));
    // Learner placement: separate tap areas where marks are far enough apart, else slide and snap.
    out.push(
      await board(browser, g2, "desktop", { min: 0, max: 10, dot: 7, place: 1 }, "placement-tap-desktop.png", "Put the dot on 7.", {
        number: "7",
      }),
    );
    out.push(
      await board(browser, g2, "phone-portrait", { min: 0, max: 20, dot: 13, place: 1 }, "placement-slide-phone-portrait.png", "Put the dot on 13.", {
        number: "13",
      }),
    );
    fs.writeFileSync(path.join(PREVIEWS, "board-measurements.json"), JSON.stringify(out, null, 2) + "\n");
    for (const o of out)
      console.log(`${o.view} ${o.file}: one = ${o.unitPx} px${o.magnified ? `, magnified x${o.zoom}` : ""}${o.placement ? `, placement ${o.placement} (${o.gap} px apart)` : ""}`);
  } finally {
    await browser.close();
    fs.rmSync(g2, { recursive: true, force: true });
  }
  const files = fs.readdirSync(PREVIEWS).map((f) => `previews/${f}`).sort();
  const sums = files.map((f) => `${crypto.createHash("sha256").update(fs.readFileSync(path.join(HERE, f))).digest("hex")}  ${f}`).join("\n");
  fs.writeFileSync(path.join(HERE, "SHA256SUMS"), sums + "\n");
  console.log(`wrote ${files.length} preview files`);
}

if (require.main === module)
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });

module.exports = { SCALES, scales, jumpsSheet };
