/**
 * "Which part is confusing?" for EVERY number the prime-factors templates can make, in English and
 * Afrikaans. What the lessons state is worked out again here from the words and the pictures, by
 * other code. Whether a child finds them clear only a teacher can say.
 */
import "@/practice/fair-draw";
import { describe, expect, it } from "vitest";
import { messagesFor } from "@/i18n";
import { howToMessagesFor } from "@/i18n/how-to";
import { actsFor, maxActs, maxScreens, screensOf, type DoStep } from "../how-to/act";
import { LANGS, ROWS, plain, seen, type Lang } from "../how-to/test-lessons";
import { countWords } from "../how-to/words";
import { valueOf } from "../maths/kit";
import { seededRng } from "../numbers";
import { ownSolution, solutionParts } from ".";
import type { LessonPart, Parts } from "./prime-parts";

const KIND = "prime-factors";
const factorsOf = (n: number) =>
  Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
const isPrime = (n: number) => factorsOf(n).length === 2;
function primesIn(n: number): number[] {
  const p = factorsOf(n).find((d) => d > 1);
  return p === undefined ? [] : [p, ...primesIn(n / p)];
}
const biggest = Math.max(
  ...ROWS.filter((r) => r.templateKey === KIND).map((r) => (r.params as { max: number }).max),
);
const NUMBERS = Array.from({ length: biggest - 5 }, (_, i) => i + 6).filter((n) => !isPrime(n));
const KEYS = ["prime", "factors", "divide", "stop"];

function asked(n: number, lang: Lang, waiting: number[] = [], grade = 7) {
  const m = messagesFor(lang);
  const q = { prompt: m.mq.primeFactorsOf(String(n)), answer: primesIn(n).join(" × ") };
  const words = { grade, m, h: howToMessagesFor(lang) };
  const solved = ownSolution(KIND, q, words)!;
  return { solved, parts: solutionParts(KIND, q, words, solved, waiting)! };
}
const lessonsIn = (x: Parts) => x.items.filter((p): p is LessonPart => p.key !== "unsure");
const bridgesOf = (p: LessonPart) => [p.back.steps.bridge, p.back.another.bridge];
const waysOf = (p: LessonPart) => [p.steps, ...(p.another ? [p.another] : [])];

const onBoard = (s: DoStep) => {
  const d = s.draw!;
  if (d.kind !== "drawn") throw new Error("only drawings here");
  const lines = seen(d).flatMap((x) => (x.is === "text" ? [plain(x.t)] : []));
  return d.mark?.on === "sum" ? [...lines, plain(d.mark.text)] : lines;
};
const altOf = (s: DoStep) => (s.draw!.kind === "drawn" ? plain(s.draw!.alt) : "");

