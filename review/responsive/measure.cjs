/* Maintainer-only: measure every discovered web screen at the universal-standard sizes on a
   LOCAL server with made-up data, and save screenshots at the six principal formats.
   Usage: node measure.cjs http://localhost:3100 discovered.json outDir */
const { chromium } = require(process.env.PW_MODULE || "playwright");
const fs = require("fs");
const { createHmac } = require("crypto");
const [base, file, outDir] = process.argv.slice(2);
if (!/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(base)) throw new Error("local servers only");
const d = JSON.parse(fs.readFileSync(file, "utf8"));
const stem = file.replace(/\.json$/, "");
fs.mkdirSync(outDir + "/shots", { recursive: true });

const SIZES = [
  ["phone-portrait", 390, 844, true],
  ["phone-landscape", 844, 390, true],
  ["tablet-portrait", 768, 1024, true],
  ["tablet-landscape", 1024, 768, true],
  ["desktop", 1440, 900, true],
  ["ultrawide", 2560, 1080, true],
  ["compact-portrait", 320, 568, false],
  ["compact-landscape", 568, 320, false],
  ["mobile-browser", 360, 800, false],
];
// Which screens to measure: every pattern once per role; learners in English (Lindi) and
// Afrikaans (Anri), plus the session screens only other children reached.
const ROLES = [
  ["public", null, "public"],
  ["device", "device", "device"],
  ["parent", "parent", "parent"],
  ["Lindi", "Lindi", "learner-en"],
  ["Anri", "Anri", "learner-af"],
  ["Thabo", "Thabo", "learner-en"],
  ["Kabelo", "Kabelo", "learner-en"],
  ["Ayanda", "Ayanda", "learner-en"],
];
const extra = (role, pat) =>
  ["Thabo", "Kabelo", "Ayanda"].includes(role)
    ? !d.Lindi[pat] || !d.Lindi[pat].length || /checkup|journey|lesson|topics\/\[id\] \(journey/.test(pat)
    : true;

function measure(child) {
  const vw = innerWidth, vh = innerHeight;
  const vis = (e) => {
    const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none" && +s.opacity !== 0;
  };
  const label = (e) => (e.innerText || e.value || e.getAttribute("aria-label") || e.getAttribute("alt") || e.tagName).trim().replace(/\s+/g, " ").slice(0, 40);
  const inScroller = (e) => {
    for (let p = e.parentElement; p; p = p.parentElement) {
      const o = getComputedStyle(p).overflowX;
      if ((o === "auto" || o === "scroll") && p.scrollWidth > p.clientWidth) return true;
    }
    return false;
  };
  const out = { overflow: Math.max(0, document.documentElement.scrollWidth - vw) };
  // Elements past the right edge (not inside a deliberate horizontal scroller)
  out.offRight = [...document.querySelectorAll("body *")].filter((e) => vis(e) && e.children.length === 0 && e.getBoundingClientRect().right > vw + 1 && !inScroller(e) && getComputedStyle(e).position !== "fixed").slice(0, 5).map(label);
  // Clipped text: text containers whose content is cut off
  out.clipped = [...document.querySelectorAll("body *")].filter((e) => {
    if (!vis(e) || !e.innerText || e.children.length > 1 || e.innerText.length > 160 || e.getAttribute("aria-hidden") === "true") return false;
    const r0 = e.getBoundingClientRect();
    if (r0.width <= 2 || r0.height <= 2) return false; // visually hidden (screen-reader) text
    const s = getComputedStyle(e);
    const hidesX = /hidden|clip/.test(s.overflowX) || s.textOverflow === "ellipsis";
    const hidesY = /hidden|clip/.test(s.overflowY) || +s.webkitLineClamp > 0;
    return (hidesX && e.scrollWidth > e.clientWidth + 2) || (hidesY && e.scrollHeight > e.clientHeight + 2);
  }).slice(0, 6).map(label);
  // Touch targets
  const min = child ? 44 : 24;
  const targets = [...document.querySelectorAll("a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=radio], [role=checkbox], [role=link], label:has(input)")].filter(vis);
  const inline = (e) => e.tagName === "A" && getComputedStyle(e).display === "inline" && /P|LI|SPAN|SMALL/.test(e.parentElement.tagName);
  const small = targets.filter((e) => {
    if (e.tagName === "INPUT" && /radio|checkbox/.test(e.type) && e.closest("label")) return false;
    if (!child && inline(e)) return false;
    const r = e.getBoundingClientRect();
    return r.width < min || r.height < min;
  });
  out.targets = targets.length;
  out.small = small.slice(0, 8).map((e) => { const r = e.getBoundingClientRect(); return `${label(e)} ${Math.round(r.width)}x${Math.round(r.height)}`; });
  out.smallCount = small.length;
  // Tiny text
  const minFont = child ? 14 : 12;
  const tiny = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = walker.nextNode()); ) {
    const t = n.textContent.trim(), e = n.parentElement;
    if (!t || !e || !vis(e)) continue;
    const fs = parseFloat(getComputedStyle(e).fontSize);
    if (fs < minFont) tiny.add(`${t.slice(0, 30)} (${fs}px)`);
  }
  out.tiny = [...tiny].slice(0, 6);
  out.tinyCount = tiny.size;
  // Fonts in use
  const fam = (sel) => { const e = [...document.querySelectorAll(sel)].find(vis); return e ? getComputedStyle(e).fontFamily.split(",")[0].replace(/["']/g, "") : null; };
  out.fonts = { heading: fam("h1, h2"), body: fam("main p, main li, p"), button: fam("main button, button") };
  // How much of a wide screen the content uses
  const boxes = [...document.querySelectorAll("main *, body > div *")].filter((e) => vis(e) && e.children.length === 0 && (e.innerText || "").trim()).map((e) => e.getBoundingClientRect());
  if (boxes.length) {
    const left = Math.max(0, Math.min(...boxes.map((r) => r.left))), right = Math.min(vw, Math.max(...boxes.map((r) => r.right)));
    out.contentWidth = Math.round(right - left);
    out.contentShare = +((right - left) / vw).toFixed(2);
  }
  const h1 = [...document.querySelectorAll("h1")].find(vis);
  out.h1Top = h1 ? Math.round(h1.getBoundingClientRect().top + scrollY) : null;
  out.pageHeight = document.documentElement.scrollHeight;
  out.screens = +(document.documentElement.scrollHeight / vh).toFixed(1);
  out.title = (h1 && h1.innerText.trim().slice(0, 60)) || document.title;
  return out;
}

const code = () => {
  const key = Buffer.from("learnersdemoadminmadeupsecret001");
  const c = Buffer.alloc(8);
  c.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)));
  const h = createHmac("sha1", key).update(c).digest(), o = h[h.length - 1] & 15;
  return String((((h[o] & 127) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3]) % 1e6).padStart(6, "0");
};

