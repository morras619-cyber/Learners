/**
 * Data handling templates: read bar graphs, pictographs, tally tables and pie charts; mode,
 * median, mean and range; chance.
 */
import { z } from "zod";
import { formatNumber as f, pick, randomInt, shuffle } from "../numbers";
import { define } from "../template-kit";
import { THINGS } from "../visuals";
import { smaller, step } from "./kit";

type Ask = "value" | "difference" | "total";
const asks = z.array(z.enum(["value", "difference", "total"])).min(1);

/** Category names and random counts for a graph. */
function makeRows(
  rng: () => number,
  labels: readonly string[],
  count: number,
  max: number,
  per = 1,
) {
  return shuffle(rng, labels)
    .slice(0, count)
    .map((label) => ({
      label,
      count: per * randomInt(rng, 1, Math.max(1, Math.floor(max / per))),
    }));
}

/** The question about a graph: a value, a difference or a total. */
function askAbout(
  rows: { label: string; count: number }[],
  ask: Ask,
  rng: () => number,
  m: { mq: import("@/i18n/maths-en").MathsMessages },
) {
  const [a, b] = shuffle(rng, rows);
  if (ask === "value") {
    return { prompt: m.mq.graphValue(a.label), answer: a.count, work: `${a.label}: ${f(a.count)}` };
  }
  if (ask === "difference") {
    const [big, small] = a.count >= b.count ? [a, b] : [b, a];
    return {
      prompt: m.mq.graphDifference(big.label, small.label),
      answer: big.count - small.count,
      work: `${f(big.count)} − ${f(small.count)} = ${f(big.count - small.count)}`,
    };
  }
  const total = rows.reduce((s, r) => s + r.count, 0);
  return {
    prompt: m.mq.graphTotal,
    answer: total,
    work: `${rows.map((r) => f(r.count)).join(" + ")} = ${f(total)}`,
  };
}

