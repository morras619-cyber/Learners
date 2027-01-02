/**
 * Checks every citation in grade profiles against the source PDF: the quoted words must appear on
 * the cited PDF page (or, for a quote that runs onto the next page, on that page and the next).
 * Run locally, where docs/sources/ holds the PDFs (some are not committed):
 *
 *   npx tsx scripts/curriculum/check-profile-quotes.ts data/curriculum/profiles/*.json
 *
 * Needs pdftotext (poppler). Spaces, line breaks, dashes and quote marks are evened out before
 * comparing, because PDF text extraction changes them; the words themselves must match.
 */
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { readGradeProfile, type Citation } from "@/curriculum/grade-profile";

const pages = new Map<string, string>();

function pageText(source: string, page: number): string {
  const key = `${source}#${page}`;
  if (!pages.has(key)) {
    const path = `docs/sources/${source}`;
    const text = existsSync(path)
      ? execFileSync("pdftotext", ["-f", String(page), "-l", String(page), path, "-"], {
          encoding: "utf8",
        })
      : "";
    pages.set(key, text);
  }
  return pages.get(key)!;
}

/** Lower case, one kind of dash and quote, no spaces at all (table text splits words oddly). */
const even = (s: string) =>
  s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[‐-―−]/g, "-")
    .replace(/[‘’`´]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[•·]/g, "")
    // A word split at a line end loses its hyphen ("non-unitary" -> "nonunitary").
    .replace(/-/g, "")
    .replace(/\s+/g, "");

function found(c: Citation): boolean {
  const q = even(c.quote);
  return [0, 1].some((extra) => {
    const text = even(pageText(c.source, c.page) + (extra ? pageText(c.source, c.page + 1) : ""));
    if (text.includes(q)) return true;
    // Fractions printed as stacked digits land inside the sentence in the extracted text; a quote
    // with no digits of its own may skip them (a quote with numbers must match them exactly).
    return !/\d/.test(q) && text.replace(/\d/g, "").includes(q);
  });
}

let bad = 0;
let total = 0;
for (const path of process.argv.slice(2)) {
  const p = readGradeProfile(path);
  const cites: [string, Citation][] = [
    ...Object.entries(p.year).flatMap(([k, l]) =>
      l.cites.map((c) => [`year.${k}`, c] as [string, Citation]),
    ),
    ...p.terms.flatMap((t) => [
      ...Object.entries(t.numbers).flatMap(([k, l]) =>
        l.cites.map((c) => [`T${t.term}.${k}`, c] as [string, Citation]),
      ),
      ...t.fractions.cites.map((c) => [`T${t.term}.fractions`, c] as [string, Citation]),
    ]),
    ...p.conflicts.flatMap((x) =>
      x.sides.map((c) => [`conflict: ${x.topic}`, c] as [string, Citation]),
    ),
  ];
  for (const [where, c] of cites) {
    total++;
    if (!existsSync(`docs/sources/${c.source}`)) {
      bad++;
      console.log(`${path} ${where}: ${c.source} is not in docs/sources/`);
    } else if (!found(c)) {
      bad++;
      console.log(`${path} ${where}: not on ${c.source} p${c.page}: "${c.quote}"`);
    }
  }
}
console.log(`${total - bad} of ${total} quotes found on their cited page.`);
process.exit(bad ? 1 : 0);
