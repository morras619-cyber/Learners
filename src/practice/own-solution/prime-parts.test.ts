/**
 * "Which part is confusing?" for EVERY number the prime-factors templates can make, in English and
 * Afrikaans. What the lessons state is worked out again here from the words and the pictures, by
 * other code. Whether a child finds them clear only a teacher can say.
 */
import "@/practice/fair-draw";
import { gzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { messagesFor } from "@/i18n";
import { howToMessagesFor } from "@/i18n/how-to";
import { phoneLesson } from "@/lib/mobile-lesson";
import { actsFor, asksIn, maxActs, maxScreens, screensOf, type DoStep } from "../how-to/act";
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
    notFit: /^(?:.*= \d+\. But )?((?:\d+(?:, | and )?)+) do(?:es)? not fit\b/,
    notInto: /So (\d+) does not fit into (\d+)\./,
    fitsInto: /so (\d+) fits into (\d+)\./,
    groups: /^Now (\d+)\. In groups of 2, 3, 4 or 5 some are always left over/,
    bigger:
      /^Bigger groups\? 4 (?:groups of 6 is already 24|of those are already too many)\. So .* at most 3 groups\./,
    round: /^2 or 3 equal groups, turned round, .* Those did not fit: (\d+) is prime\./,
    has: /^Another way: write down all the factors\. (\d+) has ([\d, ]+ and \d+)\. That is (three|four), so \1 is composite\./,
    two: /^(\d+) has only 1 and \1\. That is exactly two factors/,
    inAlready: /(\d+) is in (\d+) × \1 already\. So these are all the pairs\./,
    inPair: /^(\d+) is in a pair, so it is a factor of (\d+)\./,
    tooMuch: /(\d+) × (\d+) = \d+ is too much\. (\d+) × \2 = \d+: \d+ stays over\./,
    one: /^Is 1 prime\? No\./,
    only: /^For (\d+), this is how we knew that (\d+) is prime: only 1 and \2 itself fit\./,
    listed: /^For (\d+) we took (\d+) from our list of primes\. .* only 1 and \2 fit\./,
    ends: /^For (\d+), every end was prime, so we stopped\. (\d+) is on our list/,
    triedTo: /^For (\d+) we tried rows of (?:2|2 to \d+) for \d+ tiles\./,
    lastTwo: /^For (\d+), the last number was 2\./,
    made: /^For (\d+) we made (\d+) full rows of (\d+)/,
    start: /You may start with (\d+) × (\d+) too\./,
    more: /(\d+) × \1 = (\d+) is more than (\d+), so \3 has no new pairs/,
    square:
      /^Another way: tiles\. A square of (\d+) rows of \1 needs (\d+) tiles\. We have only (\d+)\./,
    few: /^So rows of (\d+) or longer make fewer than \1 rows\. Rows of (\d+) make only (\d+) rows\./,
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
    prime: /(\d+) (?:is (?:dus )?'n priemgetal\b(?! nie)|'n priemgetal is\b|'n priemgetal\.)/g,
    composite: /(\d+) is (?:'n )?saamgestel/g,
    factor: /(?:Dus is )?(\d+) (?:is dus )?'n faktor(?: van (\d+))?\./,
    factors: /(?:Dus is )?(\d+) en (\d+) (?:albei |is dus )faktore(?: van (\d+))?/,
    notFactor: /^Rye van (\d+): (\d+) bly oor\. Dus is \1 nie 'n faktor van (\d+) nie\./,
    notFit: /^(?:.*= \d+\. Maar )?((?:\d+(?:, | en )?)+) pas nie\b/,
    notInto: /Dus pas (\d+) nie in (\d+) nie\./,
    fitsInto: /dus pas (\d+) in (\d+)\./,
    groups: /^Nou (\d+)\. In groepe van 2, 3, 4 of 5 bly daar altyd iets oor/,
    bigger:
      /^Groter groepe\? 4 (?:groepe van 6 is reeds 24|daarvan is reeds te veel)\. .* hoogstens 3 groepe\./,
    round: /^2 of 3 gelyke groepe .* omgedraai\. Dié pas nie: (\d+) is 'n priemgetal\./,
    has: /^Nog 'n manier: skryf al die faktore neer\. (\d+) het ([\d, ]+ en \d+)\. Dit is (drie|vier): \1 is saamgestel\./,
    two: /^(\d+) het net 1 en \1\. Dit is presies twee faktore/,
    inAlready: /(\d+) is reeds in (\d+) × \1\. Dit is dus al die pare\./,
    inPair: /^(\d+) is in 'n paar, dus is dit 'n faktor van (\d+)\./,
    tooMuch: /(\d+) × (\d+) = \d+ is te veel\. (\d+) × \2 = \d+: \d+ bly oor\./,
    one: /^Is 1 'n priemgetal\? Nee\./,
    only: /^So het ons by (\d+) geweet dat (\d+) 'n priemgetal is: net 1 en \2 self pas\./,
    listed: /^By (\d+) was (\d+) op ons lys van priemgetalle\. .* net 1 en \2 pas\./,
    ends: /^By (\d+) was elke tak klaar\. (\d+) is op ons lys/,
    triedTo: /^By (\d+) het ons vir \d+ teëls rye van (?:2|2 tot \d+) probeer\./,
    lastTwo: /^By (\d+) was die laaste getal 2\./,
    made: /^By (\d+) het ons (\d+) vol rye van (\d+) gemaak/,
    start: /Jy kan ook met (\d+) × (\d+) begin\./,
    more: /(\d+) × \1 = (\d+) is meer as (\d+), dus het \3 geen nuwe pare nie/,
    square:
      /^'n Ander manier: teëls\. 'n Vierkant van (\d+) rye van \1 het (\d+) teëls nodig\. Ons het net (\d+)\./,
    few: /^Rye van (\d+) of langer gee dus minder as \1 rye\. Rye van (\d+) gee net (\d+) rye\./,
    turn: /^Draai die teëls: (\d+) rye van (\d+) word \2 rye van \1\./,
    enough: /^Ons hoef dus net rye korter as (\d+) te toets\. By \1 hou ons op\./,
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
/** The question of a step, every answer and every reply. */
const askedIn = (s: DoStep) =>
  s.choose
    ? [s.choose.question, ...s.choose.options.flatMap((o) => [o.text, o.tip ?? ""])].map(plain)
    : [];
/** "278, 2" reads as a decimal number. Only a list that goes up may have such a comma. */
const commas = (text: string) =>
  [...text.matchAll(/(: )?(\d+(?:, \d+)+)/g)].flatMap((x) => {
    const list = x[2].split(", ").map(Number);
    const goesUp = list.every((n, i) => i === 0 || n > list[i - 1]);
    const after = text.slice(x.index + x[0].length);
    const named = /^ (?:and|en|or|of) \d/.test(after) || (!!x[1] && /^(?:$|[.;])/.test(after));
    return goesUp && named ? [] : [x[2]];
  });
/** Every × or ÷ sum as the number and its factors: 278 ÷ 2 = 139 says what 278 = 2 × 139 says. */
const facts = (texts: string[]) =>
  texts.flatMap((t) =>
    [...t.matchAll(/(\d+(?: [×÷] \d+)*) = (\d+(?: [×÷] \d+)*)/g)].flatMap(([sum, a, b]) => {
      if (!/[×÷]/.test(sum)) return [];
      const ns = (x: string) => x.match(/\d+/g)!.map(Number);
      if (a.includes("÷")) return [`${ns(a)[0]}:${[ns(a)[1], ...ns(b)].sort((x, y) => x - y)}`];
      const [whole, parts] = a.includes("×") ? [b, a] : [a, b];
      return [`${whole}:${ns(parts).sort((x, y) => x - y)}`];
    }),
  );
const nums = (re: RegExp, text: string) => re.exec(text)?.slice(1).map(Number) ?? null;

/** Everything that is not true in one step, whatever lesson it is in. */
function untrue(step: DoStep, lang: Lang): string[] {
  const t = TEXT[lang];
  const out: string[] = [];
  const say = plain(step.say);
  // A long list goes on in the next line of the board.
  const written = onBoard(step).join("\n").replace(/,\n/g, ", ").split("\n");
  for (const words of [say, ...written, plain(step.tap ?? ""), altOf(step), ...askedIn(step)])
    for (const x of commas(words)) out.push(`comma ${x} in ${words}`);
  for (const whole of [
    say,
    ...onBoard(step),
    plain(step.tap ?? ""),
    altOf(step),
    ...askedIn(step),
  ]) {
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
    const more = /^(.*) > (\d+)$/.exec(line);
    if (more && !(valueOf(more[1].split(" = ").at(-1)!)! > +more[2])) out.push(line);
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
  check(t.round, (n) => isPrime(n) && n % 2 > 0 && n % 3 > 0);
  check(t.two, (n) => isPrime(n));
  check(t.inPair, (g, n) => n % g === 0);
  check(t.tooMuch, (k, _, q) => k === q + 1);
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
      if (t.notAgain.test(say)) bad("another order called wrong", say);
      if (step.draw!.kind === "drawn" && step.draw!.h > 216 && !bridgesOf(part).includes(step))
        bad("too high", say);
    }

    // One thing to try, in the first way only, with a reply for every wrong tap.
    const asks = part.steps.filter((s) => s.choose);
    if (asks.length !== 1 || asks[0] === part.steps[0]) bad(where, "not one question");
    if ([...part.another!, ...bridgesOf(part)].some((s) => s.choose)) bad(where, "asks again");
    const { options, right, question } = asks[0].choose!;
    if (options.some((o, i) => (i === right) === !!o.tip)) bad(where, `no reply: ${question}`);
    if (askedIn(asks[0]).some((x) => n > 10 && x.match(/\d+/g)?.includes(String(n))))
      bad(where, `asks about the own number: ${question}`);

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
      if (!new RegExp(`^(?:For|\\d+ fits exactly into|In|By|So het ons by) ${n}\\b`).test(say))
        bad("no own number", say);
      // Every sum of the bridge was seen there, or before it in the same way.
      const before = from.slice(0, back.at + 1).flatMap((s) => [plain(s.say), ...onBoard(s)]);
      const known = facts(before);
      for (const fact of facts([say, ...onBoard(back.bridge)]))
        if (!known.includes(fact)) bad(`${where} a sum that was never shown`, `${fact} in ${say}`);
      if (
        onBoard(back.bridge).length > 4 &&
        !(back.bridge.draw as { taps?: unknown }).taps &&
        where !== "factors"
      )
        bad(where, "more than 4 lines in the bridge");
      const reads = [then, ...onBoard(there)].join(" | ");
      if (part.key === "prime") {
        const isListed = /^(\d+) (?:is on our list|is op ons lys)/.exec(then);
        // "How we knew" only where it was proved; else it came from the list, and that is said.
        const told = nums(isListed ? t.listed : t.only, say);
        if (told?.join() !== `${n},${last}`) bad("bridge", say);
        const primesSaid = [...then.matchAll(t.prime)].map((x) => +x[1]);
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
        if (!over && from === tiles && nums(t.made, say)?.join() !== [n, p, n / p].join())
          bad("bridge", say);
        const exact = `${n} ÷ ${p} = ${n / p}`;
        if (over ? !reads.includes(over[0]) : !say.includes(exact)) bad("not there", reads);
        // Only where nothing is ever left over does the bridge show a division that fits.
        if (!over) {
          if (from.some((s) => onBoard(s).some((x) => x.match(t.left)))) bad("had one", say);
          const sum = new RegExp(`${n} (?:÷ ${p} = ${n / p}|= ${p} × ${n / p})`);
          if (!sum.test(reads)) bad("not there", reads);
        }
      } else {
        const stops = from === tree ? t.partner : t.longRows;
        const more = nums(t.more, say);
        // The step that says why to stop, wherever there is one; then its square, and only then.
        if (from.some((x) => stops.test(plain(x.say))) !== !!more) bad("stop", say);
        if (more) {
          const [next, square, x] = more;
          if (x !== last || square !== next * next || !stops.test(then)) bad("bridge", say);
          if (!reads.includes(`${next} × ${next} = ${square}`)) bad("not there", reads);
        } else if (/×/.test(say)) bad("a square that was not shown", say);
        else if (from === tree) {
          if (nums(t.ends, say)?.join() !== `${n},${last}` || !t.weStop.test(then))
            bad("bridge", say);
        } else {
          // For 42: rows of 2 to 6, for 7 tiles.
          const named = new Set([n, last, 2, last - 1]);
          const numbers = say.match(/\d+/g)!.map(Number);
          const all =
            [...named].every((x) => numbers.includes(x)) && numbers.every((x) => named.has(x));
          const good = last === 2 ? t.lastTwo.test(say) : t.triedTo.test(say) && all;
          if (!good || ![...then.matchAll(t.prime)].some((y) => +y[1] === last)) bad("bridge", say);
        }
      }
    }
  }

  // What a prime number is: every group size has its reason, and 1 is not forgotten.
  const [prime, factor, divide, stop] = lessonsIn(parts);
  const text = prime.steps.map((x) => plain(x.say));
  const q = Number(/\d+/.exec(plain(prime.steps[2].say))![0]);
  if (![t.groups, t.bigger, t.round].every((re) => text.some((x) => re.test(x))))
    bad("prime without its reason");
  if (4 * 6 <= q) bad("4 groups of 6 fit", String(q));
  const made = prime.prompt
    .match(/\d+/g)!
    .map(Number)
    .find((x) => x !== q)!;
  const [all1, all2] = prime.another!.map((x) => plain(x.say));
  const has = t.has.exec(all1);
  const fs = factorsOf(made);
  if (Number(has?.[1]) !== made || has![2].match(/\d+/g)!.join() !== fs.join())
    bad("factors", all1);
  if (fs.length !== (/three|drie/.test(has![3]) ? 3 : 4)) bad("counted", all1);
  if (nums(t.two, all2)?.[0] !== q) bad("two factors", all2);
  const drawnPairs = onBoard(prime.another![0]).join();
  if (
    drawnPairs !==
    fs
      .filter((d) => d * d <= made)
      .map((d) => `${made} = ${d} × ${made / d}`)
      .join()
  )
    bad("factors on the board", drawnPairs);

  // Finding factors: every number up to the last partner is a factor, or said not to fit.
  const F = Number(/\d+/.exec(factor.prompt)![0]);
  const every = plain(factor.steps[2].say);
  const [big, small] = nums(t.inAlready, every) ?? [];
  const not = t.notFit.exec(every)?.[1].match(/\d+/g)?.map(Number) ?? [];
  const between = Array.from({ length: big - 2 }, (_, i) => i + 2);
  if (big * small !== F || big <= small) bad("all the pairs", every);
  if (between.filter((d) => F % d !== 0).join() !== not.join()) bad("all the pairs", every);
  if (factorsOf(F).some((d) => d > small && d < big)) bad("a pair is missing", every);
  // While the child taps one of two other numbers, the cards of the question are not there.
  const open = factor.steps[1].before!;
  if (open.kind !== "drawn" || open.parts.length !== 1) bad("cards beside the answers");
  for (const s of factor.steps.slice(1, 3))
    if (onBoard(s).some((x) => !x.includes("×"))) bad("cards beside the pairs", every);
  for (const d of factorsOf(F).filter((x) => x > 1 && x * x < F))
    if (!onBoard(factor.steps[2]).includes(`${d} × ${F / d} = ${F}`))
      bad("not on the board", every);
  if (F % nums(t.inPair, plain(factor.steps[3].say))![0] !== 0) bad("in a pair");

  // Division: one more group is shown to be too much where the answer is small.
  const [N0, D0] = divide.prompt.match(/\d+/g)!.map(Number);
  const q0 = Math.floor(N0 / D0);
  const tooMuch = `${q0 + 1} × ${D0} = ${(q0 + 1) * D0}`;
  if (q0 < 10 && !divide.another!.some((x) => plain(x.say).includes(tooMuch)))
    bad("one more", tooMuch);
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
    for (const x of [
      "In 278, 2 fits.",
      "In 278, 2 and 139 fit.",
      "For 121, 11 was prime.",
      "41, 3",
    ])
      expect(commas(x), x).toHaveLength(1);
    for (const x of ["2, 3 and 5 fit.", "Do not fit: 2, 3, 5", "1, 3, 9 en 27.", "For 278, we"])
      expect(commas(x), x).toEqual([]);
    expect(facts(["278 ÷ 2 = 139", "46 × 3 = 138, and 1"])).toEqual(["278:2,139", "138:3,46"]);
  });

  it("278: the texts of the bridges", () => {
    const [en, af] = LANGS.map((lang) =>
      lessonsIn(asked(278, lang).parts).map((p) => plain(p.back.steps.bridge.say)),
    );
    expect(en).toEqual([
      "For 278, this is how we knew that 139 is prime: only 1 and 139 itself fit.",
      "2 fits exactly into 278: 278 = 2 × 139. So 2 and 139 are factors of 278.",
      "For 278, we tested 139 ÷ 3: 3 × 46 = 138, and 1 left over. So 3 does not fit into 139.",
      "For 278, we stopped testing 139 at 13: 13 × 13 = 169 is more than 139, so 139 has no new pairs.",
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
        const texts = [
          part.prompt,
          ...steps.flatMap((s) => [s.say, ...onBoard(s), ...askedIn(s)]),
        ].map(plain);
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

  it("the same question always gives the same lessons", () => {
    for (const n of [8, 36, 121, 278, 999])
      for (const grade of [6, 7])
        expect(asked(n, "en", [20, 12], grade).parts).toEqual(
          asked(n, "en", [20, 12], grade).parts,
        );
  });

  it("one question in a lesson, in the first way only; the rest is tapping", () => {
    for (const n of NUMBERS)
      for (const grade of [6, 7])
        for (const part of lessonsIn(asked(n, "en", [], grade).parts))
          waysOf(part).forEach((way, second) => {
            const ask = asksIn({ grade, ask: true }, second > 0);
            const acts = actsFor([...way, part.back.steps.bridge], grade, { ask });
            const count = (kind: string) => acts.filter((a) => a?.kind === kind).length;
            expect(count("pick")).toBe(second ? 0 : 1);
            expect(count("pick") + count("tap")).toBeLessThanOrEqual(maxActs(grade));
            expect(screensOf(acts)).toBeLessThanOrEqual(maxScreens(grade));
          });
  });

  it("the names of the parts, in the child's language", () => {
    expect(asked(278, "af").parts.items.map(({ key, label }) => [key, label])).toEqual([
      ["prime", "Wat 'n priemgetal is"],
      ["factors", "Hoe om faktore te vind"],
      ["divide", "Hoe om te deel, en wat oorbly"],
      ["stop", "Wanneer om op te hou toets"],
      ["unsure", "Ek is nie seker nie"],
    ]);
  });

  it("the four parts go along with every solution, so they stay light: under 8 KB gzip", () => {
    const size = (x: unknown) => gzipSync(JSON.stringify(x)).length;
    for (const lang of ["en", "af"] as const)
      for (const n of [36, 121, 278, 858, 899]) {
        const { solved, parts } = asked(n, lang);
        const handsOn = { grade: 7, ask: false };
        const { steps, another } = solved;
        const lesson = phoneLesson({ prompt: null, steps, another, handsOn, parts }, lang);
        for (const x of [parts, lesson.parts]) expect(size(x), `${n} ${lang}`).toBeLessThan(8192);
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
