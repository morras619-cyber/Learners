/**
 * Number patterns (what comes next, or the gap in the middle) and a table with a rule. First way:
 * the change from one number to the next. Second way: another picture or strategy. CAPS Foundation
 * Phase p. 29, 52-53, 68-69 (patterns, number line, number grid); Intermediate Phase p. 23-24 (constant
 * difference or ratio, input and output, tables); Senior Phase tables and rules.
 */
import { pick, randomInt, shuffle } from "../numbers";
import { ask } from "./kit-3";
import { words8 } from "./kit-8";
import type { Scene } from "../tutor";
import type { DoStep } from "./act";
import {
  biggest,
  f,
  jumps,
  lines,
  numbersIn,
  placeNames,
  say,
  search,
  tok,
  track,
  upTo,
  ownOr,
} from "./kit";
import type { HowTo, Setting } from "./kit";
import { blocks, chart, fresh, openJumps, point, ruler, words2, yours } from "./kit-2";

export type Rule = { kind: "difference" | "ratio" | "growing"; by: number };

/** "13, 14, □, 16" → [13, 14, null, 16]. */
export const readRow = (prompt: string): (number | null)[] =>
  prompt
    .split("\n")
    .at(-1)!
    .split(", ")
    .map((x) => (x.includes("□") ? null : Number(x.replace(/\D/g, ""))));

/** The rule behind the numbers that are given. */
export function findRule(row: (number | null)[]): Rule | null {
  const pairs = row.slice(1).flatMap((b, i) => {
    const a = row[i];
    return a === null || b === null ? [] : [[a, b] as const];
  });
  if (pairs.length < 2) return null;
  const steps = pairs.map(([a, b]) => b - a);
  if (steps.every((d) => d === steps[0])) return { kind: "difference", by: steps[0] };
  if (pairs.every(([a, b]) => a > 0 && b * pairs[0][0] === a * pairs[0][1]))
    return { kind: "ratio", by: pairs[0][1] / pairs[0][0] };
  return steps.every((d, i) => i === 0 || d === steps[i - 1] + 1)
    ? { kind: "growing", by: steps[0] }
    : null;
}
const wide = (nums: (number | null)[], lit: number[] = []): Scene =>
  lines(nums.map((n, i) => tok(n === null ? "□" : f(n), lit.includes(i) ? "answer" : "plain")));

/** Another row of the same kind as the child's: as big, up or down, past a ten or not. */
function exampleRow(s: Setting, own: Rule, first: number, last: number): number[] | null {
  const { rng } = s;
  const params = s.params as { steps?: number[] } | null;
  const max = biggest(s.params, 100);
  if (own.kind === "ratio") {
    const r = pick(
      rng,
      [2, 3, 5, 10].filter((x) => x !== own.by && x ** 4 <= Math.max(max, 1000)),
    );
    const start = randomInt(rng, 1, r === 2 ? 5 : r === 3 ? 4 : 2);
    return [0, 1, 2, 3, 4].map((i) => start * r ** i);
  }
  if (own.kind === "growing") {
    const seq = [randomInt(rng, 1, 10)];
    const d = randomInt(rng, 1, 3);
    for (let i = 0; i < 4; i++) seq.push(seq[i] + d + i);
    return seq;
  }
  const size = Math.abs(own.by);
  const allowed = (params?.steps ?? [1, 2, 3, 4, 5, 10]).filter((d) => d * 4 <= max);
  // A different jump of about the same size, when there is one.
  const near = allowed.filter((d) => d !== size && d > 1 && d >= 10 === size >= 10 && size > 1);
  const d = near.length ? pick(rng, near) : size;
  const top = Math.min(max, 999, Math.max(4 * d + 12, 20, first, last));
  const start = randomInt(rng, 1, Math.max(1, top - 4 * d));
  const row = [0, 1, 2, 3, 4].map((i) => start + i * d);
  return own.by < 0 ? row.reverse() : row;
}

