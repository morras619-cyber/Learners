/** The tip after a first mistake: something to do, short, and never the child's own answer. */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { messagesFor } from "@/i18n";
import { howToMessagesFor } from "@/i18n/how-to";
import { firstMove } from "./first-move";
import { HOW_TO_KINDS, howToLesson } from "./how-to";
import { questionAtLevel } from "./levels";
import { seededRng } from "./numbers";
import { safeMove } from "./safe-move";

type Row = { templateKey: string; params: unknown };

describe("firstMove", () => {
  it.each([
    ["Now you try. Start with the ones. Then the tens.", "Start with the ones. Then the tens."],
    // What goes with the first move stays with it, or the tip becomes untrue.
    [
      "Now your number. Which digit has no part? Write it. Then write a 0 for every place after it.",
      "Which digit has no part? Write it. Then write a 0 for every place after it.",
    ],
    // The "what if" part goes: it comes later, and here it says the answer.
    [
      "Now your numbers. Make two rows and match. Nothing left over? Then they are equal.",
      "Make two rows and match.",
    ],
    ["Now you try. Which number is bigger? Start there.", "Which number is bigger? Start there."],
    ["Nou jou getalle. Tel. Watter een sê jy laaste?", "Tel. Watter een sê jy laaste?"],
    [
      "Yours has whole numbers too. Do the pieces first.",
      "Yours has whole numbers too. Do the pieces first.",
    ],
    ["Now you try.", "Now you try."],
  ])("%s", (closing, move) => expect(firstMove(closing)).toBe(move));

  it("is dropped when it says the child's own answer", () => {
    const steps = [
      { say: "Now you try. Open 1 from the left.", scene: { kind: "lines", lines: [] } },
    ];
    const at = (answer: string) => safeMove(steps as never, { prompt: "11 − 10 = ?", answer });
    expect(at("1")).toBeNull();
    expect(at("7")).toBe("Open 1 from the left.");
  });
});

/** Lines that were false or empty for some children (independent review, December 2026). */
const zeros = /\b0\b|worth|werd/;
const digitsFirst = /more digits|meer syfers/;
const isEmpty =
  /^(Draw it|Draw a bar|Read the key|Look at the number after ÷|Teken dit|Tel|Count)\.$/;

describe.each(["en", "af"] as const)("every draft lesson, %s", (lang) => {
  it("gives a short first move that never says the answer", () => {
    const m = messagesFor(lang);
    const moves = new Map<string, string>();
    let kinds = 0;
    let withZeros = 0;
    let lengths = 0;
    for (let grade = 1; grade <= 7; grade++) {
      const file = `data/curriculum/grade${grade}_maths_question_templates.json`;
      const { questions } = JSON.parse(readFileSync(file, "utf8")) as { questions: Row[] };
      for (const row of questions.filter((q) => HOW_TO_KINDS.includes(q.templateKey)))
        for (const level of [1, 2, 3] as const)
          for (let seed = 0; seed < 4; seed++) {
            const own = questionAtLevel(
              row.templateKey,
              row.params as never,
              level,
              seededRng(seed),
              m,
            );
            const answer = String(own.answer);
            const lesson = howToLesson(row.templateKey, {
              own: {
                prompt: own.prompt,
                choices: own.type === "multiple_choice" ? own.choices : undefined,
                answer,
                says: own.facts.kind === "steps" ? own.facts.steps.map((s) => s.say) : [],
              },
              params: row.params,
              grade,
              rng: seededRng(seed + 50),
              m,
              h: howToMessagesFor(lang),
            });
            if (!lesson) continue;
            kinds++;
            const move = safeMove(lesson.steps, { prompt: own.prompt, answer });
            const at = `${grade} ${own.prompt} -> ${answer}: ${move}`;
            if (row.templateKey === "expand-number" && Number(answer) >= 10 && move) {
              expect(move, at).toMatch(zeros);
              withZeros++;
            }
            const pair = own.prompt.replace(/(\d)[\s\u00a0](?=\d{3})/g, "$1").match(/\d+/g) ?? [];
            if (row.templateKey === "compare-symbol" && pair[0]?.length !== pair[1]?.length) {
              if (Math.max(...pair.map(Number)) >= 100) {
                expect(move, at).toMatch(digitsFirst);
                lengths++;
              }
            }
            if (move) expect(move, at).not.toMatch(isEmpty);
            if (move) moves.set(move, `${grade} ${row.templateKey} ${own.prompt} -> ${answer}`);
          }
    }
    expect(kinds).toBeGreaterThan(500);
    expect(withZeros).toBeGreaterThan(5);
    expect(lengths).toBeGreaterThan(5);
    for (const [move, from] of moves) {
      expect(move.length, `${move} (${from})`).toBeLessThanOrEqual(100);
      expect(move, from).not.toMatch(/^(Now you|Now your|Nou jy|Nou jou|Probeer nou)\b/);
      expect(move, from).toMatch(/\.$|\?$/);
    }
  });
});
