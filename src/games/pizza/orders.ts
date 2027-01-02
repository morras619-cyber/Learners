/**
 * Pizza Shop orders (PS3, founder approval of PS2C on 18 December 2026). The server makes every
 * maths card the game shows: the question, its choices, two hints and a worked solution, in
 * English and Afrikaans. Code computes every answer; the game never sees which choice is right.
 *
 * What may be asked in each grade and term comes from data/curriculum/pizza-shop-runtime-map.json
 * (docs/specs/pizza-shop-v2-ps2c6-verification.md). The limits there are game-specific and
 * conservative (for example R300 for Grades 4-6), not CAPS maxima. Grades 1-3 see words, never
 * the times, division or a/b fraction symbols (our own design choice for young children).
 */
import runtimeMap from "../../../data/curriculum/pizza-shop-runtime-map.json";
import { pick, randomInt, seededRng, shuffle, type Rng } from "@/practice/numbers";

export type Words = { en: string; af: string };
export type Role = "current" | "revision" | "warmup";
export type Entry = {
  id: string;
  kind: string;
  objectiveCode: string;
  role: Role;
  evidence: boolean;
  params: Record<string, unknown>;
};
export type Choice = { id: string; label: Words };
/** One maths card. `answerId`, `hints` and `solution` never leave the server before they are due. */
export type Card = {
  entryId: string;
  kind: string;
  objectiveCode: string;
  role: Role;
  evidence: boolean;
  level: number;
  prompt: Words;
  choices: Choice[];
  answerId: string;
  hints: [Words, Words];
  solution: Words;
  /** Something to count on the card (Grade 1-3 counting and sharing). */
  dots?: number;
  /** When the card is about a fraction of the pizza: the pizza the child then makes. */
  pizza?: { n: number; filled: number };
  /** The kitchen order built from the same numbers. Sent to the game only once solved. */
  kitchen: Kitchen;
};

/**
 * The order the child then makes and rings up, made from the card's own numbers so the ticket,
 * the pizza and the till tell the same story as the question (founder, 18 December 2026).
 * Money is in whole rand. `n` null means the grade's usual slices; `price` null means the
 * grade's usual price (the card has no money in it); `paid` null means exact money.
 */
export type Kitchen = {
  n: number | null;
  take: number | null;
  quantity: number;
  price: number | null;
  discount: number;
  paid: number | null;
  /**
   * Toppings for each pizza: which topping and on how many slices (null: every slice). `part` is
   * the fraction as the card names it, when that is not simply filled/n (for example 1/3 on a
   * pizza of 6 slices).
   */
  pizzas: Row[][];
  /**
   * Maths in the kitchen (founder, 18 December 2026): when set, there is no question card. The
   * child does the maths in the kitchen itself and the server marks it: "topping" is how many
   * slices get the topping, "price" what the till charges, "change" the change from a note.
   */
  step?: KitchenStep | null;
};
export type KitchenStep = "topping" | "price" | "change";
export type Row = { topping: number; filled: number | null; part?: [number, number] };

export const LEVELS = 3;
/** Game-specific money limits in rand (founder decision 3, 18 December 2026): not CAPS maxima. */
const MONEY_LIMIT: Record<number, number> = { 1: 20, 2: 99, 3: 99, 4: 300, 5: 300, 6: 300 };
const MAP = runtimeMap as unknown as { cells: Record<string, Entry[]> };

/** The approved entries for a grade and term (empty if the game has none). */
export function mapEntries(grade: number, term: number): Entry[] {
  return MAP.cells[`${grade}-${term}`] ?? [];
}

/**
 * Kinds the kitchen cannot show honestly stay in normal practice: kilogram decimals, a fraction
 * of a fraction and mixed numbers. The game's pizza is cut straight across, so it always has an
 * even number of slices (2 to 12): fraction cards use only even bottom numbers.
 */
const NOT_IN_KITCHEN = new Set(["decimal", "multiplyFraction", "mixed"]);
const EVEN_ONLY = new Set(["unit", "nonunit", "portion", "toPercent"]);
export const evenSlices = (d: number) => d % 2 === 0 && d >= 2 && d <= 12;
export function inKitchen(entry: Entry): boolean {
  if (NOT_IN_KITCHEN.has(entry.kind)) return false;
  if (EVEN_ONLY.has(entry.kind)) return (entry.params.denominators as number[]).some(evenSlices);
  return true;
}

/** The entries the game's orders use for a grade and term. */
export function cellEntries(grade: number, term: number): Entry[] {
  return mapEntries(grade, term).filter(inKitchen);
}

// ---------------------------------------------------------------- words and numbers

const W = (en: string, af: string): Words => ({ en, af });
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a) || 1);
type Frac = { n: number; d: number };
const reduce = ({ n, d }: Frac): Frac => ({ n: n / gcd(n, d), d: d / gcd(n, d) });
const same = (a: Frac, b: Frac) => a.n * b.d === b.n * a.d;
/** A top number from 1 to d-1 with no common factor with d (a fraction in simplest form). */
const coprimeTop = (rng: Rng, d: number) =>
  pick(
    rng,
    Array.from({ length: d - 1 }, (_, i) => i + 1).filter((n) => gcd(n, d) === 1),
  );

const EN_NAMES = [
  "",
  "whole",
  "half",
  "third",
  "quarter",
  "fifth",
  "sixth",
  "seventh",
  "eighth",
  "ninth",
  "tenth",
  "eleventh",
  "twelfth",
];
const AF_NAMES = [
  "",
  "heel",
  "helfte",
  "derde",
  "kwart",
  "vyfde",
  "sesde",
  "sewende",
  "agste",
  "negende",
  "tiende",
  "elfde",
  "twaalfde",
];
const EN_COUNT = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
];
const AF_COUNT = [
  "nul",
  "een",
  "twee",
  "drie",
  "vier",
  "vyf",
  "ses",
  "sewe",
  "agt",
  "nege",
  "tien",
  "elf",
  "twaalf",
];

/** A fraction in words ("two fifths", "twee vyfdes"): Grades 1-3. */
function fracWords({ n, d }: Frac): Words {
  if (n === d) return W("one whole", "een heel");
  const en = EN_NAMES[d] + (n === 1 ? "" : d === 2 ? "" : "s");
  const enName = n !== 1 && d === 2 ? "halves" : en;
  const af = AF_NAMES[d] + (n === 1 ? "" : d === 2 ? "s" : d === 4 ? "e" : "s");
  return W(`${EN_COUNT[n]} ${enName}`, `${AF_COUNT[n]} ${af}`);
}
const fracText = ({ n, d }: Frac) => `${n}/${d}`;
/** A fraction as the game shows it: words in Grades 1-3, a/b from Grade 4. */
function fracLabel(f: Frac, words: boolean): Words {
  if (words) return fracWords(f);
  return W(fracText(f), fracText(f));
}
function mixedLabel(f: Frac): Words {
  const r = reduce(f);
  const whole = Math.floor(r.n / r.d);
  const rest = r.n % r.d;
  const text = whole === 0 ? fracText(r) : rest === 0 ? String(whole) : `${whole} ${rest}/${r.d}`;
  return W(text, text);
}
const rand = (r: number) => W(`R${r}`, `R${r}`);
/** A decimal with the English point and the Afrikaans comma. */
function decimal(x: number, places: number): Words {
  const en = x.toFixed(places).replace(/0+$/, "").replace(/\.$/, "");
  return W(en, en.replace(".", ","));
}
const num = (x: number) => W(String(x), String(x));

