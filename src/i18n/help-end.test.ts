/** The words when an answer is still not right after help: the website and the phone say the same. */
import { createRequire } from "node:module";
import { expect, it } from "vitest";
import { helpEndMessagesFor } from "./help-end";

const require = createRequire(import.meta.url);

it.each(["en", "af"])("never calls the question tricky or hard (%s)", (language) => {
  const { stillNotRight } = helpEndMessagesFor(language);
  expect(stillNotRight).not.toMatch(/tricky|hard|difficult|moeilik/i);
  const { WORDS } = require("../../mobile/tutorFlow.cjs") as { WORDS: { twinWrong: string }[] };
  expect(WORDS[language === "af" ? 1 : 0].twinWrong).toBe(stillNotRight);
});
