/**
 * Every question that a lesson asks about its own example, for every kind of question: each "wrong"
 * choice is worked out again here, apart from the lesson, and must really be wrong; and a reply may
 * not say something false, about numbers or about the picture. Written after the maths review of
 * 26 December 2026 found 4 × 4 "wrong" for the way round a square with sides of 4, and "one plate"
 * said about a picture with seven.
 */
import { describe, expect, it } from "vitest";
import type { DoStep, Pic } from "./act";
import type { Drawn } from "./draw";
import { HOW_TO_KINDS } from "./index";
import { both, lessons, plain, seen } from "./test-lessons";

// ---------- A small calculator of its own ----------

const NUMBER = String.raw`[−]?\d+(?: \d{3})*(?:,\d+)?(?:\/\d+)?`;
const EXPR = String.raw`\(?${NUMBER}(?: ?[+−×÷] ?\(?${NUMBER}\)?)*`;
/** "5 × (10 + 3)", "3,5", "1 1/4 cm", "30%": the number that it is; null for anything else. */
function valueOf(text: string): number | null {
  const t = plain(text)
    .replace(/(\d) (?=\d{3}(?!\d))/g, "$1")
    .replace(/(\d),(\d)/g, "$1.$2")
    .replace(/ ?(?:%|°|(?:mm|cm|km|kg|kℓ|mℓ|m|g|ℓ)²?)$/, "")
    .replace(/^R ?/, "")
    .replace(/(?<![\d.])(\d+) (\d+)\/(\d+)/g, "($1+$2/$3)")
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-");
  if (!/^[\d\s().+*/-]+$/.test(t) || !/\d/.test(t)) return null;
  try {
    const n = Number(new Function(`return (${t})`)());
    return Number.isFinite(n) ? n : null;
  } catch {
    return null;
  }
}
const same = (a: number | null, b: number | null) =>
  a !== null && b !== null && Math.abs(a - b) < 1e-9;
const numbers = (t: string) =>
  (plain(t).match(/\d+(?: \d{3})*(?![\d])/g) ?? []).map((x) => Number(x.replace(/ /g, "")));

// ---------- What is asked, worked out again ----------

type Asked = { q: string; o: string; prompt: string; step: DoStep; way: DoStep[] };
type Judge = [RegExp, (m: string[], a: Asked) => boolean];
const n = (t: string) => Number(plain(t).replace(/ /g, ""));
const fits = (a: number, b: number) => b % a === 0;
const lowest = (a: number, b: number) => {
  let x = Math.max(a, b);
  while (!fits(a, x) || !fits(b, x)) x++;
  return x;
};
const highest = (a: number, b: number) => (a * b) / lowest(a, b);
/** The two numbers of "LCM of 4 and 6". */
const pair = (prompt: string) => numbers(prompt.replace(/\([^)]*\)/, "")) as [number, number];
/** "In: 1, 2, 3, 4. Out: 8, 16, 24, 32. What comes out for 5?" */
const table = (prompt: string) => {
  const row = (t: string) => (/[\d, ]+/.exec(t.split(/: /)[1] ?? "")?.[0] ?? "").split(",").map(n);
  const [ins, outs, last] = plain(prompt).split(/\. /);
  const y = row(outs);
  return { x: row(ins), y, by: y[1] - y[0], first: y[0], target: numbers(last).at(-1)! };
};
const out = (t: ReturnType<typeof table>, x: number) => t.first + (x - 1) * t.by;
const oneOf = (yes: RegExp) => (_: string[], a: Asked) => yes.test(a.o);
const N = String.raw`(\d+(?: \d{3})*)`;

// ---------- The ninth set ----------

