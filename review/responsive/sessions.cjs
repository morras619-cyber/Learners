/* Maintainer-only: open the learner screens that start with a button (practice, practice test,
   check-up, lesson, journey) for the made-up demo children on a LOCAL server, and add their
   addresses to the discovery file. Changes only the local demo data.
   Usage: node sessions.cjs http://localhost:3100 discovered.json */
const { chromium } = require(process.env.PW_MODULE || "playwright");
const fs = require("fs");
const [base, file] = process.argv.slice(2);
if (!/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(base)) throw new Error("local servers only");
const d = JSON.parse(fs.readFileSync(file, "utf8"));
const stem = file.replace(/\.json$/, "");
const add = (kid, pat, url) => {
  d[kid][pat] = d[kid][pat] || [];
  if (!d[kid][pat].some((x) => x.url === url)) d[kid][pat].push({ url, status: 200 });
  console.log(kid, pat, url);
};
const path = (page) => new URL(page.url()).pathname + new URL(page.url()).search;

async function tryStep(label, fn) {
  try {
    await fn();
  } catch (e) {
    console.log("skipped:", label, String(e.message).split("\n")[0]);
  }
}

(async () => {
  const b = await chromium.launch({ executablePath: process.env.SWEEP_CHROME });
  for (const kid of ["Lindi", "Anri", "Thabo", "Kabelo"]) {
    const ctx = await b.newContext({ storageState: `${stem}-${kid}.state.json`, extraHTTPHeaders: { "x-forwarded-for": `198.51.33.${kid.length * 11}` } });
    const page = await ctx.newPage();
    const visible = (loc) => loc.filter({ visible: true }).first();
    // Maths subject page
    await tryStep("maths", async () => {
      await page.goto(base + "/kids/subjects/MATH", { waitUntil: "networkidle" });
      add(kid, "/kids/subjects/[code]", "/kids/subjects/MATH");
    });
    // Practice from the first topic with a Start practice button
    await tryStep("practice", async () => {
      for (const t of d[kid]["/kids/topics/[id]"] || []) {
        await page.goto(base + t.url, { waitUntil: "networkidle" });
        const start = visible(page.getByRole("button", { name: /Start practice|Begin oefen|Begin/ }));
        if (await start.count()) {
          await start.click();
          await page.waitForURL(/\/kids\/practice\//);
          add(kid, "/kids/practice/[id]", path(page));
          // answer once (first option or a typed 0) to reach the help / feedback state
          const opt = visible(page.locator("form button[name], form [role=radio], form label"));
          if (await opt.count()) await opt.click().catch(() => {});
          const box = visible(page.locator("form input[type=text], form input[inputmode]"));
          if (await box.count()) await box.fill("0").catch(() => {});
          const check = visible(page.getByRole("button", { name: /^(Check|Kontroleer|Submit|Gee antwoord)/ }));
          if (await check.count()) {
            await check.click().catch(() => {});
            await page.waitForLoadState("networkidle");
            add(kid, "/kids/practice/[id] (after answer)", path(page) + (path(page).includes("?") ? "&" : "?") + "state=answered");
          }
          break;
        }
      }
    });
    // Practice test from the calendar
    await tryStep("test", async () => {
      await page.goto(base + "/kids/calendar", { waitUntil: "networkidle" });
      const t = visible(page.getByRole("button", { name: /practice test|oefentoets/i }));
      if (await t.count()) {
        await t.click();
        await page.waitForURL(/\/kids\/test\//);
        add(kid, "/kids/test/[id]", path(page));
      }
    });
    // Check-up and journey from Maths topics
    await tryStep("checkup/journey/lesson", async () => {
      await page.goto(base + "/kids/subjects/MATH", { waitUntil: "networkidle" });
      const topics = await page.locator("a[href*='/kids/topics/']").evaluateAll((as) => [...new Set(as.map((a) => new URL(a.href).pathname))]);
      let gotCheck = false, gotLesson = false;
      for (const t of topics.slice(0, 40)) {
        if (gotCheck && gotLesson) break;
        await page.goto(base + t, { waitUntil: "networkidle" });
        add(kid, "/kids/topics/[id]", t);
        if (!gotLesson) {
          const learn = visible(page.getByRole("button", { name: /Let's learn this|Kom ons leer/ }));
          if (await learn.count()) {
            await learn.click();
            await page.waitForURL(/\/kids\/(lesson|journey)\//);
            add(kid, path(page).includes("/lesson/") ? "/kids/lesson/[skillId]" : "/kids/journey/[id]", path(page));
            gotLesson = true;
            await page.goto(base + t, { waitUntil: "networkidle" });
          }
        }
        if (!gotCheck) {
          const c = visible(page.getByRole("button", { name: /Start the check-up|Begin die toets|check-up/i }));
          if (await c.count()) {
            await c.click();
            await page.waitForURL(/\/kids\/(checkup|lesson)\//);
            add(kid, "/kids/checkup/[id]", path(page));
            gotCheck = true;
          }
        }
      }
    });
    // Mission start
    await tryStep("mission", async () => {
      await page.goto(base + "/kids/mission", { waitUntil: "networkidle" });
      const s = visible(page.getByRole("button", { name: /^(Start|Begin)$/ }));
      if (await s.count()) {
        await s.click();
        await page.waitForLoadState("networkidle");
        if (!/\/kids\/mission$/.test(page.url())) add(kid, "/kids/mission → " + new URL(page.url()).pathname.replace(/[0-9a-f-]{32,36}/, "[id]"), path(page));
      }
    });
    await ctx.close();
  }
  // Device screens: family picker, PIN pad, link page
  const dev = await b.newContext({ storageState: `${stem}-device.state.json` });
  const page = await dev.newPage();
  await page.goto(base + "/kids", { waitUntil: "networkidle" });
  d.device = { "/kids": [{ url: "/kids", status: 200 }] };
  const first = await page.locator("a[href^='/kids/']").first().getAttribute("href");
  d.device["/kids/[childId]"] = [{ url: first, status: 200 }];
  d.device["/kids/link"] = [{ url: "/kids/link", status: 200 }];
  await dev.close();
  await b.close();
  fs.writeFileSync(file, JSON.stringify(d, null, 1));
})();
