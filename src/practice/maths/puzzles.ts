/**
 * Stage 34 Maths puzzles: the same maths as ordinary questions, in a puzzle shape. The code
 * makes every puzzle and works out its answer. Keys start with "puzzle." so ordinary rounds
 * leave them out (src/practice/activities.ts). Which objective each one practises is data:
 * data/curriculum/grade{1..7}_maths_question_templates.json (listed in the Stage 34 spec).
 *
 * - Number chain: a number pattern with a gap in the middle.
 * - Code breaker: shapes stand for numbers; two clues, find the second shape.
 * - Number square: a magic square (every line the same total) with one number missing.
 * - Balance: boxes and marbles on a balance; find what one box weighs.
 */
import { z } from "zod";
import { formatNumber as f, pick, randomInt } from "../numbers";
import { define } from "../template-kit";
import { smaller, step } from "./kit";

/** The 3 x 3 magic square every number square is made from (each line adds up to 15). */
const LO_SHU = [
  [2, 7, 6],
  [9, 5, 1],
  [4, 3, 8],
];

export const PUZZLE_TEMPLATES = {
  "puzzle.number-chain": define({
    type: "numeric",
    description: "A number pattern with a missing number in the middle (3, 7, □, 15, 19).",
    params: z.object({
      kinds: z.array(z.enum(["difference", "ratio"])).min(1),
      max: z.number().int().min(10),
      steps: z.array(z.number().int().positive()).min(1).optional(),
    }),
    easier: (p, level) => ({
      ...p,
      kinds: level === 1 ? (["difference"] as const).slice() : p.kinds,
      max: smaller(p.max, level, 20),
    }),
    generate: ({ kinds, max, steps }, rng, m) => {
      const kind = pick(rng, kinds);
      let seq: number[];
      let rule: string;
      if (kind === "ratio") {
        const r = pick(rng, [2, 3, 5, 10].filter((x) => x ** 4 <= max).concat(2));
        const start = randomInt(rng, 1, Math.max(1, Math.floor(max / r ** 4)));
        seq = [0, 1, 2, 3, 4].map((i) => start * r ** i);
        rule = m.mq.ruleTimes(f(r));
      } else {
        const fitting = (steps ?? [1, 2, 3, 4, 5, 10]).filter((s) => s * 4 <= max);
        const d = pick(rng, fitting.length ? fitting : [1]);
        const start = randomInt(rng, 0, Math.max(0, max - 4 * d));
        seq = [0, 1, 2, 3, 4].map((i) => start + i * d);
        if (rng() < 0.3) seq.reverse();
        rule = seq[1] > seq[0] ? m.mq.ruleAdd(f(d)) : m.mq.ruleSubtract(f(d));
      }
      const gap = randomInt(rng, 1, 3);
      const shown = seq.map((n, i) => (i === gap ? "□" : f(n))).join(", ");
      return {
        type: "numeric",
        prompt: m.mq.pz.chain(shown),
        answer: seq[gap],
        workedStep: m.mq.pz.chainStep(rule, f(seq[gap])),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.pz.chainLook, shown),
            step(rule),
            step(m.mq.pz.chainStep(rule, f(seq[gap]))),
          ],
        },
      };
    },
  }),

  "puzzle.code-breaker": define({
    type: "numeric",
    description: "Shapes stand for numbers: ★ + ★ = 14 (or ★ × 3 = 21) and ★ + ▲ = 20; find ▲.",
    params: z.object({
      ops: z.array(z.enum(["+", "×"])).min(1),
      max: z.number().int().min(10),
    }),
    easier: (p, level) => ({
      ops: level === 1 ? (["+"] as const).slice() : p.ops,
      max: smaller(p.max, level, 10),
    }),
    generate: ({ ops, max }, rng, m) => {
      const op = pick(rng, ops);
      const times = op === "×" ? randomInt(rng, 2, 5) : 2;
      // Every number shown stays within the ATP range (max).
      const a = randomInt(rng, 1, Math.max(1, Math.floor(max / Math.max(times, 2))));
      const b = randomInt(rng, 1, Math.max(1, max - a));
      const [s1, s2] = pick(rng, [
        ["★", "▲"],
        ["●", "■"],
        ["▲", "●"],
      ]);
      const clue1 =
        op === "×" ? `${s1} × ${f(times)} = ${f(a * times)}` : `${s1} + ${s1} = ${f(2 * a)}`;
      const clue2 = `${s1} + ${s2} = ${f(a + b)}`;
      return {
        type: "numeric",
        prompt: m.mq.pz.code(`${clue1}\n${clue2}`, s2),
        answer: b,
        workedStep: `${m.mq.pz.codeStep1(clue1, s1, f(a))} ${m.mq.pz.codeStep2(clue2, s2, f(b))}`,
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.pz.codeStep1(clue1, s1, f(a))),
            step(m.mq.pz.codeStep2(clue2, s2, f(b)), `${f(a)} + ${s2} = ${f(a + b)}`),
            step(m.mq.isAnswer(f(b))),
          ],
        },
      };
    },
  }),

  "puzzle.number-square": define({
    type: "numeric",
    description: "A 3 × 3 magic square (every row, column and diagonal the same total), one gap.",
    params: z.object({ max: z.number().int().min(9) }),
    easier: (p, level) => ({ max: smaller(p.max, level, 9) }),
    generate: ({ max }, rng, m) => {
      // Every number is k × (1..9) + c, so every line is 15k + 3c and the biggest is 9k + c.
      const k = randomInt(rng, 1, Math.max(1, Math.floor(max / 9)));
      const c = randomInt(rng, 0, Math.max(0, max - 9 * k));
      // Turn or flip the square so the gap is not always in the same place.
      let grid = LO_SHU.map((r) => r.map((n) => n * k + c));
      if (rng() < 0.5) grid = grid.map((r) => [...r].reverse());
      if (rng() < 0.5) grid = [...grid].reverse();
      if (rng() < 0.5) grid = grid[0].map((_, i) => grid.map((r) => r[i]));
      const total = 15 * k + 3 * c;
      const row = randomInt(rng, 0, 2);
      const col = randomInt(rng, 0, 2);
      const answer = grid[row][col];
      const shown = grid
        .map((r, i) => r.map((n, j) => (i === row && j === col ? "□" : f(n))).join("  |  "))
        .join("\n");
      const full = grid[(row + 1) % 3];
      const others = grid[row].filter((_, j) => j !== col);
      const line = `${f(total)} − ${f(others[0])} − ${f(others[1])} = ${f(answer)}`;
      return {
        type: "numeric",
        prompt: m.mq.pz.square(shown),
        answer,
        workedStep: m.mq.pz.squareStep(line, f(answer)),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.pz.squareTotal(full.map(f).join(" + "), f(total)), shown),
            step(m.mq.pz.squareStep(line, f(answer))),
          ],
        },
      };
    },
  }),

  "puzzle.balance": define({
    type: "numeric",
    description:
      "Boxes and marbles on a balance: 3 boxes balance 24 (or 2 boxes and 5 balance 17).",
    params: z.object({ max: z.number().int().min(10), twoStep: z.boolean() }),
    easier: (p, level) => ({
      max: smaller(p.max, level, 10),
      twoStep: level === 2 && p.twoStep,
    }),
    generate: ({ max, twoStep }, rng, m) => {
      const n = randomInt(rng, 2, 5);
      const extra =
        twoStep && rng() < 0.7 ? randomInt(rng, 1, Math.max(1, Math.floor(max / 4))) : 0;
      const box = randomInt(rng, 1, Math.max(1, Math.floor((max - extra) / n)));
      const right = n * box + extra;
      const left = m.mq.pz.boxes(f(n), extra ? f(extra) : null);
      const steps = [
        ...(extra ? [step(m.mq.pz.takeOff(f(extra), f(n * box)))] : []),
        step(m.mq.pz.share(f(n * box), f(n), f(box)), `${f(n * box)} ÷ ${f(n)} = ${f(box)}`),
      ];
      return {
        type: "numeric",
        prompt: m.mq.pz.balance(m.mq.pz.box, left, f(right)),
        answer: box,
        workedStep: steps.map((s) => s.say).join(" "),
        facts: { kind: "steps", steps },
      };
    },
  }),
} as const;