const UNIT_PER: Record<string, number> = {
  "cm mm": 10,
  "m cm": 100,
  "km m": 1000,
  "kg g": 1000,
  "ℓ mℓ": 1000,
  "kℓ ℓ": 1000,
};
/** "Which is heavier: 3 kg 390 g or 2 960 g?" with both amounts in the small unit. */
function measures(prompt: string) {
  const m = /: ([\d ]+) (\S+) ([\d ]+) (\S+) (?:or|of) ([\d ]+) (\S+)\?$/.exec(prompt)!;
  const per = UNIT_PER[`${m[2]} ${m[4]}`];
  return { per, big: m[2], small: m[4], whole: n(m[1]), a: n(m[1]) * per + n(m[3]), b: n(m[5]) };
}
/** "5 goes into the box × 2, and then into − 4": 5 and what each box does. */
function flowOf(prompt: string) {
  const [start] = numbers(prompt);
  const boxes = [...prompt.matchAll(/([+−×]) (\d+)/g)].map(([, sign, k]) => (x: number) => {
    const y = Number(k);
    return sign === "+" ? x + y : sign === "−" ? x - y : x * y;
  });
  return { start, boxes, end: (x: number) => boxes.reduce((v, box) => box(v), x) };
}

// ---------- The oldest lessons ----------

/** What the example itself asks for: only its own words and numbers. */
function storyOf(prompt: string) {
  const p = plain(prompt);
  const [a, b] = numbers(p);
  const sign = /shared|gedeel/.test(p)
    ? "÷"
    : /bags with|sakkies met|pens at|penne teen/.test(p)
      ? "×"
      : / more| nog /.test(p)
        ? "+"
        : "−";
  const answer = { "+": a + b, "−": a - b, "×": a * b, "÷": Math.floor(a / b) }[sign]!;
  return { a, b, sign, answer };
}

