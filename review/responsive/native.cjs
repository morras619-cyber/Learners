/* Maintainer-only: render the native app's offline sample (a react-native-web export with made-up
   data, preview tools off) at the universal-standard sizes, visit each Home destination, and
   measure overflow, small targets and small text. Simulation only, not device acceptance.
   Usage: node native.cjs <dist dir> <out dir> */
const { chromium } = require(process.env.PW_MODULE || "playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const [dist, out] = process.argv.slice(2);
fs.mkdirSync(out + "/shots", { recursive: true });
const SIZES = [["phone-portrait", 390, 844], ["phone-landscape", 844, 390], ["tablet-portrait", 768, 1024], ["tablet-landscape", 1024, 768], ["desktop", 1440, 900], ["ultrawide", 2560, 1080], ["compact-portrait", 320, 568], ["compact-landscape", 568, 320]];
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".ttf": "font/ttf", ".json": "application/json" };
const server = http.createServer((q, r) => {
  let p = path.join(dist, decodeURIComponent(q.url.split("?")[0]));
  if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) p = path.join(dist, "index.html");
  r.writeHead(200, { "content-type": TYPES[path.extname(p)] || "application/octet-stream" });
  fs.createReadStream(p).pipe(r);
}).listen(0);
const port = server.address().port;
const DEST = [["home", null], ["practice-centre", /^Practice Centre|^Oefensentrum/], ["exam-centre", /^Exam Centre|^Eksamensentrum/], ["homework", /^Homework Helper|^Huiswerkhulp/], ["world", /^Wraggies World/], ["study-plan", /^Study plan|^Studieplan/], ["clubhouse", /^My clubhouse|^My klubhuis/]];

function measure() {
  const vw = innerWidth;
  const vis = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none"; };
  const lab = (e) => (e.innerText || e.getAttribute("aria-label") || e.tagName).trim().replace(/\s+/g, " ").slice(0, 30);
  const t = [...document.querySelectorAll("[role=button],[role=tab],[role=link],button,a,input")].filter(vis);
  const small = t.filter((e) => { const r = e.getBoundingClientRect(); return r.width < 44 || r.height < 44; });
  const tiny = new Set();
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode()); ) { const e = n.parentElement, s = n.textContent.trim(); if (s && e && vis(e)) { const f = parseFloat(getComputedStyle(e).fontSize); if (f < 14) tiny.add(`${s.slice(0, 24)} (${Math.round(f)}px)`); } }
  const off = [...document.querySelectorAll("div,span")].filter((e) => vis(e) && e.children.length === 0 && (e.innerText || "").trim() && e.getBoundingClientRect().right > vw + 1).slice(0, 4).map(lab);
  const boxes = [...document.querySelectorAll("div,span")].filter((e) => vis(e) && e.children.length === 0 && (e.innerText || "").trim()).map((e) => e.getBoundingClientRect());
  const left = Math.max(0, Math.min(...boxes.map((r) => r.left))), right = Math.min(vw, Math.max(...boxes.map((r) => r.right)));
  return { overflow: Math.max(0, document.documentElement.scrollWidth - vw), offRight: off, targets: t.length, smallCount: small.length, small: small.slice(0, 6).map((e) => { const r = e.getBoundingClientRect(); return `${lab(e)} ${Math.round(r.width)}x${Math.round(r.height)}`; }), tinyCount: tiny.size, tiny: [...tiny].slice(0, 6), contentShare: +((right - left) / vw).toFixed(2) };
}

(async () => {
  const b = await chromium.launch({ executablePath: process.env.SWEEP_CHROME });
  const rows = [];
  for (const lang of ["en", "af"]) {
    for (const [size, w, h] of SIZES) {
      const page = await b.newPage({ viewport: { width: w, height: h } });
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message.slice(0, 100)));
      for (const [dest, label] of DEST) {
        await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "networkidle" });
        await page.waitForTimeout(800);
        if (lang === "af") {
          const sw = page.getByText(/^Afrikaans$|^AF$/).first();
          if (await sw.count()) { await sw.click().catch(() => {}); await page.waitForTimeout(300); }
        }
        let reached = true;
        if (label) {
          const tile = page.getByText(label).first();
          if (await tile.count()) { await tile.click().catch(() => (reached = false)); await page.waitForTimeout(900); } else reached = false;
        }
        const m = await page.evaluate(measure);
        rows.push({ lang, size, w, h, dest, reached, errors: [...errors], text: (await page.innerText("body")).slice(0, 160).replace(/\s+/g, " "), ...m });
        if (size !== "compact-portrait" && size !== "compact-landscape") await page.screenshot({ path: `${out}/shots/native-${lang}--${dest}--${size}.jpg`, type: "jpeg", quality: 55 });
      }
      await page.close();
    }
    console.log(lang, "done");
  }
  await b.close();
  server.close();
  fs.writeFileSync(out + "/native.json", JSON.stringify(rows, null, 1));
})();
