/**
 * Draft lesson: read a table of tally marks (Grades 4 to 7): one row, the difference between two
 * rows, or all of them together. AI-written, AI-checked only.
 *
 * CAPS: "tally marks and tables for recording" (Intermediate Phase Mathematics, Data 5.1).
 */
import { randomInt, shuffle } from "../numbers";
import type { DoStep } from "./act";
import { W, count, drawn, open, ringBox, text, type P, type Part } from "./draw";
import { f, jumps, line, say, search, upTo, type HowTo, type Setting } from "./kit";
import { ask, show } from "./kit-3";
import { stepOn } from "./kit-6";
import { words7 } from "./kit-7";

type Row = { label: string; n: number };
type When = { from?: number; to?: number };
type Go = (text: string, lit: number, more?: Partial<DoStep>) => DoStep;

const fives = (n: number) => Math.floor(n / 5);
/** One bundle is 40 wide; mark `k` (from 0) stands at (x, y). `u` makes them smaller. */
const mark = (
  k: number,
  x: number,
  y: number,
  u = 1,
  when: When = {},
  ink: Part["ink"] = "line",
) => {
  const left = x + Math.floor(k / 5) * 48 * u;
  const i = k % 5;
  const pts: P[] =
    i === 4
      ? [
          [left - 3 * u, y + 13 * u],
          [left + 33 * u, y - 13 * u],
        ]
      : [
          [left + i * 10 * u, y - 15 * u],
          [left + i * 10 * u, y + 15 * u],
        ];
  return open(ink, pts, when);
};

export function howToTally(s: Setting): HowTo | null {
  const { mq } = s.m;
  const v = s.own.visual;
  if (v?.kind !== "tally") return null;
  const question = s.own.prompt.split("\n").at(-1)!;
  if (question === mq.graphTotal) return total(s, v.rows.length);
  const its = v.rows.filter((r) => question === mq.graphValue(r.label));
  if (its.length) return value(s, its[0].count, its[0].label);
  const labels = v.rows.map((r) => r.label);
  for (const a of labels)
    for (const b of labels)
      if (a !== b && question === mq.graphDifference(a, b)) {
        const n = (x: string) => v.rows.find((r) => r.label === x)!.count;
        return difference(s, n(a), n(b), [a, b]);
      }
  return null;
}

