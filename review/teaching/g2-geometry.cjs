// Maintainer-only (G5.1). Measures Astra's approved G2 scene (docs/design/intelligent-teaching/
// source) and the G3 per-teacher layouts in a real browser, view by view, and writes the boxes
// the D1 review player needs: sky, desk, desk lip, teacher, wordmark, close button, speech
// bubble, read-aloud button, chalkboard and its frame border. Measuring the approved CSS (rather
// than copying numbers by hand) keeps the player in step with the design.
//   node review/teaching/g2-geometry.cjs --chromium /path/to/chromium   (writes g2-scene.json)
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "../..");
const G2 = path.join(ROOT, "docs/design/intelligent-teaching");
const SOURCE = path.join(G2, "source");
const VIEWS = JSON.parse(fs.readFileSync(path.join(SOURCE, "views.json"), "utf8"));
const MANIFEST = JSON.parse(fs.readFileSync(path.join(G2, "teachers/manifest.json"), "utf8"));
const PARTS = ["sky", "desk", "lip", "hero", "logo", "exit", "bubble", "sound", "slate"];

function css(view, extra = "") {
  let out = fs.readFileSync(path.join(SOURCE, "base.css"), "utf8");
  if (view !== "phone-portrait") out += fs.readFileSync(path.join(SOURCE, `${view}.css`), "utf8");
  // No pictures are needed to measure boxes; the hero is sized by its width (square poses).
  return out.replace(/url\("\{\{[^}]+\}\}"\)/g, "none") + extra;
}

const page = (style) =>
  `<!doctype html><html><head><style>${style}
  .hero{aspect-ratio:1/1}</style></head><body><main>
  <div class="sky"></div><div class="desk"></div><div class="lip"></div>
  <div class="hero"></div><div class="logo" style="aspect-ratio:1086/300"></div><button class="exit"></button>
  <div class="bubble"><span>x</span><button class="sound"></button></div>
  <div class="slate"><div class="frame"></div></div></main></body></html>`;

async function measure(browser, view, extra) {
  const v = VIEWS[view];
  const tab = await browser.newPage({ viewport: { width: v.width, height: v.height } });
  await tab.setContent(page(css(view, extra) + "main{transform:none!important;left:0;top:0}"));
  const out = await tab.evaluate((parts) => {
    const main = document.querySelector("main").getBoundingClientRect();
    const box = (el) => {
      const r = el.getBoundingClientRect();
      const round = (n) => Math.round(n * 10) / 10;
      return { x: round(r.left - main.left), y: round(r.top - main.top), w: round(r.width), h: round(r.height) };
    };
    const res = { w: main.width, h: main.height };
    for (const p of parts) res[p] = box(document.querySelector("." + p));
    const f = getComputedStyle(document.querySelector(".frame"));
    res.frame = { t: parseFloat(f.borderTopWidth), r: parseFloat(f.borderRightWidth), b: parseFloat(f.borderBottomWidth), l: parseFloat(f.borderLeftWidth) };
    const b = getComputedStyle(document.querySelector(".bubble"));
    res.bubbleText = {
      size: parseFloat(b.fontSize),
      line: parseFloat(b.lineHeight),
      pad: [b.paddingTop, b.paddingRight, b.paddingBottom, b.paddingLeft].map(parseFloat),
      radius: parseFloat(b.borderTopLeftRadius),
    };
    return res;
  }, PARTS);
  await tab.close();
  return out;
}

async function build(chromium) {
  const { chromium: pw } = require("playwright");
  const browser = await pw.launch(chromium ? { executablePath: chromium } : {});
  const views = {};
  const teachers = {};
  for (const view of Object.keys(VIEWS)) views[view] = await measure(browser, view, "");
  for (const [id, t] of Object.entries(MANIFEST.teachers)) {
    const layouts = JSON.parse(fs.readFileSync(path.join(G2, "teachers", t.layouts), "utf8"));
    teachers[id] = {};
    for (const view of Object.keys(VIEWS)) {
      if (!layouts[view]) continue;
      const m = await measure(browser, view, layouts[view]);
      teachers[id][view] = { hero: m.hero, bubble: m.bubble };
    }
  }
  await browser.close();
  return { source: "docs/design/intelligent-teaching/source + teachers/*/layouts.json (G3.11)", frameSlice: { t: 78, r: 68, b: 64, l: 68 }, views, teachers };
}

if (require.main === module) {
  const at = process.argv.indexOf("--chromium");
  build(at > 0 ? process.argv[at + 1] : undefined).then((g) => {
    fs.writeFileSync(path.join(__dirname, "g2-scene.json"), JSON.stringify(g, null, 1) + "\n");
    console.log(Object.entries(g.views).map(([k, v]) => `${k} ${v.w}x${v.h} slate ${v.slate.w}x${v.slate.h}`).join("\n"));
  });
}
module.exports = { build, PARTS };