export function howToPattern(s: Setting): HowTo | null {
  const w = words2(s).pattern;
  const given = readRow(s.own.prompt);
  const own = findRule(given);
  if (!own || given.at(-1) !== null) return null;
  const mine = Number(s.own.answer);
  const known = given.filter((x): x is number => x !== null);
  /** Does the last jump go past a full ten (or, for tens, a full hundred)? */
  const passes = (a: number, b: number, d: number) => {
    const unit = d >= 100 ? 1000 : d >= 10 ? 100 : 10;
    return Math.floor(a / unit) !== Math.floor(b / unit);
  };
  let tries = 0;
  const row = ownOr(
    s,
    () => (known.length === 4 ? [...known, mine] : null),
    () => {
      const x = exampleRow(s, own, known[0], mine);
      if (!x || x.includes(mine) || x[0] === known[0]) return null;
      if (own.kind !== "difference" || ++tries > 200) return x;
      const d = Math.abs(own.by);
      return passes(x[3], x[4], Math.abs(x[1] - x[0])) === passes(known[3], mine, d) ? x : null;
    },
  );
  if (!row) return null;
  const heading = s.own.prompt.split("\n")[0];
  const shown = row.slice(0, 4);
  const next = row[4];
  const out = (steps: HowTo["steps"], another: HowTo["another"]): HowTo => ({
    prompt: `${heading}\n${shown.map(f).join(", ")}, □`,
    answer: f(next),
    steps,
    another,
  });
  const gap = [...shown, null];
  const [a, b, c, d] = shown;

  if (own.kind === "ratio") {
    const r = b / a;
    const pairs = [
      [a, b],
      [b, c],
      [c, d],
    ];
    return out(
      [
        say(w.look(f(a), f(b)), wide(gap, [0, 1])),
        say(w.notAdd(f(a), f(b), f(c), f(b - a), f(c - b)), openJumps([a, b, c])),
        say(
          w.times(pairs.map(([x, y]) => `${f(x)} × ${f(r)} = ${f(y)}`).join(", "), f(r)),
          wide(gap),
        ),
        say(w.timesNext(`${f(d)} × ${f(r)} = ${f(next)}`), wide(row, [4])),
        yours(w.yoursTimes),
      ],
      [
        say(
          w.divide(
            [...pairs]
              .reverse()
              .map(([x, y]) => `${f(y)} ÷ ${f(x)} = ${f(r)}`)
              .join(", "),
          ),
          wide(gap),
        ),
        say(w.fits(f(r)), blocks(r, 1)),
        say(w.timesNext(`${f(d)} × ${f(r)} = ${f(next)}`), wide(row, [4])),
        yours(w.yoursDivide),
      ],
    );
  }
  if (own.kind === "growing") {
    const by = [b - a, c - b, d - c];
    const nextBy = by[2] + 1;
    const sum = `${f(d)} + ${f(nextBy)} = ${f(next)}`;
    const two = (last: string, more = last !== "□"): Scene =>
      lines(
        [...shown.map((x) => tok(x)), tok(last)],
        by.concat(more ? [nextBy] : []).map((x) => tok(`+${f(x)}`, "tens")),
      );
    return out(
      [
        say(w.look(f(a), f(b)), jumps(row, 1)),
        say(w.grows(f(a), f(b), f(c), f(d), by.map(f).join(", ")), jumps(row, 3)),
        point(say(w.growsNext(f(nextBy)), jumps(row, 3)), { on: "far", text: `+${f(nextBy)}` }),
        say(w.growsSum(sum), jumps(row)),
        yours(w.yoursGrows),
      ],
      [
        say(w.under2, two("□")),
        say(w.row2(by.map(f).join(", "), f(nextBy)), two("□", true)),
        say(w.growsSum(sum), two(f(next))),
        yours(w.yoursGrows),
      ],
    );
  }

  const up = b > a;
  const size = Math.abs(b - a);
  const sum = `${f(d)} ${up ? "+" : "−"} ${f(size)} = ${f(next)}`;
  const steps = [
    say(w.look(f(a), f(b)), jumps(row, 0)),
    say(w.more(up, f(a), f(b), f(size)), jumps(row, 1)),
    say(w.same(up, `${f(b)} → ${f(c)}, ${f(c)} → ${f(d)}`, f(size)), jumps(row, 3)),
    say(w.next(up, sum), jumps(row)),
    yours(w.yours),
  ];
  // Every number written down, when they are few; one place in a table for tens and hundreds.
  if (size > 1 && size <= 5) {
    const every = upTo(a, next);
    const past = upTo(a, up ? next - 1 : next + 1);
    if (every.length <= 21 && (s.exact || !every.includes(mine)))
      return out(steps, [
        say(w.all(f(a), f(past[past.length - 1])), track(past, shown)),
        say(
          w.skip(size - 1),
          // The numbers left out in the first jump get a colour of their own.
          lines(
            past.map((x) =>
              tok(
                x,
                shown.includes(x)
                  ? "answer"
                  : x > Math.min(a, b) && x < Math.max(a, b)
                    ? "tens"
                    : "muted",
              ),
            ),
          ),
        ),
        say(w.goOn(f(size - 1), f(next)), track(every, row)),
        yours(w.yoursAll),
      ]);
  }
  const place = [10, 100].indexOf(size) + 1;
  const digit = (x: number) => Math.floor(x / size) % 10;
  if (
    place > 0 &&
    Math.floor(a / (10 * size)) === Math.floor(next / (10 * size)) &&
    Math.min(a, next) >= size &&
    digit(next) !== 1
  ) {
    const name = placeNames(s)[place];
    return out(steps, [
      say(w.under, chart(shown)),
      say(w.onlyPlace(name, shown.map((x) => f(digit(x))).join(", ")), chart(shown, place)),
      say(w.placeNext(name, f(digit(next)), f(next)), chart([...shown.slice(1), next], place)),
      yours(w.yoursUnder),
    ]);
  }
  const far = 4 * size;
  return out(steps, [
    say(w.more(up, f(a), f(b), f(size)), jumps(row, 1)),
    say(w.allJumps(f(a), [1, 2, 3, 4].map((k) => f(k * size)).join(", ")), jumps(row, 4)),
    say(
      w.fromStart(up, f(far), `${f(a)} ${up ? "+" : "−"} ${f(far)} = ${f(next)}`),
      openJumps([a, next]),
    ),
    yours(w.yoursStart),
  ]);
}