/** Scale a maximum by the level: level 0 is the easy third, level 2 the whole range. */
function upTo(max: number, level: number, min: number) {
  return Math.max(min, Math.round((max * (level + 1)) / LEVELS));
}

// ---------------------------------------------------------------- choices

type Build = {
  prompt: Words;
  answer: Words;
  wrong: Words[];
  hints: [Words, Words];
  solution: Words;
  dots?: number;
  pizza?: { n: number; filled: number };
  kitchen: Kitchen;
};

/** A whole pizza with one topping on every slice. */
function plainOrder(topping: number, price: number | null, more: Partial<Kitchen> = {}): Kitchen {
  const quantity = more.quantity ?? 1;
  return {
    n: null,
    take: null,
    quantity,
    price,
    discount: 0,
    paid: null,
    pizzas: Array.from({ length: quantity }, () => [{ topping, filled: null }]),
    ...more,
  };
}
/** One pizza of n slices with toppings on some of them. */
function toppedOrder(n: number, rows: Row[]): Kitchen {
  return { n, take: null, quantity: 1, price: null, discount: 0, paid: null, pizzas: [rows] };
}

/**
 * The answer a kitchen step expects, worked out by the server from the order: slices for a
 * topping, cents for the till (the game counts money in cents). Null when the card has no step.
 */
export function kitchenTarget(k: Kitchen | undefined): number | null {
  if (!k || !k.step) return null;
  if (k.step === "topping") return k.pizzas[0][0].filled;
  const n = k.n ?? 1;
  const take = k.take ?? n;
  const due = (k.price! * 100 * k.quantity * take * (100 - k.discount)) / n / 100;
  return k.step === "price" ? due : k.paid! * 100 - due;
}

/** The fewest even slices (at most 12) that show every fraction with this bottom number. */
const kitchenSlices = (d: number) => (d % 2 ? d * 2 : d);
/** Fraction f as the card writes it, for the kitchen ticket. */
const onPizza = (f: Frac): [number, number] => [f.n, f.d];
const slicesOf = (f: Frac, n: number) => (f.n * n) / f.d;

/** Near whole numbers as wrong choices (never the answer, never negative). */
function nearInts(rng: Rng, answer: number, count: number, unit = 1): number[] {
  const out = new Set<number>();
  for (let step = 1; out.size < count && step < 50; step++) {
    for (const c of shuffle(rng, [answer - step * unit, answer + step * unit]))
      if (c >= 0 && c !== answer && out.size < count) out.add(c);
  }
  return [...out];
}

function cardFrom(entry: Entry, level: number, b: Build, rng: Rng, size: number): Card {
  const seen = new Set([b.answer.en]);
  const wrong: Words[] = [];
  for (const w of b.wrong) {
    if (seen.has(w.en) || wrong.length >= size - 1) continue;
    seen.add(w.en);
    wrong.push(w);
  }
  if (wrong.length < 1) throw Error(`Pizza card without a wrong choice: ${entry.id}`);
  const labels = shuffle(rng, [b.answer, ...wrong]);
  const choices = labels.map((label, i) => ({ id: "abcd"[i], label }));
  const answerId = choices.find((c) => c.label === b.answer)!.id;
  return {
    entryId: entry.id,
    kind: entry.kind,
    objectiveCode: entry.objectiveCode,
    role: entry.role,
    evidence: entry.evidence,
    level,
    prompt: b.prompt,
    choices,
    answerId,
    hints: b.hints,
    solution: b.solution,
    ...(b.dots !== undefined ? { dots: b.dots } : {}),
    ...(b.pizza ? { pizza: b.pizza } : {}),
    kitchen: b.kitchen,
  };
}

// ---------------------------------------------------------------- the kinds

type P = Record<string, unknown>;
const nums = (p: P, k: string) => p[k] as number[];
const n0 = (p: P, k: string) => p[k] as number;

/** The game's toppings, in the game's own order (0 pepperoni, 1 mushrooms, 2 peppers, 3 olives). */
const TOPPING: Words[] = [
  W("pepperoni", "pepperoni"),
  W("mushrooms", "sampioene"),
  W("peppers", "soetrissies"),
  W("olives", "olywe"),
];
const PEPPERONI = 0;
const MUSHROOMS = 1;
const OLIVES = 3;
/** A topping you can count one by one (not pepperoni, which is cut in slices). */
const countable = (rng: Rng) => randomInt(rng, 1, 3);

function count(rng: Rng, p: P, level: number): Build {
  const k = randomInt(rng, 3, upTo(n0(p, "max"), level, 5));
  const id = countable(rng);
  const t = TOPPING[id];
  return {
    prompt: W(`How many ${t.en} are on the pizza?`, `Hoeveel ${t.af} is op die pizza?`),
    dots: k,
    kitchen: plainOrder(id, null),
    answer: num(k),
    wrong: nearInts(rng, k, 2).map(num),
    hints: [
      W("Touch each one as you count it.", "Raak elkeen aan terwyl jy tel."),
      W(
        "Count in a line, so you count each one only once.",
        "Tel in ’n ry, sodat jy elkeen net een keer tel.",
      ),
    ],
    solution: W(`Count them one by one: there are ${k}.`, `Tel hulle een vir een: daar is ${k}.`),
  };
}

