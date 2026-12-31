/**
 * Geography: the child reads a drawn map by doing it (DRAFT). Three lessons:
 * - "grid": from a place to its block and back; why a letter alone is not enough;
 * - "compass": walk over the map, look back, and see that a direction belongs to where you stand;
 * - "scale": count the centimetres of a line, each one so many kilometres.
 * The second way of each is another kind of work: walking to a block with arrows; making a compass;
 * a strip of paper on the line scale, without a sum.
 *
 * The towns are made up. Blocks, directions, ways back and distances are worked out in town.ts and
 * scale.ts.
 */
import { formatNumber } from "../numbers";
import { cmOf, realOf, type ScaleScene } from "./scale";
import {
  at,
  blockOf,
  BLOCKS,
  COLS,
  DIRS,
  direction,
  LETTERS,
  line,
  next,
  NUMBERS,
  opposite,
  ROWS,
  TOWNS,
  type Dir,
  type Place,
  type PlaceKey,
  type TownScene,
} from "./town";
import type { Lang, Option, Spot, SubjectLesson } from "./types";
import { AF } from "./words-af";
import { EN } from "./words-en";

const wordsFor = (lang: Lang) => (lang === "af" ? AF : EN);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const KEYS = Object.keys(TOWNS[0]) as PlaceKey[];
/** Four things with the right one in a chosen place: never "always the first one". */
const place = <T>(right: T, others: T[], turn: number): { list: T[]; right: number } => {
  const spot = turn % (others.length + 1);
  return { list: [...others.slice(0, spot), right, ...others.slice(spot)], right: spot };
};

function town(lang: Lang, n: number) {
  const w = wordsFor(lang);
  const layout = TOWNS[n % TOWNS.length];
  const places: Place[] = KEYS.map((key) => ({
    key,
    block: layout[key],
    name: w.place[key],
  }));
  return { layout, places };
}

export type TownOptions = {
  /** Which of the towns the lesson starts in; the child's own turn uses the next one. */
  town: number;
  /** With the directions halfway (Grade 5 and up). */
  eight?: true;
  /** The question asks which direction is opposite another one. */
  opposite?: true;
  /** Without the second way, where that would be the child's question itself. */
  noAnother?: true;
};