export const DATA_TEMPLATES = {
  "read-bar-graph": define({
    type: "numeric",
    description: "Read a bar graph: one value, a difference, or the total.",
    params: z.object({
      asks,
      max: z.number().int().min(5).max(1000),
      bars: z.number().int().min(2).max(6),
    }),
    easier: (p, level) => ({
      ...p,
      asks: ["value"] as Ask[],
      max: smaller(p.max, level, 10),
      bars: Math.min(p.bars, 3 + level),
    }),
    generate: ({ asks, max, bars }, rng, m) => {
      const stepSize = max <= 10 ? 1 : max <= 20 ? 2 : max <= 50 ? 5 : max <= 100 ? 10 : 100;
      const rows = makeRows(rng, m.mq.fruits, bars, max, stepSize);
      const q = askAbout(rows, pick(rng, asks), rng, m);
      return {
        type: "numeric",
        prompt: `${m.mq.favouriteFruit}\n${q.prompt}`,
        answer: q.answer,
        visual: {
          kind: "barGraph",
          bars: rows.map((r) => ({ label: r.label, value: r.count })),
          step: stepSize,
        },
        workedStep: m.mq.graphStep(q.work),
        facts: {
          kind: "steps",
          steps: [step(m.mq.readBars), step(m.mq.graphStep(q.work), q.work)],
        },
      };
    },
  }),

  "read-pictograph": define({
    type: "numeric",
    description: "Read a pictograph where each picture stands for 1, 2, 5 or 10.",
    params: z.object({
      asks,
      per: z.array(z.number().int().min(1).max(10)).min(1),
      rows: z.number().int().min(2).max(5),
    }),
    easier: (p) => ({
      ...p,
      asks: ["value"] as Ask[],
      per: p.per.includes(1) ? [1] : p.per.slice(0, 1),
    }),
    generate: ({ asks, per: pers, rows: count }, rng, m) => {
      const per = pick(rng, pers);
      const thing = pick(rng, THINGS);
      const rows = makeRows(rng, m.mq.fruits, count, 8 * per, per);
      const q = askAbout(rows, pick(rng, asks), rng, m);
      return {
        type: "numeric",
        prompt: `${m.mq.favouriteFruit} ${m.mq.pictoKey(m.mq.thingEmoji[thing], f(per))}\n${q.prompt}`,
        answer: q.answer,
        visual: { kind: "pictograph", rows, per, thing },
        workedStep: m.mq.graphStep(q.work),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.pictoKey(m.mq.thingEmoji[thing], f(per))),
            step(m.mq.graphStep(q.work), q.work),
          ],
        },
      };
    },
  }),

  tally: define({
    type: "numeric",
    description: "Read a tally table.",
    params: z.object({
      asks,
      max: z.number().int().min(5).max(40),
      rows: z.number().int().min(2).max(5),
    }),
    easier: (p) => ({ ...p, asks: ["value"] as Ask[], max: Math.min(p.max, 10) }),
    generate: ({ asks, max, rows: count }, rng, m) => {
      const rows = makeRows(rng, m.mq.colours, count, max);
      const q = askAbout(rows, pick(rng, asks), rng, m);
      return {
        type: "numeric",
        prompt: `${m.mq.favouriteColour}\n${q.prompt}`,
        answer: q.answer,
        visual: { kind: "tally", rows },
        workedStep: m.mq.graphStep(q.work),
        facts: {
          kind: "steps",
          steps: [step(m.mq.countTally), step(m.mq.graphStep(q.work), q.work)],
        },
      };
    },
  }),

  "pie-chart": define({
    type: "numeric",
    description: "A pie chart in equal parts: how many chose one thing, out of a total?",
    params: z.object({
      parts: z.array(z.number().int().min(2).max(10)).min(1),
      maxTotal: z.number().int().min(10).max(1000),
    }),
    easier: (p) => ({
      parts: p.parts.includes(4) ? [4] : p.parts.slice(0, 1),
      maxTotal: Math.min(p.maxTotal, 40),
    }),
    generate: ({ parts, maxTotal }, rng, m) => {
      const n = pick(rng, parts);
      // Split n equal parts between 2-4 sports.
      const groups = Math.min(n, randomInt(rng, 2, 4));
      const sizes = Array(groups).fill(1);
      for (let i = groups; i < n; i++) sizes[randomInt(rng, 0, groups - 1)]++;
      const labels = shuffle(rng, m.mq.sports).slice(0, groups);
      const total = n * randomInt(rng, 1, Math.max(1, Math.floor(maxTotal / n)));
      const i = randomInt(rng, 0, groups - 1);
      const answer = (total / n) * sizes[i];
      const work = `${f(total)} ÷ ${f(n)} × ${f(sizes[i])} = ${f(answer)}`;
      return {
        type: "numeric",
        prompt: m.mq.pieQuestion(f(total), labels[i]),
        answer,
        visual: { kind: "pie", slices: labels.map((label, k) => ({ label, parts: sizes[k] })) },
        workedStep: m.mq.pieStep(`${f(sizes[i])}/${f(n)}`, work),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.pieParts(f(n))),
            step(m.mq.pieStep(`${f(sizes[i])}/${f(n)}`, work), work),
          ],
        },
      };
    },
  }),

  "data-summary": define({
    type: "numeric",
    description: "Mode, median, mean or range of a short list of numbers.",
    params: z.object({
      stats: z.array(z.enum(["mode", "median", "mean", "range"])).min(1),
      max: z.number().int().min(5).max(100),
      count: z.number().int().min(3).max(9),
    }),
    easier: (p) => ({ ...p, max: Math.min(p.max, 10), count: Math.min(p.count, 5) }),
    generate: ({ stats, max, count }, rng, m) => {
      const stat = pick(rng, stats);
      let list = Array.from({ length: count }, () => randomInt(rng, 1, max));
      if (stat === "mode") {
        // Different numbers, with exactly one of them twice.
        const values = shuffle(
          rng,
          Array.from({ length: max }, (_, i) => i + 1),
        ).slice(0, count - 1);
        list = [values[0], ...values];
      }
      if (stat === "median" && list.length % 2 === 0) list.pop();
      if (stat === "mean") {
        const r = list.reduce((s, x) => s + x, 0) % list.length;
        if (r) list[0] += list.length - r; // a whole-number mean
      }
      const sorted = [...list].sort((a, b) => a - b);
      const sum = list.reduce((s, x) => s + x, 0);
      const answer =
        stat === "mode"
          ? list[0]
          : stat === "median"
            ? sorted[(sorted.length - 1) / 2]
            : stat === "mean"
              ? sum / list.length
              : sorted.at(-1)! - sorted[0];
      const work =
        stat === "mean"
          ? `${f(sum)} ÷ ${f(list.length)} = ${f(answer)}`
          : stat === "range"
            ? `${f(sorted.at(-1)!)} − ${f(sorted[0])} = ${f(answer)}`
            : sorted.map(f).join(", ");
      return {
        type: "numeric",
        prompt: m.mq.statQuestion(stat, shuffle(rng, list).map(f).join(", ")),
        answer,
        workedStep: m.mq.statStep(stat, work, f(answer)),
        facts: {
          kind: "steps",
          steps: [step(m.mq.statRule[stat]), step(m.mq.statStep(stat, work, f(answer)), work)],
        },
      };
    },
  }),

  chance: define({
    type: "multiple_choice",
    description: "Which colour are you most (or least) likely to pick from a bag of counters?",
    params: z.object({ colours: z.number().int().min(2).max(4) }),
    generate: ({ colours }, rng, m) => {
      const names = shuffle(rng, m.mq.colours).slice(0, colours);
      const counts = shuffle(rng, [1, 2, 3, 4, 5, 6, 7, 8]).slice(0, colours);
      const most = rng() < 0.5;
      const target = most ? Math.max(...counts) : Math.min(...counts);
      const answer = names[counts.indexOf(target)];
      const bag = names.map((n, i) => `${f(counts[i])} ${n}`).join(", ");
      return {
        type: "multiple_choice",
        prompt: m.mq.bagQuestion(bag, most),
        choices: names,
        answer,
        workedStep: m.mq.chanceStep(most, answer),
        facts: {
          kind: "steps",
          steps: [step(m.mq.chanceIdea), step(m.mq.chanceStep(most, answer))],
        },
      };
    },
  }),

  outcomes: define({
    type: "numeric",
    description: "How many possible outcomes: a coin, a dice, a spinner, or two of them together.",
    params: z.object({ combined: z.boolean() }),
    generate: ({ combined }, rng, m) => {
      const items = [
        { name: m.mq.coin, n: 2 },
        { name: m.mq.dice, n: 6 },
        { name: m.mq.spinner(f(4)), n: 4 },
        { name: m.mq.spinner(f(3)), n: 3 },
      ];
      const [a, b] = shuffle(rng, items);
      const answer = combined ? a.n * b.n : a.n;
      return {
        type: "numeric",
        prompt: combined ? m.mq.outcomesTwo(a.name, b.name) : m.mq.outcomesOne(a.name),
        answer,
        workedStep: combined
          ? m.mq.outcomesStep(`${f(a.n)} × ${f(b.n)} = ${f(answer)}`)
          : m.mq.outcomesStep(f(answer)),
        facts: {
          kind: "steps",
          steps: [
            step(combined ? m.mq.everyPair : m.mq.listOutcomes),
            step(m.mq.isAnswer(f(answer))),
          ],
        },
      };
    },
  }),
  // Grade 6 ATP: "Critically read and interpret data represented in ... Double bar graphs".
  "read-double-bar-graph": define({
    type: "numeric",
    description:
      "Read a double bar graph (two groups per category): one value, the difference between the two groups, or a group's total.",
    params: z.object({
      max: z.number().int().min(5).max(1000),
      bars: z.number().int().min(2).max(5),
    }),
    easier: (p, level) => ({ max: smaller(p.max, level, 10), bars: Math.min(p.bars, 2 + level) }),
    generate: ({ max, bars }, rng, m) => {
      const stepSize = max <= 10 ? 1 : max <= 20 ? 2 : max <= 50 ? 5 : max <= 100 ? 10 : 100;
      const [groupA, groupB] = m.mq.doubleBarGroups;
      const labels = shuffle(rng, m.mq.fruits).slice(0, bars);
      const top = Math.max(1, Math.floor(max / stepSize));
      const rows = labels.map((label) => {
        const a = stepSize * randomInt(rng, 1, top);
        let b = stepSize * randomInt(rng, 1, top);
        if (b === a) b = a === stepSize ? a + stepSize : a - stepSize;
        return { label, a, b };
      });
      const row = pick(rng, rows);
      const ask = pick(rng, ["value", "between", "total"] as const);
      const group = rng() < 0.5 ? 0 : 1;
      const name = group ? groupB : groupA;
      let prompt: string, answer: number, work: string;
      if (ask === "value") {
        answer = group ? row.b : row.a;
        prompt = m.mq.doubleBarValue(name, row.label);
        work = `${row.label}, ${name}: ${f(answer)}`;
      } else if (ask === "between") {
        const [hi, lo] = row.a >= row.b ? [row.a, row.b] : [row.b, row.a];
        answer = hi - lo;
        prompt = m.mq.doubleBarBetween(row.label);
        work = `${f(hi)} − ${f(lo)} = ${f(answer)}`;
      } else {
        const values = rows.map((r) => (group ? r.b : r.a));
        answer = values.reduce((x, y) => x + y, 0);
        prompt = m.mq.doubleBarTotal(name);
        work = `${values.map(f).join(" + ")} = ${f(answer)}`;
      }
      return {
        type: "numeric",
        prompt: `${m.mq.favouriteFruitTwoGrades}\n${prompt}`,
        answer,
        visual: {
          kind: "barGraph",
          bars: rows.map((r) => ({ label: r.label, value: r.a, value2: r.b })),
          step: stepSize,
          legend: [groupA, groupB],
        },
        workedStep: m.mq.graphStep(work),
        facts: {
          kind: "steps",
          steps: [step(m.mq.readDoubleBars), step(m.mq.graphStep(work), work)],
        },
      };
    },
  }),
} as const;
