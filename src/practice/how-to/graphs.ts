/**
 * Bar graphs, double bar graphs and pictographs (Grades 1-7): one value, how many more, how many
 * altogether. First way: read the picture. Second way: count its lines or pictures another way.
 * CAPS Foundation Phase p. 40, 60 (one-to-one, "how many more"); Intermediate Phase p. 35-36, 62
 * (many-to-one keys, scales).
 *
 * The numbers on the side of the example's graph go up in the same steps as the child's, so the
 * child's answer can be one of them. It is never the height of a bar, and never said.
 */
import { pick, randomInt, shuffle } from "../numbers";
import type { Scene, Step } from "../tutor";
import { biggest, f, lines, numbersIn, say, search, tok, upTo } from "./kit";
import type { HowTo, Setting } from "./kit";
import { bar, blocks, openJumps, plus, words2, yours } from "./kit-2";

type Row = { label: string; k: number };
type Ask = "value" | "difference" | "total";

function readAsk(s: Setting): Ask | null {
  const q = s.m.mq;
  const text = s.own.prompt.split("\n").at(-1)!;
  if (text === q.graphTotal) return "total";
  if (q.fruits.some((a) => text === q.graphValue(a))) return "value";
  return q.fruits.some((a) => q.fruits.some((b) => text === q.graphDifference(a, b)))
    ? "difference"
    : null;
}
/** Three rows of different heights (in lines or pictures), clear of the child's own answer. */
function makeRows(s: Setting, unit: number, ask: Ask, top: number): Row[] | null {
  const mine = Number(s.own.answer);
  return search(() => {
    const ks = shuffle(s.rng, upTo(1, top)).slice(0, 3);
    const total = ks.reduce((a, b) => a + b, 0);
    // The first row is the one that is asked about; the second is compared with it.
    if (ask !== "total" && (ks[0] < 3 || ks[0] - ks[1] < 2)) return null;
    // Not 40 − 20 = 20: then it is not clear which 20 is the answer.
    if (ask === "difference" && ks[0] === 2 * ks[1]) return null;
    const said = [
      ...ks.map((k) => k * unit),
      ...(ask === "difference" ? [(ks[0] - ks[1]) * unit] : []),
      ...(ask === "total" ? [(ks[0] + ks[1]) * unit, total * unit] : []),
    ];
    if (said.includes(mine) || (mine >= 10 && total === mine)) return null;
    const own = s.own.prompt.split("\n").at(-1)!;
    const labels = shuffle(
      s.rng,
      s.m.mq.fruits.filter((x) => ask === "total" || !own.includes(x)),
    );
    return ks.map((k, i) => ({ label: labels[i], k }));
  });
}
const counted = (k: number, unit: number) =>
  upTo(1, k)
    .map((i) => f(i * unit))
    .join(", ");
/** The jumps along the bar; never a picture that prints the child's own answer on the way. */
const climb = (s: Setting, from: number, to: number, unit: number): Scene | null => {
  const mine = Number(s.own.answer);
  const stops = upTo(from, to).map((i) => i * unit);
  if (!stops.includes(mine)) return openJumps(stops);
  // Small numbers are also just counting words: then a bar with that many lines.
  return mine < 10 ? blocks(to, from, to - from) : null;
};
const stepOf = (max: number) =>
  max <= 10 ? 1 : max <= 20 ? 2 : max <= 50 ? 5 : max <= 100 ? 10 : 100;

/**
 * The size of one line (or picture) in the example: the child's own size, so that it is just as
 * hard. Only when that would print the child's answer on the way ("100, 200, 300"), another one.
 */
function sizeFor(own: number, ask: Ask, mine: number, sizes: number[]): number {
  const clash = (u: number, most: number) => mine % u === 0 && mine / u <= most;
  if (!clash(own, ask === "value" && own > 1 ? 3 : 1)) return own;
  const far = (u: number) => Math.abs(Math.log(u / own));
  return (
    sizes
      .filter((u) => u !== own)
      .sort((a, b) => far(a) - far(b))
      .find((u) => !clash(u, 8)) ?? own
  );
}

const adding = (values: number[]) =>
  values.slice(1).map((v, i) => {
    const before = values.slice(0, i + 1).reduce((a, b) => a + b, 0);
    return `${f(before)} + ${f(v)} = ${f(before + v)}`;
  });