export function gridLesson(lang: Lang, o: TownOptions): SubjectLesson {
  const w = wordsFor(lang);
  const t = w.grid;
  const the = (k: PlaceKey) => w.the(w.place[k]);
  const [here, new_] = [town(lang, o.town), town(lang, o.town + 1)];
  const map = (extra: Partial<TownScene> = {}, x = here): TownScene => ({
    kind: "town",
    places: x.places,
    refs: true,
    ...extra,
  });
  const first = here.layout.shop;
  const [col, row] = [first[0], first.slice(1)];
  const back = here.layout.farm;
  const [bCol, bRow] = [back[0], back.slice(1)];
  const own = new_.layout.dam;
  const { c, r } = at(own);
  const otherRow = blockOf(c, r === 0 ? 1 : r - 1);
  const otherCol = blockOf(c === 0 ? 1 : c - 1, r);
  const write = place<Option>(
    { text: own, reply: "" },
    [
      { text: `${own.slice(1)}${own[0]}`, reply: t.swapped(own[0]) },
      { text: otherRow, reply: t.otherRow(own[0]) },
      { text: otherCol, reply: t.otherCol(own.slice(1)) },
    ],
    o.town + 2,
  );
  const count = place<Option>(
    { text: String(ROWS), reply: "" },
    [
      { text: "1", reply: t.one(col) },
      { text: String(COLS), reply: t.across(col) },
      { text: String(COLS * ROWS), reply: t.all(col) },
    ],
    o.town + 1,
  );
  const goal = [here.layout.clinic, here.layout.farm].find((b) => at(b).c > 0 && at(b).r > 0)!;
  const g = at(goal);
  // One step to the right of the goal, for the last question of the second way.
  const from = g.c === COLS - 1 ? blockOf(g.c - 1, g.r) : goal;
  const f = at(from);
  const to = next(from, "E")!;
  const step = place<Option>(
    { text: to, reply: "" },
    [
      { text: blockOf(f.c, f.r === ROWS - 1 ? f.r - 1 : f.r + 1), reply: t.stepNoRow },
      { text: from, reply: t.stepNoSame },
    ],
    o.town,
  );
  return {
    kind: "grid",
    prompt: t.prompt(the("shop")),
    answers: [first, back, own, goal, to],
    steps: [
      {
        ask: t.findCol(the("shop")),
        scene: map(),
        do: {
          kind: "spots",
          right: col,
          spots: LETTERS.map((l) => ({
            id: l,
            label: t.column(l),
            reply: t.colNo(l, the("shop")),
          })),
        },
        say: t.colYes(col, cap(the("shop"))),
        after: map({ col }),
      },
      {
        ask: t.howMany(col),
        scene: map({ col }),
        do: { kind: "pick", options: count.list, right: count.right },
        say: t.manyWhy(String(ROWS)),
        after: map({ col }),
      },
      {
        ask: t.findRow(the("shop")),
        scene: map({ col }),
        do: {
          kind: "spots",
          right: row,
          spots: NUMBERS.map((n) => ({ id: n, label: t.row(n), reply: t.rowNo(n, the("shop")) })),
        },
        say: t.rowYes(col, row, first),
        after: map({ col, row, block: first }),
      },
      {
        ask: t.tapBlock(back),
        scene: map(),
        do: {
          kind: "spots",
          right: back,
          spots: BLOCKS.map((b) => ({
            id: b,
            label: t.block(b),
            reply:
              b[0] === bCol
                ? t.wrongRow(b, bCol, bRow)
                : b.slice(1) === bRow
                  ? t.wrongCol(b, bCol, bRow)
                  : t.wrongBoth(b, bCol),
          })),
        },
        say: t.blockYes(back, cap(the("farm"))),
        after: map({ col: bCol, row: bRow, block: back }),
      },
      {
        ask: t.write(the("dam")),
        scene: map({}, new_),
        do: { kind: "pick", options: write.list, right: write.right },
        say: t.writeYes(own),
        after: map({ col: own[0], row: own.slice(1), block: own }, new_),
        alone: true,
      },
      { ask: t.yours },
    ],
    ...(!o.noAnother && {
      another: [
        {
          ask: t.walk(goal),
          scene: map({ walker: "A1", trail: ["A1"] }),
          do: {
            kind: "walk" as const,
            goal,
            buttons: (["N", "W", "E", "S"] as const).map((dir) => ({
              dir,
              letter: { N: "↑", E: "→", S: "↓", W: "←" }[dir],
              label: t.arrows[dir],
            })),
            at: Object.fromEntries(
              BLOCKS.map((b) => [
                b,
                b[0] === goal[0] ? t.walkRow(b, goal.slice(1)) : t.walkCol(b, goal[0]),
              ]),
            ),
            edge: t.edge,
          },
          say: t.walkYes(goal, String(g.c), String(g.r)),
          after: map({
            walker: goal,
            trail: [...line("A1", blockOf(g.c, 0)), ...line(blockOf(g.c, 0), goal).slice(1)],
            block: goal,
          }),
        },
        {
          ask: t.step(from),
          scene: map({ walker: from, block: from }),
          do: { kind: "pick" as const, options: step.list, right: step.right },
          say: t.stepYes,
          after: map({ walker: to, trail: [from, to], block: to }),
        },
        { ask: t.yours },
      ],
    }),
  };
}

