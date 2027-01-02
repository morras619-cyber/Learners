/**
 * Stage 38d: Grade 7 Economic and Management Sciences money sums. The code makes the amounts
 * (in rand) and works out every answer, as for Maths. Which objective uses which template is
 * data: data/curriculum/grade7_ems_question_templates.json.
 *
 * - Profit or loss: income and expenses; choose "Profit of R..." or "Loss of R...".
 * - Net worth: what you own (assets) minus what you owe (liabilities).
 * - Budget: income minus planned spending; what is left to save.
 * - Trading profit: buy items at a cost price, sell at a selling price.
 * - Total cost: a fixed cost plus a variable cost for each item.
 *
 * Amounts are whole rand, in steps of 10 (or 5 for small prices), so the sums are about the
 * money words, not long arithmetic. Answers are never below zero.
 */
import { z } from "zod";
import { formatNumber as f, randomInt, shuffle } from "../numbers";
import { define } from "../template-kit";
import { step } from "./kit";

const R = (n: number) => `R${f(n)}`;
/** A whole number of tens between lo and hi (both rounded to tens). */
const tens = (rng: () => number, lo: number, hi: number) =>
  10 * randomInt(rng, Math.ceil(lo / 10), Math.max(Math.ceil(lo / 10), Math.floor(hi / 10)));

const maxOnly = z.object({ max: z.number().int().min(100).max(1_000_000) });
const easierMax = (p: { max: number }, level: 1 | 2) => ({
  max: Math.max(100, Math.min(p.max, level === 1 ? 500 : 2000)),
});