const written = (texts: string[]): Scene => lines(...texts.map((t) => [tok(t)]));

/** Every way that is the same for one colour of bars. */
function onBars(
  s: Setting,
  rows: Row[],
  order: Row[],
  unit: number,
  ask: Ask,
  graph: Scene,
): { steps: Step[]; another: Step[] } | null {
  const w = words2(s).graph;
  const mine = Number(s.own.answer);
  const [a, b] = rows;
  const [x, y] = [a.k * unit, b.k * unit];
  if (ask === "value") {
    const up = climb(s, 0, a.k, unit);
    if (!up) return null;
    return {
      steps: [
        say(w.find(a.label), graph),
        say(w.side(f(unit)), graph),
        say(w.across(f(x)), graph),
        say(w.soMany(a.label, f(x)), graph),
        yours(w.yoursRead),
      ],
      another: [
        say(w.side(f(unit)), graph),
        say(w.climb(a.label, counted(a.k, unit)), up),
        say(w.top(f(x)), graph),
        yours(w.yoursClimb),
      ],
    };
  }
  if (ask === "difference") {
    const up = climb(s, b.k, a.k, unit);
    if (!up) return null;
    const read = say(w.both(a.label, f(x), b.label, f(y)), graph);
    return {
      steps: [
        read,
        say(w.extra(a.label), graph),
        say(
          w.gap(
            upTo(b.k + 1, a.k)
              .map((i) => f(i * unit))
              .join(", "),
            f(x - y),
          ),
          up,
        ),
        yours(w.yoursGap),
      ],
      another: [
        read,
        say(w.same(f(y)), bar(x, y)),
        say(w.minus(`${f(x)} − ${f(y)} = ${f(x - y)}`), bar(x, y)),
        yours(w.yoursMinus),
      ],
    };
  }
  const values = order.map((r) => r.k * unit);
  const k = order.reduce((n, r) => n + r.k, 0);
  const sums = adding(values);
  if (sums.some((t) => numbersIn(t).includes(mine)) || k === mine) return null;
  return {
    steps: [
      say(w.all(order.map((r) => `${r.label} ${f(r.k * unit)}`).join(", ")), graph),
      say(w.add(sums.join(", ")), written(sums)),
      yours(w.yoursAll),
    ],
    another: [
      say(w.lines(plus(order.map((r) => r.k)), f(k)), graph),
      say(
        w.eachLine(f(unit), `${f(k)} × ${f(unit)} = ${f(k * unit)}`),
        written([`${f(k)} × ${f(unit)} = ${f(k * unit)}`]),
      ),
      yours(w.yoursLines),
    ],
  };
}

export function howToBarGraph(s: Setting): HowTo | null {
  const ask = readAsk(s);
  if (!ask) return null;
  const w = words2(s).graph;
  const q = s.m.mq;
  const unit = sizeFor(
    stepOf(biggest(s.params, 10)),
    ask,
    Number(s.own.answer),
    [2, 5, 10, 20, 100],
  );
  for (let i = 0; i < 40; i++) {
    const rows = makeRows(s, unit, ask, ask === "total" ? 5 : 8);
    if (!rows) return null;
    const order = shuffle(s.rng, rows);
    const graph: Scene = {
      kind: "visual",
      visual: {
        kind: "barGraph",
        bars: order.map((r) => ({ label: r.label, value: r.k * unit })),
        step: unit,
      },
    };
    const made = onBars(s, rows, order, unit, ask, graph);
    if (!made) continue;
    const [a, b] = rows;
    const answer =
      ask === "value" ? a.k : ask === "difference" ? a.k - b.k : rows.reduce((n, r) => n + r.k, 0);
    const text =
      ask === "value"
        ? q.graphValue(a.label)
        : ask === "difference"
          ? q.graphDifference(a.label, b.label)
          : q.graphTotal;
    return { prompt: `${w.other} ${q.favouriteFruit}\n${text}`, answer: f(answer * unit), ...made };
  }
  return null;
}

