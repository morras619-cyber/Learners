import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

/**
 * The founder asked us not to write "die toep" in Afrikaans: say "Wraggies" instead
 * (docs/standards/afrikaans-language-standard.md, section 3). This check reads the wording files of
 * the website and the phone. Question files are not read: a real text may speak about "'n toep".
 */
const ROOT = path.resolve(__dirname, "../..");
const BANNED = /\b(?:die|dié|hierdie|ons|jou|u)\s+toep\b/i;

/**
 * Parent wording that still says "die toep". The parent work empties this list: when a file is
 * clean, the second test below fails until its name is taken out.
 */
const PARENT_FILES_STILL_TO_DO = [
  "src/i18n/parent/af.ts",
  "src/i18n/practice-exam.ts",
  "mobile/parentWords.cjs",
];

function filesIn(folder: string, ending: RegExp, deep: boolean): string[] {
  return readdirSync(path.join(ROOT, folder), { withFileTypes: true }).flatMap((entry) => {
    const name = `${folder}/${entry.name}`;
    if (entry.isDirectory()) return deep ? filesIn(name, ending, deep) : [];
    return ending.test(entry.name) && !entry.name.includes(".test.") ? [name] : [];
  });
}

const WORDING_FILES = [
  ...filesIn("src/i18n", /\.tsx?$/, true),
  ...filesIn("src/practice/words", /\.ts$/, true),
  ...filesIn("src/games/pizza", /\.tsx?$/, true),
  ...filesIn("scripts/pizza-preview", /\.js$/, false),
  ...filesIn("mobile", /\.c?js$/, false),
];

function linesWithBannedWords(file: string): string[] {
  return readFileSync(path.join(ROOT, file), "utf8")
    .split("\n")
    .flatMap((line, i) => (BANNED.test(line) ? [`${file}:${i + 1} ${line.trim()}`] : []));
}

describe('Afrikaans wording says "Wraggies", not "die toep"', () => {
  it("has no such words in the free website and phone wording files", () => {
    expect(WORDING_FILES.length).toBeGreaterThan(50);
    const found = WORDING_FILES.filter((file) => !PARENT_FILES_STILL_TO_DO.includes(file)).flatMap(
      linesWithBannedWords,
    );
    expect(found).toEqual([]);
  });

  it("lists only parent files that still need the change", () => {
    const clean = PARENT_FILES_STILL_TO_DO.filter((file) => !linesWithBannedWords(file).length);
    expect(clean).toEqual([]);
  });
});
