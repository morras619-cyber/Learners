/**
 * Bar graphs, double bar graphs and pictographs (Grades 1-7): one value, how many more, how many
 * altogether. First way: read the picture. Second way: count its lines or pictures another way.
 * CAPS Foundation Phase p. 40, 60 (one-to-one, "how many more"); Intermediate Phase p. 35-36, 62
 * (many-to-one keys, scales).
 *
 * The numbers on the side of the example's graph go up in the same steps as on the child's own
 * graph, so the child's answer can be one of them. It is never the height of a bar, and never said.
 */
import type { HowTo2Messages } from "@/i18n/how-to-2-en";
import { pick, randomInt, shuffle } from "../numbers";
import type { Scene } from "../tutor";
import type { Visual } from "../visuals";
import type { DoStep, Pic } from "./act";
import { biggest, f, lines, numbersIn, say, search, tok, upTo } from "./kit";
import type { HowTo, Setting } from "./kit";
import {
  bar,
  blocks,
  bothKnown,
  drawn,
  openJumps,
  plus,
  point,
  starRows,
  words2,
  yours,
} from "./kit-2";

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

type Graph = Extract<Visual, { kind: "barGraph" }>;
/**
 * The step on the side of the child's own graph. Only when the answer is exactly one step of 10 or
 * more would "every line is 100" say it: then another step.
 */
function stepLikeOwn(s: Setting): number {
  const seen = s.own.visual?.kind === "barGraph" ? s.own.visual.step : null;
  const own = seen ?? stepOf(biggest(s.params, 10));
  const mine = Number(s.own.answer);
  return mine === own && own >= 10 ? sizeFor(own, "value", mine, [2, 5, 10, 20, 100]) : own;
}
/** A piece of one bar on the graph itself, with `counted` of its lines counted. */
function piece(
  text: string,
  graph: Scene,
  a: { label: string; second: boolean; from: number; to: number },
  counted = 0,
  worth?: number,
  guide = false,
): DoStep {
  const visual = (graph as Extract<Scene, { kind: "visual" }>).visual as Graph;
  return drawn(say(text, graph), {
    kind: "graphPiece",
    graph: visual,
    bar: visual.bars.findIndex((b) => b.label === a.label),
    second: a.second,
    from: a.from,
    to: a.to,
    counted,
    ...(worth ? { worth } : {}),
    ...(guide ? { guide } : {}),
  });
}

type Bars = Extract<Pic, { kind: "graph" }>;
/** The graph, and what the step points at in it. */
const show = (text: string, graph: Scene, look: Omit<Bars, "kind" | "graph">): DoStep =>
  drawn(say(text, graph), {
    kind: "graph",
    graph: (graph as Extract<Scene, { kind: "visual" }>).visual as Graph,
    ...look,
  });
type Rows = Extract<Pic, { kind: "picto" }>;
const showRows = (text: string, graph: Scene, look: Omit<Rows, "kind" | "graph">): DoStep =>
  drawn(say(text, graph), {
    kind: "picto",
    graph: (graph as Extract<Scene, { kind: "visual" }>).visual as Rows["graph"],
    showKey: true,
    ...look,
  });

const adding = (values: number[]) =>
  values.slice(1).map((v, i) => {
    const before = values.slice(0, i + 1).reduce((a, b) => a + b, 0);
    return `${f(before)} + ${f(v)} = ${f(before + v)}`;
  });
const written = (texts: string[]): Scene => lines(...texts.map((t) => [tok(t)]));

/** "Count the lines: 6. Each line is 5. So 6 × 5 = 30 more." */
const gapWords = (w: HowTo2Messages["graph"], k: number, unit: number) =>
  unit === 1 ? w.gapOnes(f(k)) : w.gap(f(k), f(unit), `${f(k)} × ${f(unit)} = ${f(k * unit)}`);