export function compassLesson(lang: Lang, o: TownOptions): SubjectLesson {
  const w = wordsFor(lang);
  const t = w.compass;
  const the = (k: PlaceKey) => w.the(w.place[k]);
  const [here, new_] = [town(lang, o.town), town(lang, o.town + 1)];
  const letters = w.letters;
  const compass = { N: letters.N, E: letters.E, S: letters.S, W: letters.W };
  const map = (extra: Partial<TownScene> = {}, x = here): TownScene => ({
    kind: "town",
    places: x.places,
    compass,
    ...(o.eight && { eight: true as const }),
    ...extra,
  });
  const a = here.layout;
  const there = direction(a.school, a.dam)!;
  const home = opposite(there);
  const path = line(a.school, a.dam);
  // Stand at one place and find another: north or south; with eight directions, halfway.
  const [stand, find]: [PlaceKey, PlaceKey] = o.eight ? ["shop", "church"] : ["clinic", "farm"];
  const way = direction(a[stand], a[find])!;
  // The child's own turn, on the next map, looking from the other place.
  const b = new_.layout;
  const own = direction(b[find], b[stand])!;
  const all: Dir[] = o.eight ? ["NE", "SE", "SW", "NW"] : ["N", "E", "S", "W"];
  const between = (d: Dir): [Dir, Dir] => (d[0] === "N" ? ["N", d[1] as Dir] : ["S", d[1] as Dir]);
  const dirs = (right: Dir, list: Dir[], reply: (d: Dir) => string) => ({
    kind: "pick" as const,
    right: list.indexOf(right),
    options: list.map((d) => ({ text: cap(w.dir[d]), reply: d === right ? "" : reply(d) })),
  });
  /** A compass to fill in: the places are named by number, so the label gives nothing away. */
  const rose = (placed: Dir[], lit?: Dir) => ({
    kind: "rose" as const,
    letters,
    placed,
    ...(o.eight && { eight: true as const }),
    ...(lit && { lit }),
  });
  const marks = (list: readonly Dir[], reply: string): Spot[] =>
    list.map((d, i) => ({ id: d, label: t.markAny(String(i + 1)), reply }));
  const main: Dir[] = ["N", "E", "S", "W"];
  /** Another place was tapped: where that one is, if it is on one of the lines of the compass. */
  const missed = (p: Place) => {
    const d = direction(a[stand], p.block);
    return d && (o.eight || main.includes(d))
      ? t.elsewhere(cap(w.the(p.name)), w.dir[d], the(stand))
      : t.notOnLine(cap(w.the(p.name)), the(stand));
  };
  /** The halfway directions the child puts in: not the one the church and the shop are about. */
  const half: Dir = way === "SE" || own === "SE" ? "SW" : "SE";
  return {
    kind: "compass",
    prompt: t.prompt,
    // What the child finds or is told: also the halfway direction of the church, and for a question
    // about opposites the way there, because the lesson says it with its opposite.
    answers: [
      w.dir[home],
      w.dir[own],
      ...(o.eight ? [w.dir[way], w.dir[half]] : []),
      ...(o.opposite ? [w.dir[there]] : []),
    ],
    steps: [
      {
        ask: t.walk(the("school"), the("dam")),
        scene: map({ walker: a.school, trail: [a.school] }),
        do: {
          kind: "walk",
          goal: a.dam,
          buttons: (["N", "W", "E", "S"] as const).map((dir) => ({
            dir,
            letter: letters[dir],
            label: cap(w.dir[dir]),
          })),
          at: Object.fromEntries(
            BLOCKS.map((x) => [x, path.includes(x) ? t.going(the("dam")) : t.left(the("dam"))]),
          ),
          edge: t.edge,
        },
        say: t.walkYes(the("dam"), w.dir[there], the("school")),
        after: map({ walker: a.dam, trail: path }),
      },
      {
        ask: t.back(the("dam"), the("school")),
        scene: map({ walker: a.dam, stand: a.dam }),
        do: dirs(home, ["N", "E", "S", "W"], (d) =>
          d === there ? t.backSame : t.backLook(the("school")),
        ),
        say: t.backYes(w.dir[there], w.dir[home]),
        after: map({ walker: a.school, trail: [...path].reverse() }),
      },
      {
        ask: t.tapPlace(the(stand), w.dir[way]),
        scene: map({ walker: a[stand], stand: a[stand] }),
        do: {
          kind: "spots",
          right: a[find],
          spots: here.places
            .filter((p) => p.key !== stand)
            .map((p) => ({
              id: p.block,
              label: cap(w.the(p.name)),
              reply: missed(p),
            })),
        },
        say: o.eight
          ? t.halfYes(the(find), cap(w.dir[way]), w.dir[between(way)[0]], w.dir[between(way)[1]])
          : t.placeYes(cap(the(find)), w.dir[way], the(stand)),
        after: map({ walker: a[stand], trail: line(a[stand], a[find]), block: a[find] }),
      },
      {
        ask: t.from(the(stand), the(find)),
        scene: map({ walker: b[find] }, new_),
        do: dirs(own, all, (d) =>
          d === opposite(own) ? t.fromBack(the(stand), the(find)) : t.fromNo(the(find)),
        ),
        say: t.fromYes(cap(the(stand)), w.dir[own], the(find)),
        after: map({ walker: b[find], trail: line(b[find], b[stand]), block: b[stand] }, new_),
        alone: true,
      },
      { ask: t.yours },
    ],
    ...(!o.noAnother && {
      another: [
        {
          ask: t.rose,
          scene: rose(["N"]),
          do: {
            kind: "trace" as const,
            spots: marks(
              main.filter((d) => d !== "N"),
              t.roseNo,
            ),
            frames: [
              { tap: "E", scene: rose(["N", "E"], "E"), say: t.roseE },
              { tap: "S", scene: rose(["N", "E", "S"], "S"), say: t.roseS },
              { tap: "W", scene: rose(main, "W"), say: t.roseW },
            ],
          },
        },
        ...(o.eight
          ? [
              {
                ask: t.half(cap(w.dir[half]), w.dir[between(half)[0]], w.dir[between(half)[1]]),
                scene: rose(main),
                do: {
                  kind: "spots" as const,
                  right: half as string,
                  spots: marks(
                    DIRS.filter((d) => d.length === 2),
                    t.halfNo(w.dir[between(half)[0]], w.dir[between(half)[1]]),
                  ),
                },
                say: t.halfDone(w.dir[half]),
                after: rose([...main, half], half),
              },
            ]
          : [
              {
                ask: t.across(w.dir[there]),
                scene: rose(main, there),
                do: dirs(home, ["N", "E", "S", "W"], () => t.acrossNo),
                say: t.acrossYes(w.dir[there], w.dir[home]),
                after: rose(main, home),
              },
            ]),
        { ask: t.yours },
      ],
    }),
  };
}

