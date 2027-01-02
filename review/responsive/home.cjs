/* Maintainer-only: capture the child Horizon Home on a LOCAL server in every standard format,
   in English and Afrikaans, and measure the smallest visible text, clipped labels and touch
   targets under 48. Uses saved demo sessions (made-up children) from sessions.cjs.
   Usage: node home.cjs http://localhost:3100 <discovered.json> <outDir> */
const { chromium } = require(process.env.PW_MODULE || "playwright");
const fs = require("fs");
const [base, file, out] = process.argv.slice(2);
if (!/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(base)) throw new Error("local servers only");
const stem = file.replace(/\.json$/, "");
const sizes = {
  "phone-portrait": [390, 844],
  "phone-landscape": [844, 390],
  "tablet-portrait": [768, 1024],
  "tablet-landscape": [1024, 768],
  desktop: [1440, 900],
  ultrawide: [2560, 1080],
  "compact-portrait": [320, 568],
  "compact-landscape": [568, 320],
};
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ executablePath: process.env.SWEEP_CHROME });
  const rows = [];
  // Made-up demo children and their demo PINs (prisma/demo); the linked demo device is reused.
  for (const [kid, lang, pin] of [["Lindi", "en", "1234"], ["Anri", "af", "1357"]]) {
    const login = await b.newContext({ storageState: `${stem}-device.state.json` });
    const lp = await login.newPage();
    await lp.goto(base + "/kids", { waitUntil: "networkidle" });
    await lp.getByRole("link", { name: new RegExp(kid) }).first().click();
    for (const d of pin) await lp.getByRole("button", { name: d, exact: true }).click();
    await lp.waitForURL(/\/kids\/home/);
    const state = await login.storageState();
    await login.close();
    for (const [name, [width, height]] of Object.entries(sizes)) {
      const ctx = await b.newContext({ storageState: state, viewport: { width, height } });
      const page = await ctx.newPage();
      await page.goto(base + "/kids/home", { waitUntil: "networkidle" });
      await page.waitForTimeout(400);
      const m = await page.evaluate(() => {
        const stage = document.querySelector("#dashboard");
        let min = Infinity, smallest = "";
        const clipped = [], small = [];
        for (const el of stage.querySelectorAll("*")) {
          const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
          if (!own || el.closest("dialog")) continue;
          const r = el.getBoundingClientRect();
          if (!r.width || !r.height) continue;
          const size = parseFloat(getComputedStyle(el).fontSize);
          if (size < min) { min = size; smallest = el.textContent.trim().slice(0, 40); }
          // Text cut off by its control (tiles and buttons hide overflow).
          const control = el.closest("a,button,[role=note]");
          if (!control || getComputedStyle(el).clipPath !== "none") continue;
          const box = control.getBoundingClientRect();
          if (r.bottom > box.bottom + 1 || r.right > box.right + 1 || r.left < box.left - 1 || r.top < box.top - 1)
            clipped.push(el.textContent.trim().slice(0, 30));
        }
        for (const el of stage.querySelectorAll("a,button")) {
          const r = el.getBoundingClientRect();
          if (r.width && (r.width < 48 || r.height < 48)) small.push(`${el.textContent.trim().slice(0, 20)} ${Math.round(r.width)}x${Math.round(r.height)}`);
        }
        const count = (t) => [...document.querySelectorAll("a,button")].filter((e) => e.textContent.includes(t)).length;
        return { min, smallest, clipped, small, logOut: count("Log out") + count("Teken uit"), h1: document.querySelectorAll("h1").length };
      });
      await page.screenshot({ path: `${out}/home-${lang}--${name}.jpg`, type: "jpeg", quality: 80 });
      rows.push({ lang, name, ...m });
      console.log(lang, name, JSON.stringify(m));
      await ctx.close();
    }
  }
  fs.writeFileSync(out + "/home-measurements.json", JSON.stringify(rows, null, 1));
  await b.close();
})();
