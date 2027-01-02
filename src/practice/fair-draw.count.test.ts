/**
 * Never a question with one button, and no fewer choices than the template itself gives. The same
 * questions are drawn twice: first as the templates are, then with fair-draw.ts loaded. The KABV words
 * (GGD) come with fair-draw.ts, so they are loaded first: only the choices are compared here.
 */
import { expect, it } from "vitest";
// The Afrikaans words that fair-draw.ts also loads, before the first draw: only the choices may differ.
import "@/i18n/kabv-terms";
import { choiceDraws } from "./true-draws";

const seed = Number(process.env.LIKE_SEED ?? Math.floor(Math.random() * 1e9));

it(`keeps enough to choose from in every kind, level and language (LIKE_SEED=${seed})`, async () => {
  const before = new Map([...choiceDraws(25, seed)].map((x) => [x.seed, x.q]));
  await import("./fair-draw");
  const bad: string[] = [];
  let replaced = 0;
  for (const { key, q, m, seed: at, params } of choiceDraws(25, seed)) {
    const old = before.get(at)!;
    if (q.type !== "multiple_choice" || old.type !== "multiple_choice") continue;
    const line = `${at} ${key} ${q.answer} [${old.choices}] -> [${q.choices}]`;
    if (q.choices.length < 2 || !q.choices.includes(q.answer)) bad.push(line);
    if (new Set(q.choices).size !== q.choices.length) bad.push(`twice: ${line}`);
    if (key !== "decimal-place-value") {
      // The question, its answer and the place of every other choice stay.
      if (old.prompt !== q.prompt || old.answer !== q.answer) bad.push(`other: ${line}`);
      if (old.choices.join() !== q.choices.join()) replaced++;
    }
    if (q.choices.length >= old.choices.length) continue;
    // Grades 1 to 3 know four flat shapes, and four solids in Grade 2. A square is a rectangle and a
    // cube is a rectangular prism, so three names are left there: one fewer, never less.
    const { shapes = [], solids = [] } = params as Record<string, string[] | undefined>;
    const few =
      (q.answer === m.mq.shapeName.square &&
        shapes.length === 4 &&
        shapes.every((x) => /^(circle|triangle|square|rectangle)$/.test(x))) ||
      (q.answer === m.mq.solidName.cube && solids.length === 4 && solids.includes("sphere"));
    if (!few || q.choices.length !== 3) bad.push(`fewer: ${line}`);
  }
  expect(bad).toEqual([]);
  expect(replaced).toBeGreaterThan(50);
}, 120_000);
