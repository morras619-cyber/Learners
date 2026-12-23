import { describe, expect, it } from "vitest";
import { questionCouldShow } from "./could-show";

const plan = (q: unknown, generatorKey = "add-estimate") => ({ items: [{ generatorKey, q }] });

describe("questionCouldShow: the mix-ups ONE question could show", () => {
  it("reads the question's own predicted wrong answers", () => {
    const p = plan({ answer: "more", wrong: { less: "ADDS_TOPS_AND_BOTTOMS" } });
    expect(questionCouldShow(p, 0, "add-estimate", "more")).toEqual(["ADDS_TOPS_AND_BOTTOMS"]);
  });

  it("a question whose numbers cannot show the mix-up shows nothing", () => {
    // "Is the sum less than one?" when it is: adding tops and bottoms gives the right answer.
    expect(questionCouldShow(plan({ answer: "less", wrong: {} }), 0, "add-estimate")).toEqual([]);
  });

  it("shows nothing when the stored question is missing or does not match", () => {
    const p = plan({ answer: "more", wrong: { less: "ADDS_TOPS_AND_BOTTOMS" } });
    expect(questionCouldShow(p, 1, "add-estimate")).toEqual([]); // no question at that place
    expect(questionCouldShow(p, 0, "add-sub")).toEqual([]); // another form
    expect(questionCouldShow(p, 0, "add-estimate", "less")).toEqual([]); // another right answer
    expect(questionCouldShow({}, 0, "add-estimate")).toEqual([]);
    expect(questionCouldShow(null, 0, "add-estimate")).toEqual([]);
    expect(questionCouldShow(p, 0, "not-a-form")).toEqual([]);
  });

  it("keeps only mix-ups the form itself can reveal, once each", () => {
    const p = plan({ answer: "more", wrong: { less: "ADDS_TOPS_AND_BOTTOMS", one: "MADE_UP" } });
    expect(questionCouldShow(p, 0, "add-estimate")).toEqual(["ADDS_TOPS_AND_BOTTOMS"]);
  });
});
