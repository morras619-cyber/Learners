/**
 * Draft lessons for ratio and rate (Grades 4 to 7). Pens and their price: first what one pen costs,
 * then a line with pens below and rand above, from the price we know. Sharing money in a ratio:
 * equal boxes, then dealing it out in rounds. AI-written, AI-checked only.
 *
 * CAPS: "Solving problems: comparing two quantities of the same kind (ratio) and of different kinds
 * (rate)" (Intermediate Phase Mathematics, Whole numbers 1.1; Senior Phase, Whole numbers 1.1).
 */
import { randomInt, shuffle } from "../numbers";
import { W, box, disc, drawn, open, poly, text, type P, type Part } from "./draw";
import { f, numbersIn, search, upTo, type HowTo, type Setting } from "./kit";
import { ask, askEither, show } from "./kit-3";
import { stepOn } from "./kit-6";
import { words10 } from "./kit-10";
import { under } from "./under";

type When = { from?: number; to?: number };
const R = (n: number) => `R${f(n)}`;

export function howToRatio(s: Setting): HowTo | null {
  const own = numbersIn(s.own.prompt);
  if (own.length !== 3) return null;
  const [a, b, c] = own;
  return s.own.prompt === s.m.mq.rate(f(a), f(b), f(c)) ? rate(s, own) : share(s);
}

// ---------- The price of a few pens ----------

/** A pen that stands on its point; (x, y) is its middle. */
const pen = (x: number, y: number, when: When = {}): Part[] => [
  box("a", x - 6, y - 26, 12, 40, when),
  poly(
    "b",
    [
      [x - 6, y + 14],
      [x + 6, y + 14],
      [x, y + 27],
    ],
    when,
  ),
];