/** The biggest number that divides into both, and the three kinds of triangle (0, 1, 2). */
const inBoth = (x: number, y: number): number => (y ? inBoth(y, x % y) : x);
const triangleKind = (text: string) => {
  const [a, b, c] = numbers(text);
  if (!text.includes("°")) return new Set([a, b, c]).size - 1;
  const big = Math.max(a, b, c);
  return big < 90 ? 0 : big === 90 ? 1 : 2;
};
const JUDGES: Judge[] = [
  // The thirteenth set
  [
    /^Which sum gives the same answer\?|^Watter som gee dieselfde antwoord\?/,
    (_, a) => a.o.includes("×"),
  ],
  [/how many tens is that|hoeveel tiene is dit/, (_, a) => n(a.o) === numbers(a.q)[0] * 6],
  [
    /^(?:How much|Hoeveel) is (\d+ × (?:5|10|20))\?$/,
    (m, a) => {
      const [x, y] = numbers(m[0]);
      return n(a.o) === x * y;
    },
  ],
  [
    /How many factors does (\d+)|Hoeveel faktore het (\d+)/,
    (m, a) =>
      Array.from({ length: Number(m[0]) }, (_, i) => i + 1).filter((x) => Number(m[0]) % x === 0)
        .length === n(a.o),
  ],
  [
    /divides exactly into (\d+)|deel presies in (\d+)/,
    (m, a) => fits(n(a.o), Number(m[0])) || fits(Number(m[0]), n(a.o)),
  ],
  [
    /How many sides are the same length|Hoeveel sye is ewe lank/,
    (_, a) =>
      triangleKind(a.prompt) ===
      [/^(All three|Al drie)$/, /^(Two|Twee)$/, /^(None|Geen)$/].findIndex((re) => re.test(a.o)),
  ],
  [
    /^Which name fits|^Watter naam pas/,
    (_, a) =>
      triangleKind(a.prompt) ===
      (a.prompt.includes("°")
        ? [/^(Acute|Skerp)/, /^(Right|Reg)/, /^(Obtuse|Stomp)/]
        : [/^(Equilateral|Gelyk.?sydig)/, /^(Isosceles|Gelykbenig)/, /^(Scalene|Ongelyk)/]
      ).findIndex((re) => re.test(a.o)),
  ],
  [
    /^Which angle do we look at|^Na watter hoek/,
    (_, a) => numbers(a.o)[0] === Math.max(...numbers(a.prompt)),
  ],
  [
    /is that smaller than 90|is dit kleiner as 90/,
    (_, a) =>
      triangleKind(a.prompt) ===
      [/^(Smaller|Kleiner)/, /^(Exactly|Presies)/, /^(Bigger|Groter)/].findIndex((re) =>
        re.test(a.o),
      ),
  ],
  [/have two angles of 90|twee hoeke van 90/, oneOf(/^(No|Nee)$/)],
  [
    /biggest number that divides|grootste getal wat/,
    (_, a) => {
      const [x, y] = numbers(a.q);
      return n(a.o) === inBoth(x, y);
    },
  ],
  [
    /^Is (\d+)\/(\d+) (?:the simplest|die eenvoudigste)/,
    (m, a) => /^(Yes|Ja)$/.test(a.o) === (inBoth(Number(m[0]), Number(m[1])) === 1),
  ],
  [
    // Before the comma we count from the right, after it from the left.
    /^In which column is the \d\?$|^In watter kolom is die \d\?$/,
    (_, a) => {
      const [, digit, whole, after] = /(\d) \S+ ([\d ]+)(?:,(\d+))?\?$/.exec(a.prompt)!;
      const left = [...whole.replace(/ /g, "")].reverse();
      const names = after
        ? [/^(tenths|tiendes)$/, /^(hundredths|honderdstes)$/, /^(thousandths|duisendstes)$/]
        : [
            /^(ones|units|ene|eenhede)$/,
            /^(tens|tiene)$/,
            /^(hundreds|honderde)$/,
            /^(thousands|duisende)$/,
            /^(ten|tien) /,
            /^(hundred|honderd) /,
          ];
      return names[after ? after.indexOf(digit) : left.indexOf(digit)].test(a.o);
    },
  ],
  [
    /in a short way|op die kort manier/,
    (_, a) => {
      const [, digit, after] = /(\d) \S+ [\d ]+,(\d+)\?$/.exec(a.prompt)!;
      return a.o === `0,${"0".repeat(after.indexOf(digit))}${digit}`;
    },
  ],
  [
    /^Which sum fits the story|^Watter som pas by die storie/,
    (_, a) => {
      const x = storyOf(a.prompt);
      return numbers(a.o).join() === [x.a, x.b].join() && a.o.includes(` ${x.sign} `);
    },
  ],
  [
    // "How many altogether, how much now?" asks for the whole; what each one gets, or what is left, is a part.
    /What do we look for\?$|Wat soek ons\?$/,
    (_, a) =>
      /whole|geheel|hele staaf|^All the|^Al die/i.test(a.o) ===
      ["+", "×"].includes(storyOf(a.prompt).sign),
  ],
  [
    // One bag has 24, so what do two have? From the story, not from the lesson.
    /^1 (?:bag has|pen costs|sakkie het|pen kos) (\S+)[.,] /,
    (m, a) => {
      const x = storyOf(a.prompt);
      expect(valueOf(m[0])).toBe(x.b);
      return valueOf(a.o) === 2 * x.b;
    },
  ],
  [
    // All the equal parts together make everything that was shared.
    /^Put the .* parts together again|^Sit die .* dele weer bymekaar/,
    (_, a) => valueOf(a.o) === storyOf(a.prompt).a,
  ],
  [
    /^Which sum fits the rows|^Watter som pas by die rye/,
    (_, a) => {
      const x = storyOf(a.prompt);
      return numbers(a.o).length === x.a && numbers(a.o).every((k) => k === x.b);
    },
  ],
  [
    /^How many( rand)? did each|^Hoeveel( rand)? het elke/,
    (_, a) => n(a.o) === storyOf(a.prompt).answer,
  ],
  [
    /get 1 more|nog 1 kry/,
    (_, a) => {
      const x = storyOf(a.prompt);
      return /^(Yes|Ja)$/.test(a.o) === x.a % x.b >= x.b;
    },
  ],
  [
    /^Where do you see the answer|^Waar sien jy die antwoord/,
    (_, a) => {
      // Worked out on the line itself: where the jumps end, how long they are, how many there are.
      const { scene } = a.step;
      if (scene.kind !== "jumps") throw new Error("no jumps");
      const { stops } = scene;
      const at = /landed|geland/.test(a.o)
        ? stops.at(-1)!
        : /How far|Hoe ver/.test(a.o)
          ? stops.at(-1)! - stops[0]
          : stops.length - 1;
      return at === storyOf(a.prompt).answer;
    },
  ],

  [
    /^How many \S+ are in \d|^Hoeveel \S+ is daar in \d/,
    (_, a) => valueOf(a.o) === measures(a.prompt).a,
  ],
  [
    /^Now both are in|^Nou is albei in/,
    (_, a) => {
      const x = measures(a.prompt);
      return valueOf(a.o) === Math.max(x.a, x.b);
    },
  ],
  [
    /^Where does .* lie on the line|^Waar lê .* op die lyn/,
    (_, a) => {
      const x = measures(a.prompt);
      const [from, to] = numbers(a.o).map((v) => v * x.per);
      return from < x.b && x.b < to;
    },
  ],
  [
    /^What decides here|^Waarna moet ons hier kyk/,
    (_, a) => {
      // The big unit decides exactly when there are not as many whole ones in both.
      const x = measures(a.prompt);
      const differ = Math.floor(x.b / x.per) !== x.whole;
      return a.o.endsWith(` ${differ ? x.big : x.small}`);
    },
  ],
  [
    /^What does the box .* make of|^Wat maak die blokkie/,
    (_, a) => {
      const x = flowOf(a.prompt);
      const [k, from] = numbers(a.o);
      const means = /times|keer/.test(a.o) ? k * from : /more|meer/.test(a.o) ? from + k : from - k;
      return from === x.start && means === x.end(x.start);
    },
  ],
  [
    /^What comes out\?|^Wat kom uit\?|^What comes out at the end|^Wat kom aan die einde/,
    (_, a) => {
      const x = flowOf(a.prompt);
      return n(a.o) === x.end(x.start);
    },
  ],
  [
    /^Which number goes into the second|^Watter getal gaan in die tweede/,
    (_, a) => {
      const x = flowOf(a.prompt);
      return n(a.o) === x.boxes[0](x.start);
    },
  ],
  [
    /^Now 1 more counter goes in|^Nou gaan 1 teller meer in/,
    (_, a) => {
      const x = flowOf(a.prompt);
      return n(a.o) === x.end(x.start + 1) - x.end(x.start);
    },
  ],

  // The eighth set
  [
    /Where do both rows end together|Waar eindig albei rye/,
    (_, a) => n(a.o) === lowest(...pair(a.prompt)),
  ],
  [
    /common multiple too|ook 'n gemene veelvoud/,
    (_, a) => {
      const [x, y] = pair(a.prompt);
      return fits(x, n(a.o)) && fits(y, n(a.o)) && n(a.o) > lowest(x, y);
    },
  ],
  [
    /How long can the pieces|Hoe lank kan die stukke/,
    (_, a) => valueOf(a.o) === highest(...pair(a.prompt)),
  ],
  [/cards .*LCM|kaartjies .*KGV/, (_, a) => valueOf(a.o) === lowest(...pair(a.prompt))],
  [/cards .*HCF|kaartjies .*GGD/, (_, a) => valueOf(a.o) === highest(...pair(a.prompt))],
  [
    /same answer as (.+)\?|dieselfde antwoord as (.+)\?/,
    (m, a) => same(valueOf(a.o), valueOf(m[0])),
  ],
  [
    /How many counters are there now|Hoeveel tellers is daar nou/,
    (_, a) => n(a.o) === Math.max(...numbers(a.prompt)),
  ],
  [
    /counters are there altogether|tellers is daar altesaam/,
    (_, a) => n(a.o) === numbers(a.prompt).reduce((x, y) => x * y, 1),
  ],
  [/Which jump leaves you|watter sprong staan/, (_, a) => valueOf(a.o.replace(/^\+ /, "")) === 0],
  [
    /How do we write (\d+) groups of (\d+)|Hoe skryf ons (\d+) groepe van (\d+)/,
    (m, a) => {
      const [k, size] = m.filter(Boolean).slice(0, 2).map(Number);
      const parts = numbers(a.o);
      return parts.length === k && parts.every((x) => x === size);
    },
  ],
  [/just as many counters|net soveel tellers/, oneOf(/^(Yes|Ja)$/)],
  [/walk them the other way|andersom stap/, oneOf(/^(Yes|Ja)$/)],
  [
    /Why does the total|Hoekom bly die totaal/,
    (_, a) => {
      const sign = /[+×]/.exec(a.prompt)![0];
      return (sign === "+" ? /plus/ : /times|maal/).test(a.o);
    },
  ],
  [/What was forgotten|Wat is vergeet/, (_, a) => /Yellow|Geles/.test(a.o)],
  [
    /How much does the bottom row go up|onderste ry elke keer/,
    (_, a) => n(a.o) === table(a.prompt).by,
  ],
  [/bottom row go up each time/, (_, a) => n(a.o) === table(a.prompt).by],
  [
    /Which rule fits|Watter reël pas/,
    (_, a) => {
      const t = table(a.prompt);
      return [1, 2].every((x) => same(valueOf(`${x} ${a.o}`), out(t, x)));
    },
  ],
  [
    new RegExp(`^${N} more go in|^Daar gaan ${N} meer`),
    (m, a) => {
      const t = table(a.prompt);
      return same(valueOf(a.o), out(t, t.target) - t.y.at(-1)!);
    },
  ],
  [
    new RegExp(`What comes out for ${N}|Wat kom uit vir ${N}`),
    (_, a) => {
      const t = table(a.prompt);
      return n(a.o) === out(t, t.target);
    },
  ],
  [
    /How much of 1 (\S+) is|Hoeveel van 1 (\S+) is/,
    (_, a) => {
      const [, amount] = /(?:is|is) ([\d ]+) /.exec(plain(a.q))!;
      const big = numbers(a.prompt)[0];
      const per = PER[/([a-zℓ]+) in ([a-zℓ]+)\./.exec(plain(a.prompt))!.slice(1).join(" ")];
      expect(big % per).toBe(n(amount));
      return same(valueOf(a.o), n(amount) / per);
    },
  ],
  [/is a bigger unit|groter eenheid/, oneOf(/^(Fewer|Minder)$/)],

  // The working out of bigger × and ÷ sums, also inside a story
  [
    /too little, .* is too much\. What do we try now|te min, .* is te veel\. Wat probeer ons nou/,
    (_, a) => {
      const [low, by, high] = numbers(a.q);
      const [k, times] = numbers(a.o);
      expect(times).toBe(by);
      return low < k && k < high;
    },
  ],
  [
    new RegExp(`= ${N}\\. (?:Which digit do we write|Watter syfer skryf ons)`),
    (m, a) => n(a.o) === n(m[0]) % 10,
  ],
  [
    new RegExp(
      `^${N} \\S+ (?:for|vir) ${N} (?:parts|dele)\\. (?:How many does each part|Hoeveel kry elke deel)`,
    ),
    (m, a) => n(a.o) === Math.floor(n(m[0]) / n(m[1])),
  ],
  [
    new RegExp(`lines together make ${N}|reëls maak saam ${N}`),
    (m, a) => same(valueOf(a.o), n(m[0])),
  ],
  [
    new RegExp(`\\. (?:How much is|Hoeveel is) (${NUMBER} [×÷] ${NUMBER})\\?$`),
    (m, a) => same(valueOf(a.o), valueOf(m[0])),
  ],
  [
    new RegExp(`(?:How much is the|Hoeveel is die) (\\d) in ${N} (?:worth|werd)`),
    (m, a) => {
      const all = String(n(m[1]));
      // A digit that stands there twice would have two answers.
      expect(all.split(m[0])).toHaveLength(2);
      return n(a.o) === Number(m[0]) * 10 ** (all.length - 1 - all.indexOf(m[0]));
    },
  ],
  [
    new RegExp(`^${N} (?:tens|tiene)\\. (?:How much is that|Hoeveel is dit)`),
    (m, a) => n(a.o) === n(m[0]) * 10,
  ],

  [
    // After every digit has moved: the answer of the whole sum, of the story, or in the other unit.
    /^Which number is it now|^Watter getal is dit nou/,
    (_, a) => {
      const unit = /([\d ,]+) (\S+) = □ (\S+)/.exec(a.prompt);
      if (unit) {
        const [, amount, from, to] = unit;
        const [up, down] = [UNIT_PER[`${from} ${to}`], UNIT_PER[`${to} ${from}`]];
        return same(valueOf(a.o), up ? valueOf(amount)! * up : valueOf(amount)! / down);
      }
      return (
        n(a.o) ===
        (/[×÷]/.test(a.prompt)
          ? valueOf(a.prompt.split("=")[0].replace(/ ?\?$/, ""))
          : storyOf(a.prompt).answer)
      );
    },
  ],

  // Older kinds, where the question alone gives the answer
  [
    new RegExp(`biggest that still fits into ${N}|grootste wat nog in ${N} pas`),
    (m, a) => {
      const most = n(m[0]);
      const fit = a.step.choose!.options.map((o) => valueOf(o.text)!).filter((x) => x <= most);
      return same(valueOf(a.o), Math.max(...fit));
    },
  ],
  [
    /Which sum fits|Watter som pas/,
    (_, a) => same(valueOf(a.o), numbers(String(a.step.say).split("=").at(-1)!)[0]),
  ],
  [
    /Which sum counts all the squares|som tel al die blokkies/,
    (_, a) => {
      const [x, y] = numbers(a.q);
      return same(valueOf(a.o), x * y);
    },
  ],
  [
    new RegExp(`${N} fit into ${N}\\?|${N} in ${N}\\?$`),
    (m, a) => {
      const [k, all] = m.filter(Boolean).slice(0, 2).map(n);
      return n(a.o) === Math.floor(all / k);
    },
  ],
  [/^(-?[\d ]+ [×÷+−] [\d ]+) = \?$/, (m, a) => same(valueOf(a.o), valueOf(m[0]))],
  [new RegExp(`(?:half of|helfte van) ${N}\\?`), (m, a) => same(valueOf(a.o), n(m[0]) / 2)],
  [
    /Which sum does (\d+)([²³])|Watter som beteken (\d+)([²³])/,
    (m, a) => {
      const [base, power] = m.filter(Boolean);
      return same(valueOf(a.o), Number(base) ** (power === "²" ? 2 : 3));
    },
  ],
];
const PER: Record<string, number> = {
  "mm cm": 10,
  "cm m": 100,
  "m km": 1000,
  "g kg": 1000,
  "mℓ ℓ": 1000,
  "ℓ kℓ": 1000,
};
/** Kinds in which every question must be worked out again here. */
const ALL_JUDGED = [
  "time-units",
  "prime-composite",
  "triangle-type",
  "simplify-fraction",
  "decimal-place-value",
  "lcm-hcf",
  "number-properties",
  "add-zero",
  "convert-decimal-units",
  "table-rule",
  "perimeter",
  "compare-measures",
  "flow-diagram",
  "word-problem",
];
/** The question is how to write it, or which part of a sum comes first, so two choices may have the same worth. */
const ABOUT_THE_FORM =
  /How do we write \d+ groups|Hoe skryf ons \d+ groepe|know first|do first|eerste\?$|eerste weet/;

