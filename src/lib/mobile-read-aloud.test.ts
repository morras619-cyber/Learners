/** #109 on the phone: the server's side of "Read to me", with a silent recording that never ships. */
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { withSilentClip } from "@/components/kids/__fixtures__/silent-clip";
import { readToMeMessagesFor } from "@/i18n/read-to-me";
import { askToRead } from "@/questions/ask-to-read";
import { lessonLines, readsFor, withReading, wordLessonLines } from "./mobile-read-aloud";
import type { PhoneLesson, PhoneWordLesson } from "./mobile-lesson";

const undo: (() => void)[] = [];
const clip = (...a: Parameters<typeof withSilentClip>) => {
  const c = withSilentClip(...a);
  undo.push(c.undo);
  return c.url;
};
afterEach(() => undo.splice(0).forEach((f) => f()));

const grade1 = { language: "en", gradeNumber: 1 };
const at = { index: 0, noHints: false };
const story = {
  prompt: "Sipho has 16 oranges. Sipho gets 3 more. How many oranges does Sipho have now?",
  visual: null,
};
const fal = { prompt: "Kies die kat.", visual: null, tap: { language: "af", passage: null } };

describe("a practice question", () => {
  it("says where to ask someone, by the website's own rule", () => {
    expect(withReading(story, grade1, at)).toEqual({ ...story, askToRead: true });
    expect(withReading(fal, grade1, at)).toEqual({ ...fal, askToRead: true });
  });

  it.each([
    ["Grade 4", story, { ...grade1, gradeNumber: 4 }, at],
    ["a picture", { ...story, visual: { kind: "dots" } }, grade1, at],
    ["a challenge without hints", story, grade1, { index: 0, noHints: true }],
    ["a passage", { ...fal, tap: { language: "af", passage: { text: "x" } } }, grade1, at],
    ["the child's own language", { ...fal, tap: { language: "en" } }, grade1, at],
    ["the second question of the added language", fal, grade1, { index: 1, noHints: false }],
    ["finding a written word", { ...fal, prompt: "Soek dié woord: tas" }, grade1, at],
    ["a short sum", { prompt: "16 + 3 = □", visual: null }, grade1, at],
  ])("adds nothing for %s", (_, q, learner, where) => {
    expect(withReading(q, learner, where)).toEqual(q);
  });

  it("agrees with the website for every stored Grade 1 question of the added language", () => {
    const { questions } = JSON.parse(readFileSync("data/questions/afrfal/grade1.json", "utf8"));
    let asked = 0;
    for (const q of questions as { af: { prompt: string } }[]) {
      const shown = { ...fal, prompt: q.af.prompt };
      const web = askToRead({
        grade: 1,
        index: 0,
        prompt: q.af.prompt,
        language: "en",
        ownLanguage: "af",
        stored: true,
        passage: false,
        picture: false,
        noHints: false,
      });
      expect(!!withReading(shown, grade1, at).askToRead, q.af.prompt).toBe(web);
      if (web) asked++;
    }
    expect(asked).toBeGreaterThan(50);
  });

  it("gives the recording's address, the same as the website's, and only for a stored question", () => {
    const url = clip("af", fal.prompt);
    expect(withReading(fal, grade1, at)).toMatchObject({ read: url });
    clip("en", story.prompt);
    expect(withReading(story, grade1, at)).not.toHaveProperty("read");
    // Hearing the word would do the task.
    clip("af", "Soek dié woord: tas");
    const find = { ...fal, prompt: "Soek dié woord: tas" };
    expect(withReading(find, grade1, at)).toEqual(find);
  });

  it("gives none for changed words, the other language, or one that is not approved", () => {
    clip("af", "Kies die hond.");
    clip("en", fal.prompt);
    expect(withReading(fal, grade1, at)).not.toHaveProperty("read");
    clip("af", fal.prompt, { approvedTextHash: "old" });
    expect(withReading(fal, grade1, at)).not.toHaveProperty("read");
  });
});

describe("a lesson", () => {
  const pic = { picture: { kind: "lines", lines: [] }, words: "SECRET" };
  const hands = {
    prompt: "SECRET",
    ways: [
      [
        { say: "Look.", show: pic },
        {
          say: "It is 5.",
          show: pic,
          act: { kind: "tap", ask: "gap", say: "Tap the gap.", frames: [pic], taps: 1 },
        },
        {
          say: "Yes.",
          show: null,
          act: {
            kind: "pick",
            ask: "box",
            say: "What goes in the box?",
            before: pic,
            options: [{ text: "SECRET", reply: "Look again." }, { text: "SECRET" }],
            right: 1,
          },
        },
      ],
    ],
  } as unknown as PhoneLesson;
  const words = {
    prompt: "SECRET",
    ways: [
      [
        {
          say: "Try.",
          act: { kind: "try", cards: [{ text: "SECRET", reply: "Hot.", early: "Wait." }] },
        },
        {
          say: "Hold it.",
          clue: "SECRET",
          act: {
            kind: "judge",
            clue: "SECRET",
            kept: "SECRET",
            items: [{ text: "SECRET" }],
            buttons: [{ text: "SECRET", reply: "Next one." }],
            start: "Now its partner.",
            end: { one: "One left.", many: "More left." },
          },
        },
      ],
    ],
  } as unknown as PhoneWordLesson;

  it("knows every line that is said, never an answer to choose, the question or its hint", () => {
    const said = [...lessonLines(hands), ...wordLessonLines(words)].filter(Boolean);
    expect(said.join("|")).toBe(
      "Look.|It is 5.|Tap the gap.|Yes.|What goes in the box?|Look again.|" +
        "Try.|Hot.|Wait.|Hold it.|Now its partner.|One left.|More left.|Next one.",
    );
  });

  it("sends addresses only for lines with a recording; today that is nothing at all", () => {
    expect(readsFor("en", lessonLines(hands), "lesson")).toEqual({});
    const url = clip("en", "Tap the gap.");
    expect(readsFor("en", lessonLines(hands), "lesson")).toEqual({
      reads: { "Tap the gap.": url },
    });
    expect(readsFor("af", lessonLines(hands), "lesson")).toEqual({});
    for (const part of ["option", "hint", "why", "passage"] as const)
      expect(readsFor("en", ["Tap the gap."], part)).toEqual({});
  });
});

it("the phone's words are the website's", () => {
  const { READ } = createRequire(import.meta.url)("../../mobile/readWords.cjs");
  expect(READ).toEqual([readToMeMessagesFor("en"), readToMeMessagesFor("af")]);
});
