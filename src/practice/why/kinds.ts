/**
 * One small function per kind of question: it reads the question's own numbers and gives the reason
 * in two to five short sentences. A question it does not recognise gives null (the stored words stay).
 */
import type { Messages } from "@/i18n/en";
import { decimal, shortDecimal, valueOf } from "../maths/kit";
import { formatNumber as f } from "../numbers";
import { placesOf as placesToMillions } from "../place-names";
import { addWhy, divWhy, list, mulWhy, opWhy, orderWhy, plus, subWhy, sum, type W } from "./calc";
import type { Asked } from "./index";

/** Grade 6 orders and compares numbers of nine digits; the shared list stops at millions. */
const placesOf = (m: Messages): readonly string[] => [
  ...placesToMillions(m),
  ...(m.places[0] === "eenhede"
    ? ["tienmiljoene", "honderdmiljoene"]
    : ["ten millions", "hundred millions"]),
];

type Q = Asked & { m: Messages; mq: Messages["mq"]; w: W };
type Kind = (q: Q) => string[] | null;

// ---------- Reading a question ----------

const NUM = String.raw`\d+(?:[ \u00a0]\d{3})*`;
const whole = (text: string) => Number(text.replace(/\D/g, ""));
const numbersIn = (text: string) =>
  [...text.matchAll(new RegExp(NUM, "g"))].map((x) => whole(x[0]));
/** The answer as a whole number ("1 190" and "1190" are the same), else NaN. */
const answerOf = (q: Q) => (new RegExp(`^${NUM}$`).test(q.answer) ? whole(q.answer) : NaN);
const shows = (q: Q) => (q.facts?.kind === "steps" ? q.facts.steps.map((s) => s.show ?? "") : []);
const firstSay = (q: Q) => (q.facts?.kind === "steps" ? (q.facts.steps[0]?.say ?? "") : "");
const upTo = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** What stands in the place of the text in a question made by `make`. */
const inside = (prompt: string, make: (x: string) => string): string | null => {
  const [before, after] = make("§").split("§");
  return prompt.startsWith(before) &&
    prompt.endsWith(after) &&
    prompt.length > before.length + after.length
    ? prompt.slice(before.length, prompt.length - after.length)
    : null;
};
/** "8 × 3" at the start of a question (whole numbers only). */
const sumOf = (text: string) => {
  const x = new RegExp(`^(${NUM}) ([+−×÷]) (${NUM})(?= = |$)`).exec(text);
  return x ? { a: whole(x[1]), op: x[2], b: whole(x[3]) } : null;
};
const sumKind: Kind = ({ prompt, w }) => {
  const s = sumOf(prompt);
  return s && opWhy(w, s.a, s.op, s.b);
};

// ---------- Stories ----------

/** Which of the four signs the question is about: the stored steps begin with that reason. */
const signOf = (q: Q) => {
  const said = firstSay(q);
  const signs = ["+", "−", "×", "÷"] as const;
  const plain = signs.find((op) => q.mq.whatHappens(op) === said);
  if (plain) return { op: plain, signs: true };
  // Grades 1 and 2 know no × or ÷ yet.
  const early = (["×", "÷"] as const).find((op) => q.mq.whatHappensWords(op) === said);
  return early ? { op: early, signs: false } : null;
};
const story: Kind = (q) => {
  const { w } = q;
  const kind = signOf(q);
  const [a, b] = numbersIn(q.prompt);
  if (!kind || b === undefined) return null;
  if (kind.op === "+") return [w.comesTogether, ...addWhy(w, a, b)];
  if (kind.op === "−") return [w.goesAway, ...subWhy(w, a, b)];
  if (kind.signs)
    return kind.op === "×"
      ? [
          w.equalGroups(f(a), f(b)),
          ...mulWhy(w, a, b).filter((s) => s !== w.groupsMean(f(a), f(b))),
        ]
      : [w.sharedOut(f(a), f(b)), ...divWhy(w, a, b)];
  if (kind.op === "×")
    return [w.equalGroups(f(a), f(b)), w.countIn(f(b), f(a), list(upTo(a).map((i) => i * b)))];
  const each = Math.floor(a / b);
  const left = a - each * b;
  return [
    w.sharedOut(f(left ? each * b : a), f(b)),
    w.giveOut(f(b), f(each), f(each * b)),
    left ? w.leftInBox(f(left)) : w.allGone,
  ].slice(left ? 1 : 0);
};
const money: Kind = (q) => {
  const { w } = q;
  const nums = numbersIn(q.prompt);
  if (nums.length < 2 || nums.length > 3) return null;
  const [a, b, paid] = nums;
  const total = a + b;
  const both = w.bothPrices(`R${f(a)} + R${f(b)} = R${f(total)}`);
  if (paid === undefined)
    return answerOf(q) === total ? [w.comesTogether, both, ...addWhy(w, a, b)] : null;
  if (answerOf(q) !== paid - total) return null;
  const change = w.change(`R${f(paid)} − R${f(total)} = R${f(paid - total)}`);
  return [both, change, ...(paid > total ? subWhy(w, paid, total) : [])];
};

// ---------- Numbers ----------