export type ScaleOptions = {
  /** Centimetres of the line; more than one stretch is a road with bends. */
  stretches: number[];
  per: number;
  /** For the way back: a distance of so many centimetres. */
  back: number;
  /** The child's own turn: another line on another map. */
  fresh: { cm: number; per: number };
  /** Grade 7: the scale is also written as "1 cm : 40 km", as in the stored questions. */
  ratio?: true;
};

export function scaleLesson(lang: Lang, o: ScaleOptions): SubjectLesson {
  const w = wordsFor(lang);
  const t = w.scale;
  const real = (n: number) => `${formatNumber(n)} km`;
  const road = o.stretches.length > 1;
  const cm = cmOf(o);
  const one = real(o.per);
  const base: ScaleScene = {
    kind: "scale",
    stretches: o.stretches,
    per: o.per,
    unit: "km",
    names: t.towns,
  };
  const pieces = (n: number, reply: string): Spot[] =>
    Array.from({ length: n }, (_, i) => ({
      id: String(i + 1),
      label: t.piece(String(i + 1)),
      reply,
    }));
  const far = o.back * o.per;
  const backWay = place<Option>(
    { text: `${o.back} cm`, reply: "" },
    [
      { text: `${o.back - 1} cm`, reply: t.backLess(String(o.back - 1), real(far - o.per)) },
      { text: `${formatNumber(far)} cm`, reply: t.backKm(one) },
      { text: `${o.back + 1} cm`, reply: t.backMore(String(o.back + 1), real(far + o.per)) },
    ],
    o.back,
  );
  const f = o.fresh;
  const freshOne = real(f.per);
  const freshReal = f.cm * f.per;
  const fresh = place<Option>(
    { text: real(freshReal), reply: "" },
    [
      { text: real(f.cm + f.per), reply: t.freshPlus(freshOne) },
      { text: real(freshReal - f.per), reply: t.freshCount(freshOne) },
      { text: freshOne, reply: t.freshCount(freshOne) },
    ],
    f.cm,
  );
  // For a road the new map has a road with a bend too; its length is found by counting the pieces.
  const line2: ScaleScene = { ...base, stretches: road ? [1, f.cm - 1] : [f.cm], per: f.per };
  const bar = cm + 1;
  return {
    kind: "scale",
    prompt: t.prompt(one),
    answers: [real(cm * o.per), `${o.back} cm`, real(freshReal)],
    steps: [
      {
        ask: road ? t.tapRoad : t.tap,
        scene: { ...base, counted: 0 },
        do: {
          kind: "trace",
          spots: pieces(cm, t.nextPiece),
          frames: Array.from({ length: cm }, (_, i) => ({
            tap: String(i + 1),
            scene: { ...base, counted: i + 1 },
            say: t.counted(String(i + 1), real((i + 1) * o.per)),
          })),
        },
        note: { always: t.note },
      },
      {
        ask: t.sum,
        scene: { ...base, counted: cm },
        do: {
          kind: "pick",
          right: 1,
          options: [
            { text: `${cm} + ${o.per}`, reply: t.plusNo(real(cm + o.per), real(2 * o.per)) },
            { text: `${cm} × ${o.per}`, reply: "" },
          ],
        },
        say: t.sumYes(String(cm), one),
        after: { ...base, counted: cm },
        ...(o.ratio && { note: { always: t.ratio(one) } }),
      },
      {
        ask: t.back(real(far)),
        scene: { ...base, stretches: [o.back], real: far },
        do: { kind: "pick", options: backWay.list, right: backWay.right },
        say: t.backYes(String(o.back), one, real(far)),
        after: { ...base, stretches: [o.back], counted: o.back },
      },
      {
        ask: t.fresh(freshOne),
        scene: { ...line2, ...(!road && { cm: true as const }) },
        do: { kind: "pick", options: fresh.list, right: fresh.right },
        say: t.freshYes(String(f.cm), freshOne, real(freshReal)),
        after: { ...line2, counted: f.cm },
        alone: true,
      },
      { ask: t.yours },
    ],
    another: [
      {
        ask: road ? t.stripRoad : t.strip,
        scene: { ...base, strip: { on: "map", marks: 0 } },
        do: {
          kind: "trace",
          spots: [
            { id: "A", label: t.towns[0], reply: t.stripNo },
            { id: "B", label: t.towns[1], reply: t.stripNo },
          ],
          frames: [
            { tap: "A", scene: { ...base, strip: { on: "map", marks: 1 } }, say: t.stripA },
            {
              tap: "B",
              scene: { ...base, strip: { on: "map", marks: 2 } },
              say: road ? t.stripBRoad : t.stripB,
            },
          ],
        },
      },
      {
        ask: t.read,
        scene: { ...base, strip: { on: "bar", marks: 2 }, bar },
        do: {
          kind: "spots",
          right: String(cm),
          spots: Array.from({ length: bar + 1 }, (_, i) => ({
            id: String(i),
            label: t.onScale(real(i * o.per)),
            reply: t.readNo,
          })),
        },
        say: t.readYes(real(realOf(base))),
        after: { ...base, strip: { on: "bar", marks: 2 }, bar, counted: cm },
      },
      { ask: t.yours },
    ],
  };
}
