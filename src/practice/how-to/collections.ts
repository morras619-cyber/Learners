/**
 * Draft lesson: who has more, fewer, the most, the least, just as many; put groups in order
 * (Grade 1). First way: match the pictures one to one, or see where the rows end. Second way:
 * count every row. Always both directions ("more" and "fewer"). AI-written, AI-checked only.
 *
 * CAPS: "Compare collections of objects ... more than, less than, is equal to" (Foundation Phase
 * Mathematics, Numbers 1.4).
 */
import { randomInt, shuffle } from "../numbers";
import { THINGS } from "../visuals";
import { pick } from "../numbers";
import type { DoStep } from "./act";
import { W, drawn, open, text, type P, type Part } from "./draw";
import { f, lines, say, search, tok, track, upTo, type HowTo, type Setting } from "./kit";
import { ask, show } from "./kit-3";
import { stepOn } from "./kit-6";
import { words7 } from "./kit-7";
import { concluded } from "./under";

type Ask = "more" | "fewer" | "most" | "least" | "same" | "up" | "down";

export function howToCollections(s: Setting): HowTo | null {
  const { mq } = s.m;
  const v = s.own.visual;
  if (v?.kind !== "pictograph") return null;
  const question = s.own.prompt;
  const which: Ask =
    question === mq.orderCollections(true)
      ? "down"
      : question === mq.orderCollections(false)
        ? "up"
        : ((["more", "fewer", "most", "least", "same"] as const).find(
            (k) => mq.whoHas[k] === question,
          ) ?? "more");
  const w = words7(s).collections;
  const { compare } = words7(s);
  const rows = v.rows.length;
  const taken = v.rows.map((r) => r.label);
  const names = shuffle(
    s.rng,
    mq.names.filter((n) => !taken.includes(n)),
  ).slice(0, rows);
  const high = Math.min(12, Math.max(4, ...v.rows.map((r) => r.count)));
  const ownCounts = v.rows.map((r) => r.count);
  const counts = search(() => {
    const all = names.map(() => randomInt(s.rng, 1, high));
    if (which === "same") all[names.length - 1] = all[0];
    const kinds = new Set(all).size;
    const fits = which === "same" ? kinds === 2 : kinds === rows;
    // Not a row of 1, and not the child's own numbers.
    return fits && Math.min(...all) > 1 && all.join() !== ownCounts.join() ? all : null;
  });
  if (!counts || names.length < rows) return null;
  const people = shuffle(
    s.rng,
    names.map((name, i) => ({ name, n: counts[i] })),
  );
  const up = [...people].sort((a, b) => a.n - b.n);
  const [least, most] = [up[0], up[rows - 1]];
  const twins = people.filter((p) => people.some((q) => q !== p && q.n === p.n));
  const sameNames = which === "same" ? mq.twoNames(twins[0].name, twins[1].name) : "";
  const inOrder = (which === "down" ? [...up].reverse() : up).map((p) => p.name).join(", ");
  const answer =
    which === "same"
      ? sameNames
      : which === "up" || which === "down"
        ? inOrder
        : (which === "more" || which === "most" ? most : least).name;

  const emoji = mq.thingEmoji[pick(s.rng, THINGS)];
  const top = Math.max(...counts);
  const left = 78;
  const gap = Math.min(42, (W - left - 34) / top);
  const x = (k: number) => left + gap * (k + 0.5);
  const tall = rows === 2 ? 74 : 52;
  const y = (r: number) => 28 + r * tall;
  const h = y(rows - 1) + 30;
  const base: Part[] = people.flatMap((p, r) => [
    text([38, y(r)], p.name, 19),
    ...upTo(0, p.n - 1).map((k) => text([x(k), y(r)], emoji, Math.min(32, gap * 0.84))),
  ]);
  const alt = w.alt(people.map((p) => `${p.name} ${f(p.n)}`).join(", "));
  const both = [people[0].n, people[1].n];
  const short = Math.min(...both);
  const pairs = drawn(
    h,
    alt,
    [
      ...upTo(0, short - 1).map((k) =>
        open(
          "lit",
          [
            [x(k), y(0) + 18],
            [x(k), y(1) - 18],
          ],
          { from: 1 },
        ),
      ),
      ...base,
    ],
    { taps: [[x(0), (y(0) + y(1)) / 2]] },
  );
  const start = open("thin", [
    [left - 2, 4],
    [left - 2, h - 4],
  ]);
  const ends = drawn(h, alt, [
    start,
    ...base,
    ...people.map((p, r) =>
      open(
        "lit",
        [
          [left + gap * p.n + 5, y(r) - 18],
          [left + gap * p.n + 5, y(r) + 18],
        ],
        { from: 1 },
      ),
    ),
  ]);
  const counted = drawn(
    h,
    alt,
    [
      ...base,
      ...people.map((p, r) =>
        text([W - 14, y(r)], f(p.n), 26, { from: r + 1, ink: "good" as const }),
      ),
    ],
    { taps: people.map((_, r): P => [W - 60, y(r)]) },
  );
  const match = stepOn(pairs);
  const far = stepOn(ends);
  const tell = stepOn(counted);
  const ending =
    which === "same"
      ? w.same(sameNames)
      : which === "up" || which === "down"
        ? w.order(inOrder, which === "up")
        : w.three(most.name, least.name);
  /** A list of names is written under the rows by itself; a sentence is not. */
  const done = (step: DoStep) => (which === "up" || which === "down" ? step : concluded(step));
  const inARow = (marked: number[]) => track(upTo(1, top), marked);
  const steps: DoStep[] =
    rows === 2
      ? [
          match(w.match, 0),
          match(w.without(most.name, f(most.n - least.n)), 1, {
            before: match("", 1).draw,
            ...ask(s.rng, w.askLeft, most.name, [[least.name, w.allPaired]]),
          }),
          concluded(match(w.two(most.name, least.name), 1)),
          show(w.yoursTwo),
        ]
      : [
          far(w.together, 0),
          far(which === "same" ? w.same(sameNames) : w.longest(most.name), 1, {
            before: far("", 1).draw,
            ...(which === "same"
              ? ask(
                  s.rng,
                  w.askSame,
                  sameNames,
                  twins.map((t): [string, string] => [
                    mq.twoNames(t.name, people.find((p) => !twins.includes(p))!.name),
                    w.notSame,
                  ]),
                )
              : ask(
                  s.rng,
                  w.askLong,
                  most.name,
                  up.slice(0, 2).map((p): [string, string] => [p.name, w.longer]),
                )),
          }),
          ...(which === "same" ? [] : [done(far(ending, 1))]),
          show(w.yoursThree),
        ];
  return {
    prompt: w.prompt(
      rows === 2
        ? mq.twoNames(people[0].name, people[1].name)
        : people.map((p) => p.name).join(", "),
      question.charAt(0).toLowerCase() + question.slice(1),
    ),
    answer,
    steps,
    another: [
      tell(w.count, 0),
      tell(w.counted(people.map((p) => f(p.n)).join(", ")), rows, { tap: w.tapCount }),
      // Without the pictures now: how far each number is when we count.
      which === "same"
        ? {
            ...say(w.twice(f(twins[0].n)), inARow([twins[0].n])),
            ...ask(
              s.rng,
              w.askTwice,
              f(twins[0].n),
              people
                .filter((p) => !twins.includes(p))
                .map((p): [string, string] => [f(p.n), w.once(f(p.n))]),
            ),
          }
        : {
            ...say(w.later(f(most.n), f(least.n)), inARow([least.n, most.n])),
            ...ask(s.rng, compare.askLater, f(most.n), [[f(least.n), compare.lookLater]]),
            before: inARow([]),
          },
      say(
        rows === 2 ? w.two(most.name, least.name) : ending,
        lines(...[...up].reverse().map((p) => [tok(p.name), tok(p.n, "answer")])),
      ),
      show(w.yoursCount),
    ],
  };
}