function share(rng: Rng, p: P, level: number, grade: number): Build {
  const max = upTo(n0(p, "max"), level, 4);
  const options = nums(p, "divisors").filter((d) => d * 1 <= max);
  const people = pick(rng, options);
  const each = randomInt(
    rng,
    Math.min(2, Math.floor(max / people)),
    Math.max(1, Math.floor(max / people)),
  );
  const total = people * each;
  const money = p.money === true;
  const thing = money ? W("rand", "rand") : W("slices", "skywe");
  const what = money ? rand(total) : W(`${total} slices`, `${total} skywe`);
  const answer = money ? rand(each) : num(each);
  const wrong = nearInts(rng, each, 3)
    .concat([total - people, people])
    .filter((x) => x > 0 && x !== each)
    .map((x) => (money ? rand(x) : num(x)));
  const symbols = grade >= 4;
  return {
    prompt: W(
      `${people} friends share ${what.en} equally. How much does each friend get?`,
      `${people} maats deel ${what.af} gelykop. Hoeveel kry elke maat?`,
    ),
    ...(grade <= 2 && !money && total <= 20 ? { dots: total } : {}),
    // Money: the friends share the cost of this pizza. Slices: a plain pizza (the slices to share
    // are often more than one pizza has).
    kitchen: plainOrder(PEPPERONI, money ? total : null),
    answer,
    wrong,
    hints: [
      W(
        `Give one to each of the ${people} friends, again and again, until none are left.`,
        `Gee een vir elk van die ${people} maats, oor en oor, totdat daar niks oor is nie.`,
      ),
      symbols
        ? W(
            `Which number times ${people} makes ${total}?`,
            `Watter getal maal ${people} gee ${total}?`,
          )
        : W(
            `Count in groups of ${people} until you reach ${total}. How many groups?`,
            `Tel in groepe van ${people} totdat jy by ${total} kom. Hoeveel groepe?`,
          ),
    ],
    solution: symbols
      ? W(
          `${total} ÷ ${people} = ${each}. Each friend gets ${answer.en}.`,
          `${total} ÷ ${people} = ${each}. Elke maat kry ${answer.af}.`,
        )
      : W(
          `${people} groups of ${each} make ${total}, so each friend gets ${each === 1 && !money ? "1 slice" : `${each} ${thing.en}`}.`,
          `${people} groepe van ${each} maak ${total}, dus kry elke maat ${each === 1 && !money ? "1 skyf" : `${each} ${thing.af}`}.`,
        ),
  };
}

/** Amounts in whole rand; Grade 1 uses coins only (R1, R2, R5). */
function price(rng: Rng, p: P, level: number): Build {
  const max = upTo(n0(p, "max"), level, 6);
  const coins = p.coins === true;
  const a = coins
    ? pick(
        rng,
        [1, 2, 5].filter((c) => c < max),
      )
    : randomInt(rng, 2, Math.max(2, Math.floor(max / 2)));
  const b = coins
    ? pick(
        rng,
        [1, 2, 5].filter((c) => a + c <= max),
      )
    : randomInt(rng, 1, max - a);
  const sum = a + b;
  return {
    prompt: coins
      ? W(
          `You pay with a R${a} coin and a R${b} coin. How much is that altogether?`,
          `Jy betaal met ’n R${a}-muntstuk en ’n R${b}-muntstuk. Hoeveel is dit altesaam?`,
        )
      : W(
          `A pizza costs R${a}. Extra cheese costs R${b}. How much is the pizza with extra cheese?`,
          `’n Pizza kos R${a}. Ekstra kaas kos R${b}. Hoeveel kos die pizza met ekstra kaas?`,
        ),
    kitchen: plainOrder(PEPPERONI, sum),
    answer: rand(sum),
    wrong: nearInts(rng, sum, 3)
      .concat([Math.abs(a - b)])
      .filter((x) => x > 0)
      .map(rand),
    hints: [
      W(
        `Start at R${Math.max(a, b)} and count on R${Math.min(a, b)}.`,
        `Begin by R${Math.max(a, b)} en tel R${Math.min(a, b)} aan.`,
      ),
      coins
        ? W("Altogether means you add the amounts.", "Altesaam beteken jy tel die bedrae bymekaar.")
        : W("Add the two amounts.", "Tel die twee bedrae bymekaar."),
    ],
    solution: W(
      `R${a} and R${b} make R${sum} altogether.`,
      `R${a} en R${b} maak altesaam R${sum}.`,
    ),
  };
}

function change(rng: Rng, p: P, level: number): Build {
  const max = upTo(n0(p, "max"), level, 5);
  const tenders = nums(p, "tenders").filter(
    (t) => t <= Math.max(max, Math.min(...nums(p, "tenders"))),
  );
  const paid = pick(rng, tenders);
  const cost = randomInt(rng, 1, paid - 1);
  const back = paid - cost;
  return {
    prompt: W(
      `A pizza costs R${cost}. The customer pays R${paid}. How much change do you give?`,
      `’n Pizza kos R${cost}. Die klant betaal R${paid}. Hoeveel kleingeld gee jy terug?`,
    ),
    kitchen: plainOrder(PEPPERONI, cost, { paid, step: "change" }),
    answer: rand(back),
    wrong: nearInts(rng, back, 3)
      .concat([paid + cost])
      .filter((x) => x > 0)
      .map(rand),
    hints: [
      W(`Count on from R${cost} up to R${paid}.`, `Tel aan van R${cost} tot by R${paid}.`),
      W(
        "Change is what is left when you take the cost away from what was paid.",
        "Kleingeld is wat oorbly as jy die prys aftrek van wat betaal is.",
      ),
    ],
    solution: W(
      `R${paid} − R${cost} = R${back}. Give R${back} change.`,
      `R${paid} − R${cost} = R${back}. Gee R${back} kleingeld.`,
    ),
  };
}

function balance(rng: Rng, p: P, level: number): Build {
  const max = upTo(n0(p, "max"), level, 60);
  const start = randomInt(rng, 20, max - 10);
  const sold = randomInt(rng, Math.min(20, max - start), max - start);
  const end = start + sold;
  return {
    prompt: W(
      `The till has R${start}. You sell a pizza for R${sold}. How much is in the till now?`,
      `Die kasregister het R${start}. Jy verkoop ’n pizza vir R${sold}. Hoeveel is nou in die kasregister?`,
    ),
    kitchen: plainOrder(PEPPERONI, sold),
    answer: rand(end),
    wrong: nearInts(rng, end, 2, 10)
      .concat([Math.abs(start - sold)])
      .filter((x) => x > 0)
      .map(rand),
    hints: [
      W(
        "Money comes in, so the till gets more.",
        "Geld kom in, dus is daar meer in die kasregister.",
      ),
      W(
        `Add R${sold} to R${start}: first the tens, then the ones.`,
        `Tel R${sold} by R${start}: eers die tiene, dan die ene.`,
      ),
    ],
    solution: W(`R${start} + R${sold} = R${end}.`, `R${start} + R${sold} = R${end}.`),
  };
}

