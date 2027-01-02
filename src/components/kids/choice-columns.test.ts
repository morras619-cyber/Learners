/** LE9.26: answers with big numbers were cut off at the side of a phone (found by e2e/devices.spec.ts). */
import { readdirSync, readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LEVELS, questionAtLevel } from "@/practice/levels";
import { seededRng } from "@/practice/numbers";
import type { TEMPLATES } from "@/practice/templates";
import { ChoiceText } from "./ChoiceText";
import { calmChoices, choiceColumns, pieces } from "./choice-columns";

const nb = "\u00a0";
/** Room for one piece in large letters (30px) at 320px: beside another note, or on its own. */
const ROOM = { "grid-cols-2": 7, "grid-cols-1": 15 } as const;

describe("the layout of the answers", () => {
  it("keeps short answers side by side and gives long numbers a line of their own", () => {
    expect(choiceColumns(["12", "14", "16", "18"])).toBe("grid-cols-2");
    expect(choiceColumns(["1, 2, 3", "3, 2, 1"])).toBe("grid-cols-2");
    expect(choiceColumns(["<", "=", ">"])).toBe("grid-cols-1");
    expect(choiceColumns([`806${nb}768${nb}423, 99`, "1, 2"])).toBe("grid-cols-1");
  });

  it("calm look: whole answers on one line, or one under the other and easy to compare", () => {
    expect(calmChoices(["12", "14", "16", "18"]).columns).toBe("grid-cols-2");
    // Three very short answers share a row; otherwise three go one under the other.
    expect(calmChoices(["<", "=", ">"]).columns).toBe("grid-cols-3");
    expect(calmChoices(["23", "13", "130"]).columns).toBe("grid-cols-3");
    expect(calmChoices(["2 313", "13", "130"]).columns).toBe("grid-cols-1");
    // Every piece fits beside another, but the whole list does not: "16, 18, 21," / "19".
    const short = calmChoices(["16, 18, 21, 19", "16, 18, 19, 21", "21, 19", "18, 16"]);
    expect(short).toEqual({ columns: "grid-cols-1", words: "text-3xl" });
    const list = `806${nb}768${nb}423, 99${nb}165, 7`;
    expect(calmChoices([list, "1, 2"])).toEqual({
      columns: "grid-cols-1",
      words: "text-left text-xl tabular-nums",
    });
  });

  it("may break a long number between its groups of three only, and changes no words", () => {
    const text = `806${nb}768${nb}423, 99${nb}165`;
    const html = renderToStaticMarkup(createElement(ChoiceText, { text }));
    expect(html.replace(/<[^>]+>/g, "")).toBe(text);
    expect(html.match(/<wbr\/>/g)).toHaveLength(3);
    expect(html).not.toMatch(/\d<wbr/);
  });

  it("leaves room for every piece of every choice, for every maths template of every grade", () => {
    const dir = "data/curriculum/";
    const files = readdirSync(dir).filter((f) => f.endsWith("maths_question_templates.json"));
    expect(files.length).toBeGreaterThan(0);
    const rng = seededRng(11);
    const tooLong = new Set<string>();
    for (const f of files) {
      const { questions } = JSON.parse(readFileSync(dir + f, "utf8")) as {
        questions: { templateKey: keyof typeof TEMPLATES; params: unknown }[];
      };
      for (const q of questions)
        for (const level of LEVELS)
          for (let i = 0; i < 20; i++) {
            const g = questionAtLevel(q.templateKey, q.params, level, rng);
            if (g.type !== "multiple_choice") continue;
            const room = ROOM[choiceColumns(g.choices)];
            for (const piece of g.choices.flatMap(pieces))
              if (piece.length > room) tooLong.add(`${f} ${q.templateKey}: ${piece}`);
          }
    }
    expect([...tooLong]).toEqual([]);
  });
});
