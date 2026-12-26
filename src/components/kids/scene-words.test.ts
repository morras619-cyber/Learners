/** Every tutor picture has words for a child who listens to the page, in both languages. */
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { messagesFor } from "@/i18n";
import { howToMessagesFor } from "@/i18n/how-to";
import { HOW_TO_KINDS, howToLesson } from "@/practice/how-to";
import { questionAtLevel } from "@/practice/levels";
import { seededRng } from "@/practice/numbers";
import type { Scene, Step } from "@/practice/tutor";
import { describeScene } from "./scene-words";
import { Tutor } from "./Tutor";

const steps = (say: string, scene: Step["scene"]): Step[] => [
  { say, scene },
  { say: "End.", scene: { kind: "lines", lines: [] } },
];
const page = (s: Step[], language = "en", onesHeading?: string) =>
  renderToStaticMarkup(
    createElement(Tutor, {
      heading: "An example",
      prompt: "2 + 3",
      steps: s,
      onesHeading,
      language,
      buddy: { avatarKey: "zebra", hat: null, background: null },
      onClose: () => {},
    }),
  );

describe("the words for a picture", () => {
  it.each([
    [
      { kind: "jumps", stops: [45, 40, 37], labels: ["−5", "−3"], shown: 1 },
      "Number line. Start on 45. Jump to 40.",
    ],
    [{ kind: "jumps", stops: [45, 40], labels: ["−5"], shown: 0 }, "Number line. Start on 45."],
    [
      { kind: "chart", numbers: [345, 78], highlight: 1 },
      /^Table\. 345: hundreds 3, tens 4, ones 5\. 78: tens 7, ones 8\. Look at the tens\.$/,
    ],
    [{ kind: "bar", d: 7, a: 3, b: 4 }, "Bar with 7 equal parts. Blue: 3. Orange: 4."],
    [{ kind: "dots", rows: 3, cols: 4 }, "Rows: 3. Dots in each row: 4."],
    [
      {
        kind: "ruler",
        from: 5,
        to: 8,
        marks: [
          { at: 5, label: "5", tone: "muted" },
          { at: 8, label: "8", tone: "muted" },
          { at: 7, label: "□", tone: "answer" },
          { at: 6, label: "6", tone: "muted" },
        ],
      },
      "Number line from 5 to 8. Marked: 6, a gap.",
    ],
    [
      {
        kind: "lines",
        lines: [
          [
            { text: "1", tone: "muted" },
            { text: "2", tone: "answer" },
          ],
        ],
      },
      "1 2. Marked: 2.",
    ],
  ] as [Step["scene"], string | RegExp][])("%o", (scene, words) => {
    if (typeof words === "string") expect(describeScene(scene, "en", true)).toBe(words);
    else expect(describeScene(scene, "en", true)).toMatch(words);
    expect(describeScene(scene, "af", true)).not.toBe("");
  });

  it("a rectangle in parts says each part, and an empty part never says its answer", () => {
    const scene: Scene = { kind: "area", rowParts: [9], colParts: [10, 8], filled: 1 };
    expect(describeScene(scene, "en")).toBe(
      "Rectangle in parts. 9 times 10: 90. 9 times 8: not filled in yet.",
    );
    expect(describeScene(scene, "af")).toBe(
      "Reghoek in dele. 9 keer 10: 90. 9 keer 8: nog nie ingevul nie.",
    );
  });

  it("every picture in every drafted lesson has them; numbers only shown are never said early", () => {
    let seen = 0;
    for (const language of ["en", "af"])
      for (const grade of [2, 3, 6, 7]) {
        const { questions } = JSON.parse(
          readFileSync(`data/curriculum/grade${grade}_maths_question_templates.json`, "utf8"),
        ) as { questions: { templateKey: string; params: unknown }[] };
        for (const [i, q] of questions.entries()) {
          if (!HOW_TO_KINDS.includes(q.templateKey)) continue;
          const m = messagesFor(language);
          const own = questionAtLevel(q.templateKey, q.params, 2, seededRng(i + 1), m);
          const lesson = howToLesson(q.templateKey, {
            own: {
              prompt: own.prompt,
              choices: own.type === "multiple_choice" ? own.choices : undefined,
              answer: String(own.answer),
              says: own.facts.kind === "steps" ? own.facts.steps.map((x) => x.say) : [],
              visual: own.visual,
            },
            params: q.params,
            grade,
            rng: seededRng(i + 1),
            m,
            h: howToMessagesFor(language),
          });
          for (const s of [...(lesson?.steps ?? []), ...(lesson?.another ?? [])]) {
            if (s.scene.kind === "lines" && s.scene.lines.length === 0) continue;
            seen++;
            const words = describeScene(s.scene, language, grade <= 3);
            expect(words, JSON.stringify(s.scene)).toMatch(/\S/);
            expect(words).not.toMatch(/undefined|NaN/);
          }
        }
      }
    expect(seen).toBeGreaterThan(500);
  });
});

describe("the tutor's page", () => {
  const chart = steps("Look.", { kind: "chart", numbers: [345], highlight: 0 });

  it("puts the words of the picture in the live region, after the step", () => {
    const html = page(chart);
    const live = html.indexOf('aria-live="polite"');
    expect(live).toBeGreaterThan(0);
    expect(html.indexOf("Look.")).toBeGreaterThan(live);
    expect(html.indexOf("Table. 345")).toBeGreaterThan(html.indexOf("Look."));
    expect(html.indexOf('data-testid="tutor-scene"')).toBeGreaterThan(html.indexOf("Table. 345"));
  });

  it("the live region itself is never replaced between steps (then it would stay silent)", () => {
    const code = readFileSync("src/components/kids/Tutor.tsx", "utf8");
    const tag = code.slice(code.lastIndexOf("<", code.indexOf('aria-live="polite"')));
    expect(tag.slice(0, tag.indexOf(">"))).not.toContain("key=");
  });

  it("a lesson that says ones has a table heading that says ones", () => {
    expect(page(chart)).toMatch(/<th[^>]*>U<\/th>/);
    expect(page(chart, "en", "O")).toMatch(/<th[^>]*>O<\/th>/);
    expect(page(chart, "en", "O")).toContain("ones 5");
  });

  it("a fraction line draws a tick for every piece, and does not read them out", () => {
    const marks = [0, 1, 2, 3].map((at) => ({
      at,
      label: at === 0 ? "0" : at === 3 ? "1" : "",
      tone: "muted" as const,
    }));
    const scene = { kind: "ruler" as const, from: 0, to: 3, marks };
    expect(page(steps("Line.", scene)).match(/data-tick/g)).toHaveLength(2);
    expect(describeScene(scene, "en")).toBe("Number line from 0 to 1.");
  });

  it("jumps back go to the left; a bar has its numbers under it, not only colours", () => {
    const x = (html: string, n: string) =>
      Number(html.match(new RegExp(`<text x="(\\d+)"[^>]*>${n}</text>`))![1]);
    const back = page(
      steps("Back.", { kind: "jumps", stops: [45, 40, 37], labels: ["−5", "−3"], shown: 2 }),
    );
    expect(x(back, "45")).toBeGreaterThan(x(back, "40"));
    expect(x(back, "40")).toBeGreaterThan(x(back, "37"));
    const on = page(steps("On.", { kind: "jumps", stops: [7, 8], labels: ["+1"], shown: 1 }));
    expect(x(on, "8")).toBeGreaterThan(x(on, "7"));
    expect(page(steps("Bar.", { kind: "bar", d: 16, a: 9, b: 7 }))).toMatch(
      />9<\/span><span[^>]*>7<\/span>/,
    );
  });
});
