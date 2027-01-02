/**
 * The worked solution of the child's own number, for EVERY number the prime-factors templates can
 * make (Grades 6 and 7), in English and Afrikaans. Everything the steps state is worked out again
 * here from the words and the board, by other code than the solver's. Code can say that a fact is
 * true, that the tests named in a proof were all shown before it, and that a step is short. Whether
 * the reasons are enough for a child, and clear, only a teacher can say.
 */
import "@/practice/fair-draw";
import { describe, expect, it } from "vitest";
import { messagesFor } from "@/i18n";
import { howToMessagesFor } from "@/i18n/how-to";
import { actsFor, maxActs, type DoStep } from "../how-to/act";
import { LANGS, ROWS, drawings, plain, seen, type Lang } from "../how-to/test-lessons";
import { countWords } from "../how-to/words";
import { questionAtLevel } from "../levels";
import { valueOf } from "../maths/kit";
import { seededRng } from "../numbers";
import { whyFor } from "../why";
import { ownSolution, SOLVED_KINDS, type Solution } from ".";

const KIND = "prime-factors";
/** The factors, counted one by one: nothing from the solver is used. */
const factorsOf = (n: number) =>
  Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
const isPrime = (n: number) => factorsOf(n).length === 2;
function primesIn(n: number): number[] {
  const p = factorsOf(n).find((d) => d > 1);
  return p === undefined ? [] : [p, ...primesIn(n / p)];
}
const asked = (n: number, lang: Lang, grade = 7) => {
  const m = messagesFor(lang);
  const q = { prompt: m.mq.primeFactorsOf(String(n)), answer: primesIn(n).join(" × ") };
  return ownSolution(KIND, q, { grade, m, h: howToMessagesFor(lang) });
};
const biggest = Math.max(
  ...ROWS.filter((r) => r.templateKey === KIND).map((r) => (r.params as { max: number }).max),
);
/** The template asks from 6 up, and goes one on from a prime: 997 becomes 998. */
const NUMBERS = Array.from({ length: biggest - 5 }, (_, i) => i + 6).filter((n) => !isPrime(n));
const ways = (s: Solution) => [s.steps, s.another ?? []];
const words = (steps: DoStep[]) => steps.map((s) => plain(s.say));
/** Every line of text that can be seen on the board at a step, and the line under it. */
const onBoard = (s: DoStep) => {
  const d = s.draw!;
  if (d.kind !== "drawn") throw new Error("only drawings here");
  const lines = seen(d).flatMap((p) => (p.is === "text" ? [plain(p.t)] : []));
  return d.mark?.on === "sum" ? [...lines, plain(d.mark.text)] : lines;
};
const TEXT = {
  en: {
    left: /(\d+) × (\d+) = (\d+), and (\d+) left over/g,
    quick: /Quick check: ([\d +]+) = (\d+)\. \| 3 does not fit into (\d+)\./,
    five: /(\d+) ends in (\d), not in 0 or 5/,
    fiveFits: /(\d+) ends in ([05])\b/,
    even: /(\d+)(?: ends in \d, an even digit| is even)/g,
    odd: /(\d+)(?: ends in \d(?:, so|:) it)? is odd/g,
    still:
      /^If (.*) fitted into (\d+), it would also fit into (\d+) × \2 = (\d+)\. We saw it does not/,
    stop: /^If (\d+) or more fits, its partner is smaller than \1: \1 × \1 = (\d+) is already more than (\d+)\./,
    covered:
      /^Every number from 2 to (\d+) is made from primes we tested\. None of them fits\. So (\d+) is prime\./,
    listed: /^(\d+) is on our list of primes/,
    list: /^First primes: (.*) \.\.\.$/,
    circled: /nswer(?: are|:|: )?[^\d]*(\d+) = ([\d ×]+)\./,
    pair: /^(\d+) × (\d+) is also (\d+), but \2 (?:is not prime|= \d+ × \d+\. So \2 is not prime)/,
    prime: /\b(\d+)(?: \w+)? is prime\b/g,
    asksPrime: /^Is \d+ prime\?/,
    tried: /rows of ([\d, ]+(?: and \d+)?)(?: too)?\. Tiles/,
    long: /^(\d+) rows of \1 need (\d+) tiles\. We have (\d+), so rows that long give fewer than \1 rows/,
    turned:
      /^Turn the tiles: fewer than (\d+) rows become rows shorter than \1\. There, only rows of 1 worked/,
    known: /^Primes: (.*) \.\.\./,
    four: "If 4 fitted, 2 would fit too.",
    cut: /^Cut full rows of (\d+), and you get full rows of 2\. But 2 did not work, so \1 cannot/,
    oneRow: /^Only rows of 1 and one row of (\d+) work\. So \1 is prime/,
    small: /^(\d+) tiles: rows of ([\d, or]+) leave tiles over\. So \1 is prime/,
    rows: /(\d+) tiles make (\d+) full rows of (\d+)\./,
    help: /grown-up or your teacher/,
  },
  af: {
    left: /(\d+) × (\d+) = (\d+), en (\d+) bly oor/g,
    quick: /Vinnige toets: ([\d +]+) = (\d+)\. \| 3 pas nie in (\d+) nie\./,
    five: /(\d+) eindig op (\d), nie op 0 of 5 nie/,
    fiveFits: /(\d+) eindig op ([05])\b/,
    even: /(\d+)(?: eindig op \d, 'n ewe syfer| is (?:ook )?ewe)/g,
    odd: /(\d+)(?: eindig op \d(?:, dus is dit|: dit is)| is) onewe/g,
    still: /^As (.*) in (\d+) pas, pas dit ook in (\d+) × \2 = (\d+)\. Ons het gesien dit pas nie/,
    stop: /^As (\d+) of meer pas, is sy maat kleiner as \1: \1 × \1 = (\d+) is reeds meer as (\d+)\./,
    covered:
      /^Elke getal van 2 tot (\d+) bestaan uit getoetste priemgetalle\. Nie een pas nie\. (\d+) is dus 'n priemgetal\./,
    listed: /^(\d+) is op ons lys van priemgetalle/,
    list: /^Eerste priemgetalle: (.*) \.\.\.$/,
    circled: /ntwoord:[^\d]*(\d+) = ([\d ×]+)\./,
    pair: /^(\d+) × (\d+) is ook (\d+), maar \2 (?:is nie|= \d+ × \d+\. \2 is dus nie) 'n priemgetal nie/,
    prime: /\b(\d+) is (?:dus )?'n priemgetal\b/g,
    asksPrime: /^Is \d+ 'n priemgetal\?/,
    tried: /rye van ([\d, ]+(?: en \d+)?)\. Daar bly/,
    long: /^(\d+) rye van \1 het (\d+) teëls nodig\. Ons het (\d+): sulke lang rye gee minder as \1 rye/,
    turned:
      /^Draai die teëls: minder as (\d+) rye word rye korter as \1\. Daar het net rye van 1 gewerk/,
    known: /^Priemgetalle: (.*) \.\.\./,
    four: "As 4 pas, sou 2 ook pas.",
    cut: /^Sny vol rye van (\d+), en jy kry vol rye van 2\. Maar 2 werk nie, dus \1 ook nie/,
    oneRow: /^Net rye van 1 en een ry van (\d+) werk\. \1 is dus 'n priemgetal/,
    small: /^(\d+) teëls: rye van ([\d, of]+) laat teëls oor\. \1 is 'n priemgetal/,
    rows: /(\d+) teëls maak (\d+) vol rye van (\d+)\./,
    help: /grootmens of jou onderwyser/,
  },
};
const all = (re: RegExp, text: string) => [...text.matchAll(re)].map((x) => x.slice(1).map(Number));
const digitSum = (n: number) => [...String(n)].reduce((a, d) => a + Number(d), 0);

/** Everything that is wrong with the solution of `n`; each way it is told is checked. */
function faults(n: number, lang: Lang): string[] {
  const t = TEXT[lang];
  const made = asked(n, lang);
  if (!made) return [`${n}: no solution`];
  const primes = primesIn(n);
  const out: string[] = [];
  const bad = (what: string, where = "") => out.push(`${n} ${lang} ${what}: ${where}`);

  // Every sum, in words and on the board, is true (also 260 ÷ 2 = 130, and 169 > 139).
  for (const step of ways(made).flat())
    for (const line of [plain(step.say), ...onBoard(step), plain(step.tap ?? "")])
      // "6 tens ÷ 2 = 3 tens" is a sum in tens.
      for (const [sum] of line
        .replace(/ (?:tens|tiene)\b/g, "")
        .matchAll(/\d+(?: [+×÷] \d+)*(?: = \d+(?: [+×÷] \d+)*)+/g)) {
        const sides = sum.split(" = ").map((x) => valueOf(x));
        if (sides.some((x) => x === null || x !== sides[0])) bad("untrue sum", sum);
      }
  for (const step of made.steps)
    for (const line of onBoard(step)) {
      const more = /^(\d+) > (\d+)$/.exec(line);
      if (more && !(Number(more[1]) > Number(more[2]))) bad("untrue", line);
    }

  // First way, step by step: what has been shown not to fit, and into what.
  const missed = new Map<number, Set<number>>();
  const miss = (into: number, p: number) => {
    if (into % p === 0) bad("does fit", `${p} into ${into}`);
    missed.set(into, (missed.get(into) ?? new Set()).add(p));
  };
  /** What a child may call prime by now: on the list on the board, or proved. */
  const known = new Set<number>();
  /** Every number below `next` is a tested prime or made from tested primes; `next` is big enough. */
  const enough = (x: number, next: number, tests: Set<number> | undefined, step: DoStep) => {
    if (!isPrime(next) || next * next <= x) bad("stopped too early", `${x} at ${next}`);
    for (let c = 2; c < next; c++)
      if (!primesIn(c).every((p) => tests?.has(p))) bad("not covered", `${c} for ${x}`);
    for (const line of onBoard(step)) {
      const made2 = /^(\d+) = ([\d ×]+)$/.exec(line);
      if (!made2) continue;
      if (Number(made2[1]) >= next) bad("not below the stop", line);
      if (!made2[2].split(" × ").every((p) => tests?.has(Number(p)))) bad("never tested", line);
    }
    if (next > 4 && !onBoard(step).includes("4 = 2 × 2")) bad("no made numbers on the board");
    if (!onBoard(step).includes(t.four)) bad("no reason for the made numbers");
  };
  /** "Is prime" only for a number that is known, or that this very step gives the reason for. */
  const calledPrime = (say: string) => {
    if (t.asksPrime.test(say)) return;
    for (const [x] of all(t.prime, say)) if (!known.has(x)) bad("prime before its reason", say);
  };
  let stopped: number[] | null = null;
  for (const step of made.steps) {
    const say = plain(step.say);
    const there = onBoard(step).join(" | ");
    for (const line of [onBoard(step).slice(3).join(" ")]) {
      const list = t.list.exec(line.replace(/ (?:Not|Nie) 1.*$/, ""));
      for (const p of list?.[1].match(/\d+/g)?.map(Number) ?? []) {
        if (!isPrime(p)) bad("not a prime on the list", String(p));
        known.add(p);
      }
    }
    for (const [p, by, made2, rest] of all(t.left, `${say} | ${there}`)) {
      if (p * by !== made2 || rest < 1 || rest >= p) bad("left over", say);
      miss(made2 + rest, p);
    }
    const quick = t.quick.exec(there);
    if (quick) {
      const x = Number(quick[1].replace(/\D/g, ""));
      if (digitSum(x) !== Number(quick[2]) || quick[2] !== quick[3]) bad("quick check", there);
      if (Number(quick[2]) % 3 === 0 || !missed.get(x)?.has(3)) bad("quick check", there);
    }
    for (const [x] of all(t.even, say)) if (x % 2) bad("not even", say);
    for (const [x] of all(t.odd, say)) miss(x, 2);
    const not5 = t.five.exec(say)?.slice(1).map(Number);
    if (not5) {
      if (not5[0] % 10 !== not5[1]) bad("last digit", say);
      miss(not5[0], 5);
    } else {
      const is5 = t.fiveFits.exec(say)?.slice(1).map(Number);
      if (is5 && is5[0] % 10 !== is5[1]) bad("last digit", say);
    }
    const still = t.still.exec(say);
    if (still)
      for (const p of still[1].match(/\d+/g)!.map(Number)) {
        // Only what was shown before for the bigger number may be used.
        if (!missed.get(Number(still[4]))?.has(p)) bad("never shown", `${p} into ${still[4]}`);
        miss(Number(still[2]), p);
      }
    const pair = t.pair.exec(say)?.slice(1).map(Number);
    if (pair && (pair[0] * pair[1] !== n || pair[2] !== n || isPrime(pair[1]))) bad("pair", say);
    const covered = t.covered.exec(say)?.slice(1).map(Number);
    if (covered) {
      // The pair of steps: first why bigger numbers need no test, then the smaller ones.
      if (!stopped || stopped[2] !== covered[1] || stopped[0] !== covered[0] + 1)
        bad("conclusion without its reason", say);
      enough(covered[1], covered[0] + 1, missed.get(covered[1]), step);
      known.add(covered[1]);
    }
    const stop = t.stop.exec(say)?.slice(1).map(Number) ?? null;
    if (stop && stop[1] <= stop[2]) bad("stop", say);
    stopped = stop;
    const listed = t.listed.exec(say);
    if (listed && !known.has(Number(listed[1]))) bad("not on the list", say);
    calledPrime(say);
  }
  for (const x of known) if (!isPrime(x)) bad("not prime", String(x));
  for (const p of primes) if (!known.has(p)) bad("never shown to be prime", String(p));
  const last = primes.at(-1)!;
  const says = (re: RegExp) =>
    made.steps.some((s) => Number(re.exec(plain(s.say))?.at(-1)) === last);
  if (!says(t.listed) && !says(t.covered)) bad("nothing said about the last one", String(last));

  // Second way: rows of tiles. It uses nothing that was shown in the first way.
  const other = made.another!;
  const tested = new Set<number>();
  let big = 0;
  // Every prime but the last is taken as known: it stands on the list with the 7 tiles.
  const shownList: string[] =
    t.known.exec(onBoard(other[1]).slice(3).join(" "))?.[1].match(/\d+/g) ?? [];
  for (const p of primes.slice(0, -1))
    if (!shownList.includes(String(p))) bad("tiles: not on the list", String(p));
  if (!shownList.every((p) => isPrime(Number(p)))) bad("tiles: not a prime on the list");
  if (primes.length === 2 && !/(?:From our list|Van ons lys)/.test(onBoard(other[2]).join()))
    bad("tiles: where the first prime comes from");
  for (const step of other) {
    const say = plain(step.say);
    for (const [rows, each, full, rest] of all(t.left, onBoard(step).join(" | "))) {
      if (rows * each !== full || full + rest !== last || rest < 1 || rest >= each)
        bad("rows", onBoard(step).join());
      tested.add(each);
    }
    const tried = t.tried.exec(say)?.[1].match(/\d+/g)?.map(Number) ?? [];
    if (!tried.every((p) => tested.has(p))) bad("rows without their sum", say);
    const made2 = t.rows.exec(say)?.slice(1).map(Number);
    if (made2 && (made2[0] !== n || made2[1] * made2[2] !== n)) bad("rows", say);
    const cut = t.cut.exec(say);
    if (cut && (Number(cut[1]) % 2 || !tested.has(2))) bad("cut", say);
    const long = t.long.exec(say)?.slice(1).map(Number);
    if (long) {
      if (long[0] ** 2 !== long[1] || long[2] !== last) bad("long rows", say);
      enough(last, long[0], tested, other[other.indexOf(step) - 1]);
      // Right after it: turned, those rows are short ones, and the short ones were all tried.
      const next = t.turned.exec(plain(other[other.indexOf(step) + 1].say));
      if (Number(next?.[1]) !== long[0]) bad("long rows not turned", say);
      big = long[0];
    }
    const one = t.oneRow.exec(say);
    if (one && (Number(one[1]) !== last || (last > 2 && big * big <= last))) bad("one row", say);
    const small = t.small.exec(say);
    if (small) {
      const rows = small[2]?.match(/\d+/g)?.map(Number) ?? [];
      if (Number(small[1]) !== last || rows.length !== last - 2) bad("small", say);
      if (rows.some((r, i) => r !== i + 2 || last % r === 0)) bad("small", say);
    }
  }
  if (!other.some((s) => t.oneRow.test(plain(s.say)) || t.small.test(plain(s.say))))
    bad("tiles without a conclusion");
  if (!t.help.test(plain(other.at(-1)!.say))) bad("no word about a grown-up");
  if (made.steps.some((s) => t.help.test(plain(s.say)))) bad("the grown-up too early");

  // The answer, the check, and both ways the same.
  const circled = made.steps.map((s) => t.circled.exec(plain(s.say))).find(Boolean);
  if (circled?.[1] !== String(n) || circled[2] !== primes.join(" × ")) bad("answer");
  const back = `${primes.join(" × ")} = ${n}`;
  if (!plain(made.steps.at(-1)!.say).includes(back)) bad("no check");
  if (!plain(other.at(-2)!.say).includes(`${n} = ${primes.join(" × ")}`)) bad("tiles: no answer");
  if (!onBoard(other.at(-1)!).includes(back)) bad("tiles: no check");
  if (!onBoard(made.steps.at(-1)!).at(-1)!.endsWith(`= ${n}`)) bad("check on the board");

  // Short, nothing twice, nothing left empty.
  for (const way of ways(made)) {
    const said = words(way);
    if (new Set(said).size !== said.length) bad("a step twice");
    for (const s of said) {
      if (countWords(s) > 20) bad(`${countWords(s)} words`, s);
      if (/undefined|NaN|\.\.(?!\.)|  /.test(s)) bad("broken", s);
    }
    for (const step of way)
      for (const line of onBoard(step)) if (line.length > 60) bad("long line", line);
  }
  return out;
}

describe("the worked solution of the child's own number", () => {
  it.each(LANGS)(
    "is true, complete and short for every number that can be asked (%s)",
    (lang) => {
      expect(NUMBERS).toContain(278);
      expect(NUMBERS).toContain(121);
      expect(NUMBERS.length).toBe(829);
      expect(NUMBERS.flatMap((n) => faults(n, lang))).toEqual([]);
    },
    120_000,
  );

  it("these are all the questions: what the templates make is in the list, and gets a solution", () => {
    let seed = 0;
    for (const row of ROWS.filter((r) => r.templateKey === KIND))
      for (const lang of LANGS)
        for (const level of [1, 2, 3] as const)
          for (let i = 0; i < 150; i++) {
            const m = messagesFor(lang);
            const q = questionAtLevel(KIND, row.params, level, seededRng(++seed), m);
            const n = Number(/\d+/.exec(q.prompt)![0]);
            expect(NUMBERS).toContain(n);
            const made = ownSolution(
              KIND,
              { prompt: q.prompt, answer: String(q.answer) },
              { grade: row.grade, m, h: howToMessagesFor(lang) },
            )!;
            expect(words(made.steps).join("\n")).toContain(plain(String(q.answer)));
          }
  });

  it("is as long as the number needs: a small one has fewer steps", () => {
    const steps = (n: number) => ways(asked(n, "en")!).map((w) => w.length);
    expect([6, 36, 121, 278].map(steps)).toEqual([
      [6, 5],
      [9, 6],
      [10, 9],
      [12, 9],
    ]);
    expect(Math.max(...NUMBERS.map((n) => steps(n)[0]))).toBeLessThanOrEqual(16);
    expect(Math.max(...NUMBERS.map((n) => steps(n)[1]))).toBeLessThanOrEqual(11);
  });

  it("139 and 121: the real reasons, not the knowledge the child lacks", () => {
    const at = words(asked(278, "en")!.steps).join("\n");
    for (const x of [
      "3 × 46 = 138, and 1 left",
      "7 × 19 = 133, and 6 left",
      "11 × 12 = 132, and 7",
    ])
      expect(at).toContain(x);
    expect(at).toContain("its partner is smaller than 13: 13 × 13 = 169 is already more than 139");
    const af = words(asked(121, "af")!.steps).join("\n");
    expect(af).toContain("7 × 17 = 119, en 2 bly oor");
    expect(af).toContain("11 × 11 = 121, dus pas 11 presies");
  });

  it("the second way is another idea, not the same tests in another drawing", () => {
    for (const lang of LANGS) {
      const { steps, another, wayFrom } = asked(278, lang)!;
      const first = new Set(words(steps));
      expect(words(another!).filter((x) => first.has(x))).toEqual([]);
      // Real tiles: 12 in two ways, then 7 in one row, and 7 in rows of 3.
      const count = (i: number) => drawings([another![i]])[0].parts.filter((p) => p.is === "poly");
      expect([count(0).length, count(1).length]).toEqual([24, 14]);
      // The other way is offered from the first test on.
      expect(words(steps)[wayFrom!]).toMatch(/^(?:Test primes|Toets priemgetalle)/);
    }
  });

  it("the tree has a circle only round what was shown to be prime", () => {
    for (const n of NUMBERS) {
      const primes = primesIn(n);
      for (const d of drawings(asked(n, "en")!.steps).filter((x) => x.taps)) {
        const rings = seen(d).filter((p) => p.is === "circle").length;
        expect(rings).toBe(d.lit);
        // The last number gets its circle one step after the last split.
        expect(d.lit).toBeLessThanOrEqual(primes.length);
      }
      const proof = asked(n, "en")!.steps.findIndex(
        (s) => s.draw?.kind === "drawn" && s.draw.taps && s.draw.lit === primes.length,
      );
      const splits = asked(n, "en")!.steps.findIndex(
        (s) => s.draw?.kind === "drawn" && s.draw.taps && s.draw.lit === primes.length - 1,
      );
      expect(proof).toBeGreaterThan(splits);
    }
  });

  it("every drawing stays inside its frame and no numbers touch", () => {
    for (const n of NUMBERS)
      for (const d of ways(asked(n, "af")!).flatMap(drawings)) {
        const boxes = seen(d).flatMap((p) => {
          if (p.is !== "text") return [];
          const [size, wide] = [p.size ?? 24, p.t.length * (p.size ?? 24) * 0.56];
          return [{ t: p.t, x: p.at[0] - wide / 2, y: p.at[1] - size / 2, wide, high: size }];
        });
        for (const b of boxes) {
          expect(b.x, `${n}: ${b.t}`).toBeGreaterThanOrEqual(0);
          expect(b.x + b.wide, `${n}: ${b.t}`).toBeLessThanOrEqual(d.w);
          expect(b.y + b.high, `${n}: ${b.t}`).toBeLessThanOrEqual(d.h + 2);
        }
        boxes.forEach((a, i) =>
          boxes.slice(i + 1).forEach((b) => {
            const apart =
              a.x + a.wide <= b.x ||
              b.x + b.wide <= a.x ||
              a.y + a.high <= b.y ||
              b.y + b.high <= a.y;
            expect(apart, `${n}: ${a.t} on ${b.t}`).toBe(true);
          }),
        );
      }
  });

  it("the child only taps to go on: nothing is asked about a question that is over", () => {
    for (const n of [36, 121, 278, 512, 561])
      for (const grade of [6, 7])
        for (const way of ways(asked(n, "en", grade)!)) {
          const acts = actsFor(way, grade, { ask: false }).filter((a) => a && a.kind !== "look");
          expect(acts.every((a) => a!.kind === "tap")).toBe(true);
          expect(acts.length).toBeLessThanOrEqual(maxActs(grade));
        }
  });

  it("makes nothing up: another answer, a prime, a number too big or the words of another kind get no solution", () => {
    const m = messagesFor("en");
    const at = { grade: 7, m, h: howToMessagesFor("en") };
    const q = (n: number, answer: string) => ({ prompt: m.mq.primeFactorsOf(String(n)), answer });
    expect(ownSolution(KIND, q(278, "2 × 137"), at)).toBeNull();
    expect(ownSolution(KIND, q(139, "139"), at)).toBeNull();
    expect(ownSolution(KIND, q(1002, "2 × 3 × 167"), at)).toBeNull();
    expect(ownSolution("lcm-hcf", q(278, "2 × 139"), at)).toBeNull();
    expect(ownSolution("constructor", q(278, "2 × 139"), at)).toBeNull();
    expect(SOLVED_KINDS).toContain(KIND);
  });

  it("the line under the answer no longer only says that it is prime", () => {
    const why = (n: number, lang: Lang) =>
      plain(
        whyFor(
          {
            templateKey: KIND,
            prompt: messagesFor(lang).mq.primeFactorsOf(String(n)),
            answer: primesIn(n).join(" × "),
            workedStep: "",
          },
          lang,
        )!.workedStep,
      );
    expect(why(278, "en")).toContain(
      "139 is prime: 2, 3, 5, 7 and 11 do not fit into it. We can stop there, because 13 × 13 = 169 is more than 139.",
    );
    for (const n of NUMBERS)
      for (const lang of LANGS) {
        const last = primesIn(n).at(-1)!;
        const text = why(n, lang);
        expect(text).toMatch(new RegExp(`${last} is (?:'n priemgetal|prime): .*\\b(?:1|3)\\b`));
        const square = /(\d+) × \1 = (\d+) is (?:more|meer)/.exec(text);
        if (square) expect(Number(square[2])).toBeGreaterThan(last);
      }
  });
});