export const EMS_TEMPLATES = {
  "ems.profit-loss": define({
    type: "multiple_choice",
    description: "Income and expenses: was there a profit or a loss, and how much?",
    params: maxOnly,
    easier: easierMax,
    generate: ({ max }, rng, m) => {
      const income = tens(rng, 50, max);
      let expenses = income;
      while (expenses === income) expenses = tens(rng, 50, max);
      const profit = income > expenses;
      const diff = Math.abs(income - expenses);
      const word = (isProfit: boolean, n: number) =>
        isProfit ? m.mq.ems.profitOf(R(n)) : m.mq.ems.lossOf(R(n));
      const answer = word(profit, diff);
      const choices = shuffle(rng, [
        answer,
        word(!profit, diff),
        word(profit, income + expenses),
        word(!profit, income + expenses),
      ]);
      const sum = profit
        ? `${R(income)} − ${R(expenses)} = ${R(diff)}`
        : `${R(expenses)} − ${R(income)} = ${R(diff)}`;
      return {
        type: "multiple_choice",
        prompt: m.mq.ems.profitLoss(R(income), R(expenses)),
        choices,
        answer,
        workedStep: m.mq.ems.profitLossStep(profit, sum),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.ems.compareIncome(profit)),
            step(m.mq.ems.profitLossStep(profit, sum), sum),
          ],
        },
      };
    },
  }),

  "ems.net-worth": define({
    type: "numeric",
    description: "A personal statement of net worth: assets minus liabilities.",
    params: maxOnly,
    easier: easierMax,
    generate: ({ max }, rng, m) => {
      const [a1, a2] = shuffle(rng, m.mq.ems.assets).slice(0, 2);
      const [l1] = shuffle(rng, m.mq.ems.liabilities);
      const x = tens(rng, 20, max / 2);
      const y = tens(rng, 20, max / 2);
      const owe = tens(rng, 10, Math.max(10, x + y - 10));
      const worth = x + y - owe;
      const sum = `${R(x)} + ${R(y)} − ${R(owe)} = ${R(worth)}`;
      return {
        type: "numeric",
        prompt: m.mq.ems.netWorth(a1, R(x), a2, R(y), l1, R(owe)),
        answer: worth,
        workedStep: m.mq.ems.netWorthStep(sum),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.ems.addAssets, `${R(x)} + ${R(y)} = ${R(x + y)}`),
            step(m.mq.ems.netWorthStep(sum), sum),
          ],
        },
      };
    },
  }),

  "ems.budget": define({
    type: "numeric",
    description: "A budget: income minus planned expenses; how much is left to save.",
    params: maxOnly,
    easier: easierMax,
    generate: ({ max }, rng, m) => {
      const income = tens(rng, 60, max);
      const [e1, e2] = shuffle(rng, m.mq.ems.spending).slice(0, 2);
      const a = tens(rng, 10, Math.max(10, income / 2 - 10));
      const b = tens(rng, 10, Math.max(10, income - a - 10));
      const left = income - a - b;
      const sum = `${R(income)} − ${R(a)} − ${R(b)} = ${R(left)}`;
      return {
        type: "numeric",
        prompt: m.mq.ems.budget(R(income), e1, R(a), e2, R(b)),
        answer: left,
        workedStep: m.mq.ems.budgetStep(sum),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.ems.addExpenses, `${R(a)} + ${R(b)} = ${R(a + b)}`),
            step(m.mq.ems.budgetStep(sum), sum),
          ],
        },
      };
    },
  }),

  "ems.trading-profit": define({
    type: "numeric",
    description: "Buying and selling: profit = (selling price − cost price) × number sold.",
    params: z.object({
      maxItems: z.number().int().min(2).max(500),
      maxPrice: z.number().int().min(10).max(1000),
    }),
    easier: (p, level) => ({
      maxItems: Math.max(2, Math.min(p.maxItems, level === 1 ? 10 : 50)),
      maxPrice: Math.max(10, Math.min(p.maxPrice, level === 1 ? 20 : 100)),
    }),
    generate: ({ maxItems, maxPrice }, rng, m) => {
      const [thing] = shuffle(rng, m.mq.ems.stock);
      const n = randomInt(rng, 2, maxItems);
      const cost = 5 * randomInt(rng, 1, Math.max(1, Math.floor(maxPrice / 5) - 1));
      const sell = cost + 5 * randomInt(rng, 1, Math.max(1, Math.floor((maxPrice - cost) / 5)));
      const each = sell - cost;
      const profit = n * each;
      return {
        type: "numeric",
        prompt: m.mq.ems.trading(thing, f(n), R(cost), R(sell)),
        answer: profit,
        workedStep: m.mq.ems.tradingStep(R(each), f(n), R(profit)),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.ems.profitEach, `${R(sell)} − ${R(cost)} = ${R(each)}`),
            step(
              m.mq.ems.tradingStep(R(each), f(n), R(profit)),
              `${R(each)} × ${f(n)} = ${R(profit)}`,
            ),
          ],
        },
      };
    },
  }),

  "ems.total-cost": define({
    type: "numeric",
    description: "Costs for a stall: a fixed cost plus a variable cost for each item made.",
    params: z.object({
      maxItems: z.number().int().min(2).max(500),
      maxFixed: z.number().int().min(10).max(10_000),
    }),
    easier: (p, level) => ({
      maxItems: Math.max(2, Math.min(p.maxItems, level === 1 ? 10 : 50)),
      maxFixed: Math.max(10, Math.min(p.maxFixed, level === 1 ? 100 : 500)),
    }),
    generate: ({ maxItems, maxFixed }, rng, m) => {
      const [thing] = shuffle(rng, m.mq.ems.stock);
      const n = randomInt(rng, 2, maxItems);
      const fixed = tens(rng, 10, maxFixed);
      const each = randomInt(rng, 1, 20);
      const variable = n * each;
      const total = fixed + variable;
      return {
        type: "numeric",
        prompt: m.mq.ems.totalCost(R(fixed), thing, f(n), R(each)),
        answer: total,
        workedStep: m.mq.ems.totalCostStep(`${R(fixed)} + ${R(variable)} = ${R(total)}`),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.ems.variableCost, `${f(n)} × ${R(each)} = ${R(variable)}`),
            step(
              m.mq.ems.totalCostStep(`${R(fixed)} + ${R(variable)} = ${R(total)}`),
              `${R(fixed)} + ${R(variable)} = ${R(total)}`,
            ),
          ],
        },
      };
    },
  }),
} as const;
