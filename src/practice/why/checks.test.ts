/**
 * The last check of an example, tried out: a child with the right answer must hear yes, and the
 * usual mistake must not. The faults of review round 5 (26 December 2026), one test for each kind.
 */
import { expect, it } from "vitest";
import { messagesFor } from "@/i18n";
import { waysAf } from "@/i18n/ways-af";
import { waysEn } from "@/i18n/ways-en";
import { numbersIn } from "../how-to/kit";
import { SETTINGS } from "../true-draws";
import { questionAtLevel } from "../levels";
import { seededRng } from "../numbers";
import { howToMessagesFor } from "@/i18n/how-to";
import { freshExample } from "./example";
import { checkOf, fourSided } from "./ways";

const SEED = Number(process.env.LIKE_SEED ?? Math.floor(Math.random() * 1e9));

/** The questions of some kinds with their examples, in both languages. */
function* examples(times: number, ...kinds: string[]) {
  let seed = SEED;
  for (const lang of ["en", "af"] as const) {
    const m = messagesFor(lang);
    for (const { templateKey: key, params, grade } of SETTINGS) {
      if (!kinds.includes(key)) continue;
      for (let i = 0; i < times; i++) {
        const level = ((i % 3) + 1) as 1 | 2 | 3;
        const g = questionAtLevel(key, params, level, seededRng(++seed), m);
        const choices = "choices" in g ? g.choices : undefined;
        const own = {
          prompt: g.prompt,
          answer: String(g.answer),
          choices,
          visual: g.visual,
          says: [],
        };
        const s = { own, params, grade, rng: seededRng(seed + 9), m, h: howToMessagesFor(lang) };
        const example = freshExample(key, s, level, { ...g, answer: own.answer }, lang);
        yield { key, grade, own, example, at: `seed ${seed} ${key} ${g.prompt} => ${g.answer}` };
      }
    }
  }
}

const list = (prompt: string) => numbersIn(prompt.split("\n")[1].replace(/, /g, ";"));
const many = (all: number[], n: number) => all.filter((x) => x === n).length;

it("averages: the check says yes to the right answer", () => {
  const tried = new Set<string>();
  const w = [waysEn, waysAf];
  for (const { own, example, at } of examples(60, "data-summary")) {
    if (!example) continue;
    const last = example.steps.at(-1)!.say;
    const all = list(own.prompt).sort((a, b) => a - b);
    const n = numbersIn(own.answer)[0];
    const is = (id: string) => w.some((x) => last.endsWith(x.checks[id]));
    if (is("mode")) {
      tried.add("mode");
      expect(
        all.every((x) => x === n || many(all, x) < many(all, n)),
        at,
      ).toBe(true);
    } else if (is("median")) {
      tried.add("median");
      expect(all[(all.length - 1) / 2], at).toBe(n);
    } else if (is("mean")) {
      tried.add("mean");
      expect(n * all.length, at).toBe(all.reduce((a, b) => a + b));
    } else {
      expect(is("range"), `${at}: ${last}`).toBe(true);
      expect(all[0] + n, at).toBe(all.at(-1));
    }
  }
  expect(tried.size).toBe(3);
}, 60_000);

it("a balance with loose marbles: they are counted in the check", () => {
  let loose = 0;
  for (const { own, example, at } of examples(60, "puzzle.balance")) {
    if (!example) continue;
    const [boxes, more, right] = numbersIn(own.prompt);
    const says = /loose marbles|los albasters/.test(example.steps.at(-1)!.say);
    expect(says, at).toBe(right !== undefined);
    if (right === undefined) continue;
    loose++;
    expect(boxes * Number(own.answer) + more, at).toBe(right);
  }
  expect(loose).toBeGreaterThan(5);
}, 60_000);

it("the check of a highest common factor stops a smaller common factor", () => {
  const m = messagesFor("en");
  const say = checkOf(
    "lcm-hcf",
    { prompt: "What is the highest common factor (HCF) of 50 and 20?" },
    6,
    m,
  );
  expect(say).toContain("still divide both answers");
  // 5 fits into both and is too small: 10 and 4 can still be shared by 2. 10 gives 5 and 2.
  const more = (n: number) => [2, 3, 5, 7].some((p) => (50 / n) % p === 0 && (20 / n) % p === 0);
  expect([more(5), more(10)]).toEqual([true, false]);
});

it("no example where the usual mistake gives the right answer as well", () => {
  let seen = 0;
  for (const { key, example, at } of examples(100, "exponents", "substitute", "enlargement")) {
    if (!example) continue;
    seen++;
    const [{ prompt = "", answer = "" }] = example.asked;
    const nums = numbersIn(prompt);
    const right = numbersIn(answer)[0];
    if (key === "enlargement") {
      const [side, by] = [nums.at(-1)!, nums[2]];
      const added = right > side ? side + by : side - by;
      expect(added, `${at} -> ${prompt}`).not.toBe(right);
    } else if (key === "substitute") {
      const [x, ...rest] = nums;
      const [times, more] = /x²/.test(prompt) ? [null, rest[0]] : rest;
      expect(times === null ? 2 * x : x + times, `${at} -> ${prompt}`).not.toBe(right - more);
    } else {
      const [, base, small] = /(\d+)([²³⁴⁵⁶])/.exec(`${prompt} ${answer}`)!;
      expect("²³⁴⁵⁶".indexOf(small) + 2, `${at} -> ${prompt}`).not.toBe(Number(base));
    }
  }
  expect(seen).toBeGreaterThan(100);
}, 120_000);

it("a four-sided shape: the last step compares the sides, and names nothing", () => {
  let four = 0;
  let like = 0;
  for (const { own, example, grade, at } of examples(30, "name-shape")) {
    if (!example || example.asked.length > 1) continue;
    const last = example.steps.at(-1)!.say;
    expect(/equally long|ewe lank/.test(last), at).toBe(fourSided(own.visual));
    if (!fourSided(own.visual)) continue;
    expect(last.toLowerCase(), at).not.toContain(own.answer.toLowerCase());
    // Grade 1 knows one four-sided shape only; from Grade 2 on there is another one to show.
    if (grade === 1) continue;
    four++;
    if (fourSided(example.asked[0].visual)) like++;
  }
  expect(four).toBeGreaterThan(50);
  expect(like / four, `seed ${SEED}`).toBeGreaterThan(0.8);
}, 60_000);

it("angles: the two questions are answered before the name comes, and not asked again", () => {
  for (const { example, at } of examples(40, "angle-type")) {
    if (!example || example.asked.length > 1) continue;
    const says = example.steps.map((x) => x.say);
    expect(says.join(" "), at).not.toMatch(
      /Compare it with a right angle|Vergelyk dit met 'n regte/,
    );
    if (/obtuse|stomp/.test(example.asked[0].answer!))
      expect(says[2], at).toMatch(
        /^(More than a square corner, less|Meer as 'n regte hoek, minder)/,
      );
  }
}, 60_000);

it("a big stage is not drawn; no Afrikaans check asks 'Waar?'", () => {
  for (const lang of ["en", "af"] as const) {
    const m = messagesFor(lang);
    const say = (n: number) =>
      checkOf("geometric-pattern", { prompt: m.mq.stageCount(String(n)) }, 5, m);
    expect(say(16)).toMatch(/stage 3|stap 3/);
    expect(say(6)).toMatch(/draw|teken/);
  }
  for (const t of [...Object.values(waysAf.young), ...Object.values(waysAf.checks)])
    expect(t).not.toMatch(/Waar\?/);
});
