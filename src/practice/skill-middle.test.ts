/**
 * Two lessons can end with the same line and still work differently on the way ("50% is half", and
 * "10%, and then two times that"). skill-methods.test.ts sees only the last line. This test sees the
 * steps before it: where the lessons of one skill do not all take the same steps, the skill stands in
 * MIDDLE with how many ways there are and why it still is one skill, or its name is split
 * (skill-kinds.ts, ASKS). No teacher has judged these reasons (open question 621).
 */
import { describe, expect, it } from "vitest";
import { lessons, plain, ROWS } from "./how-to/test-lessons";
import { withoutNumbers } from "./skill-methods";
import { ALLOWED_KINDS, skillName, taughtSkill } from "./skill-kinds";

const MIDDLE: Record<string, [ways: number, why: string]> = {
  "order-numbers": [
    12,
    "which place decides: always the first one, from the left, where they differ; small ones by counting",
  ],
  "compare-symbol#count": [
    4,
    "the number that comes later when you count is more, for a sign or for words",
  ],
  "compare-symbol#tens and ones": [
    12,
    "tens first, and only when those are the same the ones; no tens at all is less",
  ],
  "compare-symbol#digits": [
    8,
    "more digits is more; as many: the first place from the left that differs decides",
  ],
  "number-neighbours#up, jumps": [3, "jumps of one, or one jump of ten"],
  "number-neighbours#down, jumps": [3, "jumps of one, or one jump of ten"],
  "number-neighbours#down, tens and ones": [
    4,
    "only the tens change, whether there are ones or not",
  ],
  "number-neighbours#up, tens and ones": [3, "only the tens change, whether there are ones or not"],
  "number-names#number, tens first": [2, "without ones the last digit is 0"],
  "number-names#words, teens": [
    2,
    "fourteen is made as the others; thirteen and fifteen change their first part",
  ],
  "number-names#number, hundreds first": [
    4,
    "the hundreds, then the rest; nothing for the tens or the ones is a 0",
  ],
  "number-names#words, tens first": [2, "without ones only the word for the tens is left"],
  "number-names#words, hundreds first": [2, "the hundreds, then the rest in words"],
  "add-subtract-within#−, jumps": [2, "one jump, or a few: the start is not counted"],
  "add-subtract-within#+, jumps": [2, "one jump, or a few: the start is not counted"],
  "add-subtract-within#+, bigger first, jump": [
    3,
    "on from the bigger number; past a ten the jump is made in two parts",
  ],
  "add-subtract-within#−, jump up": [
    3,
    "how far from the smaller to the bigger number; past a ten in two jumps",
  ],
  "add-subtract-within#+, break up": [
    5,
    "biggest part first, also with hundreds; past a ten the ones go in two parts (size: question 621)",
  ],
  "add-subtract-within#−, break up": [
    5,
    "biggest part first, also with hundreds; past a ten the ones go in two parts (size: question 621)",
  ],
  "add-subtract-within#+, bigger first, break up": [
    5,
    "biggest part first, also with hundreds; past a ten the ones go in two parts (size: question 621)",
  ],
  "add-subtract-within#+, swap ten": [
    14,
    "the same step in another place, or in more than one (how many: question 621)",
  ],
  "add-subtract-within#−, under each other": [
    4,
    "place by place without an exchange, for three places or four",
  ],
  "add-subtract-within#−, open ten": [
    22,
    "the same step in another place, or in more than one (how many: question 621)",
  ],
  "add-subtract-within#+, under each other": [
    5,
    "place by place without an exchange, for three places or four",
  ],
  "add#swap ten": [
    10,
    "the same step in another place, or in more than one (how many: question 621)",
  ],
  "add#break up": [2, "biggest part first; past a ten the units go in two parts"],
  "add#bigger first, break up": [2, "biggest part first; past a ten the units go in two parts"],
  "add#under each other": [2, "place by place without an exchange, for three places or four"],
  "subtract#break up": [2, "biggest part first; past a ten the units go in two parts"],
  "subtract#jump up": [3, "how far from the smaller to the bigger number; past a ten in two jumps"],
  "subtract#open ten": [
    16,
    "the same step in another place, or in more than one (how many: question 621)",
  ],
  "subtract#under each other": [2, "place by place without an exchange, for three places or four"],
  "divide#tens of groups": [
    3,
    "the biggest lot of groups first: hundreds, tens, then the rest; whole tens leave no rest",
  ],
  "expand-number": [13, "which part is missing; with sticks for two digits, in a table for more"],
  "round-off": [2, "the nearer end; exactly halfway goes up, and the last line says so each time"],
  "missing-addend": [
    5,
    "how far from the part to the whole: drawn, in small jumps, or to the next ten first",
  ],
  "multiply#break up": [
    4,
    "one number in parts, or both: every part times every part, then add (size: question 621)",
  ],
  "divide-remainder#tens of groups": [
    3,
    "the biggest lot of groups first: hundreds, tens, then the rest; whole tens leave no rest",
  ],
  "prime-factors": [3, "split until every part is a prime number: after one split, or after more"],
  "name-fraction": [2, "one part coloured, or more: coloured out of all"],
  "share-equally": [2, "every thing in equal parts; more things than friends gives wholes too"],
  "equivalent-fraction#grow as many times": [
    3,
    "the other number grows as many times, from one part, from more, or from a whole",
  ],
  "decimal-place-value": [3, "the first, the second or the third place after the comma"],
  "shape-pattern": [2, "the part that comes again, with two shapes in it or more"],
  symmetry: [3, "fold every way and count the folds that match: none, one or more"],
  transformation: [
    3,
    "the same two looks (does it face the same way, is it a mirror picture) end in slide, turn or flip",
  ],
  perimeter: [3, "all the way round; then a quicker way to add the same sides"],
  "area-count": [
    2,
    "rows times squares in a row, and what sticks out is added (is that the same: question 621)",
  ],
  "time-passed": [5, "whole rounds of the long hand, and then half a round if there is one"],
  "time-interval": [
    4,
    "to the full hour, whole hours, what is left: a part that is not there is left out",
  ],
  "count-objects#one by one": [2, "one by one; of many, the two full rows first"],
  "missing-number#+": [
    7,
    "how far from the part to the whole: drawn, in small jumps, or to the next ten first",
  ],
  "read-clock#minutes": [
    5,
    "the short hand, then the long one; on the hour it is the other way round",
  ],
  "convert-decimal-units#kg-g": [
    3,
    "full kilograms and a part of one, in hundreds, tens or single grams",
  ],
  "solid-properties#faces": [2, "round the sides, then the top and the bottom, or only a bottom"],
  "name-lines#ends": [
    3,
    "look at both ends: does it stop or go on? All the names stand side by side",
  ],
  "money#altogether": [2, "two prices together, in one go or past a ten"],
  "fraction-decimal-percent#fp": [
    2,
    "how many times to 100, then that many times the top; one part, or more",
  ],
  "decimal-calc#×10": [4, "each digit moves one place or two; a 0 fills a place that is empty"],
};