function rate(s: Setting, [ownCount, ownCost, ownWant]: number[]): HowTo | null {
  const w = words10(s).ratio;
  const top = Math.min(25, Math.max(9, Math.round(ownCost / ownCount)));
  const found = search(() => {
    const [k, want, each] = [
      randomInt(s.rng, 2, 5),
      randomInt(s.rng, 2, 8),
      randomInt(s.rng, 3, top),
    ];
    // More pens stay more pens, and fewer stay fewer; one jump would say it all at once.
    return Math.abs(want - k) > 1 && want > k === ownWant > ownCount && each !== k
      ? { k, want, each }
      : null;
  });
  if (!found) return null;
  const { k, want, each } = found;
  const [cost, all, by] = [k * each, want * each, Math.abs(want - k)];
  const more = want > k;

  const x = (i: number, n: number) => W / 2 + (i - (n - 1) / 2) * 40;
  const [first, last] = [x(0, k) - 14, x(k - 1, k) + 14];
  const go = stepOn(
    drawn(
      178,
      w.altPens,
      [
        ...upTo(0, k - 1).flatMap((i) => [
          ...pen(x(i, k), 40, { to: 1 }),
          text([x(i, k), 84], R(each), 17, { from: 1, to: 1, ink: "good" }),
        ]),
        open(
          "line",
          [
            [first, 100],
            [first, 108],
            [last, 108],
            [last, 100],
          ],
          { to: 1 },
        ),
        text([W / 2, 130], R(cost), 24, { to: 1 }),
        ...upTo(0, want - 1).flatMap((i) => [
          ...pen(x(i, want), 60, { from: i + 2 }),
          text([x(i, want), 104], R(each), want > 6 && each > 9 ? 14 : 16, { from: i + 2 }),
        ]),
      ],
      { taps: [[W / 2, 40], ...upTo(0, want - 1).map((i): P => [x(i, want), 60])] },
    ),
  );
  const one = `${R(cost)} ÷ ${f(k)} = ${R(each)}`;
  const total = `${f(want)} × ${R(each)} = ${R(all)}`;

  // Pens below the line, rand above it.
  const most = Math.max(k, want);
  const at = (n: number) => 26 + (n * (W - 60)) / most;
  const line = 112;
  const stops = upTo(k, want).slice(1);
  const on = stepOn(
    drawn(
      172,
      w.altLine,
      [
        open("line", [
          [at(0), line],
          [at(most), line],
        ]),
        ...upTo(0, most).map((n) =>
          open("thin", [
            [at(n), line - 7],
            [at(n), line + 7],
          ]),
        ),
        text([at(k), line + 24], f(k), 21),
        text([at(want), line + 24], f(want), 21),
        text([W / 2, line + 48], w.pens, 15, { ink: "soft" }),
        disc("spot", [at(k), line], 7),
        text([at(k), line - 26], R(cost), 20),
        // Each jump is one pen.
        ...stops.flatMap((n, i) => {
          const [from, to] = [at(more ? n - 1 : n + 1), at(n)];
          const when = { from: i + 1 };
          return [
            {
              is: "path" as const,
              ink: "lit" as const,
              d: `M${from},${line - 44} Q${(from + to) / 2},${line - 84} ${to},${line - 44}`,
              ...when,
            },
            text([(from + to) / 2, line - 82], `${more ? "+" : "−"}${f(each)}`, 15, when),
          ];
        }),
        disc("spot", [at(want), line], 7, { from: by }),
        text([at(want), line - 26], R(all), 20, { from: by, ink: "good" }),
      ],
      { taps: stops.map((n): P => [at(n), line - 30]) },
    ),
  );
  const step = by * each;
  const jumped = `${f(by)} × ${R(each)} = ${R(step)}`;
  const landed = `${R(cost)} ${more ? "+" : "−"} ${R(step)} = ${R(all)}`;
  return {
    prompt: s.m.mq.rate(f(k), f(cost), f(want)),
    answer: f(all),
    steps: [
      go(w.together(f(k), R(cost)), 0),
      go(w.one(one), 1, {
        ...ask(s.rng, w.askOne, R(each), [
          [R(cost - k), w.pensOff(f(k), R(cost))],
          [R(cost * k), w.tooDear(f(k))],
        ]),
        before: go("", 0).draw,
      }),
      go(w.lay(f(want), R(each)), want + 1, { tap: w.tapPen }),
      under(
        go(w.all(total), want + 1, {
          ...ask(s.rng, w.askAll(f(want)), R(all), [
            [R(cost + want - k), w.addedPens(R(each))],
            [R(cost * want), w.notOne(R(cost), f(k))],
          ]),
          before: go("", want + 1).draw,
        }),
        total,
      ),
      show(w.yoursOne),
    ],
    another: [
      on(w.line, 0),
      under(
        on((more ? w.isMore : w.isLess)(f(want), f(k)), 0, {
          ...askEither(
            w.askMore(f(want), R(cost)),
            [w.more, w.less],
            more ? 0 : 1,
            w.lookLine(f(want), f(k)),
          ),
          before: on("", 0).draw,
        }),
        (more ? w.moreThan : w.lessThan)(R(cost)),
      ),
      under(
        on(w.extra(R(each), jumped), 0, {
          ...ask(s.rng, (more ? w.askExtra : w.askFewer)(f(by)), R(step), [
            [R(by), w.countNotRand(f(by))],
            [R(each), w.onlyOnePen],
          ]),
          before: on("", 0).draw,
        }),
        jumped,
      ),
      on(w.landed(landed), by, { tap: w.tapJump }),
      show(w.yoursLine),
    ],
  };
}

// ---------- Sharing in a ratio ----------

