// Maintainer-only render sweep for the WUI5d review export (never bundled).
// Usage: NODE_PATH=$(npm root -g) node sweep.cjs <review-project-dir> <screenshot-dir>
// Serves <dir>/dist locally, renders every authored frame and independent task in English and
// Afrikaans at the six principal formats and the extra sizes from layout.cjs, and fails on
// page errors, console errors, refused envelopes, horizontal overflow or small touch targets.
// Saves a curated screenshot set (one of each screen kind and model per format and language).
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");
const { FORMATS, EXTRA } = require("./layout.cjs");

const [dir, shots] = process.argv.slice(2);
if (!dir || !shots) throw new Error("usage: node sweep.cjs <review-project-dir> <screenshot-dir>");
const dist = path.join(dir, "dist");
const walks = JSON.parse(fs.readFileSync(path.join(dir, "walks.json"), "utf8"));
fs.mkdirSync(shots, { recursive: true });

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".ttf": "font/ttf", ".webp": "image/webp", ".png": "image/png", ".json": "application/json" };
const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://x");
  let file = path.join(dist, decodeURIComponent(url.pathname));
  if (!file.startsWith(dist) || !fs.existsSync(file) || fs.statSync(file).isDirectory())
    file = path.join(dist, "index.html");
  res.writeHead(200, { "content-type": TYPES[path.extname(file)] ?? "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
});

// Each authored frame once per language: the direct route first, then frames only the
// coaching route reaches.
function plan() {
  const out = [];
  for (const l of walks.lessons)
    for (const locale of ["en", "af"]) {
      const seen = new Set();
      for (const route of ["direct", "coach"])
        l[locale][route].forEach((f, index) => {
          const id = f.frameId ?? "task:" + f.taskId;
          if (seen.has(id)) return;
          seen.add(id);
          out.push({ lesson: l.key, route, locale, index, id, frame: f });
        });
    }
  return out;
}

// Screens worth keeping as evidence: one per screen kind, model kind and input.
function featureOf(f) {
  if (f.mode === "independent") return "input-" + f.input;
  if (f.input === "choice") return "neutral-prediction";
  const models = (f.models ?? []).map((o) => (o.kind === "pieces" ? o.geometry : o.kind));
  return [f.elicitation === "visual-prediction" ? "visual-prediction" : f.action.kind, ...new Set(models)].join("+");
}