// ---------- What a reply says about the picture ----------

const drawnIn = (p: Pic | undefined): Drawn | null => (p?.kind === "drawn" ? p : null);
const howMany = (d: Drawn, ink: string, is: string) =>
  seen(d).filter((p) => p.ink === ink && p.is === is).length;

type Look = [RegExp, (m: string[], picture: Drawn) => void];
const LOOKS: Look[] = [
  [
    /^One plate, but all the counters|^Een bord, maar al die tellers/,
    (_, d) => {
      expect(howMany(d, "ring", "path")).toBe(1);
      expect(howMany(d, "a", "circle")).toBeGreaterThan(1);
    },
  ],
  [
    /^Many plates, but only 1 counter|^Baie borde, maar net 1 teller/,
    (_, d) => {
      expect(howMany(d, "ring", "path")).toBe(0);
      expect(howMany(d, "pale", "circle")).toBeGreaterThan(1);
      expect(howMany(d, "a", "circle")).toBe(howMany(d, "pale", "circle"));
    },
  ],
  [
    /^Only one row ends at (\d+)|^Net een ry eindig by (\d+)/,
    (m, d) =>
      expect(
        seen(d).filter((p) => p.is === "text" && p.ink === "soft" && p.t === m.find(Boolean)),
      ).toHaveLength(1),
  ],
  [
    /^(\d+) is the lowest one itself|^(\d+) is self die kleinste/,
    (m, d) =>
      expect(
        seen(d).filter((p) => p.is === "text" && p.ink === "soft" && p.t === m.find(Boolean)),
      ).toHaveLength(2),
  ],
];
const PICTURE_WORDS = /\bplates?\b|\bborde?\b|\brow ends\b|\bry eindig\b/;