export function howToPictograph(s: Setting): HowTo | null {
  const ask = readAsk(s);
  const [ownPer] = numbersIn(s.own.prompt.split("\n")[0]);
  if (!ask || !ownPer) return null;
  const w = words2(s).graph;
  const q = s.m.mq;
  const mine = Number(s.own.answer);
  const per = ownPer === 1 ? 1 : sizeFor(ownPer, ask, mine, [2, 5, 10]);
  const thing = pick(s.rng, ["apple", "star", "ball", "flower"] as const);
  const key = say(per === 1 ? w.key1 : w.key(f(per)));
  for (let i = 0; i < 40; i++) {
    const rows = makeRows(s, per, ask, ask === "total" ? 4 : 7);
    if (!rows) return null;
    const order = shuffle(s.rng, rows);
    const picture = (some: Row[]): Scene => ({
      kind: "visual",
      visual: {
        kind: "pictograph",
        rows: some.map((r) => ({ label: r.label, count: r.k * per })),
        per,
        thing,
      },
    });
    const graph = picture(order);
    const keyed: Step = { ...key, scene: graph };
    const [a, b] = rows;
    const [x, y] = [a.k * per, b.k * per];
    // One picture for one child: the first step says so, in words.
    const key1 = per === 1 ? "" : ` ${q.pictoKey(q.thingEmoji[thing], f(per))}`;
    const head = `${w.other} ${q.favouriteFruit}${key1}`;
    if (ask === "value") {
      const up = per === 1 ? graph : climb(s, 0, a.k, per);
      if (!up) continue;
      const stars: Scene = {
        kind: "visual",
        visual: { kind: "objects", count: a.k, thing: "star" },
      };
      return {
        prompt: `${head}\n${q.graphValue(a.label)}`,
        answer: f(x),
        steps: [
          keyed,
          say(w.row(a.label, f(a.k)), picture([a])),
          ...(per === 1 ? [] : [say(w.countIn(f(per), counted(a.k, per)), up)]),
          say(w.soMany(a.label, f(x)), graph),
          yours(w.yoursRow),
        ],
        another:
          per === 1
            ? [
                say(w.dots(a.label), stars),
                say(
                  a.k < 5 ? w.fewFive(f(a.k)) : a.k === 5 ? w.fullFive : w.five(f(a.k - 5), f(a.k)),
                  stars,
                ),
                say(w.soMany(a.label, f(x)), graph),
                yours(w.yoursDots),
              ]
            : [
                say(w.row(a.label, f(a.k)), picture([a])),
                say(w.timesKey(`${f(a.k)} × ${f(per)} = ${f(x)}`), picture([a])),
                say(w.checkRow(a.label, f(x), b.label, f(y)), picture([a, b])),
                yours(w.yoursKey),
              ],
      };
    }
    if (ask === "difference") {
      const extra = a.k - b.k;
      const two = picture([a, b]);
      return {
        prompt: `${head}\n${q.graphDifference(a.label, b.label)}`,
        answer: f(x - y),
        steps: [
          say(w.pair(a.label, b.label), two),
          say(w.noPartner(f(extra), a.label), two),
          say(per === 1 ? w.worth1(f(extra)) : w.worth(f(per), counted(extra, per), f(x - y)), two),
          yours(w.yoursPair),
        ],
        another: [
          keyed,
          say(w.rows(a.label, f(x), b.label, f(y)), graph),
          say(w.same(f(y)), bar(x, y)),
          say(w.minus(`${f(x)} − ${f(y)} = ${f(x - y)}`), bar(x, y)),
          yours(w.yoursMinus),
        ],
      };
    }
    const ks = order.map((r) => r.k);
    const k = ks.reduce((n, v) => n + v, 0);
    const sums = adding(order.map((r) => r.k * per));
    if (k === mine || sums.some((t) => numbersIn(t).includes(mine))) continue;
    return {
      prompt: `${head}\n${q.graphTotal}`,
      answer: f(k * per),
      steps: [
        keyed,
        say(w.everyRow(order.map((r) => `${r.label} ${f(r.k * per)}`).join(", ")), graph),
        say(w.add(sums.join(", ")), written(sums)),
        yours(w.yoursRows),
      ],
      another: [
        say(w.allPictures(`${plus(ks)} = ${f(k)}`), graph),
        say(
          w.timesKey(`${f(k)} × ${f(per)} = ${f(k * per)}`),
          written([`${f(k)} × ${f(per)} = ${f(k * per)}`]),
        ),
        yours(w.yoursPictures),
      ],
    };
  }
  return null;
}

