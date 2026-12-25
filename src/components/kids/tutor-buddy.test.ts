/** LE6.13: the helper that explains a sum shows the child's OWN buddy, not everybody's. */
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { Tutor } from "./Tutor";

const steps = [{ say: "Look.", scene: { kind: "lines" as const, lines: [] } }];
const shown = (avatarKey: string) =>
  renderToStaticMarkup(
    createElement(Tutor, {
      heading: "An example",
      prompt: "2 + 3",
      steps,
      language: "en",
      buddy: { avatarKey, hat: null, background: null },
      onClose: () => {},
    }),
  );

it("shows a different buddy for a different child; a lion child has the lion guide", () => {
  const all = ["zebra", "elephant", "rabbit", "lion"].map(shown);
  expect(new Set(all).size).toBe(4);
  // One lion on a screen: the guide is the lion, so nothing is added for a lion child.
  expect(all[3].length).toBeLessThan(all[0].length);
});

it("the Homework Helper is given the signed-in child's buddy", () => {
  const page = readFileSync("src/app/kids/homework/page.tsx", "utf8");
  expect(page).toMatch(/buddy=\{\{\s*avatarKey: learner\.avatarKey/);
  expect(readFileSync("src/app/kids/homework/HomeworkDesk.tsx", "utf8")).toContain("buddy={buddy}");
});
