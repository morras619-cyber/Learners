/**
 * Smart Teaching Board (docs/specs/wraggies-smart-teaching-board.md): the trusted steps.
 * - every board a generator makes passes the exact check, in English and Afrikaans, at every
 *   level and size, and its last step is the marked answer;
 * - steps come only from the set of marked quantities, never their order or the prompt's words;
 * - a board that disagrees with the answer, or was made for another prompt, is never offered;
 * - the screen's view holds places and labels only.
 */
import { describe, expect, it, vi } from "vitest";
import { messagesFor } from "@/i18n";
import { seededRng } from "./numbers";
import { generateQuestion } from "./templates";
import {
  answerExact,
  boardView,
  checkBoard,
  fractionOfBoard,
  rateBoard,
  revealBoard,
  trustedBoard,
  type BoardModel,
} from "./board";

const en = messagesFor("en");
const af = messagesFor("af");
const f = (n: number) => String(n);
const words = { ready: "r", notEnough: "n", next: "x" };

function generated(key: string, params: unknown, seed: number, m = en) {
  const g = generateQuestion(key, params, seededRng(seed), m);
  return { g, board: g.board! };
}

describe("boards made by the generators", () => {
  const cases = [
    ["ratio-rate", { kinds: ["rate"], max: 100 }],
    ["ratio-rate", { kinds: ["rate"], max: 500 }],
    ["fraction-of", { denominators: [2, 3, 4, 5, 6, 8, 10, 12], max: 240, words: false }],
    ["fraction-of", { denominators: [2, 3, 4], max: 24, words: true }],
  ] as const;
  for (const [key, params] of cases) {
    it(`${key} ${JSON.stringify(params)}: every board checks against the answer`, () => {
      for (const m of [en, af]) {
        for (let seed = 1; seed <= 400; seed++) {
          const { g, board } = generated(key, params, seed, m);
          expect(board).toBeDefined();
          expect(checkBoard(board, g.prompt, String(g.answer))).toEqual([]);
          // Each quantity's place really is its text in the prompt.
          for (const q of board.quantities) expect(g.prompt.slice(q.start, q.end)).toMatch(/\S/);
        }
      }
    });
  }

  it("a share-in-a-ratio question has no board (not supported yet)", () => {
    const { g } = generated("ratio-rate", { kinds: ["share"], max: 100 }, 3);
    expect(g.board).toBeUndefined();
  });
});

describe("Demonstration A: 4 pens cost R116. How many rand do 7 pens cost?", () => {
  const board = rateBoard(en.mq, f, 4, 29, 7);

  it("is the founder's sentence, with R116 as one quantity", () => {
    expect(board.prompt).toBe("4 pens cost R116. How many rand do 7 pens cost?");
    expect(board.quantities.map((q) => q.label)).toEqual(["4 pens", "R116", "7 pens"]);
    expect(board.prompt.slice(board.quantities[1].start, board.quantities[1].end)).toBe("R116");
    expect(checkBoard(board, board.prompt, "203")).toEqual([]);
  });

  it("4 alone names the quantity and gives no operation", () => {
    expect(revealBoard(board, ["count"], 0)).toEqual({ steps: [], more: false, notEnough: false });
  });

  it("4 and R116 give 116 ÷ 4 = 29 and why, in either order", () => {
    const one = revealBoard(board, ["count", "cost"], 0);
    expect(one.steps).toEqual([
      { text: "116 ÷ 4 = 29", say: "We divide R116 by 4 to find the cost of one pen." },
    ]);
    expect(revealBoard(board, ["cost", "count"], 0)).toEqual(one);
  });

  it("then 7 gives 29 × 7 = 203 and why", () => {
    const two = revealBoard(board, ["cost", "count", "want"], 0);
    expect(two.steps.map((s) => s.text)).toEqual(["116 ÷ 4 = 29", "29 × 7 = 203"]);
    expect(two.steps[1].say).toBe("One pen costs R29. We want 7 pens, so we multiply by 7.");
    // Any order of the same three marks.
    expect(revealBoard(board, ["want", "count", "cost"], 0)).toEqual(two);
  });

  it("marks that fit no step get the neutral prompt, never a guess", () => {
    expect(revealBoard(board, ["count", "want"], 0)).toEqual({
      steps: [],
      more: false,
      notEnough: true,
    });
    expect(revealBoard(board, ["cost", "want"], 0).steps).toEqual([]);
  });

  it("removing a mark takes away the steps that needed it", () => {
    expect(revealBoard(board, ["count", "want"], 0).steps).toEqual([]);
    expect(revealBoard(board, ["count", "cost"], 0).steps).toHaveLength(1);
    expect(revealBoard(board, [], 0).steps).toEqual([]);
  });

  it("Afrikaans: the same steps in the child's language", () => {
    const b = rateBoard(af.mq, f, 4, 29, 7);
    expect(b.prompt).toBe("4 penne kos R116. Hoeveel rand kos 7 penne?");
    expect(b.quantities.map((q) => q.label)).toEqual(["4 penne", "R116", "7 penne"]);
    const r = revealBoard(b, ["count", "cost", "want"], 0);
    expect(r.steps.map((s) => s.text)).toEqual(["116 ÷ 4 = 29", "29 × 7 = 203"]);
    expect(r.steps[0].say).toBe("Ons deel R116 deur 4 om die prys van een pen te kry.");
  });
});

