/** The line under a drawing is a sum or a whole sentence, never half a sentence. */
import { describe, expect, it } from "vitest";
import { HOW_TO_KINDS } from "./index";
import { pictureOf } from "./act";
import { both, lessons, plain } from "./test-lessons";
import { sumSaid } from "./under";

describe("the line under a drawing", () => {
  it("keeps the sum, or else the whole Afrikaans sentence", () => {
    expect(sumSaid("Dus is 188 ÷ 12 = 15 res 8.")).toBe("188 ÷ 12 = 15 res 8");
    expect(sumSaid("Dus het 2 groen gekies.")).toBe("Dus het 2 groen gekies");
    expect(sumSaid("So 2 chose green.")).toBe("2 chose green");
    expect(sumSaid("The hours stay: 11:45 a.m.")).toBe("11:45 a.m.");
    expect(sumSaid("Die ure bly: 11:45 vm.")).toBe("11:45 vm.");
  });

  it("no line starts with the verb that came after 'Dus', and a.m. keeps its full stop", () => {
    const bad = new Set<string>();
    let seen = 0;
    for (const key of HOW_TO_KINDS)
      for (const { lesson, lang } of lessons(key, 2))
        for (const step of both(lesson).flat()) {
          const mark = pictureOf(step).mark;
          if (mark?.on !== "sum") continue;
          seen++;
          const t = plain(mark.text);
          if (
            lang === "af" &&
            /^(?:Is|Het|Bly|Kry|Gaan|Kom|Word|Staan|Land|Tel|Maak|Lê|Moet|Kan) (?!saam|by)/.test(t)
          )
            bad.add(`${key}: ${t}`);
          if (/(?:[ap]\.m|[vn]m)$/.test(t)) bad.add(`${key}: ${t}`);
        }
    expect([...bad]).toEqual([]);
    expect(seen).toBeGreaterThan(500);
  }, 120_000);
});
