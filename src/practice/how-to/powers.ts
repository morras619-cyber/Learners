/** Draft lessons for Grade 7: squares, cubes and their roots. AI-written, AI-checked only. */
import { formatNumber as f, randomInt } from "../numbers";
import type { DoStep } from "./act";
import { box, count, drawn, path, poly, text, upToLit, type Part, type P } from "./draw";
import { search, upTo, type HowTo, type Setting, ownOr } from "./kit";
import { ask, show } from "./kit-3";
import { words5 } from "./kit-5";

export function howToPowers(s: Setting): HowTo | null {
  const { rng, own } = s;
  const p = own.prompt.replace(/[ \u00a0]/g, "");
  const cube = /³|∛/.test(p);
  const root = /√|∛/.test(p);
  if (!cube && !/²|√/.test(p)) return null;
  const given = Number(/\d+/.exec(p)?.[0]);
  const mine = root ? Math.round(cube ? Math.cbrt(given) : Math.sqrt(given)) : given;
  const ownN = () =>
    mine >= (root ? 3 : 2) && (!root || mine ** (cube ? 3 : 2) === given) ? mine : null;
  const begin = (x: number) => (s.exact ? Math.max(1, x - 3) : triesFrom(mine, x, cube ? 3 : 2));
  const n = ownOr(s, ownN, () => {
    const x = cube ? randomInt(rng, root ? 3 : 4, root ? 6 : 5) : randomInt(rng, 4, 8);
    // Numbers are tried one by one: never the child's own number on the way (triesFrom).
    if (x === mine || (root && x - triesFrom(mine, x, cube ? 3 : 2) < 1)) return null;
    // 3²: not 4², which begins with 3 × 3; nor 8² for 4², where two rows make 16.
    if (!cube && !root && mine < x && (mine === x - 1 || mine ** 2 % x === 0)) return null;
    return x;
  });
  if (!n) return null;
  if (cube) return root ? cubeRoot(s, n, begin(n)) : cubed(s, n);
  return root ? squareRoot(s, n, begin(n)) : squared(s, n);
}

/**
 * Where to begin when numbers are tried up to `n`: at 2, or just past the child's own answer. Also
 * past the number that gives it: 2 × 2 × 2 = 8 would say the answer of ∛512.
 */
function triesFrom(mine: number, n: number, k: 2 | 3) {
  const begin = mine < n ? Math.max(2, mine + 1) : 2;
  const gives = upTo(begin, n - 1).find((x) => x ** k === mine);
  return gives ? gives + 1 : begin;
}

/** What it is about, until the first line is there. */
const asked = (t: string, y: number) => text([170, y], t, 38, { to: 0 });

const times = (n: number, k: number) => Array(k).fill(f(n)).join(" × ");

/** A square that grows: every tap puts a row, a column and a corner round it. */
function growing(n: number, first: number, alt: string, sums: boolean) {
  const u = Math.min(24, 168 / n);
  const x = 150 - (n * u) / 2;
  const last = n - first;
  return drawn(
    n * u + 16,
    alt,
    [
      box("a", x, 8, first * u, first * u),
      ...upTo(1, last).map((k) => {
        const m = (first + k) * u;
        const b = (first + k - 1) * u;
        return poly(
          k % 2 ? "b" : "c",
          [
            [x + b, 8],
            [x + m, 8],
            [x + m, 8 + m],
            [x, 8 + m],
            [x, 8 + b],
            [x + b, 8 + b],
          ],
          { from: k },
        );
      }),
      path(
        "fine",
        upTo(1, n - 1)
          .map((i) => `M${x + i * u},8 v${first * u} M${x},${8 + i * u} h${first * u}`)
          .slice(0, first - 1)
          .join(" ") || `M${x},8 h0`,
      ),
      ...upTo(1, last).map((k) => {
        const m = first + k;
        const b = m - 1;
        const lines = upTo(1, b)
          .map((i) => `M${x + b * u},${8 + i * u} h${u} M${x + i * u},${8 + b * u} v${u}`)
          .join(" ");
        return path("fine", lines, { from: k });
      }),
      ...(sums ? upTo(0, last) : []).map((k) =>
        count([x + n * u + 34, 8 + (first + k - 0.5) * u], (first + k) ** 2, { from: k }),
      ),
    ],
    {
      taps: upTo(1, last).map((k): P => [x + (first + k - 0.5) * u, 8 + (first + k - 0.5) * u]),
    },
  );
}

