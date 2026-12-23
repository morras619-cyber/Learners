/**
 * No false "can do it alone" from guessing, for every Term 1 journey file (as the D1-D3 review
 * B3 and N1 checks in skill-gap-pack.test.ts): whole engine journeys (v4.4 rules, step back on
 * where the file has one) with the pack's own choose and answer, for made-up answerers that only
 * guess (random taps, "0", random numbers of the answer's size). The engine's thresholds are not touched. Also: the typed question appears in every
 * check sitting, and a transfer kind is never one of the journey's own teaching or check kinds.
 */
import { describe, expect, it } from "vitest";
import { generateAny } from "@/diagnosis/registry";
import { messagesFor } from "@/i18n";
import { seededRng } from "@/practice/numbers";
import type { ChosenQuestion } from "@/learning/packs/grade6-fractions-questions";
import { runJourney } from "./fingerprint";
import { JOURNEYS } from "./load";

const NEW = JOURNEYS.filter((j) => j.file.forms.some((f) => f.template));
/** Whether a template kind's answer is typed (journey template kinds take no settings). */
const typed = (form: string) =>
  generateAny(form, {}, seededRng(1), messagesFor("en")).type === "numeric";
const target = (j: (typeof NEW)[number]) => j.file.skills.find((s) => s.kind === "target")!;

type Guess = (c: ChosenQuestion, rng: () => number) => string | null;
/** Taps at random; types "0" when it must type. */
const tapper: Guess = (c, rng) =>
  c.question.type === "multiple_choice"
    ? c.question.choices[Math.floor(rng() * c.question.choices.length)].key
    : "0";
/** Taps at random; types a random number of the right size (0 to twice the answer, at least 0-10). */
const typer: Guess = (c, rng) => {
  const q = c.question;
  if (q.type === "multiple_choice") return q.choices[Math.floor(rng() * q.choices.length)].key;
  const top = Math.max(10, 2 * Number(q.answer));
  return String(Math.floor(rng() * (top + 1)));
};
/** Right on every tap, a random guess on every typed answer. */
const tapsOnly: Guess = (c, rng) =>
  c.question.type === "multiple_choice" ? c.question.answer : typer(c, rng);
/** Right 85% of the time. */
const strong: Guess = (c, rng) => (rng() < 0.85 ? c.question.answer : typer(c, rng));

describe.each(NEW.map((j) => [j.file.pack.key, j] as const))("%s", (_, j) => {
  const skill = target(j).code;
  const stepBack = j.pack.earlierSkill(skill) !== null;
  const confirmed = (g: Guess, seeds: number) => {
    let n = 0;
    for (let seed = 1; seed <= seeds; seed++) {
      const { trace } = runJourney(j.pack, skill, g, seed, seed % 2 ? "af" : "en", stepBack);
      if (trace.decisions.some((d) => d.kind === "independent-confirmed")) n++;
    }
    return n;
  };

  it("random tappers and random typers never reach 'can do it alone'", () => {
    expect(confirmed(tapper, 500)).toBe(0);
    expect(confirmed(typer, 500)).toBe(0);
    expect(confirmed(tapsOnly, 300)).toBe(0);
  }, 120_000);

  it("a random guesser almost never makes 'the explanation worked' (small answer ranges)", () => {
    // With answers 0 to 5 (Grade 1) or 0 to 20 (Grade 2), a random typed guess is sometimes
    // right, so 3 of 4 after a lesson happens by luck in 4 (Grade 1) and 2 (Grade 2) of 2000
    // made-up journeys (0 for Grades 3-5). "Can do it alone" still needs more (tested above).
    // Recorded as an open question (docs/open-questions.md row 279); the engine is unchanged.
    let worked = 0;
    for (let seed = 1; seed <= 2000; seed++) {
      const { trace } = runJourney(j.pack, skill, typer, seed, "en", stepBack);
      if (trace.decisions.some((d) => d.kind === "explanation-worked")) worked++;
    }
    expect(worked).toBeLessThanOrEqual(j.file.pack.grades[0] <= 2 ? 10 : 0);
  }, 120_000);

  it("a strong child can reach 'can do it alone', with typed questions in every check sitting", () => {
    let alone = 0;
    for (let seed = 1; seed <= 60; seed++) {
      const { trace, asked } = runJourney(j.pack, skill, strong, seed, "en", stepBack);
      if (trace.decisions.some((d) => d.kind === "independent-confirmed")) alone++;
      for (const day of new Set(asked.filter((a) => a.purpose === "check").map((a) => a.day))) {
        const forms = asked.filter((a) => a.purpose === "check" && a.day === day);
        expect(forms.some((a) => typed(a.form))).toBe(true);
      }
    }
    expect(alone).toBeGreaterThan(0);
  }, 120_000);

  it("transfer kinds are none of the teaching or check kinds, and a different template", () => {
    const gap = j.pack.gapKinds(skill);
    const used = new Set([...gap.kinds, ...gap.application].map((k) => k.form));
    const tpl = (id: string) => j.file.forms.find((f) => f.id === id)!.template;
    for (const t of j.pack.transferKinds(skill, null).kinds) {
      expect(used.has(t.form)).toBe(false);
      expect([...used].map(tpl)).not.toContain(tpl(t.form));
    }
  });
});