/** Every way that is the same for one colour of bars. */
function onBars(
  s: Setting,
  rows: Row[],
  order: Row[],
  unit: number,
  ask: Ask,
  graph: Scene,
  second = false,
): { steps: DoStep[]; another: DoStep[] } | null {
  const w = words2(s).graph;
  const mine = Number(s.own.answer);
  const [a, b] = rows;
  const [x, y] = [a.k * unit, b.k * unit];
  const times = (k: number) => `${f(k)} × ${f(unit)} = ${f(k * unit)}`;
  const place = (r: Row) => ({ bar: order.indexOf(r), second });
  if (ask === "value") {
    const lit = [place(a)];
    const whole = { label: a.label, second, from: 0, to: a.k };
    // Counting in the numbers of the graph may not pass the child's own answer: then count lines.
    const passes = unit > 1 && upTo(1, a.k).some((i) => i * unit === mine);
    return {
      steps: [
        show(w.find(a.label), graph, { lit, askBar: true }),
        show(w.side(f(unit)), graph, { lit, side: 2 }),
        show(w.across(f(x)), graph, { lit, guides: true }),
        show(w.soMany(a.label, f(x)), graph, { lit, guides: true, tops: true }),
        yours(w.yoursRead),
      ],
      another: [
        show(w.side(f(unit)), graph, { side: 2 }),
        ...(passes
          ? [
              piece(w.climbLines(a.label, f(a.k)), graph, whole, a.k),
              piece(w.eachLine(f(unit), times(a.k)), graph, whole, a.k, undefined, true),
            ]
          : [
              piece(w.climb(a.label, counted(a.k, unit)), graph, whole, a.k, unit > 1 ? unit : 0),
              piece(w.top(f(x)), graph, whole, a.k, unit > 1 ? unit : 0, true),
            ]),
        yours(w.yoursClimb),
      ],
    };
  }
  if (ask === "difference") {
    const extra = { label: a.label, second, from: b.k, to: a.k };
    const read = show(w.both(a.label, f(x), b.label, f(y)), graph, {
      lit: [place(a), place(b)],
      guides: true,
    });
    return {
      steps: [
        read,
        piece(w.extra(a.label), graph, extra),
        piece(gapWords(w, a.k - b.k, unit), graph, extra, a.k - b.k),
        yours(w.yoursGap),
      ],
      another: [
        read,
        say(w.same(f(y)), bar(x, y)),
        bothKnown(say(w.minus(`${f(x)} − ${f(y)} = ${f(x - y)}`), bar(x, y))),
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
      show(w.all(order.map((r) => `${r.label} ${f(r.k * unit)}`).join(", ")), graph, {
        lit: order.map(place),
        tops: true,
      }),
      say(w.add(sums.join(", ")), written(sums)),
      yours(w.yoursAll),
    ],
    another: [
      show(w.lines(plus(order.map((r) => r.k)), f(k)), graph, {
        lit: order.map(place),
        boxes: true,
      }),
      // The boxes stay: they are what is multiplied.
      point(show(w.eachLine(f(unit), times(k)), graph, { lit: order.map(place), boxes: true }), {
        on: "all",
        text: times(k),
      }),
      yours(w.yoursLines),
    ],
  };
}

export function howToBarGraph(s: Setting): HowTo | null {
  const ask = readAsk(s);
  if (!ask) return null;
  const w = words2(s).graph;
  const q = s.m.mq;
  const unit = stepLikeOwn(s);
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
  const key = per === 1 ? w.key1 : w.key(f(per));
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
    const keyed = showRows(key, graph, { key: true });
    const [a, b] = rows;
    const [x, y] = [a.k * per, b.k * per];
    const [ra, rb] = [order.indexOf(a), order.indexOf(b)];
    // One picture for one child: the first step says so, in words.
    const key1 = per === 1 ? "" : ` ${q.pictoKey(q.thingEmoji[thing], f(per))}`;
    const head = `${w.other} ${q.favouriteFruit}${key1}`;
    if (ask === "value") {
      const up = per === 1 ? graph : climb(s, 0, a.k, per);
      if (!up) continue;
      return {
        prompt: `${head}\n${q.graphValue(a.label)}`,
        answer: f(x),
        steps: [
          keyed,
          showRows(w.row(a.label, f(a.k)), graph, { lit: [ra], under: "count" }),
          ...(per === 1 ? [] : [say(w.countIn(f(per), counted(a.k, per)), up)]),
          showRows(w.soMany(a.label, f(x)), graph, { lit: [ra], totals: "value" }),
          yours(w.yoursRow),
        ],
        another:
          per === 1
            ? [
                starRows(w.dots(a.label), a.k),
                a.k < 5
                  ? starRows(w.fewFive(f(a.k)), a.k, { on: "count" })
                  : a.k === 5
                    ? starRows(w.fullFive, a.k, { on: "all", text: f(5) })
                    : starRows(w.five(f(a.k - 5), f(a.k)), a.k, { on: "five" }),
                showRows(w.soMany(a.label, f(x)), graph, { lit: [ra], totals: "value" }),
                yours(w.yoursDots),
              ]
            : [
                showRows(w.row(a.label, f(a.k)), graph, { lit: [ra], under: "count" }),
                showRows(w.timesKey(`${f(a.k)} × ${f(per)} = ${f(x)}`), graph, {
                  lit: [ra],
                  under: "each",
                }),
                showRows(w.checkRow(a.label, f(x), b.label, f(y)), graph, {
                  lit: [ra, rb],
                  totals: "value",
                }),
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
          showRows(w.pair(a.label, b.label), two, {}),
          showRows(w.noPartner(f(extra), a.label), two, { lit: [0], from: b.k }),
          showRows(
            per === 1 ? w.worth1(f(extra)) : w.worth(f(per), counted(extra, per), f(x - y)),
            two,
            { lit: [0], from: b.k, under: per === 1 ? "count" : "worth" },
          ),
          yours(w.yoursPair),
        ],
        another: [
          keyed,
          showRows(w.rows(a.label, f(x), b.label, f(y)), graph, { lit: [ra, rb], totals: "value" }),
          say(w.same(f(y)), bar(x, y)),
          bothKnown(say(w.minus(`${f(x)} − ${f(y)} = ${f(x - y)}`), bar(x, y))),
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
        showRows(w.everyRow(order.map((r) => `${r.label} ${f(r.k * per)}`).join(", ")), graph, {
          totals: "value",
        }),
        say(w.add(sums.join(", ")), written(sums)),
        yours(w.yoursRows),
      ],
      another: [
        showRows(w.allPictures(`${plus(ks)} = ${f(k)}`), graph, { totals: "count" }),
        showRows(w.timesKey(`${f(k)} × ${f(per)} = ${f(k * per)}`), graph, { under: "each" }),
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
  const unit = stepLikeOwn(s);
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
    const key = show(w.colours(groups[0], groups[1]), graph, { key: true });
    const [a] = rows;
    if (ask === "difference") {
      const [x, y] = [a.k * unit, rows[1].k * unit];
      const extra = { label: a.label, second: !blue, from: rows[1].k, to: a.k };
      const lit = [false, true].map((second) => ({ bar: order.indexOf(a), second }));
      const read = show(
        blue
          ? w.twoBars(groups[0], f(x), groups[1], f(y))
          : w.twoBars(groups[0], f(y), groups[1], f(x)),
        graph,
        { lit, guides: true },
      );
      return {
        prompt: `${w.other} ${q.favouriteFruitTwoGrades}\n${q.doubleBarBetween(a.label)}`,
        answer: f(x - y),
        steps: [
          show(w.findTwo(a.label), graph, { lit }),
          read,
          piece(gapWords(w, a.k - rows[1].k, unit), graph, extra, a.k - rows[1].k),
          yours(w.yoursGap),
        ],
        another: [
          read,
          say(w.same(f(y)), bar(x, y)),
          bothKnown(say(w.minus(`${f(x)} − ${f(y)} = ${f(x - y)}`), bar(x, y))),
          yours(w.yoursMinus),
        ],
      };
    }
    const made = onBars(s, rows, order, unit, ask, graph, !blue);
    if (!made) continue;
    const group = groups[g];
    if (ask === "total")
      return {
        prompt: `${w.other} ${q.favouriteFruitTwoGrades}\n${q.doubleBarTotal(group)}`,
        answer: f(rows.reduce((n, r) => n + r.k, 0) * unit),
        steps: [
          key,
          show(
            w.onlyColour(group, blue, order.map((r) => `${r.label} ${f(r.k * unit)}`).join(", ")),
            graph,
            { lit: order.map((_, bar) => ({ bar, second: !blue })), tops: true },
          ),
          ...made.steps.slice(1, -1),
          yours(w.yoursColours),
        ],
        another: [key, ...made.another.slice(0, -1), yours(w.yoursColours)],
      };
    const which = show(w.colour(group, a.label, blue), graph, {
      lit: [{ bar: order.indexOf(a), second: !blue }],
    });
    return {
      prompt: `${w.other} ${q.favouriteFruitTwoGrades}\n${q.doubleBarValue(group, a.label)}`,
      answer: f(a.k * unit),
      steps: [key, which, ...made.steps.slice(1, 3), yours(w.yoursColour)],
      another: [which, ...made.another],
    };
  }
  return null;
}
