/**
 * "Use your clue" (DRAFT) over every content question in the files: it is made only from what the
 * child already has, and nothing in it tells which answer is right.
 */
import { describe, expect, it } from "vitest";
import { askedQuestions } from "./bank";
import { asksNot, clueLesson, clueState, states } from "./clue";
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
        for (const f of ["choose_all", "match", "choose_one", "word_bank"])
          expect(has, `${lang} ${young} ${f}`).toContain(`${lang} ${young} ${f}`);
  });

  it("says exactly the same whichever answer is right", () => {
    for (const { q, l } of shown) {
      for (const right of q.options) {
        const other = clueLesson({ ...q, right: [right] });
        // Left out, when the hint would give THIS answer away; otherwise word for word the same.
        if (other) expect(other, q.id).toEqual(l);
      }
    }
  });

  it("holds every answer next to the clue once, and shows the hint once in each way", () => {
    for (const { q, l } of shown) {
      const judge = l.steps.flatMap((s) => (s.act?.kind === "judge" ? [s.act] : []));
      // One screen with something to do, and at most one other way: the question beside the clue.
      expect(l.steps).toHaveLength(1);
      if (l.another) expect(l.another.map((s) => [s.show, s.clue])).toEqual([[[q.prompt], q.hint]]);
      // A true or false statement is never weighed against its clue: that is the question again.
      expect(q.format).not.toBe("true_false");
      expect(states(q.hint), q.hint).toBe(true);
      expect(asksNot(q.prompt), q.prompt).toBe(false);
      expect(judge).toHaveLength(1);
      expect(judge[0].clue).toBe(q.hint);
      expect(judge[0].items.map((i) => i.text)).toEqual(q.options);
      expect(l.steps.filter((s) => s.clue)).toHaveLength(0);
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
      hint: "A mammal is an animal that feeds its babies milk.",
    };
    expect(clueState(q)).toBe("ok");
    expect(clueState({ ...q, hint: "Think of milk." })).toBe("short");
    expect(clueState({ ...q, hint: "Dolphins are animals that feed their babies milk." })).toBe(
      "gives",
    );
    expect(clueState({ ...q, hint: "Which one feeds its babies milk?" })).toBe("vague");
    expect(clueState({ ...q, hint: "Think about what each animal eats." })).toBe("vague");
    expect(clueState({ ...q, prompt: "Which one is NOT a mammal?" })).toBe("not");
    expect(clueState({ ...q, format: "true_false", options: [], right: ["false"] })).toBe("other");
  });

  it("tells a hint that states something from one that only sends the child looking", () => {
    for (const hint of [
      "Needs are things people cannot live without.",
      "Think of coal: fossil fuels formed from the remains of plants and are burnt.",
      "Sekondêre kleure word gemaak deur twee primêre kleure te meng.",
    ])
      expect(states(hint), hint).toBe(true);
    for (const hint of [
      "Where is a magnet's pull strongest?",
      "Think about how a plant begins.",
      "Kyk na elke ding in die groep.",
      "Vier van hulle help 'n dier beweeg.",
      "Living things and their surroundings.",
    ])
      expect(states(hint), hint).toBe(false);
  });

  it("hears a question that asks for what does not fit, and only that", () => {
    for (const p of ["Which one is NOT an insect?", "Watter van hierdie is nie 'n brandstof nie?"])
      expect(asksNot(p), p).toBe(true);
    for (const p of ["Which of these is reusing, not recycling?", "Watter is nie-hernubaar?"])
      expect(asksNot(p), p).toBe(false);
  });
});
