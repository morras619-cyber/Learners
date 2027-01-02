/**
 * Every kind of sum the Homework Helper takes, in every grade that has it: the example asks the
 * same task as the child's sum, and it is a lesson to do or an example that says why.
 */
import { describe, expect, it } from "vitest";
import { messagesFor } from "@/i18n";
import { seededRng } from "@/practice/numbers";
import { familiesFor, support, type Family } from "./families";
import { showSum, workedExample } from "./help";
import { handsOnLesson } from "./lesson";
import { readHomework } from "./read";

const SUMS =
  `7 + 8|34 + 27|345 + 278|4 567 + 385|15 − 8|63 − 27|503 − 178|5 × 3|2 × 7|12 × 4|20 × 3|6 × 8|34 × 6|45 × 23|56 × 100|234 × 45|15 ÷ 3|48 ÷ 4|56 ÷ 8|96 ÷ 4|3 400 ÷ 100|768 ÷ 24|17 ÷ 5|100 ÷ 7|1/5 + 2/5|4/5 − 1/5|1/2 + 1/4|1/2 + 1/3|3/4 × 8|2/3 × 4/5|3/4 of 20|25% of 80|3,4 + 2,75|12 − 7,8|3,6 × 4|2,5 × 100|1,2 × 3,4|7,2 ÷ 4|3,5 ÷ 10|3 + 4 × 2|(3 + 4) × 2|20 − 8 ÷ 4|45 + □ = 72|12 − □ = 5|□ × 4 = 20|24 ÷ □ = 6|1/2 = □/8|6/8 = 3/□|#compare:345:354|#compare:3/4:5/8|#compare:3/5:4/5|#compare:1,2:1,15|5^2|4^3|2^5|√49|∛64|−3 + 5|4 − 9|#round:345:10|#round:4567:100|#round:4567:1000|#round-decimal:3,456:2|#simplify:6/8|#units:3:m-cm|#units:300:cm-m|#units:2,5:kg-g|#units:350:g-kg|#time:3:week-day|#time:2:h-min|#perimeter-square:5|#perimeter-rectangle:6:4|#perimeter-triangle:3:4:5|#area-square:5|#area-rectangle:6:4|#area-triangle:6:4|#volume:4:3:2|#hcf:12:18|#lcm:4:6|#story-join:12:7:altogether|#story-take:15:6:left|#story-more:35:12:more|#story-groups:4:5:altogether|#story-groups:12:14:altogether|#story-share:20:4:each|#story-share:17:5:each|#story-share:96:4:each|#story-pack:20:4:groups|#story-pack:23:4:groups`.split(
    "|",
  );
/** No drafted lesson yet: an explained example. A new lesson takes its family out of this list. */
const EXPLAINED: Family[] = [
  "simplify",
  "time-units",
  "time-weeks",
  "units-decimal",
  "volume",
  "hcf-lcm",
  "story-more",
  "story-pack",
];
/** Families where only some sums have a lesson: the long numbers of Grade 3, and other forms. */
const SOMETIMES: Family[] = [
  "multiply",
  "divide",
  "power",
  "steps",
  "equivalent",
  "fraction-multiply",
];

/** An explained story: two lines to read it, the sum, and the steps of the sum itself. */
const MOST = 10;

const plain = (t: string) => t.replace(/[\u00a0\u202f]/g, " ");
const ten = (t: string) => /[×÷] 1(0| ?0{2}| 000)\b/.test(plain(t));
const table = (t: string) => /^\d{1,2} [×÷] \d$/.test(plain(t));
const bare = (prompt: string) =>
  plain(prompt.split("\n").at(-1)!)
    .replace(/^[^\d(√∛−□]+/, "")
    .replace(/ = [□?]$|\?$/, "")
    .replace(/ van /, " of ");

describe("an example for every sum that homework takes", () => {
  for (let grade = 1; grade <= 7; grade++)
    it(`Grade ${grade}`, () => {
      const seen = new Set<Family>();
      for (const text of SUMS) {
        const read = readHomework(text, grade);
        const fits = read.ok ? support(read.sum, grade) : null;
        if (!read.ok || !fits?.ok) continue;
        const { family } = fits;
        seen.add(family);
        for (const lang of ["en", "af"])
          for (let seed = 1; seed <= 4; seed++) {
            const where = `${text}, Grade ${grade}, ${lang}, ${seed}`;
            const own = showSum(read.sum, "of");
            const lesson = handsOnLesson(read.sum, grade, seededRng(seed), lang);
            if (!EXPLAINED.includes(family) && !SOMETIMES.includes(family))
              expect(lesson, where).not.toBeNull();
            const x =
              lesson ?? workedExample(read.sum, family, grade, seededRng(seed), messagesFor(lang));
            const words = plain([x.prompt, ...x.steps.map((s) => s.say)].join(" "));
            expect(x.prompt, where).not.toBe(own);
            // Enough to follow: what we do, why, and the answer.
            expect(x.steps.length, where).toBeGreaterThanOrEqual(2);
            expect(x.steps.length, where).toBeLessThanOrEqual(lesson ? 7 : MOST);
            expect(words, where).not.toMatch(
              /groups? of 1\b|groepe? van 1\b|half of x|undefined|NaN/,
            );
            // × 100 is moving digits, and × 15 is not. In the tables × 10 is a table like the others.
            if (/^[\d ,]+ [×÷] [\d ]+$/.test(plain(own)) && grade >= 4 && !table(own))
              expect(ten(x.prompt), `${where}: ${x.prompt}`).toBe(ten(own));
            // Decimal for decimal, part for part, below zero for below zero: the same family.
            const again = readHomework(bare(x.prompt), grade);
            if (/^#/.test(text) || !again.ok) continue;
            const kind = support(again.sum, grade);
            expect(kind.ok && kind.family, `${where}: ${x.prompt}`).toBe(family);
          }
      }
      expect(familiesFor(grade).filter((f) => !seen.has(f))).toEqual([]);
    });

  it("reads the examples it checks", () => {
    // Otherwise the check on the family above would pass over everything.
    for (const [text, grade] of [
      ["3,6 × 4", 7],
      ["1/2 + 1/3", 7],
      ["5 × 3", 2],
    ] as const) {
      const read = readHomework(text, grade);
      if (!read.ok) throw new Error(text);
      const x = handsOnLesson(read.sum, grade, seededRng(1), "en")!;
      expect(readHomework(bare(x.prompt), grade).ok, x.prompt).toBe(true);
    }
  });
});