export function howToChain(s: Setting): HowTo | null {
  const w = words2(s).pattern;
  const given = readRow(s.own.prompt);
  const own = findRule(given);
  const gap = given.indexOf(null);
  if (!own || own.kind === "growing" || gap < 1 || gap > 3) return null;
  const mine = Number(s.own.answer);
  const row = ownOr(
    s,
    () => given.map((x) => x ?? mine),
    () => {
      const x = exampleRow(s, own, given[0]!, given[4]!);
      // Not 3 + 3: then it is not clear which 3 is the jump.
      const twin =
        x &&
        own.kind === "difference" &&
        Math.abs(x[1] - x[0]) === Math.min(x[gap - 1], x[gap + 1]);
      return !x || twin || x.includes(mine) || x[0] === given[0] ? null : x;
    },
  );
  if (!row) return null;
  const answer = row[gap];
  const [before, after] = [row[gap - 1], row[gap + 1]];
  const withBox = row.map((x, i) => (i === gap ? null : x));
  // Two neighbours with no box between them, from the left; and another pair to test the rule.
  const pairs = [0, 1, 2, 3].filter((i) => i !== gap && i + 1 !== gap);
  const [p, q] = pairs;
  const heading = s.own.prompt.split("\n")[0];
  const out = (steps: HowTo["steps"], another: HowTo["another"]): HowTo => ({
    prompt: `${heading}\n${withBox.map((x) => (x === null ? "□" : f(x))).join(", ")}`,
    answer: f(answer),
    steps,
    another,
  });
  const first = say(w.pair(f(row[p]), f(row[p + 1])), wide(withBox, [p, p + 1]));

  if (own.kind === "ratio") {
    const r = row[1] / row[0];
    const by = (i: number) => `${f(row[i])} × ${f(r)} = ${f(row[i + 1])}`;
    return out(
      [
        first,
        say(w.times(`${by(p)}, ${by(q)}`, f(r)), wide(withBox, [p, p + 1, q, q + 1])),
        say(w.into(f(before), `${f(before)} × ${f(r)} = ${f(answer)}`), wide(row, [gap])),
        say(w.checkAfter(`${f(answer)} × ${f(r)} = ${f(after)}`), wide(row, [gap, gap + 1])),
        yours(w.yoursPair),
      ],
      [
        say(
          w.divide(pairs.map((i) => `${f(row[i + 1])} ÷ ${f(row[i])} = ${f(r)}`).join(", ")),
          wide(withBox),
        ),
        say(w.back(f(after)), wide(withBox, [gap + 1])),
        say(w.backSum(`${f(after)} ÷ ${f(r)} = ${f(answer)}`), wide(row, [gap])),
        yours(w.yoursBack),
      ],
    );
  }
  const up = row[1] > row[0];
  const size = Math.abs(row[1] - row[0]);
  const sign = up ? "+" : "−";
  const [lo, hi] = up ? [before, after] : [after, before];
  const ends = [lo, hi].map((x) => ({ at: x, tone: "muted" as const }));
  return out(
    [
      first,
      say(w.more(up, f(row[p]), f(row[p + 1]), f(size)), openJumps([row[p], row[p + 1]])),
      say(
        w.into(f(before), `${f(before)} ${sign} ${f(size)} = ${f(answer)}`),
        openJumps([before, answer]),
      ),
      say(
        w.checkAfter(`${f(answer)} ${sign} ${f(size)} = ${f(after)}`),
        openJumps([before, answer, after]),
      ),
      yours(w.yoursPair),
    ],
    [
      say(
        w.middle(f(before), f(after)),
        ruler(lo, hi, [...ends, { at: (lo + hi) / 2, label: "□", tone: "answer" }]),
      ),
      point(
        say(
          w.apart(f(hi - lo), f(size)),
          ruler(lo, hi, [...ends, { at: (lo + hi) / 2, label: "□", tone: "answer" }]),
        ),
        {
          on: "spans",
          spans: [
            { from: lo, to: (lo + hi) / 2, text: f(size) },
            { from: (lo + hi) / 2, to: hi, text: f(size) },
          ],
        },
      ),
      say(
        w.fromMiddle(`${f(lo)} + ${f(size)} = ${f(answer)}`),
        ruler(lo, hi, [...ends, { at: answer, tone: "answer" }]),
      ),
      yours(w.yoursMiddle),
    ],
  );
}

