/**
 * Draft lessons: which part of a strip is coloured (Grades 2 to 4), and sharing so that everyone
 * gets a part of a whole (Grades 4 to 6). See index.ts: AI-written, AI-checked only.
 *
 * Grades 1 to 3 use names ("three quarters"), never symbols: CAPS Foundation Phase p. 9.
 */
import { formatNumber as f, pick, randomInt } from "../numbers";
import type { DoStep } from "./act";
import { drawn, slice, text, upToLit, type Part, type P } from "./draw";
import { numbersIn, search, upTo, type HowTo, type Setting } from "./kit";
import { ask, box, count, disc, show, words3 } from "./kit-3";

export function howToNameFraction(s: Setting): HowTo | null {
  const { rng, own, m } = s;
  const p = (s.params ?? {}) as { denominators?: number[]; words?: boolean };
  const known = (p.denominators ?? [2, 4]).filter((d) => d >= 2);
  // Halves alone can only be "one half": then thirds and quarters show the same idea.
  const list = known.some((d) => d > 2) ? known.filter((d) => d <= 12) : [3, 4];
  const w = words3(s).part;
  const nameOf = (n: number, d: number) => (p.words ? m.mq.fractionName(n, d) : `${n}/${d}`);
  const d = pick(rng, list);
  // Mostly more than one coloured part: then there is something to count.
  const n = randomInt(rng, d > 2 && rng() < 0.85 ? 2 : 1, d - 1);
  const answer = nameOf(n, d);
  if (answer === own.answer) return null;
  const wide = 300 / d;
  const cell = (i: number, ink: "a" | "pale", when = {}): Part =>
    box(ink, 20 + i * wide, 40, wide, 74, when);
  const at = (i: number): P => [20 + (i + 0.5) * wide, 77];
  const strip = upTo(0, d - 1).map((i) => cell(i, i < n ? "a" : "pale"));
  const all = drawn(
    160,
    w.alt(f(d)),
    [...strip, ...upTo(1, d).map((k) => count([at(k - 1)[0], 134], k, { from: k }))],
    { taps: upTo(0, d - 1).map(at) },
  );
  const some = drawn(
    160,
    w.altColoured(f(d), f(n)),
    [...strip, ...upTo(1, n).map((k) => count(at(k - 1), k, { from: k }))],
    { taps: upTo(0, n - 1).map(at) },
  );
  const named = drawn(
    160,
    w.altColoured(f(d), f(n)),
    [
      ...strip,
      ...upTo(1, n).map((k) =>
        p.words
          ? count(at(k - 1), k, { from: k })
          : text(at(k - 1), nameOf(k, d), Math.min(24, wide * 0.7), { from: k }),
      ),
    ],
    { taps: upTo(0, n - 1).map(at) },
  );
  const wrong: [string, string][] = [];
  if (d - n !== n) wrong.push([nameOf(d - n, d), w.white]);
  const other = list.find((x) => x !== d && x > n);
  if (!p.words) wrong.push([`${d}/${n}`, w.upsideDown]);
  else if (other) wrong.push([nameOf(n, other), w.countAgain(f(d))]);
  if (!wrong.length) wrong.push([nameOf(1, d === 3 ? 4 : 3), w.countAgain(f(d))]);
  return {
    prompt: w.prompt,
    answer,
    steps: [
      show(w.equal, all),
      show(w.allSaid(f(d), nameOf(1, d)), upToLit(all, d), { tap: w.tapAll }),
      show(n === 1 ? w.oneColoured : w.coloured(f(n)), upToLit(some, n), { tap: w.tapColoured }),
      show(
        w.found(f(n), f(d), answer),
        upToLit(some, n),
        ask(rng, w.ask(f(n), f(d)), answer, wrong.slice(0, 2)),
      ),
      show(w.yours),
    ],
    another: [
      show(w.nameFirst(f(d), nameOf(1, d)), named),
      show(
        w.sayNames(
          // The picture names every part; the sentence only how it goes on.
          (n > 3 ? [1, 2, n] : upTo(1, n))
            .map((k) => nameOf(k, d))
            .join(", ")
            .replace(/, (?=[^,]*$)/, n > 3 ? " … " : ", "),
        ),
        upToLit(named, n),
        {
          tap: w.tapNames,
        },
      ),
      show(w.lastName(answer), upToLit(named, n)),
      show(w.yoursNames),
    ],
  };
}