function share(s: Setting): HowTo | null {
  const w = words10(s).ratio;
  const { mq } = s.m;
  const ownNames = mq.names.filter((n) => s.own.prompt.includes(n));
  const [a, b] = shuffle(
    s.rng,
    mq.names.filter((n) => !ownNames.includes(n)),
  );
  const p = randomInt(s.rng, 2, 5);
  const [q] = shuffle(
    s.rng,
    upTo(1, 5).filter((n) => n !== p),
  );
  const unit = randomInt(s.rng, 5, 12);
  const parts = p + q;
  const total = unit * parts;
  // As many rand in a box as there are boxes: two things with one number.
  if (unit === parts) return null;

  const wide = 44;
  const left = 92;
  const cell = (i: number, row: number): P => [left + i * wide, 14 + row * 62];
  const row = (n: number, r: number, name: string): Part[] => [
    text([44, 14 + r * 62 + 22], name, 17),
    ...upTo(0, n - 1).flatMap((i) => {
      const [x, y] = cell(i, r);
      return [
        box(r ? "b" : "a", x, y, wide, 44, {}),
        text([x + wide / 2, y + 22], R(unit), 17, { from: 1 }),
      ];
    }),
  ];
  const go = stepOn(
    drawn(
      172,
      w.altBoxes(a, f(p), b, f(q)),
      [
        ...row(p, 0, a),
        ...row(q, 1, b),
        // The first person's boxes, one by one.
        ...upTo(0, p - 1).map((i) => box("lit", ...cell(i, 0), wide, 44, { from: i + 2 })),
        text([W / 2, 148], `${R(p * unit)} + ${R(q * unit)} = ${R(total)}`, 21, {
          from: p + 2,
          ink: "good",
        }),
      ],
      {
        taps: [[left, 36], ...upTo(0, p - 1).map((i): P => [cell(i, 0)[0] + wide / 2, 36])],
      },
    ),
  );

  // Rounds: a table with what each one has got so far, and what is gone.
  const col = [60, 172, 284];
  const line = (n: number, y: number, when: When): Part[] =>
    [n * p, n * q, n * parts].map((v, i) =>
      text([col[i], y], R(v), 20, { ...when, ...(i === 2 ? { ink: "soft" } : {}) }),
    );
  const ROUNDS = 3;
  const deal = stepOn(
    drawn(
      190,
      w.altRounds,
      [
        ...[a, b, w.gone].map((t, i) => text([col[i], 16], t, 17)),
        open("thin", [
          [8, 32],
          [W - 8, 32],
        ]),
        ...upTo(1, ROUNDS).flatMap((n) => line(n, 22 + n * 32, { from: n })),
        ...col.map((x) => text([x, 140], "…", 20, { from: ROUNDS + 1 })),
        ...line(unit, 171, { from: ROUNDS + 1 }),
        box("lit", col[0] - 34, 156, 68, 30, { from: ROUNDS + 2 }),
      ],
      { taps: upTo(1, ROUNDS + 1).map((n): P => [W / 2, 22 + n * 32]) },
    ),
  );
  const rounds = `${R(total)} ÷ ${R(parts)} = ${f(unit)}`;
  const mine = `${f(p)} × ${R(unit)} = ${R(p * unit)}`;
  const half: [string, string][] = total % 2 ? [] : [[R(total / 2), w.halves]];
  return {
    prompt: mq.shareRatio(f(total), a, b, `${p} : ${q}`),
    answer: f(p * unit),
    steps: [
      go(w.means(`${p} : ${q}`, f(p), a, f(q), b), 0),
      under(
        go(w.parts(`${f(p)} + ${f(q)} = ${f(parts)}`), 0, {
          ...ask(s.rng, w.askParts, f(parts), [
            [f(2), w.twoPeople],
            [f(Math.max(p, q)), w.onlyHis(p > q ? a : b)],
          ]),
          before: go("", 0).draw,
        }),
        `${f(p)} + ${f(q)} = ${f(parts)}`,
      ),
      go(w.each(`${R(total)} ÷ ${f(parts)} = ${R(unit)}`), 1, {
        ...ask(s.rng, w.askEach(R(total), f(parts)), R(unit), [
          [R(total - parts), w.takenOff(R(total), f(parts))],
          ...half,
        ]),
        before: go("", 0).draw,
      }),
      go(w.gets(a, f(p), mine), p + 1, { tap: w.tapBoxes(a) }),
      go(w.check(b, R(q * unit), R(total)), p + 2),
      show(w.yoursBoxes),
    ],
    another: [
      deal(w.deal, 0),
      deal(w.round(a, R(p), b, R(q)), 1, {
        ...ask(s.rng, w.askWho(R(p), `${p} : ${q}`), a, [[b, w.order(a)]]),
        before: deal("", 0).draw,
      }),
      deal(w.after(f(ROUNDS), R(ROUNDS * parts)), ROUNDS, { tap: w.tapRound }),
      deal(w.rounds(R(parts), rounds), ROUNDS + 1, {
        ...ask(s.rng, w.askRounds(R(total)), f(unit), [
          [f(unit - 1), w.moneyLeft(f(unit - 1), R((unit - 1) * parts))],
          [f(total - parts), w.oneRoundOff],
        ]),
        before: deal("", ROUNDS).draw,
      }),
      deal(w.fromRounds(a, `${f(unit)} × ${R(p)} = ${R(p * unit)}`), ROUNDS + 2),
      show(w.yoursRounds),
    ],
  };
}