function value(s: Setting, own: number, ownLabel: string): HowTo | null {
  const { mq } = s.m;
  const w = words7(s).tally;
  const [from, to] = own < 5 ? [2, 4] : own < 10 ? [6, 9] : own <= 20 ? [10, 20] : [21, 38];
  const n = search(() => {
    const x = randomInt(s.rng, from, to);
    return x !== own && (own < 5 || x % 5 > 0 === own % 5 > 0 || own < 10) ? x : null;
  });
  if (n === null) return null;
  const label = shuffle(
    s.rng,
    mq.colours.filter((c) => c !== ownLabel),
  )[0];
  const b = fives(n);
  const loose = n % 5;
  /** At most four bundles next to each other. */
  const x0 = Math.max(30, W / 2 - (Math.min(4, Math.ceil(n / 5)) * 48) / 2 + 6);
  const place = (k: number): P => [x0 + (Math.floor(k / 5) % 4) * 48, 58 + Math.floor(k / 20) * 74];
  const one = (k: number, when: When = {}, ink: Part["ink"] = "line") =>
    mark(k % 5, place(k)[0], place(k)[1], 1, when, ink);
  const mid = (g: number): P => [place(g * 5)[0] + 15, place(g * 5)[1]];
  const h = n > 20 ? 186 : 112;
  const all = upTo(0, n - 1).map((k) => one(k));
  const alt = w.alt(`${label} ${f(n)}`);
  const title = text([W / 2, 16], label, 22);
  const looseAt = (k: number): P => [place(b * 5)[0] + k * 10, place(b * 5)[1]];

  const inFives = stepOn(
    drawn(
      h,
      alt,
      [
        title,
        ...all,
        ...(b > 0
          ? upTo(1, b).map((g) => count([mid(g - 1)[0], mid(g - 1)[1] + 32], g * 5, { from: g }))
          : []),
        ...(loose ? [count([looseAt(1.5)[0], looseAt(0)[1] + 32], n, { from: b + 1 })] : []),
      ],
      { taps: b > 0 ? upTo(0, b - 1).map(mid) : [] },
    ),
  );
  const fiveList =
    b > 0
      ? upTo(1, b)
          .map((g) => f(g * 5))
          .join(", ")
      : "";
  const common = { prompt: `${mq.favouriteColour}\n${mq.graphValue(label)}`, answer: f(n) };
  const missing = (Math.ceil(n / 5) * 5 - n) % 5;
  const full = n + missing;
  const gaps = stepOn(
    drawn(
      h,
      alt,
      [
        title,
        ...all,
        ...(missing ? upTo(n, full - 1).map((k, i) => one(k, { from: i + 1 }, "lit")) : []),
      ],
      {
        taps: missing
          ? upTo(n, full - 1).map((k): P => [place(k)[0] + Math.min(3, k % 5) * 10, place(k)[1]])
          : [],
      },
    ),
  );
  const byMissing = (): DoStep[] => [
    gaps(w.toFull, 0),
    gaps(w.missing(f(full), f(missing)), missing, { tap: w.tapMissing }),
    gaps(w.takeOff(`${f(full)} − ${f(missing)} = ${f(n)}`), missing, {
      ...ask(s.rng, w.askTake(f(full), f(missing)), f(n), [
        [f(full), w.notReal],
        [f(full + missing), w.offNotOn],
      ]),
    }),
    show(w.yoursMissing),
  ];
  if (n < 5) {
    const ones = stepOn(
      drawn(
        h,
        alt,
        [
          title,
          ...all,
          ...upTo(1, n).map((k) =>
            text([W / 2 + (k - (n + 1) / 2) * 34, 98], f(k), 22, { from: k, ink: "lit" }),
          ),
        ],
        { taps: upTo(0, n - 1).map(looseAt) },
      ),
    );
    return {
      ...common,
      steps: [
        ones(w.few, 0),
        ones(w.ones(upTo(1, n).map(f).join(", ")), n, { tap: w.tapOnes }),
        ones(w.so(f(n), label), n, ask(s.rng, w.askMarks, f(n), [["5", w.noLine]])),
        show(w.yoursFew),
      ],
      another: byMissing(),
    };
  }
  const steps: DoStep[] = [
    inFives(w.bundle, 0),
    inFives(w.fives(fiveList), b, { tap: w.tapFives }),
    loose
      ? inFives(w.so(f(n), label), b + 1, {
          before: inFives("", b).draw,
          ...ask(s.rng, w.askLoose(f(b * 5), f(loose)), f(n), [
            [f((b + loose) * 5), w.looseOnes],
            [f(b * 5), w.dontForget],
          ]),
        })
      : inFives(w.noLoose(f(n), label), b),
    show(w.yours),
  ];
  const tens = Math.floor(b / 2);
  if (tens === 0 || missing === 1) return { ...common, steps, another: byMissing() };
  const rest = n - tens * 10;
  const pairs = stepOn(
    drawn(
      h,
      alt,
      [
        title,
        ...all,
        ...upTo(1, tens).flatMap((t) => {
          const [x, y] = place((t - 1) * 10);
          return [
            ringBox(x - 9, y - 22, 98, 44, { from: t }),
            text([x + 39, y + 34], f(t * 10), 20, { from: t, ink: "lit" }),
          ];
        }),
      ],
      { taps: upTo(1, tens).map((t): P => [place((t - 1) * 10)[0] + 39, place((t - 1) * 10)[1]]) },
    ),
  );
  return {
    ...common,
    steps,
    another: [
      pairs(w.twoTens, 0),
      pairs(
        w.tens(
          upTo(1, tens)
            .map((t) => f(t * 10))
            .join(", "),
        ),
        tens,
        { tap: w.tapTens },
      ),
      ...(rest > 0
        ? [
            pairs(w.rest(f(rest), `${f(tens * 10)} + ${f(rest)} = ${f(n)}`), tens, {
              ...ask(s.rng, w.askRest(f(tens * 10)), f(n), [
                [f(tens * 10), w.forgotRest],
                rest > 5
                  ? [f(tens * 10 + 1 + (rest % 5)), w.bundleIsFive]
                  : rest === 5
                    ? [f(tens * 10 + 1), w.bundleIsFive]
                    : [f(tens * 10 + rest * 5), w.looseOnes],
              ]),
            }),
          ]
        : [
            pairs(w.so(f(n), label), tens, {
              ...ask(s.rng, w.askTens(f(tens)), f(n), [
                [f(tens * 5), w.twoBundles],
                [f(tens), w.twoBundles],
              ]),
            }),
          ]),
      show(w.yoursTens),
    ],
  };
}

