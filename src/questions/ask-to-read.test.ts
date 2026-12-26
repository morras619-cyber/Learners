import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AskToRead } from "@/components/kids/AskToRead";
import { withSilentClip } from "@/components/kids/__fixtures__/silent-clip";
import { askToRead } from "./ask-to-read";

const story = {
  grade: 1,
  prompt: "Sipho has 16 oranges. Sipho gets 3 more. How many oranges does Sipho have now?",
  language: "en",
  stored: false,
  passage: false,
  picture: false,
  noHints: false,
};
const fal = { ...story, prompt: "Kies die kat.", ownLanguage: "af", stored: true };

describe("asking someone to read (#109)", () => {
  it("is offered for a long maths story, and in Grade 1 for the language still to be learnt", () => {
    expect(askToRead(story)).toBe(true);
    expect(askToRead({ ...story, grade: 3 })).toBe(true);
    expect(askToRead(fal)).toBe(true);
  });

  it.each([
    ["a short question", { ...story, prompt: "16 + 3 = ?" }],
    ["one with a picture", { ...story, picture: true }],
    ["Grade 4", { ...story, grade: 4 }],
    ["a challenge without hints", { ...story, noHints: true }],
    ["a passage", { ...fal, passage: true }],
    ["the child's own language, where reading is practised", { ...fal, ownLanguage: "en" }],
    ["the added language from Grade 2", { ...fal, grade: 2 }],
  ])("never for %s", (_, q) => {
    expect(askToRead(q)).toBe(false);
    expect(renderToStaticMarkup(createElement(AskToRead, q))).toBe("");
  });

  it("goes away once there is a recording", () => {
    const { undo } = withSilentClip("en", story.prompt);
    expect(askToRead(story)).toBe(false);
    undo();
    expect(askToRead(story)).toBe(true);
  });

  it("is one short line in the child's language", () => {
    const say = (q: typeof story) => renderToStaticMarkup(createElement(AskToRead, q));
    expect(say(story)).toContain("Ask someone to read with you.");
    expect(say({ ...story, language: "af" })).toContain("Vra iemand om saam met jou te lees.");
  });
});