export function howToShareEqually(s: Setting): HowTo | null {
  const { rng, own, m } = s;
  const [ownPeople, ownThings] = numbersIn(own.prompt);
  const mixed = ownThings > ownPeople;
  const found = search(() => {
    const people = randomInt(rng, 3, mixed ? 5 : 6);
    const whole = mixed ? randomInt(rng, 1, 2) : 0;
    const left = randomInt(rng, mixed ? 1 : 2, people - 1);
    const things = whole * people + left;
    return things > 11 || (people === ownPeople && things === ownThings)
      ? null
      : { people, whole, left, things };
  });
  if (!found) return null;
  const { people, whole, left, things } = found;
  const w = words3(s).share;
  // Only round things: a piece of a round thing shows best how much of a whole it is.
  const thing = pick(rng, [0, 3]);
  const { one, many } = w.things[thing === 0 ? "pizza" : "pancake"];
  const part = `${left}/${people}`;
  const answer = whole ? `${whole} ${part}` : part;
  const [p, t] = [f(people), f(things)];
  const piece = `1/${people}`;

  // The things on the table, cut or not, with the first friend's piece of each.
  const across = Math.min(things, things > 5 ? Math.ceil(things / 2) : 5);
  const rows = Math.ceil(things / across);
  const r = Math.min(rows > 1 ? 40 : 58, 320 / across / 2 - 4);
  const at = (i: number): P => {
    const row = Math.floor(i / across);
    const inRow = Math.min(across, things - row * across);
    return [
      Math.round(170 + ((i % across) - (inRow - 1) / 2) * (320 / across)),
      Math.round((rows > 1 ? 50 : 80) + row * 92),
    ];
  };
  const high = rows > 1 ? 196 : 160;
  const wholeOnes = upTo(0, things - 1).map((i) => disc("b", at(i), r, { to: 0 }));
  const cutOnes = upTo(0, things - 1).flatMap((i) =>
    upTo(0, people - 1).map((k) => slice("b", at(i), r, k, people, { from: 1 })),
  );
  const table = drawn(
    high,
    w.altTable(t, many, p),
    [
      ...wholeOnes,
      ...cutOnes,
      ...upTo(0, things - 1).map((i) => slice("a", at(i), r, 0, people, { from: 2 + i })),
    ],
    { taps: [[170, high / 2], ...upTo(0, things - 1).map(at)] },
  );
  const pieces = drawn(
    high,
    w.altTable(t, many, p),
    [
      ...cutOnes.map((x) => ({ ...x, from: 0 })),
      ...upTo(1, things).map((k) => count(at(k - 1), k * people, { from: k })),
    ],
    { taps: upTo(0, things - 1).map(at) },
  );
  /** What one friend has: `n` pieces laid together, so that whole ones come out whole. */
  const share = (n: number, [cx, cy]: P, size: number, gap: number, when = {}): Part[] => {
    const full = Math.ceil(n / people);
    return upTo(0, full - 1).flatMap((k) => {
      const c: P = [Math.round(cx + (k - (full - 1) / 2) * gap), cy];
      return [
        disc("pale", c, size, when),
        ...upTo(0, Math.min(people, n - k * people) - 1).map((j) =>
          slice("a", c, size, j, people, when),
        ),
      ];
    });
  };
  const plate = drawn(
    150,
    w.altPlate(answer),
    share(things, [170, 76], whole > 1 ? 50 : 60, whole > 1 ? 112 : 140),
  );
  const plateAt = (i: number): P => [Math.round(170 + (i - (people - 1) / 2) * (328 / people)), 82];
  const small = Math.min(40, 328 / people / 2 - 4);

  const steps: DoStep[] = [
    show(mixed ? w.someLeft(t, many, p) : w.notEnough(t, many, p), table),
    show(w.cut(one, p, piece), upToLit(table, 1), { tap: w.tapCut(one, p) }),
    show(w.take(t), upToLit(table, things + 1), { tap: w.tapTake(one) }),
    show(
      w.together(t, piece, `${things}/${people}`),
      plate,
      ask(rng, w.ask(t, piece), `${things}/${people}`, [
        [piece, w.onePiece],
        [`${things}/${things * people}`, w.allPieces(p)],
      ]),
    ),
    ...(whole ? [show(w.wholes(p, `${things}/${people}`, answer), plate)] : []),
    show(w.yours),
  ];
  const another: DoStep[] = whole
    ? (() => {
        // Whole ones first: a plate for each friend, one more whole one a round.
        const y = (k: number) => 34 + k * 62;
        const sz = Math.min(28, small);
        const plates = upTo(0, people - 1).flatMap((i) =>
          upTo(1, whole).map((k) => disc("a", [plateAt(i)[0], y(k - 1)], sz, { from: k })),
        );
        const names = upTo(0, people - 1).map((i) =>
          box("pale", plateAt(i)[0] - sz - 3, 2, 2 * sz + 6, whole * 62 + 2),
        );
        const bottom = whole * 62 + 44;
        const restAt = (k: number): P => [Math.round(170 + (k - (left - 1) / 2) * 66), bottom];
        const rest = (cut: number) =>
          upTo(0, left - 1).flatMap((k) =>
            cut
              ? upTo(0, people - 1).map((j) => slice("b", restAt(k), 28, j, people))
              : [disc("b", restAt(k), 28)],
          );
        const deal = drawn(bottom + 34, w.altDeal(p, f(left)), [...names, ...plates, ...rest(0)], {
          taps: [plateAt(0), plateAt(people - 1)],
        });
        const cut = drawn(bottom + 34, w.altDeal(p, f(left)), [
          ...names,
          ...plates.map((x) => ({ ...x, from: 0 })),
          ...rest(1),
          ...upTo(0, left - 1).map((k) => slice("a", restAt(k), 28, 0, people)),
        ]);
        return [
          show(w.wholeFirst, deal),
          show(w.dealt(f(whole), f(left)), upToLit(deal, whole), { tap: w.tapDeal }),
          show(w.cutRest(p, part), cut),
          show(w.sumUp(f(whole), part, answer), plate),
          show(w.yoursWhole),
        ];
      })()
    : [
        show(w.countPieces(one, p), pieces),
        show(w.inAll(`${t} × ${p} = ${f(things * people)}`), upToLit(pieces, things), {
          tap: w.tapPieces(one),
        }),
        show(
          w.sharePieces(`${f(things * people)} ÷ ${p} = ${t}`),
          drawn(
            164,
            w.altPlates(p, t),
            upTo(0, people - 1).flatMap((i) => share(things, plateAt(i), small, 0)),
          ),
        ),
        show(w.together(t, piece, part), plate),
        show(w.yoursPieces),
      ];
  return { prompt: m.mq.shareEqually(p, t, thing), answer, steps, another };
}
