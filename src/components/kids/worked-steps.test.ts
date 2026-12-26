import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { repeatsAnswer, workedSteps } from "./worked-steps";

describe("the worked step on the calm screens", () => {
  it("leaves out a step that only says the answer again", () => {
    const nb = "\u00a0";
    const list = `172${nb}671, 462${nb}826, 659${nb}275`;
    expect(workedSteps(`From smallest to biggest: ${list}.`, list)).toEqual([]);
    expect(workedSteps(`Van kleinste na grootste: ${list}.`, list)).toEqual([]);
    expect(workedSteps("So the answer is 42.", "42")).toEqual([]);
    expect(workedSteps("Die rivier het opgedroog.", "Die rivier het opgedroog")).toEqual([]);
    expect(workedSteps("  ", "42")).toEqual([]);
  });

  it("keeps every step that teaches something, even with the answer in it", () => {
    for (const [step, answer] of [
      ["35 + 7 = 42.", "42"],
      ["23 is odd: its last digit is 3.", "odd"],
      ["A whale is a mammal.", "A whale"],
      ["The 4 is in the tens place, so it is worth 40.", "40"],
      ["Not 142.", "42"],
    ]) {
      expect(repeatsAnswer(step, answer), step).toBe(false);
      expect(workedSteps(step, answer)).toEqual([step]);
    }
  });

  it("gives a long explanation in short steps, at the ends of its sentences only", () => {
    const why =
      "The Sun's pull on the Earth as a whole is much stronger; it holds the Earth in orbit. " +
      "Tides depend on how much harder a body pulls on the near side. The Moon is 3.5 times closer.";
    const steps = workedSteps(why, "the Moon");
    expect(steps.length).toBe(3);
    expect(steps[2]).toBe("The Moon is 3.5 times closer.");
  });

  it("never loses, adds or changes a word of any explanation in the question bank", () => {
    let seen = 0;
    const look = (o: unknown): void => {
      if (Array.isArray(o)) return o.forEach(look);
      if (!o || typeof o !== "object") return;
      const why = (o as { why?: unknown }).why;
      if (typeof why === "string") {
        seen++;
        const steps = workedSteps(why, "@");
        expect(steps.join(" ").replace(/\s+/g, " ")).toBe(why.trim().replace(/\s+/g, " "));
        for (const s of steps) expect(s).toMatch(/\S{2}|\S \S/);
      }
      Object.values(o).forEach(look);
    };
    for (const f of readdirSync("data/questions", { recursive: true, encoding: "utf8" }))
      if (f.endsWith(".json")) look(JSON.parse(readFileSync(`data/questions/${f}`, "utf8")));
    expect(seen).toBeGreaterThan(10_000);
  });
});
