/**
 * The Stage 49b teacher review: writes the content sheet and its pictures, then the Word document.
 *   npm run review:ideas [-- --chromium=/path/to/chromium]
 *
 * - docs/review/stage-49b-content.md and docs/review/stage-49b-pictures/*.svg (a test checks
 *   the sheet is up to date)
 * - docs/review/word/13-grade6-fractions-ideas.docx: the review frame
 *   (docs/review/stage-49b-teacher-review.md) followed by the content, with the pictures as PNG.
 *   Needs pandoc and the Chromium that Playwright uses (to turn the pictures into PNG for Word).
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { readDiagnosticFile } from "@/diagnosis/import";
import { CONTENT_FILE, readIdeaContent } from "@/learning/idea-content";
import { ideasReviewSheet, PICTURE_FOLDER } from "@/learning/ideas-review-sheet";

const SOURCE = "data/diagnostics/grade6_fractions_ideas.json";
const SHEET = "docs/review/stage-49b-content.md";
const FRAME = "docs/review/stage-49b-teacher-review.md";
const PICTURES = join("docs/review", PICTURE_FOLDER);
const WORD = "docs/review/word/13-grade6-fractions-ideas.docx";

async function main() {
  const browserPath = process.argv.find((a) => a.startsWith("--chromium="))?.split("=")[1];
  const names = Object.fromEntries(
    readDiagnosticFile("data/diagnostics/grade6_fractions.json").misconceptions.map((m) => [
      m.code,
      m.name,
    ]),
  );
  const sheet = ideasReviewSheet(readIdeaContent(CONTENT_FILE), SOURCE, names);

  // The sheet and its pictures (replaced whole, so no old picture is left behind).
  rmSync(PICTURES, { recursive: true, force: true });
  mkdirSync(PICTURES, { recursive: true });
  for (const [name, svg] of sheet.pictures) writeFileSync(join(PICTURES, name), svg);
  writeFileSync(SHEET, sheet.markdown);
  execFileSync("npx", ["prettier", "--write", SHEET], { stdio: "inherit" });
  console.log(`Wrote ${SHEET} and ${sheet.pictures.size} pictures`);

  // PNG copies for Word (Word does not show SVG made this way).
  const work = mkdtempSync(join(tmpdir(), "review-ideas-"));
  const browser = await chromium.launch(browserPath ? { executablePath: browserPath } : {});
  const page = await browser.newPage({ deviceScaleFactor: 2 });
  for (const [name, svg] of sheet.pictures) {
    await page.setContent(`<body style="margin:0;background:#fff">${svg}</body>`);
    await page.locator("svg").screenshot({ path: join(work, name.replace(/\.svg$/, ".png")) });
  }
  await browser.close();

  const content = readFileSync(SHEET, "utf8").replace(
    new RegExp(`${PICTURE_FOLDER}/([\\w-]+)\\.svg`, "g"),
    (_, n: string) => join(work, `${n}.png`),
  );
  const md = join(work, "review.md");
  writeFileSync(
    md,
    `${readFileSync(FRAME, "utf8")}\n\n\\newpage\n\n${content.replace(/^# /m, "# Content: ")}`,
  );
  const reference = join(work, "reference.docx");
  execFileSync("pandoc", ["-o", reference, "--print-default-data-file", "reference.docx"]);
  mkdirSync("docs/review/word", { recursive: true });
  execFileSync("pandoc", [
    md,
    "-f",
    "markdown-smart",
    "-o",
    WORD,
    "--toc",
    "--toc-depth=2",
    `--reference-doc=${reference}`,
    "--metadata",
    "title=Teacher review: Grade 6 fractions, finding the missing idea and teaching it (DRAFT)",
  ]);
  rmSync(work, { recursive: true, force: true });
  console.log(`Wrote ${WORD}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
