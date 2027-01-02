import { describe, expect, it } from "vitest";
import { showsSupported } from "./supported";

const none = { hint: false, help: false, helpEnded: false };

describe("showsSupported (FD-0077)", () => {
  it("an on-my-own question with no help stays on my own", () => {
    expect(showsSupported("alone", none)).toBe(false);
  });
  it.each([
    ["a hint", { ...none, hint: true }],
    ["help after a wrong answer", { ...none, help: true }],
    ["help that has ended", { ...none, helpEnded: true }],
  ])("an on-my-own question after %s shows it was supported", (_, given) => {
    expect(showsSupported("alone", given)).toBe(true);
  });
  it("steps already marked with help or extra practice need no second tag", () => {
    const all = { hint: true, help: true, helpEnded: true };
    expect(showsSupported("help", all)).toBe(false);
    expect(showsSupported("extra", all)).toBe(false);
    expect(showsSupported(undefined, all)).toBe(false);
  });
});