const neighbours: Kind = (q) => {
  const { mq, prompt, w } = q;
  const [a, b] = numbersIn(prompt);
  const ans = answerOf(q);
  if (prompt === mq.after(f(a))) return [w.comesAfter(f(a), f(ans))];
  if (prompt === mq.before(f(a))) return [w.comesBefore(f(a), f(ans))];
  if (b === undefined) return null;
  if (prompt === mq.between(f(a), f(b))) return [w.inBetween(f(a), f(ans), f(b))];
  if (prompt === mq.more(f(a), f(b))) return addWhy(w, b, a);
  if (prompt === mq.less(f(a), f(b))) return subWhy(w, b, a);
  return null;
};
const compare: Kind = (q) => {
  const { m, mq, w, prompt, answer } = q;
  const inSigns = prompt.includes("□");
  const sides = new RegExp(`(${NUM}) (?:□|\\S+ ____) (${NUM})\\.?$`).exec(prompt);
  if (!sides) return null;
  const [a, b] = [whole(sides[1]), whole(sides[2])];
  const sentence = inSigns ? `${f(a)} ${answer} ${f(b)}` : "";
  if (a === b)
    return [
      w.sameAmount(f(a)),
      inSigns ? w.equalSign(sentence) : mq.compareWordsStep(f(a), answer, f(b)),
    ];
  const [big, small] = a > b ? [a, b] : [b, a];
  return [
    ...moreWhy(w, m, big, small),
    inSigns ? w.signOpens(sentence) : mq.compareWordsStep(f(a), answer, f(b)),
  ];
};
/** Why the one number is more than the other. */
const moreWhy = (w: W, m: Messages, big: number, small: number) => {
  if (big <= 20) return [w.countsFirst(f(small), f(big))];
  const [x, y] = [String(big), String(small)];
  if (x.length !== y.length) return [w.moreDigits(f(big), x.length, f(small), y.length)];
  const i = [...x].findIndex((d, at) => d !== y[at]);
  return [
    w.firstDifferent(placesOf(m)[x.length - 1 - i], x[i], y[i]),
    w.digitMore(x[i], y[i], f(big)),
  ];
};
const whichNumber: Kind = (q) => {
  const [big, small] = (q.choices ?? []).map(whole).sort((a, b) => b - a);
  return small === undefined || big === small
    ? null
    : [
        ...moreWhy(q.w, q.m, big, small),
        ...(whole(q.answer) === small ? [q.w.soLess(f(small))] : []),
      ];
};
const inOrder: Kind = (q) => {
  const { w, m, mq } = q;
  const nums = q.answer.split(", ").map(whole);
  const up = q.prompt === mq.orderUp;
  const sorted = up ? nums : [...nums].reverse();
  if (sorted.length < 2 || sorted.some((n, i) => i > 0 && n <= sorted[i - 1])) return null;
  if (sorted.at(-1)! <= 20)
    return [w.sayInOrder(list(sorted)), ...(up ? [] : [w.otherWay(list(nums))])];
  const text = sorted.map(String);
  const places = placesOf(m);
  const short = text.filter((t) => t.length === text[0].length).length;
  const long = text.slice(text.length === short ? 0 : short);
  const first = long.map((t) => t[0]);
  // The two numbers that look most alike decide the rest.
  const alike = text
    .slice(1)
    .flatMap((t, i) =>
      t.length === text[i].length && t[0] === text[i][0]
        ? [{ i, at: [...t].findIndex((d, k) => d !== text[i][k]) }]
        : [],
    )
    .sort((a, b) => b.at - a.at)[0];
  const same = long.every((t) => t.length === long[0].length);
  return [
    ...(short < text.length ? [w.fewDigits(list(sorted.slice(0, short)), short)] : []),
    ...(same && long.length > 1 && new Set(first).size > 1
      ? [w.lookFirst(places[long[0].length - 1], first.join(", "))]
      : []),
    ...(alike
      ? [
          w.startSame(
            f(sorted[alike.i]),
            f(sorted[alike.i + 1]),
            places[text[alike.i].length - 1 - alike.at],
            text[alike.i][alike.at],
            text[alike.i + 1][alike.at],
          ),
        ]
      : []),
    q.workedStep,
  ];
};
const countObjects: Kind = ({ visual, w, mq }) => {
  if (visual?.kind === "objects") return [w.touchEach(list(upTo(visual.count)))];
  if (visual?.kind !== "bundles") return null;
  const { hundreds: h = 0, tens: t, ones: o } = visual;
  const parts = [h * 100, t * 10, o].filter((x) => x > 0);
  const n = sum(parts);
  return [
    ...(h ? [w.bigBundles(f(h), f(h * 100))] : []),
    ...(t ? [w.bundles(f(t), f(t * 10))] : []),
    ...(o ? [w.loose(f(o))] : []),
    parts.length > 1 ? w.together(`${plus(parts)} = ${f(n)}`) : mq.countedOne(f(n)),
  ];
};
const names: Kind = (q) => {
  const { mq, w } = q;
  const n = Number.isNaN(answerOf(q)) ? numbersIn(q.prompt)[0] : answerOf(q);
  if (n === undefined || n > 999_999) return null;
  const word = mq.numberName(n);
  if (n <= 10) return [w.countedWord(f(n), upTo(n).map(mq.numberName).join(", "))];
  const low = n % 100;
  const parts = [
    n - (n % 1000),
    (n % 1000) - low,
    ...(low < 20 ? [low] : [low - (low % 10), low % 10]),
  ].filter((x) => x > 0);
  if (n < 20) return [w.nameParts(f(n), plus([10, n - 10])), w.isCalled(f(n), word)];
  if (parts.length === 1) {
    const p = 10 ** (String(n).length - 1);
    const how =
      n === p ? w.tensMake(f(n / 10), f(n)) : w.nameParts(f(n), plus(Array(n / p).fill(p)));
    return [how, w.isCalled(f(n), word)];
  }
  return [
    w.nameParts(f(n), plus(parts)),
    ...parts.map((p) => w.isCalled(f(p), mq.numberName(p))),
    w.isCalled(f(n), word),
  ];
};
const calendar: Kind = ({ mq, w, prompt, answer }) => {
  for (const [all, after, before] of [
    [mq.days, mq.dayAfter, mq.dayBefore],
    [mq.months, mq.monthAfter, mq.monthBefore],
  ] as const) {
    const at = (i: number) => all[(i + all.length) % all.length];
    const i = all.findIndex((d) => prompt === after(d) || prompt === before(d));
    if (i >= 0) {
      const next = prompt === after(all[i]);
      const pair = next ? [i, i + 1] : [i - 1, i];
      const row = next ? [at(i - 1), at(i), at(i + 1)] : [at(i - 1), at(i), at(i + 1)];
      const turns = pair[1] === all.length || pair[0] < 0;
      if (at(next ? i + 1 : i - 1) !== answer) return null;
      return turns
        ? [w.nextInYear(row.join(", ")), w.startsAgain(all[all.length - 1], all[0])]
        : [w.nextInYear(row.join(", "))];
    }
  }
  const [k] = numbersIn(prompt);
  const day = mq.days.findIndex((d) => prompt === mq.daysLater(f(k), d));
  if (day < 0) return null;
  const row = upTo(k).map((i) => mq.days[(day + i) % 7]);
  return row.at(-1) === answer ? [w.daysOn(mq.days[day], f(k), row.join(", "))] : null;
};
const position: Kind = ({ mq, w, prompt, answer }) => {
  const left = inside(prompt, mq.justLeftOf);
  const right = inside(prompt, mq.justRightOf);
  const x = left ?? right;
  return x ? [w.findThen(x, left !== null, answer)] : null;
};
const ordinal: Kind = ({ mq, w, answer }) => {
  const n = upTo(30).find((i) => mq.ordinal(i) === answer);
  return n ? [w.countTo(upTo(n).map(mq.ordinal).join(", "))] : null;
};
const missing: Kind = (q) => {
  const { w } = q;
  const line = q.prompt.split("\n").at(-1) ?? "";
  const x = new RegExp(`^(${NUM}|□) ([+−×÷]) (${NUM}|□) = (${NUM})$`).exec(line);
  const ans = answerOf(q);
  if (!x || Number.isNaN(ans)) return null;
  const [, l, op, r, end] = x;
  const c = whole(end);
  const known = whole(l === "□" ? r : l);
  const why = () => {
    if (op === "+") return [w.partOf(f(c), f(known)), ...subWhy(w, c, known)];
    if (op === "×") return divWhy(w, c, known);
    if (op === "−")
      return l === "□"
        ? [w.putBack(f(known), f(c)), ...addWhy(w, c, known)]
        : [w.partOf(f(known), f(c)), ...subWhy(w, known, c)];
    return l === "□"
      ? [w.groupsBack(f(c), f(known)), ...mulWhy(w, c, known)]
      : [w.shareBack(f(known), f(c)), ...divWhy(w, known, c).slice(1)];
  };
  return [...why(), w.check(line.replace("□", f(ans)))];
};

