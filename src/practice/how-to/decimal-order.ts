/** Draft lesson: which decimal is bigger (Grades 6 and 7). AI-written, AI-checked only. */
import { formatNumber as f, randomInt } from "../numbers";
import type { DoStep } from "./act";
import { box, disc, drawn, open, text, upToLit, type Part, type P } from "./draw";
import { search, upTo, type HowTo, type Setting, ownOr } from "./kit";
import { ask, show } from "./kit-3";
import { words4 } from "./kit-4";
import { words5 } from "./kit-5";

const written = (whole: number, digits: string) => `${f(whole)},${digits}`;

export function howToDecimalCompare(s: Setting): HowTo | null {
  const { rng, own } = s;
  const w = words5(s).decimalOrder;
  const tails = (own.choices ?? []).map((c) => c.split(",")[1] ?? "");
  if (tails.length !== 2) return null;
  const firstOther = (a: string, b: string) =>
    [...a.padEnd(4, "0")].findIndex((c, i) => c !== b.padEnd(4, "0")[i]);
  const most = Math.max(2, ...tails.map((t) => t.length));
  const mine = firstOther(tails[0], tails[1]);
  const shortest = Math.min(...tails.map((t) => t.length));
  const ownWhole = Number((own.choices![0].split(",")[0] || "0").replace(/\D/g, ""));
  // 0,5 and 0,45: the shorter one is bigger. That is where children go wrong most.
  // But not always, or "shorter is bigger" is what a child learns: about as often the longer one.
  const shortWins = rng() < 0.5;
  const wholes = own.choices!.map((c) => c.split(",")[0]);
  const ownPair = () => {
    const [a, b] = tails;
    if (mine < 0 || !a || !b || wholes[0] !== wholes[1]) return null;
    return { a, b, at: mine, bigA: Number(`0.${a}`) > Number(`0.${b}`) };
  };
  const found = ownOr(s, ownPair, () => {
    const tail = (n: number) =>
      upTo(1, n)
        .map((i) => randomInt(rng, i === n ? 1 : 0, 9))
        .join("");
    const [la, lb] =
      tails[0].length === tails[1].length
        ? [most, most - (rng() < 0.5 ? 1 : 0)]
        : tails.map((t) => t.length);
    const [a, b] = [tail(la), tail(lb)];
    const at = firstOther(a, b);
    if (at < 0 || at !== Math.min(mine, most - 1)) return null;
    if (Math.abs(Number(a[at] ?? 0) - Number(b[at] ?? 0)) < 2) return null;
    const bigA = Number(`0.${a}`) > Number(`0.${b}`);
    // 2,4 and 2,43: the longer one is bigger, because the other stops before the place that counts.
    if (at >= Math.min(la, lb)) return mine >= shortest ? { a, b, at, bigA } : null;
    if (mine >= shortest) return null;
    return la !== lb && (la < lb === bigA) !== shortWins ? null : { a, b, at, bigA };
  });
  if (!found) return null;
  const { a, b, at, bigA } = found;
  const whole = s.exact ? ownWhole : ownWhole > 9 ? randomInt(rng, 12, 98) : randomInt(rng, 1, 9);
  const [A, B] = [written(whole, a), written(whole, b)];
  const [big, small] = bigA ? [a, b] : [b, a];
  const digit = (t: string) => t[at] ?? "0";
  const Big = written(whole, big);
  const places = Math.max(a.length, b.length);

  // Digits right under each other, with the comma in its own place.
  const cx = (p: number) => 128 + p * 46;
  const rowY = [66, 112];
  const heads = [w.names[0], ...w.names.slice(1, places + 1)];
  const digits = (t: string, y: number): Part[] => [
    ...[...String(whole)].reverse().map((c, i) => text([76 - i * 30, y], c, 32)),
    text([101, y], ",", 32),
    ...[...t.padEnd(places, "0")].map((c, i) =>
      text([cx(i), y], c, 32, i < t.length ? {} : { ink: "lit", from: 1 }),
    ),
  ];
  const short = a.length < b.length ? 0 : 1;
  const unequal = a.length !== b.length;
  const zeros = unequal ? 1 : 0;
  const table = drawn(
    142,
    w.altTable(A, B),
    [
      text([76, 20], w.heads[0], 18, { ink: "soft" }),
      ...(whole > 9 ? [text([46, 20], w.tens, 18, { ink: "soft" })] : []),
      ...upTo(1, places).map((p) => text([cx(p - 1), 20], w.heads[p], 18, { ink: "soft" })),
      box("glow", cx(at) - 21, 36, 42, 102, { from: zeros + 1 }),
      ...digits(a, rowY[0]),
      ...digits(b, rowY[1]),
    ],
    {
      taps: [...(unequal ? [[cx(places - 1), rowY[short]] as P] : []), [cx(at), 88]],
    },
  );
  // A place further to the right that also differs, and the last one that is still the same.
  const options: [string, string][] = [
    ...(at < places - 1 ? [[heads[at + 2], w.earlier] as [string, string]] : []),
    [heads[at], w.theSame(at ? a[at - 1] : f(whole))],
  ];
  const steps: DoStep[] = [
    show(w.under, table),
    ...(unequal
      ? [
          show(
            w.zeros(
              written(whole, [a, b][short]),
              written(whole, [a, b][short].padEnd(places, "0")),
            ),
            upToLit(table, 1),
            { tap: w.tapZero },
          ),
        ]
      : []),
    show(w.firstOther(heads[at + 1], digit(big), digit(small)), upToLit(table, zeros + 1), {
      ...ask(rng, w.ask, heads[at + 1], options),
      before: upToLit(table, zeros),
    }),
    show(
      at < places - 1 ? w.enough(w.one[at + 1], w.names[at + 2], Big) : w.lastPlace(Big),
      upToLit(table, zeros + 1),
    ),
    show(w.yours),
  ];

  // Zoom in between two marks: ten small steps of the first place that is different.
  const start = a.slice(0, at);
  const low = Number(start || "0");
  const end =
    at === 0
      ? f(whole + 1)
      : low + 1 === 10 ** at
        ? f(whole + 1)
        : written(whole, String(low + 1).padStart(at, "0"));
  const from = at === 0 ? f(whole) : written(whole, start);
  const px = (t: string) => 26 + 288 * Number(`0.${t.slice(at)}`);
  const y = 82;
  const spots = [a, b];
  const line = drawn(
    166,
    w.altLine(from, end),
    [
      open("line", [
        [20, y],
        [320, y],
      ]),
      ...upTo(0, 10).map((i) =>
        open(i % 10 ? "thin" : "line", [
          [26 + 28.8 * i, y - (i % 10 ? 7 : 13)],
          [26 + 28.8 * i, y + (i % 10 ? 7 : 13)],
        ]),
      ),
      text([30, y + 34], from, 20),
      text([310, y + 34], end, 20),
      ...spots.flatMap((t, i): Part[] => [
        disc("spot", [px(t), y], 9, { from: i + 1 }),
        text(
          [
            Math.max(40, Math.min(300, px(t))),
            i ? y + (px(t) < 100 || px(t) > 240 ? 62 : 34) : y - 34,
          ],
          [A, B][i],
          22,
          {
            ink: "lit",
            from: i + 1,
          },
        ),
      ]),
    ],
    { taps: spots.map((t): P => [px(t), y]) },
  );
  return {
    prompt: words4(s).compare.prompt(A, B),
    answer: Big,
    steps,
    another: [
      show(w.zoom(from, end, w.one[at + 1]), line),
      show(
        w.steps_(
          [Big, digit(big), big.length > at + 1],
          [written(whole, small), digit(small), small.length > at + 1],
        ),
        upToLit(line, 2),
        { tap: w.tapLine },
      ),
      show(w.right(Big), upToLit(line, 2)),
      show(w.yoursLine),
    ],
  };
}