function slicePrice(rng: Rng, p: P, level: number, grade: number): Build {
  const max = upTo(n0(p, "max"), level, 20);
  // The slices come from one pizza cut into an even number of slices (at most 12), and the
  // whole pizza's price stays within the game limit too.
  const slices = (k: number) => k + (k % 2);
  const units = nums(p, "unit").filter((u) => u * 2 <= max);
  let unit = units[0];
  let k = 2;
  for (let tries = 0; tries < 50; tries++) {
    unit = pick(rng, units);
    k = randomInt(rng, 2, Math.min(n0(p, "factorMax"), Math.floor(max / unit)));
    if (slices(k) <= 12 && unit * slices(k) <= max) break;
    k = 2;
  }
  const total = unit * k;
  const n = slices(k);
  const kitchen: Kitchen = {
    ...plainOrder(PEPPERONI, unit * n),
    n,
    take: k === n ? null : k,
  };
  const symbols = grade >= 4;
  if (p.divide === true && rng() < 0.5) {
    return {
      kitchen,
      prompt: W(
        `${k} slices cost R${total}. How much does one slice cost?`,
        `${k} skywe kos R${total}. Hoeveel kos een skyf?`,
      ),
      answer: rand(unit),
      wrong: nearInts(rng, unit, 3)
        .concat([total - k])
        .filter((x) => x > 0)
        .map(rand),
      hints: [
        W(
          `Share R${total} equally among ${k} slices.`,
          `Deel R${total} gelykop tussen ${k} skywe.`,
        ),
        W(`Which number times ${k} makes ${total}?`, `Watter getal maal ${k} gee ${total}?`),
      ],
      solution: W(
        `R${total} ÷ ${k} = R${unit} for one slice.`,
        `R${total} ÷ ${k} = R${unit} vir een skyf.`,
      ),
    };
  }
  return {
    // From Grade 4 the child works out the slices' price at the till itself.
    kitchen: { ...kitchen, step: symbols ? "price" : null },
    prompt: W(
      `One slice costs R${unit}. How much do ${k} slices cost?`,
      `Een skyf kos R${unit}. Hoeveel kos ${k} skywe?`,
    ),
    answer: rand(total),
    wrong: nearInts(rng, total, 2, unit)
      .concat([unit + k])
      .filter((x) => x > 0)
      .map(rand),
    hints: [
      W(`Count in ${unit}s, ${k} times.`, `Tel in ${unit}’e, ${k} keer.`),
      symbols
        ? W(`${k} × R${unit} = ?`, `${k} × R${unit} = ?`)
        : W(
            `${k} groups of R${unit}: add R${unit} again and again.`,
            `${k} groepe van R${unit}: tel R${unit} oor en oor by.`,
          ),
    ],
    solution: symbols
      ? W(`${k} × R${unit} = R${total}.`, `${k} × R${unit} = R${total}.`)
      : W(`${k} groups of R${unit} make R${total}.`, `${k} groepe van R${unit} maak R${total}.`),
  };
}

/** Name the fraction of a pizza with some slices topped. */
function nameFraction(rng: Rng, p: P, level: number, unit: boolean): Build {
  const words = p.words === true;
  const all = nums(p, "denominators");
  const ds = all.filter(evenSlices);
  const d = pick(rng, ds.slice(0, Math.max(1, Math.ceil((ds.length * (level + 1)) / LEVELS))));
  const n = unit || d === 2 ? 1 : randomInt(rng, 2, d - 1);
  const f = { n, d };
  const id = randomInt(rng, 0, TOPPING.length - 1);
  const t = TOPPING[id];
  const others: Frac[] = [
    { n: d - n || 1, d },
    { n, d: d + 1 },
    { n: d, d: n },
    { n: 1, d: d === 2 ? 3 : 2 },
    { n: n + 1, d },
    { n: n - 1, d },
    { n, d: d - 1 },
    ...all.filter((x) => x !== d).map((x) => ({ n: 1, d: x })),
  ].filter(
    (x) =>
      x.n >= 1 &&
      x.d >= 2 &&
      x.d <= 12 &&
      x.n <= x.d &&
      !same(x, f) &&
      (words ? x.n < x.d && EN_NAMES[x.d] !== undefined : true),
  );
  return {
    prompt: W(
      `The pizza is cut into ${d} equal slices. ${n === 1 ? "One slice has" : `${n} slices have`} ${t.en}. What fraction of the pizza has ${t.en}?`,
      `Die pizza is in ${d} ewe groot skywe gesny. ${n === 1 ? "Een skyf het" : `${n} skywe het`} ${t.af}. Watter breuk van die pizza het ${t.af}?`,
    ),
    pizza: { n: d, filled: n },
    kitchen: { ...toppedOrder(d, [{ topping: id, filled: n, part: onPizza(f) }]), step: "topping" },
    answer: fracLabel(f, words),
    wrong: others.map((x) => fracLabel(x, words)),
    hints: [
      W(
        `How many equal slices make the whole pizza? That is the ${words ? "name of the part" : "bottom number"}.`,
        `Hoeveel ewe groot skywe maak die hele pizza? Dit is die ${words ? "naam van die deel" : "onderste getal"}.`,
      ),
      W(
        `Count the slices with ${t.en}: that is how many of those parts.`,
        `Tel die skywe met ${t.af}: soveel van daardie dele.`,
      ),
    ],
    solution: W(
      `${n} of ${d} equal slices is ${fracLabel(f, words).en}.`,
      `${n} van ${d} ewe groot skywe is ${fracLabel(f, words).af}.`,
    ),
  };
}

function equivalent(rng: Rng, p: P, level: number): Build {
  const words = p.words === true;
  // The pizza in the kitchen has the new number of slices, so it is even and at most 12.
  const maxD = Math.min((p.maxDenominator as number | undefined) ?? 12, 12);
  const factorsOf = (base: number) =>
    Array.from({ length: n0(p, "maxFactor") - 1 }, (_, i) => i + 2).filter(
      (k) => base * k <= maxD && evenSlices(base * k),
    );
  const base = pick(
    rng,
    nums(p, "denominators").filter((b) => factorsOf(b).length > 0),
  );
  const n = coprimeTop(rng, base);
  const factors = factorsOf(base);
  const k = pick(rng, factors.slice(0, Math.max(1, level + 1)));
  const d2 = base * k;
  const top = n * k;
  const from = fracLabel({ n, d: base }, words);
  const piece = words ? fracWords({ n: 2, d: d2 }) : null;
  return {
    prompt: words
      ? W(
          `${from.en.replace(/^one /, "One ")} of the pizza has mushrooms. The pizza is cut into ${d2} equal slices. How many slices have mushrooms?`,
          `${from.af.replace(/^een /, "Een ")} van die pizza het sampioene. Die pizza is in ${d2} ewe groot skywe gesny. Hoeveel skywe het sampioene?`,
        )
      : W(
          `${n}/${base} of the pizza has mushrooms. The pizza is cut into ${d2} equal slices. ${n}/${base} = ?/${d2}`,
          `${n}/${base} van die pizza het sampioene. Die pizza is in ${d2} ewe groot skywe gesny. ${n}/${base} = ?/${d2}`,
        ),
    // The ticket shows the fraction as given; the child works out how many of the slices.
    kitchen: {
      ...toppedOrder(d2, [{ topping: MUSHROOMS, filled: top, part: [n, base] }]),
      step: "topping",
    },
    answer: num(top),
    wrong: nearInts(rng, top, 2)
      .concat([n, n + k])
      .filter((x) => x > 0 && x <= d2)
      .map(num),
    hints: [
      W(
        `Each ${words ? "part" : `1/${base}`} is cut into ${k} smaller slices.`,
        `Elke ${words ? "deel" : `1/${base}`} word in ${k} kleiner skywe gesny.`,
      ),
      W(
        `So ${n} part${n === 1 ? "" : "s"} become${n === 1 ? "s" : ""} ${n} groups of ${k} slices.`,
        `So word ${n} deel${n === 1 ? "" : "e"} ${n} groepe van ${k} skywe.`,
      ),
    ],
    solution: words
      ? W(
          `${from.en} is the same as ${top} of ${d2} slices${piece ? "" : ""}.`,
          `${from.af} is dieselfde as ${top} van ${d2} skywe.`,
        )
      : W(
          `${n}/${base} = ${top}/${d2}: multiply the top and bottom by ${k}.`,
          `${n}/${base} = ${top}/${d2}: vermenigvuldig bo en onder met ${k}.`,
        ),
  };
}