/** Input 1, 2, 3, 4 and then 5 or a far number: output = input × a (+ b). */
export function howToTable(s: Setting): HowTo | null {
  const w = words2(s).pattern;
  // The rule and the number asked for, from the question's own working: "4 × □ + 3", "For 10: 43".
  const rule = s.own.says.find((x) => x.includes("×"));
  if (!rule) return null;
  const nums = numbersIn(rule.replace(/\u00a0/g, " "));
  const ownB = rule.includes("+") ? nums[1] : 0;
  const [ownA, target] = [nums[0], nums[ownB ? 2 : 1]];
  const mine = Number(s.own.answer);
  if (ownA * target + ownB !== mine) return null;
  const maxA = (s.params as { maxMultiplier?: number } | null)?.maxMultiplier ?? 5;
  const far = target > 5;
  const picked = ownOr(
    s,
    () => ({ a: ownA, b: ownB, x: target }),
    () => {
      const a = randomInt(s.rng, 2, maxA);
      const b = ownB ? randomInt(s.rng, 1, 9) : 0;
      const x = far ? pick(s.rng, [10, 12, 15, 20]) : 5;
      const all = [1, 2, 3, 4, x].map((n) => a * n + b);
      return a === ownA || all.includes(mine) || x === mine ? null : { a, b, x };
    },
  );
  if (!picked) return null;
  const { a, b, x } = picked;
  const at = (n: number) => a * n + b;
  const inputs = [1, 2, 3, 4];
  const outputs = inputs.map(at);
  const rows = (last: string | null): Scene => ({
    kind: "visual",
    visual: {
      kind: "table",
      top: s.m.mq.input,
      bottom: s.m.mq.output,
      columns: [...inputs.map((n): [string, string] => [f(n), f(at(n))]), [f(x), last]],
    },
  });
  const work = (n: number) => `${f(n)} × ${f(a)}${b ? ` + ${f(b)}` : ""} = ${f(at(n))}`;
  const check = shuffle(s.rng, [3, 4])[0];
  const list = (xs: number[]) => xs.map(f).join(", ");
  const top = say(w.outputs(list(outputs), f(a)), openJumps(outputs));
  const t8 = words8(s).table;
  // First the table as it stands, and the child decides how far a jump is; then makes the jumps.
  const start = say(t8.look, rows(null));
  const arcs = (text: string): DoStep =>
    point(say(text, rows(null)), {
      on: "cols",
      cols: [0, 1],
      jumps: [
        { row: "top", from: 0, to: 1, text: "+1" },
        { row: "bottom", from: 0, to: 1, text: `+${f(a)}` },
      ],
    });
  const howBig: Partial<DoStep> = {
    before: rows(null),
    ...ask(s.rng, t8.askStep, f(a), [
      ["1", t8.topRow],
      b ? [f(at(1)), t8.firstOne] : [f(2 * a), t8.twoJumps],
    ]),
  };
  const out: Partial<DoStep> = {
    before: rows(null),
    ...ask(
      s.rng,
      t8.askOut(f(x)),
      f(at(x)),
      far
        ? [
            [f(at(5)), t8.tooSoon(f(at(5)), f(x))],
            b ? [f(a * x), t8.noAdd(`${f(x)} × ${f(a)}`, f(b))] : [f(x + a), t8.addsOnly(f(a))],
          ]
        : [
            [f(at(4) + 1), t8.onlyOne(f(a))],
            [f(at(6)), t8.tooFar],
          ],
    ),
  };
  // As the second way the answer is known: then which rule it is, and why not another one.
  const plusOnly = a + b - 1;
  const whichRule: Partial<DoStep> = {
    before: rows(null),
    ...ask(s.rng, t8.askRule, `× ${f(a)}${b ? ` + ${f(b)}` : ""}`, [
      [`+ ${f(plusOnly)}`, t8.onlyFirst(`2 + ${f(plusOnly)} = ${f(2 + plusOnly)}`, f(at(2)))],
      ...(b
        ? [
            [`× ${f(a + b)}`, t8.onlyFirst(`2 × ${f(a + b)} = ${f(2 * (a + b))}`, f(at(2)))] as [
              string,
              string,
            ],
          ]
        : []),
    ]),
  };
  const byRule: DoStep[] = [
    start,
    ...(far
      ? [{ ...arcs(w.soTimes(f(a))), ...howBig }, top]
      : [top, { ...arcs(w.soTimes(f(a))), ...whichRule }]),
    {
      ...point(
        say(
          b ? w.testAdd(`1 × ${f(a)} = ${f(a)}`, f(at(1)), f(b)) : w.test(`1 × ${f(a)} = ${f(a)}`),
          rows(null),
        ),
        { on: "cols", cols: [0], text: work(1) },
      ),
    },
    point(say(w.testLast(work(check)), rows(null)), {
      on: "cols",
      cols: [check - 1],
      text: work(check),
    }),
    { ...say(w.use(f(x), work(x)), rows(f(at(x)))), ...(far ? out : {}) },
    yours(w.yoursRule),
  ];
  const k = x - 4;
  const byStep: DoStep[] = far
    ? [
        start,
        top,
        point(say(w.howFar("4", f(x), f(k)), rows(null)), {
          on: "cols",
          cols: [3, 4],
          jumps: [{ row: "top", from: 3, to: 4, text: `+${f(k)}` }],
        }),
        {
          ...point(say(w.farUp(`${f(k)} × ${f(a)} = ${f(k * a)}`), rows(null)), {
            on: "cols",
            cols: [3, 4],
            jumps: [
              { row: "top", from: 3, to: 4, text: `+${f(k)}` },
              { row: "bottom", from: 3, to: 4, text: `+${f(k * a)}` },
            ],
          }),
          ...ask(s.rng, t8.askFar(f(k)), `${f(k)} × ${f(a)}`, [
            [`${f(k)} + ${f(a)}`, t8.addNotTimes(f(a))],
            [`${f(x)} × ${f(a)}`, t8.fromStart(f(x), f(k))],
          ]),
        },
        // Shown: the jumps from output to output were the child's own.
        fresh(say(w.farAdd(`${f(at(4))} + ${f(k * a)} = ${f(at(x))}`), openJumps([at(4), at(x)]))),
        yours(w.yoursFar),
      ]
    : [
        start,
        { ...arcs(t8.stepIs(f(at(1)), f(at(2)), f(a))), ...howBig },
        top,
        {
          ...say(w.oneMore(f(x), f(a), `${f(at(4))} + ${f(a)} = ${f(at(x))}`), rows(f(at(x)))),
          ...out,
        },
        yours(w.yoursUp),
      ];
  return {
    prompt: w.table(list(inputs), list(outputs), f(x)),
    answer: f(at(x)),
    // The very next column needs only one more step; a far one needs the rule.
    ...(far ? { steps: byRule, another: byStep } : { steps: byStep, another: byRule }),
  };
}
