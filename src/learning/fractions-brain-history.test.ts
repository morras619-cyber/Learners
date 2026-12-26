import { describe, expect, it } from "vitest";
import { questionKey } from "./fractions-brain";

describe("questionKey", () => {
  it("the same question as shown gives the same key", () => {
    const q = { generatorKey: "eq", prompt: "1/2 = ?/4", choices: ["2", "3"], correctAnswer: "2" };
    expect(questionKey(q, "a")).toBe(questionKey({ ...q }, "b"));
  });
  it("a record that stored no question gets a key of its own, never matching another", () => {
    expect(questionKey({}, "a")).toBe("unknown:a");
    expect(questionKey({}, "a")).not.toBe(questionKey({}, "b"));
    expect(questionKey(null, "c")).toBe("unknown:c");
  });
});