// ---------- Shapes and measuring ----------

const nameShape: Kind = ({ visual, w, answer }) => {
  if (visual?.kind !== "shape") return null;
  const { shape } = visual;
  if (shape !== "circle" && shape !== "square" && shape !== "rectangle") return null;
  return [w[shape === "circle" ? "round" : shape], w.thatIs(answer)];
};
const countSides: Kind = (q) => {
  const n = answerOf(q);
  if (!(n >= 3 && n <= 12)) return null;
  return [q.w.countEach(list(upTo(n)), q.prompt === q.mq.howManyCorners)];
};
const solid: Kind = ({ visual, mq, w, answer }) =>
  visual?.kind === "solid" ? [w.lookSolid(mq.solidHint[visual.solid]), w.thatIs(answer)] : null;
const symmetry: Kind = (q) => {
  const n = answerOf(q);
  return [firstSay(q), n ? q.w.folds(n) : q.w.noFold].filter(Boolean);
};
const areaCount: Kind = (q) => {
  if (q.visual?.kind !== "grid") return null;
  const rows = upTo(q.visual.height).map(
    (y) => (q.visual?.kind === "grid" ? q.visual.cells : []).filter((c) => c[1] === y - 1).length,
  );
  const used = rows.filter((x) => x > 0);
  if (sum(used) !== answerOf(q)) return null;
  return [q.w.rowsCount(list(used)), q.w.together(`${plus(used)} = ${f(sum(used))}`)];
};
const volume: Kind = (q) => {
  const { w, visual } = q;
  const nums =
    visual?.kind === "cuboid" && visual.cubes
      ? [visual.l, visual.w, visual.h]
      : numbersIn(q.prompt.replace(/cm³.*/, "")).slice(0, 3);
  const [l, b, h] = nums;
  if (nums.length < 3 || l * b * h !== answerOf(q)) return null;
  const layer = `${f(l)} × ${f(b)} = ${f(l * b)}`;
  const all = `${f(h)} × ${f(l * b)} = ${f(l * b * h)}`;
  return visual?.kind === "cuboid" && visual.cubes
    ? [w.oneLayer(layer), w.layers(f(h), all)]
    : [w.boxLayer(layer), w.boxLayers(f(h), all)];
};
const area: Kind = (q) => {
  const { w } = q;
  const [a, b] = numbersIn(q.prompt);
  const ans = answerOf(q);
  if (b === undefined) return null;
  if (a * b === ans) return [w.squaresFit(f(a), f(b)), ...mulWhy(w, b, a)];
  if (a * b !== 2 * ans) return null;
  return [
    w.halfOf(f(a), f(b), `${f(a)} × ${f(b)} = ${f(a * b)}`),
    w.triangleHalf(`${f(a * b)} ÷ 2 = ${f(ans)}`),
  ];
};
const surface: Kind = (q) => {
  const [l, b, h] = numbersIn(q.prompt);
  const faces = [
    [l, b],
    [l, h],
    [b, h],
  ];
  const half = sum(faces.map(([x, y]) => x * y));
  if (2 * half !== answerOf(q)) return null;
  return [
    q.w.threeFaces(faces.map(([x, y]) => `${f(x)} × ${f(y)} = ${f(x * y)}`).join(", ")),
    q.w.together(`${plus(faces.map(([x, y]) => x * y))} = ${f(half)}`),
    q.w.facePairs(`2 × ${f(half)} = ${f(2 * half)}`),
  ];
};
const growing: Kind = (q) => {
  const { visual, w } = q;
  const [n] = numbersIn(q.prompt).slice(-1);
  const ans = answerOf(q);
  if (visual?.kind !== "stickPattern") return null;
  if (visual.pattern === "dotSquares")
    return n * n === ans ? [w.dotRows(f(n), `${f(n)} × ${f(n)} = ${f(ans)}`)] : null;
  const per = visual.pattern === "squares" ? 3 : 2;
  if (1 + n * per !== ans) return null;
  const text = `1 + ${f(n)} × ${per} = 1 + ${f(n * per)} = ${f(ans)}`;
  return [per === 3 ? w.growSquares(f(n), text) : w.growTriangles(f(n), text)];
};

// ---------- Time ----------

