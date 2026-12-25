/** LE5.08: which topics may be suggested for a test. Pure rule; nothing is ever ticked by it. */
import { describe, expect, it } from "vitest";
import { suggestedTopics } from "./test-scope";

const terms = [
  { number: 1, topics: [{ id: "a" }, { id: "b" }] },
  { number: 2, topics: [{ id: "c" }, { id: "d" }, { id: "e" }] },
];

describe("suggestedTopics", () => {
  it("the class topic's term, up to and with the class topic; never what comes later", () => {
    expect(suggestedTopics(terms, "d")).toEqual(["c", "d"]);
    expect(suggestedTopics(terms, "c")).toEqual(["c"]);
    expect(suggestedTopics(terms, "b")).toEqual(["a", "b"]);
  });
  it("no class topic, or one not in this plan: no suggestion", () => {
    expect(suggestedTopics(terms, undefined)).toEqual([]);
    expect(suggestedTopics(terms, "z")).toEqual([]);
    expect(suggestedTopics([], "a")).toEqual([]);
  });
});