function portion(rng: Rng, p: P, level: number): Build {
  const words = p.words === true;
  const d = pick(rng, nums(p, "denominators").filter(evenSlices));
  const n = p.unitOnly === true ? 1 : coprimeTop(rng, d);
  const max = upTo(n0(p, "max"), level, d * 2);
  const each = randomInt(rng, 1, Math.max(1, Math.floor(max / d)));
  const total = each * d;
  const answer = each * n;
  const f = fracLabel({ n, d }, words);
  return {
    prompt: W(
      `There are ${total} olives. Put ${f.en} of them on the pizza. How many olives is that?`,
      `Daar is ${total} olywe. Sit ${f.af} daarvan op die pizza. Hoeveel olywe is dit?`,
    ),
    // In the kitchen the olives go on that fraction of the pizza: n of its d slices.
    kitchen: toppedOrder(d, [{ topping: OLIVES, filled: n }]),
    answer: num(answer),
    wrong: nearInts(rng, answer, 2)
      .concat([total - answer, each === answer ? total / n : each, total + d])
      .filter((x) => x > 0 && Number.isInteger(x))
      .map(num),
    hints: [
      W(
        `Share the ${total} olives into ${d} equal groups.`,
        `Deel die ${total} olywe in ${d} gelyke groepe.`,
      ),
      W(
        `One group is ${words ? "one part" : `1/${d}`}. Take ${n} group${n === 1 ? "" : "s"}.`,
        `Een groep is ${words ? "een deel" : `1/${d}`}. Neem ${n} groep${n === 1 ? "" : "e"}.`,
      ),
    ],
    solution: W(
      `${total} shared into ${d} groups is ${each} in each group; ${n} group${n === 1 ? "" : "s"} make${n === 1 ? "s" : ""} ${answer}.`,
      `${total} in ${d} groepe is ${each} in elke groep; ${n} groep${n === 1 ? "" : "e"} maak ${answer}.`,
    ),
  };
}

function compare(rng: Rng, p: P, level: number): Build {
  const ds = nums(p, "denominators");
  let mode = "";
  let a: Frac = { n: 1, d: 2 };
  let b: Frac = { n: 1, d: 4 };
  // Both parts must fit on one kitchen pizza (an even number of slices, at most 12).
  for (let tries = 0; tries < 200; tries++) {
    mode = pick(rng, nums(p, "modes") as unknown as string[]);
    [a, b] = compareParts(rng, ds, mode);
    if (kitchenSlices((a.d * b.d) / gcd(a.d, b.d)) <= 12) break;
  }
  void level;
  const bigger = a.n * b.d > b.n * a.d ? a : b;
  const n = kitchenSlices((a.d * b.d) / gcd(a.d, b.d));
  return compareBuild(a, b, bigger, mode, n);
}

function compareParts(rng: Rng, ds: number[], mode: string): [Frac, Frac] {
  let a: Frac;
  let b: Frac;
  if (mode === "unit") {
    const [x, y] = shuffle(rng, ds).slice(0, 2);
    a = { n: 1, d: x };
    b = { n: 1, d: y };
  } else if (mode === "same") {
    const d = pick(
      rng,
      ds.filter((x) => x >= 3),
    );
    const [x, y] = shuffle(
      rng,
      Array.from({ length: d - 1 }, (_, i) => i + 1),
    ).slice(0, 2);
    a = { n: x, d };
    b = { n: y, d };
  } else {
    const d = pick(
      rng,
      ds.filter((x) => ds.includes(x * 2)),
    );
    const k = 2;
    a = { n: randomInt(rng, 1, d - 1), d };
    let m = randomInt(rng, 1, d * k - 1);
    if (m === a.n * k) m = m + 1 < d * k ? m + 1 : m - 1;
    b = { n: m, d: d * k };
  }
  return [a, b];
}

function compareBuild(a: Frac, b: Frac, bigger: Frac, mode: string, n: number): Build {
  return {
    prompt: W(
      `The customer wants the bigger part of a pizza with pepperoni: ${fracText(a)} or ${fracText(b)}. Which is more pizza?`,
      `Die klant wil die groter deel van ’n pizza met pepperoni hê: ${fracText(a)} of ${fracText(b)}. Watter een is meer pizza?`,
    ),
    kitchen: toppedOrder(n, [
      { topping: PEPPERONI, filled: slicesOf(bigger, n), part: onPizza(bigger) },
    ]),
    answer: W(fracText(bigger), fracText(bigger)),
    wrong: [
      W(fracText(bigger === a ? b : a), fracText(bigger === a ? b : a)),
      W("They are the same", "Hulle is ewe veel"),
    ],
    hints: [
      mode === "unit"
        ? W(
            "With one slice each, the pizza cut into fewer slices has bigger slices.",
            "Met een skyf elk het die pizza met minder skywe groter skywe.",
          )
        : mode === "same"
          ? W(
              "The slices are the same size, so compare how many slices.",
              "Die skywe is ewe groot. Vergelyk dus hoeveel skywe daar is.",
            )
          : W(
              `Write ${fracText(a)} with ${b.d} as the bottom number.`,
              `Skryf ${fracText(a)} met ${b.d} as die onderste getal.`,
            ),
      W("Picture both parts on the same size pizza.", "Dink aan albei dele op ewe groot pizzas."),
    ],
    solution:
      mode === "related"
        ? W(
            `${fracText(a)} = ${a.n * 2}/${b.d}, and ${Math.max(a.n * 2, b.n)}/${b.d} is more, so ${fracText(bigger)} is more.`,
            `${fracText(a)} = ${a.n * 2}/${b.d}, en ${Math.max(a.n * 2, b.n)}/${b.d} is meer, dus is ${fracText(bigger)} meer.`,
          )
        : W(`${fracText(bigger)} is more pizza.`, `${fracText(bigger)} is meer pizza.`),
  };
}

/** Add or take away fractions. `relation`: same bottom number, related, or any. */
function addSub(
  rng: Rng,
  p: P,
  level: number,
  op: "+" | "−",
  relation: "same" | "related" | "any",
  mixed: boolean,
): Build {
  // The parts and the answer must fit on one kitchen pizza (even slices, at most 12).
  for (let tries = 0; tries < 200; tries++) {
    const b = addSubOnce(rng, p, level, op, relation, mixed);
    if (b) return b;
  }
  throw Error("No fraction sum fits the kitchen pizza");
}