(async () => {
  const b = await chromium.launch({ executablePath: process.env.SWEEP_CHROME });
  // Admin: made-up demo admin with its made-up two-step key
  {
    const ctx = await b.newContext({ extraHTTPHeaders: { "x-forwarded-for": "198.51.60.6" } });
    const page = await ctx.newPage();
    await page.goto(base + "/login");
    await page.getByLabel("Email").fill("demo.admin@example.com");
    await page.getByLabel("Password", { exact: true }).fill("demo-password-123");
    await page.getByRole("button", { name: "Log in" }).click();
    await page.getByLabel("6-digit code").fill(code());
    await page.getByRole("button", { name: "Continue" }).click();
    await page.waitForURL(/\/account$/);
    await ctx.storageState({ path: stem + "-admin.state.json" });
    await page.goto(base + "/admin", { waitUntil: "networkidle" });
    const topic = await page.locator("a[href^='/admin/topics/']").first().getAttribute("href").catch(() => null);
    d.admin = { "/admin": [{ url: "/admin" }], "/admin/two-step": [{ url: "/admin/two-step" }] };
    if (topic) d.admin["/admin/topics/[id]"] = [{ url: topic }];
    ROLES.push(["admin", "admin", "admin"]);
    await ctx.close();
  }
  // Parent: a fresh login (setting up the family device logs the parent out of that browser)
  {
    const ctx = await b.newContext({ extraHTTPHeaders: { "x-forwarded-for": "198.51.62.6" } });
    const page = await ctx.newPage();
    await page.goto(base + "/login");
    await page.getByLabel("Email").fill("demo.parent@example.com");
    await page.getByLabel("Password", { exact: true }).fill("demo-password-123");
    await page.getByRole("button", { name: "Log in" }).click();
    await page.waitForURL(/\/account$/);
    await ctx.storageState({ path: stem + "-parent.state.json" });
    await ctx.close();
  }
  // Parent extras the link crawl stops short of (Thabo has check-up history; Ayanda a journey)
  const ids = Object.fromEntries((d.parent["/account/children/[id]"] || []).map((x) => [x.url, 1]));
  d.parent["/account/children/[id]/checkup"] = [{ url: "/account/children/f4670bbd-f798-4bfe-b688-a583222cadd3/checkup" }];
  d.parent["/account/children/[id]/learning"] = [{ url: "/account/children/0a715329-e265-4df5-8caa-42c2271ee437/learning" }];
  void ids;
  const results = [];
  for (const [role, state, kind] of ROLES) {
    if (!d[role] || (process.env.ONLY && !process.env.ONLY.split(",").includes(role))) continue;
    const child = kind.startsWith("learner") || kind === "device";
    const ctx = await b.newContext({
      storageState: state ? `${stem}-${state}.state.json` : undefined,
      extraHTTPHeaders: { "x-forwarded-for": `198.51.61.${role.length * 13}` },
    });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e.message).slice(0, 120)));
    for (const [pat, list] of Object.entries(d[role])) {
      if (!list.length || !extra(role, pat)) continue;
      const { url } = list[0];
      const name = `${kind}--${pat.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "")}`;
      for (const [size, w, h, shot] of SIZES) {
        errors.length = 0;
        await page.setViewportSize({ width: w, height: h });
        const res = await page.goto(base + url, { waitUntil: "networkidle" }).catch((e) => ({ status: () => "ERR " + e.message.slice(0, 60) }));
        await page.waitForFunction(() => !/^\s*(Loading|Laai)\.\.\./m.test(document.body.innerText), null, { timeout: 10000 }).catch(() => {});
        await page.waitForTimeout(250);
        const finalPath = new URL(page.url()).pathname;
        const m = await page.evaluate(measure, child).catch((e) => ({ error: e.message }));
        const row = { role, kind, pattern: pat, url, size, w, h, status: res && res.status(), redirectedTo: finalPath !== url.split("?")[0] ? finalPath : null, errors: [...errors], ...m };
        results.push(row);
        if (shot) await page.screenshot({ path: `${outDir}/shots/${name}--${size}.jpg`, type: "jpeg", quality: 55 });
      }
      const last = results.filter((r) => r.pattern === pat && r.role === role);
      console.log(role.padEnd(7), pat.padEnd(50), last.map((r) => `${r.overflow ? "O" : ""}${r.clipped?.length ? "C" : ""}${r.smallCount ? "s" + r.smallCount : ""}${r.tinyCount ? "t" + r.tinyCount : ""}` || ".").join(" "));
    }
    await ctx.close();
  }
  await b.close();
  const prev = process.env.ONLY && fs.existsSync(outDir + "/measurements.json") ? JSON.parse(fs.readFileSync(outDir + "/measurements.json", "utf8")).filter((r) => !process.env.ONLY.split(",").includes(r.role)) : [];
  fs.writeFileSync(outDir + "/measurements.json", JSON.stringify([...prev, ...results], null, 1));
  fs.writeFileSync(file, JSON.stringify(d, null, 1));
})();