/** Two bars for every fruit: which colour first, then read as before. */
export function howToDoubleBarGraph(s: Setting): HowTo | null {
  const q = s.m.mq;
  const w = words2(s).graph;
  const text = s.own.prompt.split("\n").at(-1)!;
  const groups = q.doubleBarGroups;
  const ask: Ask | null = groups.some((g) => text === q.doubleBarTotal(g))
    ? "total"
    : q.fruits.some((x) => text === q.doubleBarBetween(x))
      ? "difference"
      : groups.some((g) => q.fruits.some((x) => text === q.doubleBarValue(g, x)))
        ? "value"
        : null;
  if (!ask) return null;
  const unit = sizeFor(
    stepOf(biggest(s.params, 10)),
    ask,
    Number(s.own.answer),
    [2, 5, 10, 20, 100],
  );
  const mine = Number(s.own.answer);
  for (let i = 0; i < 40; i++) {
    const rows = makeRows(s, unit, ask, ask === "total" ? 5 : 8);
    if (!rows) return null;
    const order = shuffle(s.rng, rows);
    const g = randomInt(s.rng, 0, 1);
    // The other grade: another height, never the child's answer.
    const other = order.map((r) => {
      const free = upTo(1, 8).filter((k) => k !== r.k && k * unit !== mine);
      return ask === "difference" && r === rows[0] ? rows[1].k : pick(s.rng, free);
    });
    const graph: Scene = {
      kind: "visual",
      visual: {
        kind: "barGraph",
        bars: order.map((r, j) => ({
          label: r.label,
          value: (g === 0 ? r.k : other[j]) * unit,
          value2: (g === 0 ? other[j] : r.k) * unit,
        })),
        step: unit,
        legend: [groups[0], groups[1]],
      },
    };
    const blue = g === 0;
    const key = say(w.colours(groups[0], groups[1]), graph);
    const [a] = rows;
    if (ask === "difference") {
      const [x, y] = [a.k * unit, rows[1].k * unit];
      const up = climb(s, rows[1].k, a.k, unit);
      if (!up) continue;
      const read = say(
        blue
          ? w.twoBars(groups[0], f(x), groups[1], f(y))
          : w.twoBars(groups[0], f(y), groups[1], f(x)),
        graph,
      );
      return {
        prompt: `${w.other} ${q.favouriteFruitTwoGrades}\n${q.doubleBarBetween(a.label)}`,
        answer: f(x - y),
        steps: [
          say(w.findTwo(a.label), graph),
          read,
          say(
            w.gap(
              upTo(rows[1].k + 1, a.k)
                .map((n) => f(n * unit))
                .join(", "),
              f(x - y),
            ),
            up,
          ),
          yours(w.yoursGap),
        ],
        another: [
          read,
          say(w.same(f(y)), bar(x, y)),
          say(w.minus(`${f(x)} − ${f(y)} = ${f(x - y)}`), bar(x, y)),
          yours(w.yoursMinus),
        ],
      };
    }
    const made = onBars(s, rows, order, unit, ask, graph);
    if (!made) continue;
    const group = groups[g];
    if (ask === "total")
      return {
        prompt: `${w.other} ${q.favouriteFruitTwoGrades}\n${q.doubleBarTotal(group)}`,
        answer: f(rows.reduce((n, r) => n + r.k, 0) * unit),
        steps: [
          key,
          say(
            w.onlyColour(group, blue, order.map((r) => `${r.label} ${f(r.k * unit)}`).join(", ")),
            graph,
          ),
          ...made.steps.slice(1, -1),
          yours(w.yoursColours),
        ],
        another: [key, ...made.another.slice(0, -1), yours(w.yoursColours)],
      };
    const which = say(w.colour(group, a.label, blue), graph);
    return {
      prompt: `${w.other} ${q.favouriteFruitTwoGrades}\n${q.doubleBarValue(group, a.label)}`,
      answer: f(a.k * unit),
      steps: [key, which, ...made.steps.slice(1, 3), yours(w.yoursColour)],
      another: [which, ...made.another],
    };
  }
  return null;
}