const WORDS =
  /\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\w+teen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|pizzas?|pancakes?|Grapes|Apples|Mangoes|Oranges|Pears|Bananas|half|halves|thirds?|quarters?|fifths?|sixths?|sevenths?|eighths?|ninths?|tenths?|\w+day|o'clock)\b/gi;
/** The steps before the last, each by its first five words, without numbers, days, food and the like. */
const middle = (steps: readonly { say: string }[]) =>
  steps
    .slice(0, -1)
    .map((s) =>
      withoutNumbers(
        plain(s.say)
          .replace(/\btens\b/g, "N")
          .replace(WORDS, "N"),
      )
        .replace(/N-N|N( N)+/g, "N")
        .split(/\s+/)
        .slice(0, 5)
        .join(" ")
        .replace(/[.:,]$/, ""),
    )
    .join(" | ");

/** Every setting of a kind once, with so many lessons at each level. */
function waysOf(kind: string) {
  const all = ROWS.splice(0);
  const seen = new Set<string>();
  const ways = new Map<string, Map<string, string>>();
  try {
    ROWS.push(
      ...all.filter((r) => {
        const key = JSON.stringify([r.grade <= 3, r.params]);
        return r.templateKey === kind && !seen.has(key) && seen.add(key);
      }),
    );
    for (const { own, row, lesson } of lessons(kind, 40, ["en"])) {
      if (!skillName("MATH", kind, { params: row.params })) continue;
      const sum = { prompt: own.prompt, answer: String(own.answer) };
      const skill = taughtSkill("MATH", kind, row.params, { lesson, own: sum });
      if (!skill) continue;
      const found = ways.get(skill) ?? new Map<string, string>();
      const way = middle(lesson.steps);
      if (!found.has(way)) found.set(way, `${sum.prompt} => ${way}`);
      ways.set(skill, found);
    }
  } finally {
    ROWS.splice(0, ROWS.length, ...all);
  }
  return ways;
}

describe("the steps in the middle", () => {
  const known = new Set<string>();
  it.each(Object.keys(ALLOWED_KINDS.MATH))(
    "%s: one way, or a reason",
    { timeout: 120_000 },
    (kind) => {
      for (const [skill, ways] of waysOf(kind)) {
        known.add(skill);
        const [n] = MIDDLE[skill] ?? [1];
        expect(ways.size, `${skill}\n${[...ways.values()].join("\n")}`).toBe(n);
      }
    },
  );
  it("every reason is about a skill that exists", () => {
    expect(Object.keys(MIDDLE).filter((skill) => !known.has(skill))).toEqual([]);
  });
});
