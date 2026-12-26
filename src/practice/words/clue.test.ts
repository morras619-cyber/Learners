/**
 * "Use your clue" (DRAFT) over every content question in the files: it is made only from what the
 * child already has, and nothing in it tells which answer is right.
 */
import { describe, expect, it } from "vitest";
import { askedQuestions } from "./bank";
import { clueLesson, clueState } from "./clue";
import { wordKind } from "./kinds";

const bank = askedQuestions(process.cwd()).filter((q) => wordKind(q) === "clue");
const shown = bank.flatMap((q) => {
  const l = clueLesson(q);
  return l ? [{ q, l }] : [];
});

describe("clueLesson", () => {
  it("is there for content questions in both languages and both grade bands", () => {
    const has = new Set(shown.map(({ q }) => `${q.language} ${q.grade <= 3} ${q.format}`));
    for (const lang of ["en", "af"])
      for (const young of [true, false])
        for (const f of ["true_false", "choose_all", "match", "choose_one", "word_bank"])
          expect(has, `${lang} ${young} ${f}`).toContain(`${lang} ${young} ${f}`);
  });

  it("says exactly the same whichever answer is right", () => {
    for (const { q, l } of shown) {
      const others = q.format === "true_false" ? ["true", "false"] : q.options;
      for (const right of others) {
        const other = clueLesson({ ...q, right: [right] });
        // Left out, when the hint would give THIS answer away; otherwise word for word the same.
        if (other) expect(other, q.id).toEqual(l);
      }
    }
  });

  it("holds every answer next to the clue once, and shows the hint once in each way", () => {
    for (const { q, l } of shown) {
      const judge = l.steps.flatMap((s) => (s.act?.kind === "judge" ? [s.act] : []));
      // Every screen has something to look at or to do, and the last one something to do.
      for (const way of [l.steps, l.another ?? l.steps]) {
        expect(way.every((s) => s.show || s.act)).toBe(true);
        expect(way.at(-1)!.act).toBeDefined();
      }
      // "Does it fit?" cannot be asked of a clue that is a question.
      if (q.format === "true_false") expect(l.steps[1].say).toMatch(/be right\?|reg wees\?/);
      expect(judge).toHaveLength(1);
      expect(judge[0].clue).toBe(q.hint);
      expect(judge[0].items.map((i) => i.text)).toEqual(
        q.format === "true_false" ? [q.prompt] : q.options,
      );
      expect(l.steps.filter((s) => s.clue)).toHaveLength(0);
      for (const way of [l.steps, l.another ?? []]) expect(way.length).toBeLessThanOrEqual(4);
    }
  });

  it("is left out when the hint is too short, or says the answer", () => {
    const q = {
      subject: "NST",
      grade: 5,
      language: "en" as const,
      format: "choose_one" as const,
      prompt: "Which one is a mammal?",
      options: ["a dolphin", "a shark", "a snail"],
      right: ["a dolphin"],
      hint: "Which one feeds its babies milk?",
    };
    expect(clueState(q)).toBe("ok");
    expect(clueState({ ...q, hint: "Think of milk." })).toBe("short");
    expect(clueState({ ...q, hint: "Dolphins feed their babies milk." })).toBe("gives");
    const tf = { ...q, format: "true_false" as const, options: [], right: ["false"] };
    expect(
      clueState({
        ...tf,
        prompt: "The Sun moves around the Earth.",
        hint: "The Earth moves around the Sun.",
      }),
    ).toBe("gives");
  });
});