function squared(s: Setting, n: number): HowTo {
  const w = words5(s).powers;
  const [N, NN] = [n, n * n].map(f);
  const u = Math.min(24, 168 / n);
  const x = 150 - (n * u) / 2;
  const rows = drawn(
    n * u + 16,
    w.altRows(N),
    [
      ...upTo(0, n - 1).flatMap((r) => [
        ...upTo(0, n - 1).map((c) =>
          box(r % 2 ? "b" : "a", x + c * u, 8 + r * u, u, u, { from: r ? r : 0 }),
        ),
        ...(r ? [count([x + n * u + 30, 8 + (r + 0.5) * u], (r + 1) * n, { from: r })] : []),
      ]),
    ],
    { taps: upTo(1, n - 1).map((r): P => [150, 8 + (r + 0.5) * u]) },
  );
  const m = n - 1;
  const grow = growing(n, m, w.altGrow(N), false);
  return {
    prompt: `${N}² = □`,
    answer: String(n * n),
    steps: [
      show(w.squareName(N), rows),
      show(
        w.squareMeans(times(n, 2)),
        rows,
        ask(s.rng, w.askSmall(N, "²"), times(n, 2), [
          [`${N} × 2`, w.notDouble(N, f(2 * n))],
          [`${N} + 2`, w.notPlus],
        ]),
      ),
      show(w.rows(N, `${times(n, 2)} = ${NN}`), upToLit(rows, n - 1), { tap: w.tapRows }),
      show(w.yoursSquare),
    ],
    another: [
      show(w.knownSquare(`${f(m)} × ${f(m)} = ${f(m * m)}`), grow),
      show(w.grow(f(m)), upToLit(grow, 1), { tap: w.tapGrow }),
      show(w.grown(`${f(m * m)} + ${f(m)} + ${f(m)} + 1 = ${NN}`, N), upToLit(grow, 1)),
      show(w.yoursGrow),
    ],
  };
}

/** 3 × 3 = 9, 4 × 4 = 16 ... tried one by one, with the last one found. */
function tries(alt: string, asks: string, from: number, n: number, k: 2 | 3) {
  const shown = upTo(from, n);
  const y = (i: number) => 22 + i * 36;
  return drawn(
    shown.length * 36 + 8,
    alt,
    [
      asked(asks, shown.length * 18),
      ...shown.map((x, i) =>
        text([170, y(i)], `${times(x, k)} = ${f(x ** k)}`, 26, {
          from: i + 1,
          ink: x === n ? "lit" : "word",
        }),
      ),
    ],
    { taps: shown.map((_, i): P => [170, y(i)]) },
  );
}

function squareRoot(s: Setting, n: number, begin: number): HowTo {
  const w = words5(s).powers;
  const [N, NN] = [n, n * n].map(f);
  const from = Math.max(begin, n - 3);
  const list = tries(w.altTries, `√${NN}`, from, n, 2);
  const first = begin > 2 ? begin : 1;
  const grow = growing(n, first, w.altLayers(N), true);
  return {
    prompt: `√${NN} = □`,
    answer: String(n),
    steps: [
      show(w.rootBack(NN), list),
      show(
        w.rootMeans(NN),
        list,
        ask(s.rng, w.askRoot(`√${NN}`), `□ × □ = ${NN}`, [
          [`□ + □ = ${NN}`, w.notHalf],
          [`${NN} × ${NN} = □`, w.alreadySquare(NN)],
        ]),
      ),
      show(w.tried(f(n - 1), f((n - 1) ** 2), N, NN), upToLit(list, n - from + 1), {
        tap: w.tapTry,
      }),
      show(w.found(`√${NN}`, N), upToLit(list, n - from + 1)),
      show(w.yoursRoot),
    ],
    another: [
      show(w.build(NN), grow),
      show(w.built(NN), upToLit(grow, n - first), { tap: w.tapLayer }),
      show(w.sideIs(N, `√${NN}`), upToLit(grow, n - first)),
      show(w.yoursBuild),
    ],
  };
}

/** One layer of n by n blocks, seen from above and to the side. */
function layer(n: number, y: number, ink: "a" | "b", from: number): Part[] {
  const [x, wide, deep, slant] = [70, 130, 40, 44];
  const line = (i: number) =>
    `M${x + (wide * i) / n},${y} l${slant},${-deep} M${x + (slant * i) / n},${y - (deep * i) / n} h${wide}`;
  return [
    poly(
      ink,
      [
        [x, y],
        [x + wide, y],
        [x + wide + slant, y - deep],
        [x + slant, y - deep],
      ],
      { from },
    ),
    path(
      "fine",
      upTo(1, n - 1)
        .map(line)
        .join(" "),
      { from },
    ),
  ];
}