function addSubOnce(
  rng: Rng,
  p: P,
  level: number,
  op: "+" | "−",
  relation: "same" | "related" | "any",
  mixed: boolean,
): Build | null {
  const ds = nums(p, "denominators");
  let d1 = pick(rng, ds);
  let d2 = d1;
  if (relation === "related") {
    const pairs = ds.flatMap((x) => ds.filter((y) => y > x && y % x === 0).map((y) => [x, y]));
    [d1, d2] = pick(rng, pairs);
  } else if (relation === "any") {
    const pairs = ds.flatMap((x) => ds.filter((y) => y !== x).map((y) => [x, y]));
    [d1, d2] = pick(rng, pairs);
  }
  const L = (d1 * d2) / gcd(d1, d2);
  const slices = kitchenSlices(L);
  if (slices > 12) return null;
  let a: Frac = { n: randomInt(rng, 1, d1 - 1), d: d1 };
  let b: Frac = { n: randomInt(rng, 1, d2 - 1), d: d2 };
  if (mixed) a = { n: a.n + d1 * randomInt(rng, 1, level + 1), d: d1 };
  if (mixed && op === "+" && rng() < 0.5) b = { n: b.n + d2, d: d2 };
  let x = a.n * (L / d1);
  let y = b.n * (L / d2);
  if (op === "−" && x <= y) {
    [a, b] = [b, a];
    [x, y] = [y, x];
  }
  // Taking away the whole of what is there leaves nothing: choose other parts.
  if (op === "−" && x === y && !mixed) return null;
  if (op === "−" && x === y) {
    a = { n: a.n + a.d, d: a.d };
    x += L;
  }
  if (!mixed && op === "+" && x + y > L) {
    // Keep the sum within one pizza: make the second part small.
    b = { n: 1, d: d2 };
    y = L / d2;
    if (x + y > L) a = { n: 1, d: d1 };
    x = a.n * (L / d1);
  }
  const r: Frac = { n: op === "+" ? x + y : x - y, d: L };
  const show = (f: Frac) => mixedLabel(f);
  const answer = show(r);
  const wrongTop = op === "+" ? a.n + b.n : Math.abs(a.n - b.n);
  const wrongBottom = op === "+" ? a.d + b.d : Math.max(a.d, b.d);
  const wrong = [
    show({ n: wrongTop || 1, d: wrongBottom }),
    show({ n: r.n + 1, d: L }),
    show({ n: Math.max(1, r.n - 1), d: L }),
    show({ n: op === "+" ? Math.abs(x - y) || 1 : x + y, d: L }),
  ].filter((w) => w.en !== answer.en);
  const raw = (f: Frac) =>
    f.n >= f.d ? `${Math.floor(f.n / f.d)}${f.n % f.d ? ` ${f.n % f.d}/${f.d}` : ""}` : fracText(f);
  const aText = raw(a);
  const bText = raw(b);
  const many = mixed ? W("pizzas", "pizzas") : W("of a pizza", "van ’n pizza");
  // The customer's pizza: adding puts two toppings on one pizza; taking away leaves what is left.
  const task = mixed
    ? op === "+"
      ? W(
          `One table eats ${aText} ${many.en} and another table eats ${bText} ${many.en}. How much pizza is that altogether?`,
          `Een tafel eet ${aText} ${many.af} en ’n ander tafel eet ${bText} ${many.af}. Hoeveel pizza is dit altesaam?`,
        )
      : W(
          `There are ${aText} ${many.en} left. A customer takes ${bText} ${many.en}. How much is left now?`,
          `Daar is ${aText} ${many.af} oor. ’n Klant neem ${bText} ${many.af}. Hoeveel is nou oor?`,
        )
    : op === "+"
      ? W(
          `Put ${aText} pepperoni and ${bText} mushrooms on one pizza. How much of the pizza has a topping?`,
          `Sit ${aText} pepperoni en ${bText} sampioene op een pizza. Watter deel van die pizza het ’n bolaag?`,
        )
      : W(
          `A pizza has ${aText} pepperoni. Take the pepperoni off ${bText} of the pizza. How much of the pizza has pepperoni now?`,
          `’n Pizza het ${aText} pepperoni. Haal die pepperoni van ${bText} van die pizza af. Watter deel van die pizza het nou pepperoni?`,
        );
  const kitchen = mixed
    ? plainOrder(PEPPERONI, null) // Mixed numbers stay in normal practice (see inKitchen).
    : op === "+"
      ? toppedOrder(slices, [
          { topping: PEPPERONI, filled: slicesOf(a, slices), part: onPizza(a) },
          { topping: MUSHROOMS, filled: slicesOf(b, slices), part: onPizza(b) },
        ])
      : toppedOrder(slices, [
          { topping: PEPPERONI, filled: slicesOf(r, slices), part: onPizza(reduce(r)) },
        ]);
  return {
    prompt: W(`${task.en} (${aText} ${op} ${bText})`, `${task.af} (${aText} ${op} ${bText})`),
    kitchen,
    answer,
    wrong,
    hints: [
      d1 === d2
        ? W(
            "The slices are the same size, so keep the bottom number the same.",
            "Die skywe is ewe groot, dus bly die onderste getal dieselfde.",
          )
        : W(
            `First give both parts the same bottom number: ${L}.`,
            `Gee eers albei dele dieselfde onderste getal: ${L}.`,
          ),
      W(
        `${x}/${L} ${op} ${y}/${L}: ${op === "+" ? "add" : "take away"} the top numbers only.`,
        `${x}/${L} ${op} ${y}/${L}: ${op === "+" ? "tel" : "trek"} net die boonste getalle ${op === "+" ? "op" : "af"}.`,
      ),
    ],
    solution: W(
      `${x}/${L} ${op} ${y}/${L} = ${r.n}/${L}${answer.en === `${r.n}/${L}` ? "" : ` = ${answer.en}`}.`,
      `${x}/${L} ${op} ${y}/${L} = ${r.n}/${L}${answer.af === `${r.n}/${L}` ? "" : ` = ${answer.af}`}.`,
    ),
  };
}

function shareFraction(rng: Rng, p: P): Build {
  // Each pizza is cut into one slice per friend, so the number of friends is even (kitchen).
  const people = 2 * randomInt(rng, 1, Math.floor(n0(p, "maxPeople") / 2));
  const things = randomInt(rng, 1, Math.min(n0(p, "maxThings"), people - 1));
  const f = reduce({ n: things, d: people });
  return {
    // The kitchen packs one friend's share: one slice from each pizza.
    kitchen: { ...plainOrder(PEPPERONI, null), n: people, take: things },
    prompt: W(
      `${things} pizza${things === 1 ? " is" : "s are"} shared equally among ${people} friends. How much pizza does each friend get?`,
      `${things} pizza${things === 1 ? " word" : "s word"} gelykop tussen ${people} maats gedeel. Hoeveel pizza kry elke maat?`,
    ),
    answer: W(fracText(f), fracText(f)),
    wrong: [
      W(fracText({ n: people, d: things }), fracText({ n: people, d: things })),
      W(`1/${people}`, `1/${people}`),
      W(`1/${things + people}`, `1/${things + people}`),
    ],
    hints: [
      W(
        `Cut each pizza into ${people} equal slices, one for each friend.`,
        `Sny elke pizza in ${people} gelyke skywe, een vir elke maat.`,
      ),
      W(
        `Each friend gets one slice from each of the ${things} pizza${things === 1 ? "" : "s"}.`,
        `Elke maat kry een skyf van elk van die ${things} pizza${things === 1 ? "" : "s"}.`,
      ),
    ],
    solution: W(
      `${things} shared by ${people} is ${things}/${people} each${f.d !== people ? ` = ${fracText(f)}` : ""}.`,
      `${things} gedeel deur ${people} is ${things}/${people} elk${f.d !== people ? ` = ${fracText(f)}` : ""}.`,
    ),
  };
}