const TEXT = {
  en: {
    left: /(\d+) × (\d+) = (\d+), and (\d+) left over/g,
    prime: /(\d+)(?: itself)? is (?:a )?prime(?: number)?\b(?!\?)/g,
    composite: /(\d+) is (?:a )?composite/g,
    factor: /So (\d+) is a factor(?: of (\d+))?/,
    factors: /So (\d+) and (\d+) are (?:both )?factors(?: of (\d+))?/,
    notFactor: /^Rows of (\d+): (\d+) left over\. So \1 is not a factor of (\d+)\./,
    notFit: /^(?:.*= \d+\. )?((?:\d+(?:, | and )?)+) do(?:es)? not fit\./,
    notInto: /So (\d+) does not fit into (\d+)\./,
    fitsInto: /so (\d+) fits into (\d+)\./,
    groups: /^Now (\d+)\. In groups of 2, 3, 4 or 5 some are always left over/,
    bigger: /^Bigger groups do not fit either, until (\d+) itself\. Only 1 and \1 fit/,
    one: /^Is 1 prime\? No\./,
    only: /^In (\d+), this is how we knew that (\d+) is prime: only 1 and \2 itself fit\./,
    start: /You may start with (\d+) × (\d+) too\./,
    more: /(\d+) × \1 = (\d+) is (?:already )?more than (\d+), so no new pairs come/,
    square:
      /^Another way: tiles\. A square of (\d+) rows of \1 needs (\d+) tiles\. We have only (\d+)\./,
    few: /^So rows of (\d+) or longer make fewer than \1 rows\. Rows of (\d+) make only (\d+)\./,
    turn: /^Turn the tiles: (\d+) rows of (\d+) become \2 rows of \1\./,
    enough: /^So rows shorter than (\d+) are enough to test\. At \1 we stop\./,
    turned: /Now (\d+): \1 × (\d+) = (\d+)\. That is \2 × \1 again, turned round\./,
    tested: /^Something is left over every time/,
    weStop: /^Every circle is prime, so we stop/,
    partner: /its partner is smaller than/,
    ownRows: /^Now your number\. (\d+) tiles make (\d+) full rows/,
    longRows: /^(\d+) rows of \1 need/,
    notAgain: /wrong|not the answer/i,
    less: /^(\d+) is less than (\d+)\. So \1 stays over/,
  },
  af: {
    left: /(\d+) × (\d+) = (\d+), en (\d+) bly oor/g,
    prime: /(\d+) (?:is (?:dus )?'n priemgetal\b(?! nie)|'n priemgetal is\b)/g,
    composite: /(\d+) is (?:'n )?saamgestel/g,
    factor: /(?:Dus is )?(\d+) (?:is dus )?'n faktor(?: van (\d+))?\./,
    factors: /(?:Dus is )?(\d+) en (\d+) (?:albei |is dus )faktore(?: van (\d+))?/,
    notFactor: /^Rye van (\d+): (\d+) bly oor\. Dus is \1 nie 'n faktor van (\d+) nie\./,
    notFit: /^(?:.*= \d+\. )?((?:\d+(?:, | en )?)+) pas nie\./,
    notInto: /Dus pas (\d+) nie in (\d+) nie\./,
    fitsInto: /dus pas (\d+) in (\d+)\./,
    groups: /^Nou (\d+)\. In groepe van 2, 3, 4 of 5 bly daar altyd iets oor/,
    bigger: /^Groter groepe pas ook nie, tot by (\d+) self\. Net 1 en \1 pas/,
    one: /^Is 1 'n priemgetal\? Nee\./,
    only: /^So het ons by (\d+) geweet dat (\d+) 'n priemgetal is: net 1 en \2 self pas\./,
    start: /Jy kan ook met (\d+) × (\d+) begin\./,
    more: /(\d+) × \1 = (\d+) is (?:reeds )?meer as (\d+)\. Daar kom geen nuwe pare nie/,
    square:
      /^'n Ander manier: teëls\. 'n Vierkant van (\d+) rye van \1 het (\d+) teëls nodig\. Ons het net (\d+)\./,
    few: /^Rye van (\d+) of langer gee dus minder as \1 rye\. Rye van (\d+) gee net (\d+)\./,
    turn: /^Draai die teëls: (\d+) rye van (\d+) word \2 rye van \1\./,
    enough: /^Dit is dus genoeg om rye korter as (\d+) te toets\. By \1 hou ons op\./,
    turned: /Nou (\d+): \1 × (\d+) = (\d+)\. Dit is weer \2 × \1, net omgedraai\./,
    tested: /^Daar bly elke keer iets oor/,
    weStop: /^Elke tak eindig by 'n priemgetal\. Ons is klaar/,
    partner: /is sy maat kleiner as/,
    ownRows: /^Nou jou getal\. (\d+) teëls maak (\d+) vol rye/,
    longRows: /^(\d+) rye van \1 het/,
    notAgain: /verkeerd|nie die antwoord/i,
    less: /^(\d+) is minder as (\d+)\. Dus bly \1 oor/,
  },
};
const nums = (re: RegExp, text: string) => re.exec(text)?.slice(1).map(Number) ?? null;

/** Everything that is not true in one step, whatever lesson it is in. */
function untrue(step: DoStep, lang: Lang): string[] {
  const t = TEXT[lang];
  const out: string[] = [];
  const say = plain(step.say);
  for (const whole of [say, ...onBoard(step), plain(step.tap ?? ""), altOf(step)]) {
    const line = whole.replace(
      /(\d+) ÷ (\d+) = (\d+) (?:r|res) (\d+)/g,
      (sum, n: string, d: string, q: string, r: string) => {
        if (+d * +q + +r !== +n || +r >= +d || +r < 1) out.push(sum);
        return "";
      },
    );
    for (const [sum] of line.matchAll(/\d+(?: [+×÷−] \d+)*(?: = \d+(?: [+×÷−] \d+)*)+/g)) {
      const sides = sum.split(" = ").map((x) => valueOf(x.replace(/−/g, "-")) ?? valueOf(x));
      if (sides.some((x) => x === null || x !== sides[0])) out.push(sum);
    }
    const more = /^(\d+) > (\d+)$/.exec(line);
    if (more && +more[1] <= +more[2]) out.push(line);
    for (const [, p, by, made, rest] of line.matchAll(t.left))
      if (+p * +by !== +made || +rest < 1 || +rest >= Math.max(+p, +by)) out.push(line);
    for (const [, x] of line.matchAll(t.prime)) if (!isPrime(+x)) out.push(line);
    for (const [, x] of line.matchAll(t.composite)) if (factorsOf(+x).length < 3) out.push(line);
  }
  const check = (re: RegExp, ok: (...x: number[]) => boolean) => {
    const x = nums(re, say);
    if (x && !ok(...x)) out.push(say);
  };
  check(t.notFactor, (q, r, n) => n % q === r && r > 0);
  check(t.notInto, (q, n) => n % q !== 0);
  check(t.fitsInto, (q, n) => n % q === 0);
  check(t.start, (a, b) => a > 1 && b > 1);
  check(t.more, (_, square, x) => square > x);
  check(t.less, (a, b) => a < b);
  check(t.groups, (n) => [2, 3, 4, 5].every((q) => n % q !== 0));
  check(t.bigger, (n) => isPrime(n));
  return out;
}

/** What is wrong with the parts of `n`. */
function faults(n: number, lang: Lang): string[] {
  const t = TEXT[lang];
  const { solved, parts } = asked(n, lang);
  const [tree, tiles] = [solved.steps, solved.another!];
  const out: string[] = [];
  const bad = (what: string, where = "") => out.push(`${n} ${lang} ${what}: ${where}`);
  const last = primesIn(n).at(-1)!;
  const [p] = primesIn(n);
  if (parts.items.map((x) => x.key).join() !== [...KEYS, "unsure"].join()) bad("parts missing");

  for (const part of lessonsIn(parts)) {
    const where = part.key;
    if (waysOf(part).length !== 2) bad(where, "one way only");
    const says = waysOf(part).map((way) => way.map((s) => plain(s.say)));
    if (says[0].slice(0, -1).some((x) => says[1].slice(0, -1).includes(x)))
      bad(where, "both ways the same");
    // The example is about other numbers; the child's own number comes only at the end.
    for (const text of [plain(part.prompt), ...says.flat()])
      if (text.match(/\d+/g)?.includes(String(n)) && n > 10) bad(where, `own number: ${text}`);

    for (const step of [...waysOf(part).flat(), ...bridgesOf(part)]) {
      const say = plain(step.say);
      for (const x of untrue(step, lang)) bad(`${where} untrue`, x);
      if (countWords(say) > 20) bad(`${where} ${countWords(say)} words`, say);
      if (/undefined|NaN|null|\.\.|  /.test(say)) bad(`${where} broken`, say);
      for (const line of onBoard(step)) if (line.length > 60) bad("long line", line);
      if (step.choose || step.before) bad(where, "asks a question");
      if (t.notAgain.test(say)) bad("another order called wrong", say);
      if (step.draw!.kind === "drawn" && step.draw!.h > 216 && !bridgesOf(part).includes(step))
        bad("too high", say);
    }

    // The bridge: the child's own number, and the step that uses the idea.
    for (const [from, back] of [
      [tree, part.back.steps],
      [tiles, part.back.another],
    ] as const) {
      const say = plain(back.bridge.say);
      const there = from[back.at];
      if (!there) {
        bad(`${where} leads nowhere`);
        continue;
      }
      const then = plain(there.say);
      if (!new RegExp(`^(?:In|By|So het ons by) ${n}\\b`).test(say)) bad("no own number", say);
      const reads = [then, ...onBoard(there)].join(" | ");
      if (part.key === "prime") {
        const only = nums(t.only, say);
        if (only?.[1] !== last) bad("bridge", say);
        const primesSaid = [...then.matchAll(t.prime)].map((x) => +x[1]);
        const isListed = /^(\d+) (?:is on our list|is op ons lys)/.exec(then);
        if (!primesSaid.includes(last) && Number(isListed?.[1]) !== last) bad("not there", then);
      } else if (part.key === "factors") {
        const pair = nums(t.start, say);
        if (pair && (pair[0] * pair[1] !== n || pair.includes(p))) bad("other pair", say);
        const middle = factorsOf(n).filter((d) => d > p && d * d <= n);
        if (!!pair !== middle.length > 0) bad("other pair", say);
        if (!say.includes(`${n} = ${p} × ${n / p}`)) bad("bridge", say);
        if (from === tiles) {
          if (nums(t.ownRows, then)?.join() !== `${n},${p}`) bad("not there", then);
        } else if (
          // The first split: the tree has one split here, and none before it.
          there.draw!.kind !== "drawn" ||
          !there.draw!.taps ||
          there.draw!.lit !== 1 ||
          tree.slice(0, back.at).some((s) => s.draw!.kind === "drawn" && s.draw!.taps)
        )
          bad("not there", then);
      } else if (part.key === "divide") {
        const [over] = [...say.matchAll(t.left)];
        const exact = `${n} ÷ ${p} = ${n / p}`;
        if (over ? !reads.includes(over[0]) : !say.includes(exact)) bad("not there", reads);
        // Only where nothing is ever left over does the bridge show a division that fits.
        if (!over) {
          if (from.some((s) => onBoard(s).some((x) => x.match(t.left)))) bad("had one", say);
          const sum = new RegExp(`${n} (?:÷ ${p} = ${n / p}|= ${p} × ${n / p})`);
          if (!sum.test(reads)) bad("not there", reads);
        }
      } else {
        const [next, square, x] = nums(t.more, say) ?? [];
        if (x !== last || square !== next * next) bad("bridge", say);
        // Every smaller prime was tested, or the number is small enough to be on the list.
        const [stops, ends] =
          from === tree
            ? [t.partner.test(then), t.weStop.test(then)]
            : [t.longRows.test(then), [...then.matchAll(t.prime)].some((y) => +y[1] === last)];
        if (!stops && !ends) bad("not there", then);
        if (stops && !reads.includes(`${next} × ${next} = ${square}`)) bad("not there", reads);
        // The step that says why to stop, wherever there is one.
        if (!stops && from.some((s) => (from === tree ? t.partner : t.longRows).test(plain(s.say))))
          bad("better step", then);
      }
    }
  }

  // What a prime number is: every group size has its reason, and 1 is not forgotten.
  const [prime, , , stop] = lessonsIn(parts);
  const text = prime.steps.map((s) => plain(s.say));
  if (!text.some((x) => t.groups.test(x)) || !text.some((x) => t.bigger.test(x)))
    bad("prime without its reason");
  for (const way of waysOf(prime))
    if (!t.one.test(plain(way.at(-1)!.say)) || !onBoard(way.at(-1)!).includes("1 = 1 × 1"))
      bad("nothing about 1");

  // When to stop: the pairs are all the pairs, and what does not fit is all the rest.
  const all = onBoard(stop.steps.at(-1)!);
  const N = Number(/= (\d+)$/.exec(all[0])![1]);
  const firsts = factorsOf(N).filter((d) => d * d < N);
  const a = firsts.at(-1)!;
  if (all.join() !== [...firsts, N / a].map((d) => `${d} × ${N / d} = ${N}`).join())
    bad("pairs", all.join());
  if (all.length > 4) bad("more than 4 lines");
  const [, two, three] = stop.steps.map((s) => plain(s.say));
  const missing = [two, three].flatMap(
    (x) => t.notFit.exec(x)?.[1].match(/\d+/g)?.map(Number) ?? [],
  );
  const rest = Array.from({ length: N / a - 2 }, (_, i) => i + 2).filter((d) => N % d !== 0);
  if (missing.join() !== rest.join()) bad("does not fit", `${two} ${three}`);
  if (nums(t.turned, three)?.join() !== [N / a, a, N].join()) bad("turned", three);
  const [sq, few, turn, enough] = stop.another!.map((s) => plain(s.say));
  const [side, area, have] = nums(t.square, sq)!;
  if (side * side !== area || area <= N || have !== N || (side - 1) ** 2 > N) bad("square", sq);
  if (nums(t.few, few)?.join() !== [side, N / a, a].join() || a >= side) bad("few rows", few);
  if (nums(t.turn, turn)?.join() !== [a, N / a].join()) bad("turn", turn);
  if (nums(t.enough, enough)?.[0] !== side) bad("enough", enough);
  const filled = stop.another!.map((s) =>
    s.draw!.kind === "drawn" ? s.draw!.parts.filter((x) => x.ink === "a").length : 0,
  );
  if (filled.some((x) => x !== N)) bad("tiles", filled.join());
  return out;
}

describe("which part is confusing?", () => {
  it.each(LANGS)(
    "every part is true, short and leads back to the right step, for every number (%s)",
    (lang) => {
      expect(NUMBERS.length).toBe(829);
      expect(NUMBERS.flatMap((n) => faults(n, lang))).toEqual([]);
    },
    240_000,
  );

  it("the checks can see a mistake", () => {
    const step = asked(278, "en").parts.items[0] as LessonPart;
    const say = (text: string) => untrue({ ...step.steps[0], say: text }, "en");
    expect(say("3 × 46 = 139.")).toHaveLength(1);
    expect(say("9 is prime.")).toHaveLength(1);
    expect(say("So 113 ÷ 6 = 18 r 6.")).toHaveLength(1);
    expect(say("20 = 6 × 3 + 1.")).toHaveLength(1);
    expect(say("So 3 does not fit into 12.")).toHaveLength(1);
  });

  it("278: the texts of the bridges", () => {
    const [en, af] = LANGS.map((lang) =>
      lessonsIn(asked(278, lang).parts).map((p) => plain(p.back.steps.bridge.say)),
    );
    expect(en).toEqual([
      "In 278, this is how we knew that 139 is prime: only 1 and 139 itself fit.",
      "In 278, 2 fits exactly: 278 = 2 × 139. So 2 and 139 are factors of 278.",
      "In 278, we tested 139 ÷ 3: 3 × 46 = 138, and 1 left over. So 3 does not fit into 139.",
      "In 278, we stopped testing 139 at 13: 13 × 13 = 169 is more than 139, so no new pairs come.",
    ]);
    expect(af[0]).toBe("So het ons by 278 geweet dat 139 'n priemgetal is: net 1 en 139 self pas.");
  });

  it("42 = 6 × 7 is a good start too", () => {
    const say = (lang: Lang) => plain(lessonsIn(asked(42, lang).parts)[1].back.steps.bridge.say);
    expect(say("en")).toContain("You may start with 6 × 7 too.");
    expect(say("af")).toContain("Jy kan ook met 6 × 7 begin.");
  });

  it("never uses a number that is still to come in the round", () => {
    const rng = seededRng(11);
    const passing = { small: 0, all: 0 };
    for (let i = 0; i < 400; i++) {
      // Rounds of ten: half of them with the small numbers of level 1, where it is hardest.
      const pool = NUMBERS.filter((x) => x <= (i % 2 ? 30 : biggest));
      const any = () => pool[Math.floor(rng() * pool.length)];
      const n = any();
      const waiting = Array.from({ length: 9 }, any).filter((x) => x !== n);
      const lang = LANGS[i % 4 < 2 ? 0 : 1];
      const { parts } = asked(n, lang, waiting);
      const lessons = lessonsIn(parts);
      // Only the lesson about primes can be missing: when all four of its examples are taken.
      const taken = [
        n,
        ...waiting,
        ...primesIn(n).map((_, k, ps) => n / ps.slice(0, k).reduce((a, b) => a * b, 1)),
      ];
      const free = [15, 21, 25, 27].some((x) => !taken.includes(x));
      expect(lessons.map((x) => x.key)).toEqual(free ? KEYS : KEYS.slice(1));
      for (const part of lessons) {
        const steps = waysOf(part).flat();
        const texts = [part.prompt, ...steps.flatMap((s) => [s.say, ...onBoard(s)])].map(plain);
        // Not what the lesson is about, and never worked out.
        expect(part.prompt.match(/\d+/g)!.map(Number)).not.toContain(n);
        for (const x of waiting) {
          const about = new RegExp(
            `^\\D*\\b${x}\\b(?: ÷|\\?| of \\d+\\?| has)|^${x} =|= ${x}(?:\\.|,|$| (?:and|en|ook|too)\\b)`,
          );
          expect(texts.filter((y) => about.test(y))).toEqual([]);
        }
        if (texts.some((y) => y.match(/\d+/g)?.some((d) => waiting.includes(+d))))
          passing[i % 2 ? "small" : "all"]++;
        // Left with other numbers, everything is still true.
        for (const s of steps) expect(untrue(s, lang)).toEqual([]);
      }
    }
    // Passing only ("10 × 2"), never worked out: hardly ever, except with ten very small numbers.
    expect(passing.all).toBeLessThanOrEqual(2);
    expect(passing.small).toBeLessThanOrEqual(140);
  });

  it("the same question always gives the same lessons, and nothing is asked", () => {
    for (const n of [8, 36, 121, 278, 999])
      for (const grade of [6, 7]) {
        const { parts } = asked(n, "en", [20, 12], grade);
        expect(parts).toEqual(asked(n, "en", [20, 12], grade).parts);
        for (const part of lessonsIn(parts))
          for (const way of waysOf(part)) {
            const acts = actsFor([...way, part.back.steps.bridge], grade, { ask: false });
            expect(acts.every((a) => a?.kind !== "pick")).toBe(true);
            expect(acts.filter((a) => a?.kind === "tap").length).toBeLessThanOrEqual(
              maxActs(grade),
            );
            expect(screensOf(acts)).toBeLessThanOrEqual(maxScreens(grade));
          }
      }
  });

  it("not sure: the other way of the same question; no second copy of it is made", () => {
    const { parts } = asked(278, "af");
    expect(parts.title).toBe("Watter deel is verwarrend?");
    expect(parts.items.at(-1)).toEqual({
      key: "unsure",
      label: "Ek is nie seker nie",
      otherWay: true,
    });
  });

  it("the new pictures: no text leaves the board or lies on another", () => {
    for (const lang of LANGS)
      for (const avoid of [
        [],
        [20],
        [20, 12],
        [20, 12, 18],
        [20, 12, 18, 28],
        [20, 12, 18, 28, 32],
      ])
        for (const n of [278, 121, 999]) {
          const parts = lessonsIn(asked(n, lang, avoid).parts);
          const mine = [...waysOf(parts.at(-1)!).flat(), ...parts.flatMap(bridgesOf)];
          for (const { draw: d } of mine) {
            if (d?.kind !== "drawn") continue;
            const boxes = seen(d).flatMap((x) => {
              if (x.is !== "text") return [];
              const [wide, high] = [x.t.length * x.size! * 0.56, x.size! * 0.9];
              return [{ t: x.t, x: x.at[0] - wide / 2, y: x.at[1] - high / 2, wide, high }];
            });
            for (const b of boxes) {
              expect(b.x, b.t).toBeGreaterThanOrEqual(0);
              expect(b.x + b.wide, b.t).toBeLessThanOrEqual(d.w);
              expect(b.y + b.high, b.t).toBeLessThanOrEqual(d.h + 2);
            }
            boxes.forEach((a, i) =>
              boxes.slice(i + 1).forEach((b) => {
                const apart =
                  a.x + a.wide <= b.x ||
                  b.x + b.wide <= a.x ||
                  a.y + a.high <= b.y ||
                  b.y + b.high <= a.y;
                expect(apart, `${a.t} on ${b.t}`).toBe(true);
              }),
            );
            for (const x of d.parts)
              if (x.is === "poly")
                for (const [px, py] of x.pts) {
                  expect(px).toBeGreaterThanOrEqual(0);
                  expect(px).toBeLessThanOrEqual(d.w);
                  expect(py).toBeLessThanOrEqual(d.h);
                }
          }
        }
  });

  it("only for kinds that have parts", () => {
    const { solved } = asked(278, "en");
    const m = messagesFor("en");
    const words = { grade: 7, m, h: howToMessagesFor("en") };
    const q = { prompt: m.mq.primeFactorsOf("278"), answer: "2 × 139" };
    expect(solutionParts("lcm-hcf", q, words, solved, [])).toBeNull();
    expect(solutionParts("constructor", q, words, solved, [])).toBeNull();
    // Without the second way there is nothing to go back to.
    expect(solutionParts(KIND, q, words, { steps: solved.steps }, [])).toBeNull();
  });
});
