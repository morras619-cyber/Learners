/**
 * Stage 37: draws every animal in every mood on one page and saves a picture of it
 * (docs/screenshots/stage37-all-animals.png), so the founder can check the drawings.
 * Run: npx tsx scripts/design/character-sheet.tsx
 */
import { renderToStaticMarkup } from "react-dom/server";
import { chromium } from "playwright";
import { AnimalSvg, MOODS } from "../../src/components/kids/animals/kit";
import { LOOKS } from "../../src/components/kids/animals/looks";
import { AVATARS } from "../../src/lib/avatars";

const out = process.argv[2] ?? "docs/screenshots/stage37-all-animals.png";
// Only the animals that still have a code drawing (the stand-in for a missing picture).
const rows = AVATARS.flatMap((a) => {
  const look = LOOKS[a.key];
  return look ? [{ ...a, look }] : [];
})
  .map(
    (a) =>
      `<tr><th>${a.label}</th>${MOODS.map(
        (m) =>
          `<td>${renderToStaticMarkup(<AnimalSvg look={a.look} mood={m} style={{ width: 120, height: 120 }} />)}</td>`,
      ).join("")}</tr>`,
  )
  .join("");
const html = `<!doctype html><html><body style="margin:0;background:#fff7e6;font:600 18px sans-serif;color:#1b2540">
<table style="border-spacing:8px;padding:12px"><tr><th></th>${MOODS.map((m) => `<th>${m}</th>`).join("")}</tr>${rows}</table></body></html>`;

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.PW_CHROMIUM_PATH || undefined,
  });
  const page = await browser.newPage({
    viewport: { width: 700, height: 600 },
    deviceScaleFactor: 1,
  });
  await page.setContent(html);
  await page.screenshot({ path: out, fullPage: true });
  await browser.close();
  console.log("saved", out);
})();
