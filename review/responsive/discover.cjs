/* Maintainer-only: find every web screen reachable by the made-up demo family on a LOCAL server.
   Follows links only (GET), plus the child PIN pad. Never run against a hosted site.
   Usage: node discover.cjs http://localhost:3100 out.json */
const { chromium } = require(process.env.PW_MODULE || "playwright");
const [base = "http://localhost:3100", out = "discovered.json"] = process.argv.slice(2);
if (!/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(base)) throw new Error("local servers only");
const pattern = (p) =>
  p
    .replace(/\/(c[a-z0-9]{20,}|[0-9a-f-]{32,36}|\d+)(?=\/|$)/g, "/[id]")
    .replace(/\/subjects\/[^/]+/, "/subjects/[code]")
    .replace(/\/lesson\/[^/]+/, "/lesson/[skillId]");
const SKIP = /\/(logout|sign-?out|api)\b|\.(pdf|json|csv|zip)$|download|export/i;

async function crawl(page, starts, scope, limit = 3) {
  const seen = new Map(); // pattern -> [urls]
  const queue = [...starts];
  const visited = new Set();
  while (queue.length) {
    const u = queue.shift();
    if (visited.has(u)) continue;
    visited.add(u);
    const pat = pattern(new URL(u).pathname);
    const list = seen.get(pat) || [];
    if (list.length >= limit) continue;
    const res = await page.goto(u, { waitUntil: "networkidle" }).catch(() => null);
    await page.waitForFunction(() => !/^\s*(Loading|Laai)\.\.\./m.test(document.body.innerText), null, { timeout: 15000 }).catch(() => {});
    const final = new URL(page.url()).pathname;
    if (pattern(final) !== pat) continue; // redirected
    list.push({ url: new URL(u).pathname + new URL(u).search, status: res && res.status() });
    seen.set(pat, list);
    const links = await page.$$eval("a[href]", (as) => as.map((a) => a.href));
    for (const l of links) {
      const x = new URL(l);
      if (x.origin !== base || SKIP.test(x.pathname) || !scope.test(x.pathname)) continue;
      x.hash = "";
      if (!visited.has(x.href)) queue.push(x.href);
    }
  }
  return Object.fromEntries([...seen].sort());
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.SWEEP_CHROME });
  const result = {};
  const ip = () => `198.51.${1 + Math.floor(Math.random() * 250)}.${1 + Math.floor(Math.random() * 250)}`;
  // public
  let ctx = await browser.newContext({ extraHTTPHeaders: { "x-forwarded-for": ip() } });
  let page = await ctx.newPage();
  result.public = await crawl(page, [base + "/", base + "/login", base + "/signup"], /^\/(login|signup|privacy|terms|consent|kids\/link)?$|^\/(privacy|terms|consent|kids\/link)$/);
  await ctx.close();
  // parent
  ctx = await browser.newContext({ extraHTTPHeaders: { "x-forwarded-for": ip() } });
  page = await ctx.newPage();
  await page.goto(base + "/login");
  await page.getByLabel("Email").fill("demo.parent@example.com");
  await page.getByLabel("Password", { exact: true }).fill("demo-password-123");
  await page.getByRole("button", { name: "Log in" }).click();
  await page.waitForURL(/\/account$/);
  await ctx.storageState({ path: out.replace(/\.json$/, "") + "-parent.state.json" });
  result.parent = await crawl(page, [base + "/account"], /^\/account/);
  // children: set this browser up as the family device once (this logs the parent out here)
  const stem = out.replace(/\.json$/, "");
  await page.goto(base + "/account");
  const setUp = page.getByRole("button", { name: "Set up this device for my children" });
  await setUp.waitFor({ timeout: 30000 });
  await setUp.click();
  await page.waitForURL(/\/kids$/);
  await ctx.storageState({ path: stem + "-device.state.json" });
  await ctx.close();
  for (const [name, pin] of [["Lindi", "1234"], ["Anri", "1357"], ["Kabelo", "2468"], ["Thabo", "3579"]]) {
    ctx = await browser.newContext({ storageState: stem + "-device.state.json", extraHTTPHeaders: { "x-forwarded-for": ip() } });
    page = await ctx.newPage();
    await page.goto(base + "/kids");
    await page.getByRole("link", { name: new RegExp(name) }).click();
    for (const d of pin) await page.getByRole("button", { name: d, exact: true }).click();
    await page.waitForURL(/\/kids\/home$/);
    await ctx.storageState({ path: stem + `-${name}.state.json` });
    result[name] = await crawl(page, [base + "/kids/home"], /^\/kids\/./, 2);
    await ctx.close();
  }
  await browser.close();
  require("fs").writeFileSync(out, JSON.stringify(result, null, 1));
  for (const [k, v] of Object.entries(result)) console.log(k, Object.keys(v).length, Object.keys(v).join(" "));
})();