describe("Demonstration B: What is 3/4 of 20?", () => {
  const board = fractionOfBoard(en.mq, f, "3/4", 3, 4, 20);

  it("marking the fraction and the whole gives 20 ÷ 4 = 5 first, about the denominator", () => {
    expect(board.prompt).toBe("What is 3/4 of 20?");
    const r = revealBoard(board, ["whole", "fraction"], 0);
    expect(r.steps.map((s) => s.text)).toEqual(["20 ÷ 4 = 5"]);
    expect(r.steps[0].say).toContain("denominator 4");
    expect(r.more).toBe(true);
  });

  it("Next step then gives 5 × 3 = 15, about the numerator", () => {
    const r = revealBoard(board, ["fraction", "whole"], 1);
    expect(r.steps.map((s) => s.text)).toEqual(["20 ÷ 4 = 5", "5 × 3 = 15"]);
    expect(r.steps[1].say).toContain("numerator 3");
    expect(r.more).toBe(false);
  });

  it("Next does nothing before the first step is unlocked", () => {
    expect(revealBoard(board, ["fraction"], 3).steps).toEqual([]);
  });

  it("2/4 of 20 is worked with the 4 the child sees, not a simplified 1/2", () => {
    const b = fractionOfBoard(en.mq, f, "2/4", 2, 4, 20);
    expect(revealBoard(b, ["fraction", "whole"], 1).steps.map((s) => s.text)).toEqual([
      "20 ÷ 4 = 5",
      "5 × 2 = 10",
    ]);
  });

  it("Afrikaans uses teller and noemer", () => {
    const b = fractionOfBoard(af.mq, f, "3/4", 3, 4, 20);
    const r = revealBoard(b, ["fraction", "whole"], 1);
    expect(r.steps[0].say).toContain("noemer 4");
    expect(r.steps[1].say).toContain("teller 3");
  });
});

describe("a board that is not trustworthy is never offered", () => {
  const good = rateBoard(en.mq, f, 4, 29, 7);

  it("a last step that is not the marked answer", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(trustedBoard(good, good.prompt, "204", "test")).toBeUndefined();
    expect(warn).toHaveBeenCalledOnce();
    warn.mockRestore();
  });

  it("a step whose result does not compute", () => {
    const bad: BoardModel = {
      ...good,
      steps: [{ ...good.steps[0], result: { n: 30, d: 1 } }, good.steps[1]],
    };
    expect(checkBoard(bad, good.prompt, "203")).toContain("step 1: result does not compute");
  });

  it("a step using a quantity the child has not been asked to mark", () => {
    const bad: BoardModel = { ...good, steps: [{ ...good.steps[0], needs: ["count"] }] };
    expect(checkBoard(bad, good.prompt, "116")).toContain("step 1: cannot compute");
  });

  it("a board made for another prompt", () => {
    expect(checkBoard(good, "5 pens cost R116. How many rand do 7 pens cost?", "203")).toContain(
      "made for a different prompt",
    );
  });

  it("misleading words change nothing: the steps come from the numbers, not from 'more'", () => {
    // The generator's numbers decide the steps; the board never reads the sentence's words.
    const sentence = (k: string, c: string, w: string) =>
      `${k} pens cost R${c}, which is 5 more than yesterday. How many more rand do ${w} pens cost?`;
    const misleading = rateBoard({ ...en.mq, rate: sentence }, f, 4, 29, 7);
    expect(revealBoard(misleading, ["count", "cost", "want"], 0).steps.map((s) => s.text)).toEqual([
      "116 ÷ 4 = 29",
      "29 × 7 = 203",
    ]);
  });
});

describe("what the screen may see", () => {
  it("places and labels only: no values, operations or results", () => {
    const view = JSON.stringify(boardView(rateBoard(en.mq, f, 4, 29, 7), words));
    for (const secret of ["÷", "×", "29", "203", "result", "value", "steps", "say"]) {
      expect(view).not.toContain(secret);
    }
  });
});

describe("exact answers", () => {
  it("reads whole numbers and decimal commas exactly", () => {
    expect(answerExact("203")).toEqual({ n: 203, d: 1 });
    expect(answerExact("0,75")).toEqual({ n: 3, d: 4 });
    expect(answerExact("1 250")).toEqual({ n: 1250, d: 1 });
    expect(answerExact("3/4")).toBeNull();
  });
});