/** "That is 4 + 26", "Dit is 7 × 3 ...": what the choice is said to be. */
const saysItIs = new RegExp(String.raw`^(?:That is|Dit is) (${EXPR})(?=[.:]|$)`);
/** The whole number after the "=": in "10 × 200 = 2 000, not 1 000" that is 2 000, not 2. */
const equation = new RegExp(
  String.raw`(?<![\d,+−×÷] ?)(${EXPR}) = (${NUMBER})(?![\d/]|,\d| \d{3}| ?[+−×÷])`,
  "g",
);

/** "3 is less than 4", both in the same unit. */
const LESS =
  /(?<![\d,/−+×÷] ?)(\d+(?: \d{3})*) is (?:less than|minder as) (\d+(?: \d{3})*)(?! ?[\p{L}\d,/+×÷−])/gu;

describe.each(HOW_TO_KINDS)("%s", (kind) => {
  it("one right choice, wrong ones that are wrong, replies that are true", () => {
    const open = new Set<string>();
    for (const { lesson } of lessons(kind, 25))
      for (const way of both(lesson))
        way.forEach((step, i) => {
          // "How many more come out?" may also mean: more than go in. So the question says than what.
          const asked = plain(step.choose?.question ?? "");
          if (/how (?:many|much) more|hoeveel meer/i.test(asked))
            expect(asked).toMatch(/\bthan\b|(?<=hoeveel meer.*) as /i);
          const c = step.choose;
          if (!c) return;
          const q = plain(c.question);
          const at = `${plain(lesson.prompt)} / ${q}`;
          expect(new Set(c.options.map((o) => plain(o.text))).size, at).toBe(c.options.length);
          expect(
            c.options.map((o, j) => (o.tip ? -1 : j)).filter((j) => j >= 0),
            at,
          ).toEqual([c.right]);
          const right = valueOf(c.options[c.right].text);
          const judge = JUDGES.find(([re]) => re.test(q));
          if (!judge) open.add(q);
          for (const [j, o] of c.options.entries()) {
            const text = plain(o.text);
            const about = `${at} / ${text}: ${plain(o.tip ?? "right")}`;
            if (judge) {
              const m = [...judge[0].exec(q)!].slice(1).filter(Boolean);
              const asked = { q, o: text, prompt: plain(lesson.prompt), step, way };
              expect(judge[1](m, asked), about).toBe(j === c.right);
            }
            if (!o.tip) continue;
            if (!ABOUT_THE_FORM.test(q)) expect(same(valueOf(text), right), about).toBe(false);
            const tip = plain(o.tip);
            for (const [, sum, is] of tip.matchAll(equation))
              expect(same(valueOf(sum), valueOf(is)), about).toBe(true);
            for (const [, x, y] of tip.matchAll(LESS))
              expect(numbers(x)[0], about).toBeLessThan(numbers(y)[0]);
            const said = saysItIs.exec(tip)?.[1];
            if (said && /[+−×÷]/.test(said) && valueOf(text) !== null)
              // "6/3: that is 5 + 1": the pieces are counted, not the wholes.
              expect(
                same(valueOf(said), valueOf(text)) ||
                  (/^\d+\/\d+$/.test(text) && same(valueOf(said), Number(text.split("/")[0]))),
                about,
              ).toBe(true);
            const look = LOOKS.find(([re]) => re.test(tip));
            const picture = drawnIn(step.before) ?? drawnIn(way[i - 1]?.draw);
            if (look) look[1]([...look[0].exec(tip)!].slice(1), picture!);
            else expect(tip, about).not.toMatch(PICTURE_WORDS);
          }
        });
    if (ALL_JUDGED.includes(kind)) expect([...open]).toEqual([]);
  });
});