/** Rows of tally marks; a tap on a row shows its number. */
function table(s: Setting, rows: Row[], more: Part[] = [], taps?: P[]): { go: Go; h: number } {
  const w = words7(s).tally;
  const tall = rows.length > 3 ? 34 : 46;
  const y = (r: number) => 22 + r * tall;
  const h = y(rows.length - 1) + 24;
  const u = Math.min(0.9, 212 / (Math.ceil(Math.max(...rows.map((r) => r.n)) / 5) * 48), tall / 36);
  return {
    h,
    go: stepOn(
      drawn(
        h,
        w.alt(rows.map((r) => `${r.label} ${f(r.n)}`).join(", ")),
        [
          ...rows.flatMap((r, i) => [
            text([40, y(i)], r.label, 17),
            ...upTo(0, r.n - 1).map((k) => mark(k, 88, y(i), u)),
            text([W - 16, y(i)], f(r.n), 22, { from: i + 1, ink: "good" as const }),
          ]),
          ...more,
        ],
        { taps: taps ?? rows.map((_, i): P => [120, y(i)]) },
      ),
    ),
  };
}

function difference(s: Setting, ownA: number, ownB: number, own: [string, string]): HowTo | null {
  const { mq } = s.m;
  const w = words7(s).tally;
  const top = Math.max(9, Math.min(40, ownA));
  const pair = search(() => {
    const [a, b] = [randomInt(s.rng, 6, top), randomInt(s.rng, 3, top)];
    const gap = a - b;
    return gap >= 3 && gap !== ownA - ownB && !(a === ownA && b === ownB) ? { a, b } : null;
  });
  if (!pair) return null;
  const { a, b } = pair;
  const [x, y] = shuffle(
    s.rng,
    mq.colours.filter((c) => !own.includes(c)),
  );
  const rows = shuffle(s.rng, [
    { label: x, n: a },
    { label: y, n: b },
  ]);
  const { go } = table(s, rows);
  const sum = `${f(a)} − ${f(b)} = ${f(a - b)}`;
  const ten = Math.ceil((b + 1) / 10) * 10;
  const stops = ten < a ? [b, ten, a] : [b, a];
  const parts = stops.slice(1).map((v, i) => v - stops[i]);
  const gap = ask(s.rng, w.askGap(f(b), f(a)), f(a - b), [
    [f(a), w.whereEnds],
    [f(b), w.whereStarts],
  ]);
  return {
    prompt: `${mq.favouriteColour}\n${mq.graphDifference(x, y)}`,
    answer: f(a - b),
    steps: [
      go(w.readRows, 0),
      go(rows.map((r) => `${r.label}: ${f(r.n)}`).join(". ") + ".", 2, { tap: w.tapRow }),
      {
        ...say(w.difference(sum), line(sum)),
        before: go("", 2).draw,
        ...ask(s.rng, w.askWhich(x, y), `${f(a)} − ${f(b)}`, [[`${f(a)} + ${f(b)}`, w.join]]),
      },
      show(w.yoursDifference),
    ],
    another: [
      say(w.jumpUp(f(b), f(a)), jumps(stops, 0, true)),
      ...(parts.length > 1
        ? [
            {
              ...say(
                w.jumped(`${parts.map(f).join(" + ")} = ${f(a - b)}`),
                jumps(stops, stops.length - 1, true),
              ),
              ...gap,
              before: jumps(stops, stops.length - 1, true),
            },
            say(w.difference(sum), line(sum)),
          ]
        : [{ ...say(w.difference(sum), jumps(stops, stops.length - 1, true)), ...gap }]),
      show(w.yoursJump),
    ],
  };
}