function cubed(s: Setting, n: number): HowTo {
  const w = words5(s).powers;
  const [N, NN, NNN] = [n, n * n, n ** 3].map(f);
  const gap = 34;
  const top = 48;
  const at = (k: number) => top + (n - 1 - k) * gap;
  const layers = drawn(
    top + (n - 1) * gap + 12,
    w.altCube(N),
    upTo(0, n - 1).flatMap((k) => [
      ...layer(n, at(k), k % 2 ? "b" : "a", k),
      count([274, at(k) - 18], (k + 1) * n * n, { from: k }),
    ]),
    { taps: upTo(1, n - 1).map((k): P => [160, at(k) - 20]) },
  );
  // 10 × 10 is 100: that is not cut in tens and units.
  const ones = (n * n) % 10;
  const tens = ones ? n * n - ones : 0;
  const lines = [
    `${N} × ${N} = ${NN}`,
    ...(tens
      ? [`${f(tens)} × ${N} = ${f(tens * n)}`, `${f(ones)} × ${N} = ${f(ones * n)}`]
      : [`${NN} × ${N} = ${NNN}`]),
  ];
  const work = drawn(
    lines.length * 38 + 8,
    w.altWork,
    [
      asked(times(n, 3), lines.length * 19),
      ...lines.map((t, i) => text([170, 24 + i * 38], t, 26, { from: i + 1 })),
    ],
    { taps: lines.map((_, i): P => [170, 24 + i * 38]) },
  );
  return {
    prompt: `${N}³ = □`,
    answer: String(n ** 3),
    steps: [
      show(w.cubeName(N), layers),
      show(
        w.cubeMeans(times(n, 3)),
        layers,
        ask(s.rng, w.askSmall(N, "³"), times(n, 3), [
          [`${N} × 3`, w.notTriple(N, f(3 * n))],
          [times(n, 2), w.onlyLayer],
        ]),
      ),
      show(w.layers(N, NN, `${NN} × ${N} = ${NNN}`), upToLit(layers, n - 1), { tap: w.tapLayers }),
      show(w.yoursCube),
    ],
    another: [
      show(w.twoSteps(times(n, 3)), work),
      show(
        tens ? w.inSteps(NN, f(tens), f(ones)) : w.inStepsSmall(NN, N),
        upToLit(work, lines.length),
        { tap: w.tapLines },
      ),
      show(
        tens
          ? w.together(`${f(tens * n)} + ${f(ones * n)} = ${NNN}`, `${N}³`, NNN)
          : w.soIs(`${N}³`, NNN),
        upToLit(work, lines.length),
      ),
      show(w.yoursTwoSteps),
    ],
  };
}

function cubeRoot(s: Setting, n: number, from: number): HowTo {
  const w = words5(s).powers;
  const [N, NNN] = [n, n ** 3].map(f);
  const list = tries(w.altTries, `∛${NNN}`, from, n, 3);
  const parts = [`${NNN} ÷ ${N} = ${f(n * n)}`, `${f(n * n)} ÷ ${N} = ${N}`, `${N} ÷ ${N} = 1`];
  const split = drawn(
    126,
    w.altWork,
    [asked(NNN, 62), ...parts.map((t, i) => text([170, 24 + i * 38], t, 26, { from: i + 1 }))],
    { taps: parts.map((_, i): P => [170, 24 + i * 38]) },
  );
  const steps: DoStep[] = [
    show(w.cubeRootBack(NNN), list),
    show(
      w.cubeRootMeans(NNN),
      list,
      ask(s.rng, w.askRoot(`∛${NNN}`), `□ × □ × □ = ${NNN}`, [
        [`□ × □ = ${NNN}`, w.twoOnly],
        [`□ + □ + □ = ${NNN}`, w.notThird],
      ]),
    ),
    show(w.triedCubes(N, NNN), upToLit(list, n - from + 1), { tap: w.tapTry }),
    show(w.found(`∛${NNN}`, N), upToLit(list, n - from + 1)),
    show(w.yoursCubeRoot),
  ];
  return {
    prompt: `∛${NNN} = □`,
    answer: String(n),
    steps,
    another: [
      show(w.test(N, NNN), split),
      show(w.threeTimes(N), upToLit(split, 3), { tap: w.tapLines }),
      show(w.found(`∛${NNN}`, N), upToLit(split, 3)),
      show(w.yoursTest),
    ],
  };
}