const clock: Kind = ({ visual, w, mq, answer }) => {
  if (visual?.kind !== "clock") return null;
  const { minute: min } = visual;
  const h = visual.hour % 12 || 12;
  const next = (h % 12) + 1;
  const end = w.soTime(answer);
  if (min === 0) return [w.longAt12, w.shortAt(f(h)), end];
  if (min === 30) return [w.longAt6, w.halfway(f(h), f(next)), end];
  if (min === 15 && answer === mq.clockWords(h, 15)) return [w.longAt3, w.shortPast(f(h)), end];
  if (min === 45) return [w.longAt9, w.shortNearly(f(next)), end];
  const fives = upTo(Math.floor(min / 5)).map((i) => i * 5);
  const last = fives.at(-1) ?? 0;
  const ones = upTo(min - last).map((i) => last + i);
  return [w.minutesFrom12(list([...fives, ...ones])), w.shortPast(f(h)), end];
};
const timePassed: Kind = (q) => {
  const chain = shows(q)[0];
  if (!chain) return null;
  const rest = q.facts?.kind === "steps" ? q.facts.steps.slice(1, -1).map((s) => s.say) : [];
  return [q.w.hoursOn(chain.split(" → ").join(", ")), ...rest, q.w.soLong(q.answer)];
};
const interval: Kind = (q) => {
  const { w } = q;
  const times = [...q.prompt.matchAll(/(\d\d):(\d\d)/g)].map((x) => 60 * +x[1] + +x[2]);
  if (times.length !== 2) return null;
  const [a, b] = times;
  const show = (t: number) =>
    `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
  if (b - a !== answerOf(q)) return null;
  const up = Math.ceil(a / 60) * 60;
  const down = Math.floor(b / 60) * 60;
  if (up > down)
    return [w.sameHour(f(a % 60), f(b % 60), `${f(b % 60)} − ${f(a % 60)} = ${f(b - a)}`)];
  if (a === down) return [w.sameHour("0", f(b % 60), `${f(b % 60)} − 0 = ${f(b - a)}`)];
  if (up === b && a % 60) return [w.restOfHour(f(a % 60), `60 − ${f(a % 60)} = ${f(b - a)}`)];
  const parts = [up - a, down - up, b - down].filter((x) => x > 0);
  const hours = (down - up) / 60;
  return [
    ...(up > a ? [w.toHour(show(a), show(up), f(up - a))] : []),
    ...(hours ? [w.fullHours(show(up), show(down), `${f(hours)} × 60 = ${f(hours * 60)}`)] : []),
    ...(b > down ? [w.toHour(show(down), show(b), f(b - down))] : []),
    ...(parts.length > 1 ? [w.allMinutes(`${plus(parts)} = ${f(b - a)}`)] : []),
  ];
};
const timeUnits: Kind = (q) => {
  const { w, mq } = q;
  const units = Object.keys(w.unitOne);
  const [k] = numbersIn(q.prompt);
  for (const small of units)
    for (const big of units) {
      if (q.prompt !== mq.howManyIn(mq.timeUnit(small), f(k), mq.timeUnit(big))) continue;
      const per = answerOf(q) / k;
      const one = w.oneUnit(w.unitOne[big], f(per), w.unitMany[small]);
      return k === 1
        ? [one]
        : [one, w.manyUnits(f(k), f(per), `${f(k)} × ${f(per)} = ${f(k * per)}`)];
    }
  return null;
};
const clock24: Kind = ({ prompt, answer, w }) => {
  const digital = /\b\d\d:\d\d\b/.exec(`${/\d\d:\d\d/.test(answer) ? answer : ""} ${prompt}`)?.[0];
  const to24 = /^\d\d:\d\d$/.test(answer);
  const t = to24 ? answer : digital;
  if (!t) return null;
  const h = Number(t.slice(0, 2));
  const shown = to24 ? t : answer;
  if (h === 0) return [w.dayParts, w.midnight(shown.replace(/\.$/, ""))];
  if (h < 12) return [w.dayParts, w.morning(shown.replace(/\.$/, ""))];
  if (h === 12) return [w.dayParts, w.noon(shown.replace(/\.$/, ""))];
  const text = to24 ? `12 + ${h - 12} = ${h}` : `${h} − 12 = ${h - 12}`;
  return [w.dayParts, w.afterNoon(f(h - 12), `${text}, ${shown.replace(/\.$/, "")}.`)];
};

// ---------- Fractions ----------

type Fr = { n: number; d: number; text: string };
/** "3/4", "2 1/3" and "5" as one fraction. */
const fractions = (text: string): Fr[] =>
  [...text.matchAll(/(?:(\d+)[ \u00a0])?(\d+)\/(\d+)|\d+/g)].map((x) =>
    x[3]
      ? { n: +(x[1] ?? 0) * +x[3] + +x[2], d: +x[3], text: x[0] }
      : { n: +x[0], d: 1, text: x[0] },
  );
const same = (a: Fr, n: number, d: number) => a.n * d === n * a.d;
const over = (n: number, d: number) => `${n}/${d}`;
const addFractions: Kind = (q) => {
  const { w } = q;
  const op = / ([+−]) /.exec(q.prompt)?.[1];
  const [a, b] = fractions(q.prompt.split("=")[0]);
  const [ans] = fractions(q.answer);
  if (!op || !b || !ans) return null;
  const d = (a.d * b.d) / gcd(a.d, b.d);
  const [x, y] = [(a.n * d) / a.d, (b.n * d) / b.d];
  const n = op === "+" ? x + y : x - y;
  if (!same(ans, n, d)) return null;
  const rewritten = [a, b]
    .filter((z) => z.text !== over(z.n, z.d) || z.d !== d)
    .map((z) => `${z.text} = ${over((z.n * d) / z.d, d)}`);
  return [
    ...(rewritten.length
      ? [(a.d === b.d ? w.asFractions : w.makeSame)([...new Set(rewritten)].join(", "))]
      : [w.samePieces(over(1, d))]),
    w.countPieces(`${f(x)} ${op} ${f(y)} = ${f(n)}`, over(n, d)),
    ...(q.answer !== over(n, d) ? [w.sameAs(over(n, d), q.answer)] : []),
  ];
};
const timesFraction: Kind = (q) => {
  const { w } = q;
  const [a, b] = fractions(q.prompt.split("=")[0]);
  const [ans] = fractions(q.answer);
  if (!b || !ans || !q.prompt.includes("×") || !same(ans, a.n * b.n, a.d * b.d)) return null;
  const [n, d] = [a.n * b.n, a.d * b.d];
  const end = q.answer !== over(n, d) ? [w.sameAs(over(n, d), q.answer)] : [];
  if (a.d === 1 || b.d === 1) {
    const [k, fr] = a.d === 1 ? [a, b] : [b, a];
    return [
      w.timesPieces(f(k.n), fr.text, `${f(k.n)} × ${f(fr.n)} = ${f(n)}`),
      w.everyPiece(over(1, fr.d), over(n, d)),
      ...end,
    ];
  }
  return [
    w.partOfPart(a.text, b.text),
    w.cutAgain(f(a.d), f(b.d), `${f(b.d)} × ${f(a.d)} = ${f(d)}`),
    w.takeSmall(`${f(a.n)} × ${f(b.n)} = ${f(n)}`, over(n, d)),
    ...end,
  ];
};
const fractionOf: Kind = (q) => {
  const sums = shows(q).map((x) => numbersIn(x));
  const [first, second] = sums;
  if (first?.length !== 3 || second?.length !== 3) return null;
  const [n, d, one] = first;
  const [x, y, ans] = second;
  const k = one === x ? y : x;
  if (one * k !== ans || n !== one * d) return null;
  return [
    q.w.cutInto(f(n), f(d), `${f(n)} ÷ ${f(d)} = ${f(one)}`),
    k === 1 ? q.w.takeOne(f(one)) : q.w.takeParts(f(k), `${f(k)} × ${f(one)} = ${f(ans)}`),
  ];
};
const compareFractions: Kind = (q) => {
  const all = (q.choices ?? []).flatMap(fractions);
  // Different pieces: the stored line already gives the reason.
  if (all.length !== 2 || all[0].d !== all[1].d || all.some((x) => x.text !== over(x.n, x.d)))
    return [q.workedStep];
  const [big, small] = [...all].sort((a, b) => b.n - a.n);
  if (big.text !== q.answer) return null;
  return [q.w.samePieces(over(1, big.d)), q.w.soMore(f(big.n), f(small.n), big.text)];
};
const equivalent: Kind = (q) => {
  const { w } = q;
  const eq = /(\d+)\/(\d+) = (\d+)\/(\d+)/.exec(q.workedStep);
  if (!eq) {
    // Grade 3, in words: the stored step cuts each part; then the child can count them.
    const count = answerOf(q);
    return count <= 12 ? [q.workedStep, w.countThem(list(upTo(count)))] : null;
  }
  const [n, d, x, y] = eq.slice(1).map(Number);
  if (n * y !== d * x || y % d !== 0 || y === d) return null;
  return [w.smallerParts(f(y / d)), w.stillSame(`${over(n, d)} = ${over(x, y)}`)];
};
const simplify: Kind = ({ w, workedStep, answer }) => {
  const eq = /(\d+)\/(\d+) = (\d+)\/(\d+)/.exec(workedStep);
  if (!eq) return null;
  const [n, d, x, y] = eq.slice(1).map(Number);
  const k = d / y;
  if (over(x, y) !== answer || n !== x * k || !Number.isInteger(k)) return null;
  return [
    w.joinParts(f(k)),
    w.fewerParts(`${n} ÷ ${k} = ${x}, ${d} ÷ ${k} = ${y}`, `${over(n, d)} = ${answer}`),
  ];
};
const share: Kind = (q) => {
  const { w } = q;
  const [people, things] = numbersIn(q.prompt);
  const [ans] = fractions(q.answer);
  if (!things || !ans || !same(ans, things, people)) return null;
  const fr = over(things, people);
  return [
    w.shareEach(f(people)),
    w.shareGet(f(things), over(1, people), fr),
    ...(q.answer !== fr ? [w.sameAs(fr, q.answer)] : []),
  ];
};

const powerForm: Kind = (q) => {
  const product = inside(q.prompt, q.mq.exponentForm);
  if (!product) return null;
  const same = numbersIn(product.replace(/ × /g, ";"));
  return [q.w.timesItself(f(same[0]), f(same.length), `${product} = ${q.answer}`)];
};
/** "1 kg = □ g": nothing to work out. */
const oneUnitOnly: Kind = (q) => {
  const line = q.prompt.split("\n").at(-1) ?? "";
  const n = answerOf(q);
  return line.startsWith("1 ") && !Number.isNaN(n) ? [q.w.remember(line.replace("□", f(n)))] : null;
};
/** The answer in its simplest form, where the stored line stops at the form it began with. */
const threeForms: Kind = (q) => {
  if (!/^\d+\/\d+$/.test(q.answer) || q.workedStep.includes(q.answer)) return null;
  const [ans] = fractions(q.answer);
  const [other] = fractions(q.workedStep);
  return same(ans, other.n, other.d)
    ? [firstSay(q), q.workedStep, q.w.sameAs(other.text, q.answer)]
    : null;
};

// ---------- Percentages and decimals ----------

const percent: Kind = (q) => {
  const { w, mq, prompt } = q;
  const p = Number(/(\d+)%/.exec(prompt)?.[1]);
  const n = numbersIn(prompt.replace(/\d+%/, ""))[0];
  if (!p || !n) return null;
  const g = gcd(p, 100);
  const [k, d] = [p / g, 100 / g];
  const part = (n * p) / 100;
  if (!Number.isInteger(n / d)) return null;
  const pay = prompt === mq.priceUp(f(n), f(p)) ? 1 : prompt === mq.priceDown(f(n), f(p)) ? -1 : 0;
  if (answerOf(q) !== (pay ? n + pay * part : part)) return null;
  if (d === 1) return pay ? null : [w.allOfIt(f(n))];
  return [
    w.outOf100(f(p), over(k, d)),
    w.onePart(f(d), `${f(n)} ÷ ${f(d)} = ${f(n / d)}`),
    k === 1 ? w.takeOne(f(part)) : w.takeParts(f(k), `${f(k)} × ${f(n / d)} = ${f(part)}`),
    ...(pay === 1 ? [w.newPriceUp(`${f(n)} + ${f(part)} = ${f(n + part)}`)] : []),
    ...(pay === -1 ? [w.newPriceDown(`${f(n)} − ${f(part)} = ${f(n - part)}`)] : []),
  ];
};
type Dec = { units: number; places: number; text: string };
const decimals = (text: string): Dec[] =>
  [...text.matchAll(new RegExp(`(${NUM})(?:,(\\d+))?`, "g"))].map((x) => ({
    units: whole(x[1] + (x[2] ?? "")),
    places: x[2]?.length ?? 0,
    text: x[0],
  }));
const compareDecimals: Kind = (q) => {
  const all = (q.choices ?? []).flatMap(decimals);
  if (all.length !== 2) return null;
  const places = Math.max(all[0].places, all[1].places);
  const at = all.map((x) => ({ ...x, units: x.units * 10 ** (places - x.places) }));
  const [big, small] = at.sort((a, b) => b.units - a.units);
  if (big.text !== q.answer || big.units === small.units) return null;
  const s = 10 ** places;
  const [x, y] = [Math.floor(big.units / s), Math.floor(small.units / s)];
  if (x !== y) return [q.w.wholeDiffers(f(x), f(y), big.text)];
  const digits = [big, small].map((z) => String(z.units % s).padStart(places, "0"));
  const i = [...digits[0]].findIndex((c, k) => c !== digits[1][k]);
  const front = `${f(x)}${i ? `,${digits[0].slice(0, i)}` : ""}`;
  return [
    q.w.sameSoFar(front),
    q.w.decimalPlaceDiffers(q.mq.decimalPlace(i), digits[0][i], digits[1][i], big.text),
  ];
};
/** A friendly number near it: whole, and from 20 up a whole ten. */
const near = (value: number) =>
  value >= 20 ? Math.round(value / 10) * 10 : Math.max(1, Math.round(value));
const decimalSum: Kind = (q) => {
  const { w, mq, prompt, answer } = q;
  const x = /^([\d \u00a0,]+) ([+−×÷]) ([\d \u00a0,]+) = \?$/.exec(prompt);
  if (!x) return roundDecimal(q);
  const [a] = decimals(x[1]);
  const [b] = decimals(x[3]);
  const op = x[2];
  const [ans] = decimals(answer);
  if (!a || !b || !ans) return null;
  const val = (d: Dec) => d.units / 10 ** d.places;
  if (a.places === 0 && b.places === 0 && ans.places === 0) return opWhy(w, val(a), op, val(b));
  if (op === "+" || op === "−") {
    const places = Math.max(a.places, b.places);
    const [m, n] = [a, b].map((d) => d.units * 10 ** (places - d.places));
    const r = op === "+" ? m + n : m - n;
    if (shortDecimal(r, places) !== answer) return null;
    const place = mq.decimalPlace(places - 1);
    const [ra, rb] = [near(val(a)), near(val(b))];
    const about = op === "+" ? ra + rb : ra - rb;
    return [
      ...(val(a) >= 1 && val(b) >= 1 && about > 0
        ? [w.guess(`${a.text} ${op} ${b.text}`, `${f(ra)} ${op} ${f(rb)} = ${f(about)}`)]
        : []),
      w.asPlaces(place, `${f(m)} ${op} ${f(n)} = ${f(r)}`),
      w.backToComma(f(r), place, answer),
    ];
  }
  if (b.places === 0 && [10, 100, 1000].includes(b.units))
    return [
      w.digitsMove(
        f(b.units),
        op === "×",
        String(b.units).length - 1,
        `${a.text} ${op} ${b.text} = ${answer}`,
      ),
    ];
  if (op === "×") {
    const product = a.units * b.units;
    const places = a.places + b.places;
    if (shortDecimal(product, places) !== answer) return null;
    const small = [a, b].find((d) => val(d) < 1);
    const other = small === a ? b : a;
    const est = near(val(a)) * near(val(b));
    const closest = [0, 1, 2, 3, 4, 5]
      .map((p) => ({ p, far: Math.abs(Math.log(product / 10 ** p / est)) }))
      .sort((s, t) => s.far - t.far)[0].p;
    const byGuess = !small && closest === places;
    return [
      small
        ? w.lessThan(small.text, other.text)
        : w.guess(`${a.text} × ${b.text}`, `${f(near(val(a)))} × ${f(near(val(b)))} = ${f(est)}`),
      w.withoutCommas(`${f(a.units)} × ${f(b.units)} = ${f(product)}`),
      byGuess ? w.commaByGuess(f(est), answer) : w.commaByTens(f(10 ** places), answer),
    ];
  }
  const places = Math.max(a.places, ans.places);
  const n = a.units * 10 ** (places - a.places);
  const k = b.units;
  if (b.places || n % k || shortDecimal(n / k, places) !== answer) return null;
  const friendly = Math.round(val(a) / k) * k;
  const place = mq.decimalPlace(places - 1);
  return [
    ...(friendly > 0
      ? [w.guess(`${a.text} ÷ ${f(k)}`, `${f(friendly)} ÷ ${f(k)} = ${f(friendly / k)}`)]
      : []),
    w.asPlaces(place, `${f(n)} ÷ ${f(k)} = ${f(n / k)}`),
    w.backToComma(f(n / k), place, answer),
  ];
};
const roundDecimal: Kind = ({ w, prompt, answer }) => {
  const [n] = decimals(prompt);
  const [ans] = decimals(answer);
  if (!n || !ans || n.places !== ans.places + 1) return null;
  const low = Math.floor(n.units / 10);
  const next = n.units % 10;
  const up = next >= 5;
  if (ans.units !== low + (up ? 1 : 0) || next === 0) return null;
  return [
    w.liesBetween(n.text, decimal(low, ans.places), decimal(low + 1, ans.places)),
    w.nextDigit(String(next), up),
    w.soRound(answer),
  ];
};

// ---------- Laws, order, powers, negative numbers ----------

export type Law = "swap" | "regroup" | "split" | "zero" | "one";
/** Which law a "same answer" question is about, from the calculation and its right choice. */
export function lawOf(
  q: { templateKey: string; prompt: string; answer: string },
  mq: Messages["mq"],
) {
  if (q.templateKey !== "number-properties") return null;
  const given = inside(q.prompt, mq.sameAnswer);
  if (!given) return null;
  const law: Law = given.includes("(")
    ? "regroup"
    : /(^|\s)0(\s|$)/.test(given) && given.includes("+") && !/[+×]/.test(q.answer)
      ? "zero"
      : !/[+×]/.test(q.answer)
        ? "one"
        : given.includes("×") && q.answer.includes("+")
          ? "split"
          : "swap";
  return { law, given, op: given.includes("×") ? ("×" as const) : ("+" as const) };
}
const laws: Kind = (q) => {
  const { w, answer } = q;
  const x = lawOf(q, q.mq);
  if (!x) return null;
  const same = `${x.given} = ${answer}.`;
  if (x.law === "swap") return [x.op === "+" ? w.swapAdd : w.swapTimes, same];
  if (x.law === "regroup") return [x.op === "+" ? w.regroupAdd : w.regroupTimes, same];
  if (x.law === "zero") return [w.addNothing(answer)];
  if (x.law === "one") return [w.oneGroup(answer)];
  const [a, n] = numbersIn(x.given);
  const [, tens, , units] = numbersIn(answer);
  return tens + units === n ? [w.splitTimes(f(a), f(n), f(tens), f(units)), same] : null;
};
const order: Kind = (q) => {
  const x = orderWhy(q.w, q.prompt.split(" = ")[0]);
  return x && x.answer === answerOf(q) ? x.steps : null;
};
const flow: Kind = (q) => {
  const v = q.visual;
  if (v?.kind !== "flow" || v.input === null) return null;
  let at = whole(v.input);
  const sums = v.ops.map((op) => {
    const [, sign, b] = /^([+−×÷]) ?(.+)$/.exec(op) ?? [];
    const next = valueOf(`${f(at)} ${sign} ${b}`) ?? NaN;
    const text = `${f(at)} ${sign} ${b} = ${f(next)}`;
    at = next;
    return text;
  });
  if (at !== answerOf(q)) return null;
  return [q.mq.flowStart(v.input), ...sums.map((s, i) => (i ? q.w.then(s) : `${s}.`))];
};
const substitute: Kind = (q) => {
  const { w } = q;
  const [x] = numbersIn(q.prompt);
  const e = /(\d*)x(²?) ([+−]) (\d+)\?/.exec(q.prompt);
  if (!e) return null;
  const [, a, sq, op, b] = e;
  const first = sq ? x * x : +a * x;
  const term = sq ? `${f(x)} × ${f(x)}` : `${a} × ${f(x)}`;
  const end = op === "+" ? first + +b : first - +b;
  if (end !== answerOf(q)) return null;
  return [
    w.meansTimes(`${a}x${sq}`, sq ? "x × x" : `${a} × x`),
    w.putIn(f(x), `${term} = ${f(first)}`),
    w.then(`${f(first)} ${op} ${b} = ${f(end)}`),
  ];
};
const integers: Kind = (q) => {
  const { w, prompt, answer } = q;
  if (prompt === q.mq.biggerInteger) {
    const small = q.choices?.find((c) => c !== answer);
    return small ? [w.furtherRight(answer, small)] : null;
  }
  const x = /^(−?\d+) ([+−]) \(?(−?)(\d+)\)? = \?$/.exec(prompt);
  if (!x) return null;
  const [, a, op, minus, k] = x;
  const move =
    op === "+"
      ? minus
        ? w.addNegative(`(−${k})`, k, answer)
        : w.goRight(k, answer)
      : minus
        ? w.takeNegative(`(−${k})`, k, answer)
        : w.goLeft(k, answer);
  return [w.startOn(a), move];
};

// ---------- Graphs and data ----------

type Bar = { label: string; text: string; n: number };
const readGraph: Kind = (q) => {
  const { visual: v, w, mq, prompt } = q;
  const ans = answerOf(q);
  const bars: Bar[] =
    v?.kind === "barGraph"
      ? v.bars.flatMap((b) => {
          const one = (label: string, n: number) => ({ label, n, text: w.topOfBar(label, f(n)) });
          return b.value2 === undefined || !v.legend
            ? [one(b.label, b.value)]
            : [
                one(`${b.label}, ${v.legend[0]}`, b.value),
                one(`${b.label}, ${v.legend[1]}`, b.value2),
              ];
        })
      : v?.kind === "pictograph"
        ? v.rows.map((r) => {
            const k = r.count / v.per;
            return {
              label: r.label,
              n: r.count,
              text: w.picturesOf(r.label, k, f(v.per), `${f(k)} × ${f(v.per)} = ${f(r.count)}`),
            };
          })
        : v?.kind === "tally"
          ? v.rows.map((r) => {
              const [fives, ones] = [Math.floor(r.count / 5), r.count % 5];
              const text =
                fives && ones
                  ? `${f(fives)} × 5 + ${ones} = ${f(r.count)}`
                  : fives
                    ? `${f(fives)} × 5 = ${f(r.count)}`
                    : f(r.count);
              return { label: r.label, n: r.count, text: w.tallyOf(r.label, text) };
            })
          : [];
  const find = (made: (x: Bar) => string) =>
    bars.find((b) => made(b) === prompt.split("\n").at(-1));
  const one = find((b) => mq.graphValue(b.label));
  if (one) return one.n === ans ? [one.text] : null;
  const minus = (a: Bar, b: Bar) =>
    a.n - b.n === ans ? [a.text, b.text, w.difference(`${f(a.n)} − ${f(b.n)} = ${f(ans)}`)] : null;
  for (const a of bars)
    for (const b of bars)
      if (prompt.endsWith(mq.graphDifference(a.label, b.label))) return minus(a, b);
  const total = (some: Bar[]) =>
    sum(some.map((b) => b.n)) === ans
      ? [w.allTogether(`${plus(some.map((b) => b.n))} = ${f(ans)}`)]
      : null;
  if (prompt.endsWith(mq.graphTotal)) return total(bars);
  if (v?.kind !== "barGraph" || !v.legend) return null;
  for (const g of v.legend) {
    if (prompt.endsWith(mq.doubleBarTotal(g)))
      return total(bars.filter((b) => b.label.endsWith(`, ${g}`)));
    for (const b of v.bars)
      if (prompt.endsWith(mq.doubleBarValue(g, b.label))) {
        const it = bars.find((x) => x.label === `${b.label}, ${g}`);
        return it && it.n === ans ? [it.text] : null;
      }
  }
  for (const b of v.bars)
    if (prompt.endsWith(mq.doubleBarBetween(b.label))) {
      const [x, y] = bars
        .filter((z) => z.label.startsWith(`${b.label}, `))
        .sort((s, t) => t.n - s.n);
      return minus(x, y);
    }
  return null;
};
const pie: Kind = (q) => {
  const v = q.visual;
  if (v?.kind !== "pie") return null;
  const [n] = numbersIn(q.prompt);
  const d = sum(v.slices.map((s) => s.parts));
  const it = v.slices.find((s) => q.prompt === q.mq.pieQuestion(f(n), s.label));
  if (!it || (n / d) * it.parts !== answerOf(q)) return null;
  const one = n / d;
  return [
    q.w.onePiece(f(n), f(d), `${f(n)} ÷ ${f(d)} = ${f(one)}`),
    q.w.piecesOf(it.label, f(it.parts), `${f(it.parts)} × ${f(one)} = ${f(it.parts * one)}`),
  ];
};
const summary: Kind = (q) => {
  const { w, mq, prompt } = q;
  const nums = numbersIn(prompt.split("\n").at(-1)!.replace(/, /g, ";"));
  const ans = answerOf(q);
  const sorted = [...nums].sort((a, b) => a - b);
  const asks = (s: "mode" | "median" | "mean" | "range") =>
    prompt.split("\n")[0] === mq.statQuestion(s, "").split("\n")[0];
  if (asks("mode"))
    return [
      w.sortFirst(list(sorted)),
      w.modeCount(f(ans), f(nums.filter((x) => x === ans).length)),
    ];
  if (asks("median"))
    return [w.sortFirst(list(sorted)), w.middle(f((nums.length - 1) / 2), f(ans))];
  if (asks("range")) {
    const [lo, hi] = [sorted[0], sorted.at(-1)!];
    return [w.biggestSmallest(`${f(hi)} − ${f(lo)} = ${f(hi - lo)}`)];
  }
  if (!asks("mean") || sum(nums) !== ans * nums.length) return null;
  return [
    w.addAll(`${plus(nums)} = ${f(sum(nums))}`),
    w.shareAll(f(nums.length), `${f(sum(nums))} ÷ ${f(nums.length)} = ${f(ans)}`),
  ];
};
const outcomes: Kind = (q) => {
  const { w, mq, prompt } = q;
  const things = [
    { name: mq.coin, n: 2, text: w.canGet(w.sides.coin, "2") },
    { name: mq.dice, n: 6, text: w.canGet(w.sides.dice, "6") },
    ...[3, 4].map((n) => ({ name: mq.spinner(f(n)), n, text: w.spinnerGets(f(n)) })),
  ];
  const one = things.find((t) => mq.outcomesOne(t.name) === prompt);
  if (one) return [one.text];
  for (const a of things)
    for (const b of things)
      if (mq.outcomesTwo(a.name, b.name) === prompt)
        return [
          a.text,
          b.text,
          w.eachWithEach(f(a.n), f(b.n), `${a.n} × ${b.n} = ${f(a.n * b.n)}`),
        ];
  return null;
};

// ---------- Ratio, interest, factors, rules ----------

const ratio: Kind = (q) => {
  const { w, mq, prompt } = q;
  const nums = numbersIn(prompt);
  const ans = answerOf(q);
  if (nums.length !== 3) return null;
  const [a, b, c] = nums;
  if (prompt === mq.rate(f(a), f(b), f(c)) && b % a === 0) {
    const each = b / a;
    return each * c === ans
      ? [
          w.onePen(f(a), `R${f(b)} ÷ ${f(a)} = R${f(each)}`),
          ...(c === 1 ? [] : [w.manyPens(f(c), `${f(c)} × R${f(each)} = R${f(ans)}`)]),
        ]
      : null;
  }
  const all = b + c;
  const who = mq.names.find((x) => prompt.startsWith(x));
  if (!who || a % all) return null;
  const one = a / all;
  return b * one === ans
    ? [
        w.allParts(`${f(b)} + ${f(c)} = ${f(all)}`),
        w.onePartIs(`R${f(a)} ÷ ${f(all)} = R${f(one)}`),
        w.getsParts(who, f(b), `${f(b)} × R${f(one)} = R${f(ans)}`),
      ]
    : null;
};
const interest: Kind = (q) => {
  const { w } = q;
  const [p, r, y] = numbersIn(q.prompt);
  const yearly = (p * r) / 100;
  if (yearly * y !== answerOf(q)) return null;
  const first = Number.isInteger(p / 100)
    ? `${f(r)} × R${f(p / 100)} = R${f(yearly)}`
    : `R${f(yearly)}`;
  return [
    w.oneYear(`R${f(p)}`, f(r), first),
    w.moreYears(f(y), `${f(y)} × R${f(yearly)} = R${f(yearly * y)}`),
  ];
};
const primeFactors: Kind = (q) => {
  const fs = numbersIn(q.answer.replace(/ × /g, ";"));
  if (fs.length < 2) return null;
  let at = fs.reduce((a, b) => a * b, 1);
  const n = at;
  const sums = fs.slice(0, -1).map((p) => {
    const text = `${f(at)} ÷ ${f(p)} = ${f(at / p)}`;
    at /= p;
    return text;
  });
  return [
    q.w.smallPrimes(sums.join(", ")),
    q.w.allPrimes(f(at), `${f(n)} = ${fs.map(f).join(" × ")}`),
  ];
};
const lcmHcf: Kind = (q) => {
  const { w, mq, prompt } = q;
  const [a, b] = numbersIn(prompt);
  const ans = answerOf(q);
  if (prompt === mq.hcfOf(f(a), f(b))) {
    const of = (n: number) => upTo(n).filter((x) => n % x === 0);
    const both = of(a).filter((x) => b % x === 0);
    if (both.at(-1) !== ans) return null;
    return [
      w.factorsOf(f(a), list(of(a))),
      w.factorsOf(f(b), list(of(b))),
      w.inBothBiggest(list(both), f(ans)),
    ];
  }
  if (prompt !== mq.lcmOf(f(a), f(b)) || ans % a || ans % b) return null;
  const upToAnswer = (n: number) => {
    const all = upTo(ans / n).map((i) => f(i * n));
    return (all.length > 8 ? [...all.slice(0, 3), "...", ...all.slice(-2)] : all).join(", ");
  };
  return [
    w.multiplesOf(f(a), upToAnswer(a)),
    w.multiplesOf(f(b), upToAnswer(b)),
    w.inBothFirst(f(ans)),
  ];
};
const tableRule: Kind = (q) => {
  const v = q.visual;
  const rule = shows(q)[0];
  if (v?.kind !== "table" || !rule?.includes("□")) return null;
  const x = v.columns.find((c) => c[0] === null || c[1] === null)?.[0];
  if (!x) return null;
  return [q.w.ruleFits(rule), q.w.useRule(x, `${rule.replace("□", x)} = ${f(answerOf(q))}`)];
};
const smallMissing: Kind = (q) => {
  const [a, total] = numbersIn(q.prompt.split("\n").at(-1) ?? "");
  if (answerOf(q) !== total - a) return null;
  return [
    q.w.partOf(f(total), f(a)),
    ...subWhy(q.w, total, a),
    q.w.check(`${f(a)} + ${f(total - a)} = ${f(total)}`),
  ];
};

export const KINDS: Record<string, Kind> = {
  "compare-numbers": whichNumber,
  "order-numbers": inOrder,
  exponents: powerForm,
  "convert-units": oneUnitOnly,
  "fraction-decimal-percent": threeForms,
  add: sumKind,
  subtract: sumKind,
  multiply: sumKind,
  divide: sumKind,
  "divide-remainder": sumKind,
  "add-subtract-within": sumKind,
  "times-table": sumKind,
  "word-problem": story,
  "measure-story": story,
  money,
  "number-neighbours": neighbours,
  "compare-symbol": compare,
  "count-objects": countObjects,
  "number-names": names,
  calendar,
  position,
  ordinal,
  "missing-number": missing,
  "missing-addend": smallMissing,
  "name-shape": nameShape,
  "count-sides": countSides,
  "name-solid": solid,
  symmetry,
  "area-count": areaCount,
  volume,
  "area-formula": area,
  "surface-area": surface,
  "geometric-pattern": growing,
  "read-clock": clock,
  "time-passed": timePassed,
  "time-interval": interval,
  "time-units": timeUnits,
  "time-24h": clock24,
  "add-subtract-fractions": addFractions,
  "add-fractions": addFractions,
  "multiply-fractions": timesFraction,
  "fraction-of": fractionOf,
  "compare-fractions": compareFractions,
  "equivalent-fraction": equivalent,
  "share-equally": share,
  "simplify-fraction": simplify,
  "percent-of": percent,
  "decimal-compare": compareDecimals,
  "decimal-calc": decimalSum,
  "number-properties": laws,
  "order-of-operations": order,
  "powers-mixed": order,
  "flow-diagram": flow,
  substitute,
  integers,
  "read-bar-graph": readGraph,
  "read-double-bar-graph": readGraph,
  "read-pictograph": readGraph,
  tally: readGraph,
  "pie-chart": pie,
  "data-summary": summary,
  outcomes,
  "ratio-rate": ratio,
  "simple-interest": interest,
  "prime-factors": primeFactors,
  "lcm-hcf": lcmHcf,
  "table-rule": tableRule,
};