function percentOf(rng: Rng, p: P, level: number, final: boolean): Build {
  const pct = pick(rng, nums(p, "percents"));
  const step = 100 / gcd(pct, 100);
  const max = upTo(n0(p, "max"), level, step * 2);
  const cost = step * randomInt(rng, 1, Math.max(1, Math.floor(max / step)));
  const off = (cost * pct) / 100;
  const answer = final ? cost - off : off;
  return {
    kitchen: plainOrder(PEPPERONI, cost, { discount: pct, step: final ? "price" : null }),
    prompt: final
      ? W(
          `A pizza costs R${cost}. Today it is ${pct}% off. What is the new price?`,
          `’n Pizza kos R${cost}. Vandag is daar ${pct}% afslag. Wat is die nuwe prys?`,
        )
      : W(
          `A pizza costs R${cost}. There is ${pct}% off. How much money is taken off?`,
          `’n Pizza kos R${cost}. Daar is ${pct}% afslag. Hoeveel geld word afgetrek?`,
        ),
    answer: rand(answer),
    wrong: [final ? off : cost - off, cost - pct, pct, answer + 10, Math.max(1, answer - 10)]
      .filter((x) => x > 0 && x !== answer)
      .map(rand),
    hints: [
      W(`${pct}% means ${pct} out of every 100.`, `${pct}% beteken ${pct} uit elke 100.`),
      W(
        `Find 10% of R${cost} first (R${cost / 10}), then build ${pct}%.`,
        `Kry eers 10% van R${cost} (R${cost / 10}), en werk dan ${pct}% uit.`,
      ),
    ],
    solution: final
      ? W(
          `${pct}% of R${cost} is R${off}. R${cost} − R${off} = R${answer}.`,
          `${pct}% van R${cost} is R${off}. R${cost} − R${off} = R${answer}.`,
        )
      : W(`${pct}% of R${cost} = R${off}.`, `${pct}% van R${cost} = R${off}.`),
  };
}

function toPercent(rng: Rng, p: P): Build {
  const d = pick(rng, nums(p, "denominators").filter(evenSlices));
  const n = coprimeTop(rng, d);
  const pct = (n * 100) / d;
  return {
    prompt: W(
      `${n}/${d} of the pizza has pepperoni. What percentage of the pizza is that?`,
      `${n}/${d} van die pizza het pepperoni. Watter persentasie van die pizza is dit?`,
    ),
    kitchen: toppedOrder(d, [{ topping: PEPPERONI, filled: n }]),
    answer: W(`${pct}%`, `${pct}%`),
    wrong: [n, d, 100 - pct, pct * 2 <= 100 ? pct * 2 : pct / 2]
      .filter((x) => x !== pct && Number.isInteger(x) && x > 0)
      .map((x) => W(`${x}%`, `${x}%`)),
    hints: [
      W("Percent means out of 100.", "Persent beteken uit 100."),
      W(
        `Make the bottom number 100: multiply top and bottom by ${100 / d}.`,
        `Maak die onderste getal 100: vermenigvuldig bo en onder met ${100 / d}.`,
      ),
    ],
    solution: W(`${n}/${d} = ${pct}/100 = ${pct}%.`, `${n}/${d} = ${pct}/100 = ${pct}%.`),
  };
}

function decimals(rng: Rng, p: P, level: number): Build {
  const places = n0(p, "places");
  const scale = 10 ** places;
  const maxWhole = upTo(n0(p, "maxWhole"), level, 2);
  const a = randomInt(rng, 1, maxWhole * scale);
  const b = randomInt(rng, 1, maxWhole * scale);
  const op = rng() < 0.5 ? "+" : "−";
  const [x, y] = op === "−" && a < b ? [b, a] : [a, b];
  const r = op === "+" ? x + y : x - y;
  const kg = true;
  const unit = kg ? " kg" : "";
  const d = (v: number) => decimal(v / scale, places);
  const answer = W(d(r).en + unit, d(r).af + unit);
  const slip = W(d(r * 10).en + unit, d(r * 10).af + unit);
  const wrong = [
    slip,
    W(d(r + 1).en + unit, d(r + 1).af + unit),
    W(d(Math.max(1, r - scale / 10)).en + unit, d(Math.max(1, r - scale / 10)).af + unit),
  ];
  const thing = p.kg === true ? W("cheese", "kaas") : W("pizza dough", "pizzadeeg");
  return {
    kitchen: plainOrder(PEPPERONI, null), // Not used: kilograms stay in normal practice.
    prompt:
      op === "+"
        ? W(
            `You use ${d(x).en}${unit} and then ${d(y).en}${unit} of ${thing.en}. How much altogether?`,
            `Jy gebruik ${d(x).af}${unit} en dan ${d(y).af}${unit} ${thing.af}. Hoeveel altesaam?`,
          )
        : W(
            `You have ${d(x).en}${unit} of ${thing.en} and use ${d(y).en}${unit}. How much is left?`,
            `Jy het ${d(x).af}${unit} ${thing.af} en gebruik ${d(y).af}${unit}. Hoeveel is oor?`,
          ),
    answer,
    wrong,
    hints: [
      W(
        "Line up the decimal points (commas) so tenths are under tenths.",
        "Sit die desimale kommas onder mekaar, sodat tiendes onder tiendes is.",
      ),
      W(
        `Write both with ${places} digits after the point, then ${op === "+" ? "add" : "subtract"}.`,
        `Skryf albei met ${places} syfers ná die komma, en ${op === "+" ? "tel dan op" : "trek dan af"}.`,
      ),
    ],
    solution: W(
      `${d(x).en} ${op} ${d(y).en} = ${d(r).en}${unit}.`,
      `${d(x).af} ${op} ${d(y).af} = ${d(r).af}${unit}.`,
    ),
  };
}