async function main() {
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${server.address().port}/`;
  // SWEEP_CHROME lets a machine with a pre-installed browser use it (e.g. /opt/pw-browsers/chromium).
  const browser = await chromium.launch(
    process.env.SWEEP_CHROME ? { executablePath: process.env.SWEEP_CHROME } : {},
  );
  const items = plan();
  const report = { frames: items.length, sizes: {}, failures: [], shots: [] };
  // SWEEP_SIZES=phone-portrait,desktop limits the sizes; SWEEP_SIZES=none runs only the
  // interaction check.
  const only = process.env.SWEEP_SIZES?.split(",");
  for (const [name, size] of Object.entries({ ...FORMATS, ...EXTRA })) {
    if (only && !only.includes(name)) continue;
    const principal = !!FORMATS[name];
    const page = await browser.newPage({ viewport: size, deviceScaleFactor: 1 });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.goto(base);
    await page.waitForFunction(() => window.__review);
    const kept = new Set();
    let count = 0;
    for (const item of items) {
      await page.evaluate((x) => window.__review.set(x), item);
      await page.waitForFunction(
        (x) => document.body.innerText.includes(`${x.lesson} ·`) && document.body.innerText.includes(` ${x.index + 1}/`) &&
          !!document.querySelector('[data-testid^="scene-"], [data-testid="unavailable"]'),
        item,
      );
      const check = await page.evaluate(() => {
        const vw = window.innerWidth;
        const root = document.querySelector('[data-testid^="layout-"]');
        const out = { unavailable: !!document.querySelector('[data-testid="unavailable"]'), overflow: [], small: [] };
        if (!root) return out;
        for (const el of root.querySelectorAll("*")) {
          const r = el.getBoundingClientRect();
          if (r.width > 0 && r.right > vw + 1) out.overflow.push((el.dataset.testid || el.tagName) + ":" + Math.round(r.right));
        }
        for (const el of root.querySelectorAll('[role="button"], [role="radio"]')) {
          const r = el.getBoundingClientRect();
          if (r.height < 44 || r.width < 24) out.small.push((el.dataset.testid || el.getAttribute("aria-label")) + `:${Math.round(r.width)}x${Math.round(r.height)}`);
        }
        out.arrangement = root.dataset.testid;
        return out;
      });
      const where = `${name} ${item.lesson}/${item.id}/${item.locale}`;
      if (check.unavailable) report.failures.push(where + " refused");
      if (check.overflow.length) report.failures.push(where + " overflow " + check.overflow.slice(0, 3).join(" "));
      if (check.small.length) report.failures.push(where + " small target " + check.small.slice(0, 3).join(" "));
      if (errors.length) report.failures.push(where + " error " + errors.splice(0).join(" | ").slice(0, 300));
      const feature = featureOf(item.frame);
      if (principal && !kept.has(item.locale + feature)) {
        kept.add(item.locale + feature);
        const file = `${name}--${item.locale}--${feature}--${item.lesson}-${item.id.replace(/[^A-Za-z0-9.-]/g, "_")}.jpg`;
        await page.screenshot({ path: path.join(shots, file), type: "jpeg", quality: 70, fullPage: true });
        report.shots.push(file);
      }
      count++;
    }
    report.sizes[name] = { ...size, rendered: count };
    await page.close();
    console.log(name, count, "failures so far", report.failures.length);
  }
  // Interaction smoke test on a phone: tapping a target, the action button, a choice and the
  // keypad each move the storyboard on exactly one step. Nothing is marked.
  const page = await browser.newPage({ viewport: FORMATS["phone-portrait"], deviceScaleFactor: 1 });
  page.on("pageerror", (e) => report.failures.push("interaction error " + e.message));
  await page.goto(base);
  await page.waitForFunction(() => window.__review);
  const kinds = new Set();
  for (const item of items) {
    const f = item.frame;
    const kind = f.mode === "independent" ? "input-" + f.input : f.action.kind;
    if (kinds.has(kind) || item.route !== "direct" || item.locale !== "en") continue;
    kinds.add(kind);
    await page.evaluate((x) => window.__review.set(x), item);
    await page.waitForFunction((x) => document.body.innerText.includes(` ${x.index + 1}/`), item);
    const byId = (id) => page.locator(`[data-testid="${id}"]`).first();
    try {
    if (f.mode === "independent") {
      if (f.input === "yes-no") await byId("answer-no").click();
      else {
        for (const slot of f.input === "integer" ? ["value"] : ["n", "d"]) {
          await byId("box-" + slot).click();
          await byId("key-3").click();
        }
      }
      await byId("continue").click();
    } else if (f.action.kind === "choose") await byId("choice-" + f.action.choices[0].id).click();
    else {
      const target = page.locator('[data-testid^="target-"][role="button"]').first();
      if (await target.count()) await target.click();
      else await byId("act").click();
    }
    const total = walks.lessons.find((l) => l.key === item.lesson).en.direct.length;
    const want = Math.min(total, item.index + 2);
    const moved = await page
      .waitForFunction((n) => document.body.innerText.includes(` ${n}/`), want, { timeout: 4000 })
      .then(() => true, () => false);
    if (!moved) report.failures.push(`interaction ${kind} ${item.lesson}/${item.id} did not move on`);
    } catch (e) {
      report.failures.push(`interaction ${kind} ${item.lesson}/${item.id}: ${e.message.split("\n")[0]}`);
    }
  }
  report.interactions = [...kinds];
  await page.close();
  await browser.close();
  server.close();
  fs.writeFileSync(path.join(shots, "sweep-report.json"), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ frames: report.frames, failures: report.failures.length, shots: report.shots.length }));
  if (report.failures.length) {
    console.log(report.failures.slice(0, 40).join("\n"));
    process.exitCode = 1;
  }
}
main();
