/**
 * THE ONE-STEP RESULTS A JOURNEY'S LESSONS SHOW ("27 + 15 = 42"), read from the lessons
 * themselves, so a file cannot forget one in its lessonFacts list (audit, 25 December 2026).
 * validate.ts fails a file with lessonFacts when a result found here is missing from it.
 *
 * Read from the words (English and Afrikaans):
 *   - sums, either way round: "27 + 15 = 42", "78 = 70 + 8";
 *   - numbers in two parts: "25 is 20 and 5";
 *   - the last step of a rule: "5 + 3 × 7 = 26" (19 + 7), "3 × 2 + 15 = 21" (6 + 15);
 *   - number patterns and lists with equal jumps: "5, 12, 19, 26" (5 + 7, 12 + 7, 19 + 7).
 * Read from the pictures:
 *   - number lines: every jump (47 to 57: 47 + 10), and jumps from 0 (12 is 2 × 6);
 *   - rows of dots (3 × 6), tens and ones sticks (40 + 2), and every column of a table.
 *
 * NOT read: sums of three or more parts (100 + 120 + 14), results a child would work out from
 * more than one screen, and fractions; those stay a reviewer's job.
 */
import type { JourneyFile } from "./schema";

type Picture = {
  kind: string;
  numbers?: (number | null)[];
  step?: number;
  rows?: number;
  cols?: number;
  tens?: number;
  ones?: number;
  columns?: (string | null)[][];
};

const ALONE = String.raw`(?<![\d,]|[+−×÷] )`;
const END = String.raw`(?!\d| [+−×÷] \d)`;
const SUM = new RegExp(`${ALONE}(\\d+) ([+−×÷]) (\\d+) = (\\d+)(?!\\d)`, "g");
const TURNED = new RegExp(`(?<!\\d)(\\d+) = (\\d+) ([+−×÷]) (\\d+)${END}`, "g");
const PARTS = /(?<!\d)(\d+) is (\d+) (?:and|en) (\d+)(?!\d)/g;
const FROM_START = new RegExp(`${ALONE}(\\d+) ([+−]) (\\d+) × (\\d+) = (\\d+)(?!\\d)`, "g");
const RULE = new RegExp(`${ALONE}(\\d+) × (\\d+) ([+−]) (\\d+) = (\\d+)(?!\\d)`, "g");
const LIST = /\d+(?:, \d+)+(?: (?:and|en) \d+)?/g;

export function shownFacts(file: Pick<JourneyFile, "lessons">): string[] {
  const found = new Set<string>();
  const add = (a: number, op: string, b: number) => {
    const c = op === "+" ? a + b : op === "−" ? a - b : op === "×" ? a * b : a / b;
    if (a > 0 && b > 0 && c > 0 && Number.isInteger(c)) found.add(`${a} ${op} ${b} = ${c}`);
  };
  const jumps = (n: readonly (number | null)[]) => {
    n.slice(1).forEach((to, i) => {
      const from = n[i];
      if (from !== null && to !== null && from !== to)
        add(Math.min(from, to), "+", Math.abs(to - from));
    });
  };
  const words = (text: string) => {
    // Money and the app's no-break spaces read as plain numbers.
    const t = text.replace(/\u00a0/g, " ").replace(/R(?=\d)/g, "");
    for (const m of t.matchAll(SUM)) add(+m[1], m[2], +m[3]);
    for (const m of t.matchAll(TURNED)) add(+m[2], m[3], +m[4]);
    for (const m of t.matchAll(PARTS)) if (+m[2] + +m[3] === +m[1]) add(+m[2], "+", +m[3]);
    for (const m of t.matchAll(FROM_START)) {
      const before = +m[3] - 1;
      add(m[2] === "+" ? +m[1] + before * +m[4] : +m[1] - before * +m[4], m[2], +m[4]);
    }
    for (const m of t.matchAll(RULE)) add(+m[1] * +m[2], m[3], +m[4]);
    for (const m of t.matchAll(LIST)) {
      const n = m[0].match(/\d+/g)!.map(Number);
      const d = n[1] - n[0];
      // 1, 2, 3 are the inputs of a table, not a pattern to learn from.
      if (n.length >= 3 && Math.abs(d) > 1 && n.every((x, i) => !i || x - n[i - 1] === d)) jumps(n);
    }
  };
  for (const s of file.lessons.flatMap((l) => l.screens)) {
    words(s.en);
    words(s.af);
    for (const p of [s.picture, s.pictureAf] as (Picture | undefined)[]) {
      if (!p) continue;
      if (p.kind === "numberLine" && p.numbers) {
        jumps(p.numbers);
        if (p.numbers[0] === 0 && p.step)
          for (const v of p.numbers) if (v) add(v / p.step, "×", p.step);
      }
      if (p.kind === "dots") add(p.rows!, "×", p.cols!);
      if (p.kind === "bundles") add(p.tens! * 10, "+", p.ones!);
      if (p.kind === "table")
        for (const [top, bottom] of p.columns!) if (top && bottom) words(`${top} = ${bottom}`);
    }
  }
  return [...found];
}