function multiplyFraction(rng: Rng, p: P): Build {
  const ds = nums(p, "denominators");
  const a: Frac = (() => {
    const d = pick(rng, ds);
    return { n: randomInt(rng, 1, d - 1), d };
  })();
  const b: Frac = (() => {
    const d = pick(rng, ds);
    return { n: randomInt(rng, 1, d - 1), d };
  })();
  const r = reduce({ n: a.n * b.n, d: a.d * b.d });
  const t = (f: Frac) => W(fracText(f), fracText(f));
  return {
    kitchen: plainOrder(PEPPERONI, null), // Not used: stays in normal practice.
    prompt: W(
      `${fracText(b)} of a pizza is left. A customer eats ${fracText(a)} of what is left. What fraction of the whole pizza is that? (${fracText(a)} × ${fracText(b)})`,
      `${fracText(b)} van ’n pizza is oor. ’n Klant eet ${fracText(a)} van wat oor is. Watter breuk van die hele pizza is dit? (${fracText(a)} × ${fracText(b)})`,
    ),
    answer: t(r),
    wrong: [
      reduce({ n: a.n * b.n, d: a.d + b.d }),
      reduce({ n: a.n + b.n, d: a.d * b.d }),
      reduce({ n: a.n * b.d, d: a.d * b.n }),
    ]
      .filter((f) => f.n < f.d * 3 && !same(f, r))
      .map(t),
    hints: [
      W(
        `"Of" means multiply: ${fracText(a)} × ${fracText(b)}.`,
        `"Van" beteken maal: ${fracText(a)} × ${fracText(b)}.`,
      ),
      W(
        "Multiply the top numbers, then multiply the bottom numbers.",
        "Vermenigvuldig die boonste getalle en dan die onderste getalle.",
      ),
    ],
    solution: W(
      `${a.n} × ${b.n} = ${a.n * b.n} and ${a.d} × ${b.d} = ${a.d * b.d}, so ${a.n * b.n}/${a.d * b.d} = ${fracText(r)}.`,
      `${a.n} × ${b.n} = ${a.n * b.n} en ${a.d} × ${b.d} = ${a.d * b.d}. Dus: ${a.n * b.n}/${a.d * b.d} = ${fracText(r)}.`,
    ),
  };
}

/** Grade 7 rate (G7-T1-01-05): inputs and the result each have their own game limit. */
function rate(rng: Rng, p: P, level: number): Build {
  const countMax = n0(p, "countMax");
  for (let tries = 0; tries < 200; tries++) {
    const unit =
      5 *
      randomInt(rng, n0(p, "unitMin") / 5, upTo(n0(p, "unitMax"), level, n0(p, "unitMin") + 5) / 5);
    const k = randomInt(rng, 2, countMax - 1);
    // The kitchen makes the m pizzas, so at most 3 (a game limit, not a CAPS one).
    const m = randomInt(rng, 2, Math.min(3, countMax));
    if (m === k || unit * k > n0(p, "inputMax") || unit * m > n0(p, "resultMax")) continue;
    const given = unit * k;
    const answer = unit * m;
    return {
      kitchen: plainOrder(PEPPERONI, unit, { quantity: m }),
      prompt: W(
        `${k} pizzas cost R${given}. At the same price each, what do ${m} pizzas cost?`,
        `${k} pizzas kos R${given}. Elke pizza kos ewe veel. Hoeveel kos ${m} pizzas?`,
      ),
      answer: rand(answer),
      wrong: [given + (m - k) * 10, answer + unit, answer - unit, given + m]
        .filter((x) => x > 0 && x !== answer)
        .map(rand),
      hints: [
        W(
          `First find the price of one pizza: R${given} ÷ ${k}.`,
          `Kry eers die prys van een pizza: R${given} ÷ ${k}.`,
        ),
        W(
          `Then multiply the price of one pizza by ${m}.`,
          `Vermenigvuldig dan die prys van een pizza met ${m}.`,
        ),
      ],
      solution: W(
        `One pizza costs R${given} ÷ ${k} = R${unit}. ${m} × R${unit} = R${answer}.`,
        `Een pizza kos R${given} ÷ ${k} = R${unit}. ${m} × R${unit} = R${answer}.`,
      ),
    };
  }
  throw Error("No rate within the limits");
}

function build(entry: Entry, grade: number, level: number, rng: Rng): Build {
  const p = entry.params;
  switch (entry.kind) {
    case "count":
      return count(rng, p, level);
    case "share":
      return share(rng, p, level, grade);
    case "price":
      return price(rng, p, level);
    case "change":
      return change(rng, p, level);
    case "balance":
      return balance(rng, p, level);
    case "slicePrice":
      return slicePrice(rng, p, level, grade);
    case "unit":
      return nameFraction(rng, p, level, true);
    case "nonunit":
      return nameFraction(rng, p, level, false);
    case "equivalent":
      return equivalent(rng, p, level);
    case "portion":
      return portion(rng, p, level);
    case "compare":
      return compare(rng, p, level);
    case "likeAdd":
      return addSub(rng, p, level, "+", "same", false);
    case "fractionSubtract":
      return addSub(rng, p, level, "−", "same", false);
    case "relatedAdd":
      return addSub(rng, p, level, "+", "related", false);
    case "relatedSubtract":
      return addSub(rng, p, level, "−", "related", false);
    case "unrelatedAdd":
      return addSub(rng, p, level, "+", "any", false);
    case "unrelatedSubtract":
      return addSub(rng, p, level, "−", "any", false);
    case "mixed":
      return addSub(
        rng,
        p,
        level,
        rng() < 0.5 ? "+" : "−",
        grade >= 7 ? "any" : grade === 6 ? "related" : "same",
        true,
      );
    case "shareFraction":
      return shareFraction(rng, p);
    case "discountAmount":
      return percentOf(rng, p, level, false);
    case "discountFinal":
      return percentOf(rng, p, level, true);
    case "toPercent":
      return toPercent(rng, p);
    case "decimal":
      return decimals(rng, p, level);
    case "multiplyFraction":
      return multiplyFraction(rng, p);
    case "rate":
      return rate(rng, p, level);
    default:
      throw Error(`Unknown Pizza Shop kind: ${entry.kind}`);
  }
}

/** One card for an entry. The same seed always gives the same card. */
export function makeCard(entry: Entry, grade: number, level: number, seed: number): Card {
  const rng = seededRng(seed);
  const b = build(entry, grade, Math.max(0, Math.min(LEVELS - 1, level)), rng);
  // A wrong choice never shows more money than the grade's game limit either.
  const limit = MONEY_LIMIT[grade];
  if (limit)
    b.wrong = b.wrong.filter((w) =>
      [...w.en.matchAll(/R(\d+)/g)].every((m) => Number(m[1]) <= limit),
    );
  // Grades 1-3 see pictures, not fractions, on the ticket: their fraction orders keep the card.
  if (grade <= 3 && b.kitchen.step === "topping") b.kitchen = { ...b.kitchen, step: null };
  return cardFrom(entry, level, b, rng, grade <= 3 ? 3 : 4);
}

/** What the game may see of a card: no answer, hints or solution. */
export function publicCard(c: Card) {
  return {
    kind: c.kind,
    prompt: c.prompt,
    choices: c.choices,
    ...(c.dots !== undefined ? { dots: c.dots } : {}),
    ...(c.pizza ? { pizza: c.pizza } : {}),
  };
}