function total(s: Setting, rowsOwn: number): HowTo | null {
  const { mq } = s.m;
  const w = words7(s).tally;
  const v = s.own.visual;
  if (v?.kind !== "tally") return null;
  const most = Math.max(9, Math.min(22, ...v.rows.map((r) => r.count)));
  // The question is the same for every table: the example is about fruit.
  const labels = shuffle(s.rng, [...mq.fruits]).slice(0, rowsOwn);
  const counts = search(() => {
    const all = labels.map(() => randomInt(s.rng, 2, most));
    const loose = all.reduce((sum, n) => sum + (n % 5), 0);
    const bundles = all.reduce((sum, n) => sum + fives(n), 0);
    return loose > 1 && bundles > 1 && all.some((n) => n % 5 === 0 || n % 5 > 0) ? all : null;
  });
  if (!counts) return null;
  const rows = labels.map((label, i) => ({ label, n: counts[i] }));
  // The first row has a bundle and loose marks, so there is something to think about.
  const first = rows.findIndex((r) => r.n > 5 && r.n % 5 > 0);
  if (first < 0) return null;
  rows.unshift(...rows.splice(first, 1));
  const all = counts.reduce((a, b) => a + b, 0);
  const { go } = table(s, rows);
  const sum = `${rows.map((r) => f(r.n)).join(" + ")} = ${f(all)}`;
  const bundles = counts.reduce((a, n) => a + fives(n), 0);
  const loose = rows.map((r) => r.n % 5).filter((n) => n > 0);
  const looseAll = loose.reduce((a, b) => a + b, 0);
  const tall = rows.length > 3 ? 34 : 46;
  const h = 22 + (rows.length - 1) * tall + 24;
  const u = Math.min(0.9, 212 / (Math.ceil(Math.max(...counts) / 5) * 48), tall / 36);
  const y = (r: number) => 22 + r * tall;
  const kinds = stepOn(
    drawn(
      h,
      w.alt(rows.map((r) => `${r.label} ${f(r.n)}`).join(", ")),
      rows.flatMap((r, i): Part[] => {
        const b = fives(r.n);
        return [
          text([40, y(i)], r.label, 17),
          ...upTo(0, r.n - 1).map((k) => mark(k, 88, y(i), u, {}, "line")),
          ...(b > 0
            ? [ringBox(80, y(i) - tall / 2 + 1, b * 48 * u + 4, tall - 2, { from: 1, to: 1 })]
            : []),
          ...(r.n % 5
            ? [
                ringBox(
                  82 + b * 48 * u,
                  y(i) - tall / 2 + 1,
                  Math.max(30, (r.n % 5) * 10 * u + 12),
                  tall - 2,
                  { from: 2 },
                ),
              ]
            : []),
        ];
      }),
      {
        taps: [
          [120, h / 2],
          [120, h / 2],
        ],
      },
    ),
  );
  return {
    prompt: `${mq.favouriteFruit}\n${mq.graphTotal}`,
    answer: f(all),
    steps: [
      go(w.readRows, 0),
      // One row by a decision (a bundle is 5, not 1); then the rest.
      go(w.so(f(rows[0].n), rows[0].label.toLowerCase()), 1, {
        ...ask(
          s.rng,
          w.askRow(rows[0].label, f(fives(rows[0].n)), f(rows[0].n % 5)),
          f(rows[0].n),
          [
            [f(fives(rows[0].n) + (rows[0].n % 5)), w.bundleIsFive],
            [f(fives(rows[0].n) * 5 + 5), w.countLoose],
          ],
        ),
      }),
      go(rows.map((r) => `${r.label}: ${f(r.n)}`).join(". ") + ".", rows.length, {
        tap: w.tapRow,
      }),
      go(w.addRows(sum), rows.length),
      show(w.yoursTotal),
    ],
    another: [
      kinds(w.allFives, 0),
      kinds(w.bundles(f(bundles), `${f(bundles)} × 5 = ${f(bundles * 5)}`), 1, { tap: w.tapFives }),
      kinds(
        w.looseSum(loose.length > 1 ? `${loose.map(f).join(" + ")} = ${f(looseAll)}` : f(looseAll)),
        2,
        { tap: w.tapLoose },
      ),
      kinds(w.whole(`${f(bundles * 5)} + ${f(looseAll)} = ${f(all)}`), 2, {
        ...ask(s.rng, w.askLoose(f(bundles * 5), f(looseAll)), f(all), [
          [f((bundles + looseAll) * 5), w.looseOnes],
          [f(bundles * 5), w.dontForget],
        ]),
      }),
      show(w.yoursAll),
    ],
  };
}
