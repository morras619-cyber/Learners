/**
 * Pattern templates: number patterns, flow diagrams, tables with a rule, matchstick patterns.
 */
import { z } from "zod";
import { formatNumber as f, pick, randomInt } from "../numbers";
import { define } from "../template-kit";
import { smaller, step } from "./kit";

export const PATTERN_TEMPLATES = {
  "number-pattern": define({
    type: "numeric",
    description:
      "Find the next number: same difference (up or down), multiply each time, or a growing difference.",
    params: z.object({
      kinds: z.array(z.enum(["difference", "ratio", "growing"])).min(1),
      max: z.number().int().min(10),
      /** Differences to use for "difference" patterns. */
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
        const r = pick(rng, [2, 3, 5, 10]);
        const start = randomInt(rng, 1, 3);
        seq = [0, 1, 2, 3, 4].map((i) => start * r ** i);
        rule = m.mq.ruleTimes(f(r));
      } else if (kind === "growing") {
        const start = randomInt(rng, 1, 10);
        const d0 = randomInt(rng, 1, 3);
        seq = [start];
        for (let i = 0; i < 4; i++) seq.push(seq[i] + d0 + i);
        rule = m.mq.ruleGrowing(f(d0));
      } else {
        const fitting = (steps ?? [1, 2, 3, 4, 5, 10]).filter((s) => s * 4 <= max);
        const d = pick(rng, fitting.length ? fitting : [1]);
        const start = randomInt(rng, 0, Math.max(0, max - 4 * d));
        seq = [0, 1, 2, 3, 4].map((i) => start + i * d);
        if (rng() < 0.4) seq.reverse();
        rule = seq[1] > seq[0] ? m.mq.ruleAdd(f(d)) : m.mq.ruleSubtract(f(d));
      }
      const shown = `${seq.slice(0, 4).map(f).join(", ")}, □`;
      return {
        type: "numeric",
        prompt: m.mq.nextInPattern(shown),
        answer: seq[4],
        workedStep: m.mq.patternStep(rule, f(seq[4])),
        facts: {
          kind: "steps",
          steps: [step(m.mq.lookBetween, shown), step(rule), step(m.mq.isAnswer(f(seq[4])))],
        },
      };
    },
  }),

  "flow-diagram": define({
    type: "numeric",
    description: "A flow diagram: put the input number through one or two operations.",
    params: z.object({
      ops: z.array(z.enum(["+", "−", "×"])).min(1),
      max: z.number().int().min(5),
      twoSteps: z.boolean(),
    }),
    easier: (p, level) => ({
      ...p,
      twoSteps: level === 2 && p.twoSteps,
      max: smaller(p.max, level),
    }),
    generate: ({ ops, max, twoSteps }, rng, m) => {
      const input = randomInt(rng, 1, Math.max(1, Math.min(max, 20)));
      let value = input;
      const lines: string[] = [];
      const opsText: string[] = [];
      for (let i = 0; i < (twoSteps ? 2 : 1); i++) {
        // Take away only what fits, so answers are never negative.
        const op =
          value > 1
            ? pick(rng, ops)
            : pick(
                rng,
                ops.filter((o) => o !== "−").length ? ops.filter((o) => o !== "−") : ["+" as const],
              );
        const k =
          op === "×"
            ? randomInt(rng, 2, 10)
            : op === "−"
              ? randomInt(rng, 1, value - 1)
              : randomInt(rng, 1, Math.max(1, Math.min(max, 50)));
        const before = value;
        value = op === "+" ? value + k : op === "×" ? value * k : value - k;
        opsText.push(`${op} ${f(k)}`);
        lines.push(`${f(before)} ${op} ${f(k)} = ${f(value)}`);
      }
      return {
        type: "numeric",
        prompt: m.mq.flowOutput,
        answer: value,
        visual: { kind: "flow", input: f(input), ops: opsText, output: null },
        workedStep: m.mq.flowStep(lines.join(", ")),
        facts: {
          kind: "steps",
          steps: lines.map((l, i) => step(i === 0 ? m.mq.flowStart(f(input)) : m.mq.thenNext, l)),
        },
      };
    },
  }),

  "table-rule": define({
    type: "numeric",
    description: "A table with a rule (output = input × a + b): find the missing output.",
    params: z.object({
      maxMultiplier: z.number().int().min(2).max(12),
      withAdd: z.boolean(),
      farTerm: z.boolean(),
    }),
    easier: (p, level) => ({
      ...p,
      withAdd: level === 2 && p.withAdd,
      farTerm: false,
      maxMultiplier: Math.min(p.maxMultiplier, 5),
    }),
    generate: ({ maxMultiplier, withAdd, farTerm }, rng, m) => {
      const a = randomInt(rng, 2, maxMultiplier);
      const b = withAdd ? randomInt(rng, 1, 9) : 0;
      const rule = (x: number) => a * x + b;
      const target = farTerm ? pick(rng, [10, 12, 15, 20]) : 5;
      const columns: [string | null, string | null][] = [1, 2, 3, 4].map((x) => [f(x), f(rule(x))]);
      columns.push([f(target), null]);
      const ruleText = b ? `${f(a)} × □ + ${f(b)}` : `${f(a)} × □`;
      return {
        type: "numeric",
        prompt: m.mq.tableMissing,
        answer: rule(target),
        visual: { kind: "table", top: m.mq.input, bottom: m.mq.output, columns },
        workedStep: m.mq.tableStep(ruleText, f(target), f(rule(target))),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.findRule, ruleText),
            step(
              m.mq.tableStep(ruleText, f(target), f(rule(target))),
              ruleText.replace("□", f(target)) + ` = ${f(rule(target))}`,
            ),
          ],
        },
      };
    },
  }),

  "geometric-pattern": define({
    type: "numeric",
    description: "A matchstick or dot pattern: how many in a later stage?",
    params: z.object({
      patterns: z.array(z.enum(["squares", "triangles", "dotSquares"])).min(1),
      maxStage: z.number().int().min(4).max(20),
    }),
    easier: (p, level) => ({ ...p, maxStage: level === 1 ? 4 : Math.min(p.maxStage, 6) }),
    generate: ({ patterns, maxStage }, rng, m) => {
      const pattern = pick(rng, patterns);
      const count = (n: number) =>
        pattern === "squares" ? 3 * n + 1 : pattern === "triangles" ? 2 * n + 1 : n * n;
      const stage = randomInt(rng, 4, maxStage);
      const shown = [1, 2, 3].map(count);
      return {
        type: "numeric",
        prompt: m.mq.stageCount(f(stage)),
        answer: count(stage),
        visual: { kind: "stickPattern", pattern, stages: [1, 2, 3] },
        workedStep: m.mq.stageStep(pattern, f(stage), f(count(stage))),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.lookBetween, shown.map(f).join(", ")),
            step(m.mq.stageStep(pattern, f(stage), f(count(stage)))),
          ],
        },
      };
    },
  }),
} as const;
