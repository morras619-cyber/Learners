/**
 * Who teaches in a lesson window (FD-0133): in Soft Mint the child's own buddy and never the lion,
 * before it the lion. Grade 7 sees no character in two of the windows, in both looks.
 */
import { createElement, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { CalmSketchLook } from "@/components/sketch/QuestionLook";
import { SubjectTutor } from "./SubjectTutor";
import { Tutor } from "./Tutor";
import { TutorDo } from "./TutorDo";
import { WordTutor } from "./WordTutor";

const buddy = { avatarKey: "penguin", hat: null, background: null };
const look = { say: "Look.", scene: { kind: "lines" as const, lines: [] } };
const base = { heading: "An example", prompt: "2 + 3", language: "en", onClose: () => {} };
/** Two steps: the first screen is the one where somebody shows how. */
const steps = [look, look];

const windows: Record<string, (grade: number) => ReactElement> = {
  Tutor: () => createElement(Tutor, { ...base, steps, buddy }),
  TutorDo: (grade) =>
    createElement(TutorDo, { ...base, steps, buddy, handsOn: { grade } } as unknown as Parameters<
      typeof TutorDo
    >[0]),
  SubjectTutor: (grade) =>
    createElement(SubjectTutor, {
      ...base,
      avatarKey: buddy.avatarKey,
      lesson: {
        language: "en",
        prompt: "Why?",
        steps: [],
        subject: {
          kind: "path",
          prompt: "Why?",
          grade,
          question: "A question",
          choices: [],
          steps: [{ ask: "Look." }],
        },
      },
    }),
  WordTutor: () =>
    createElement(WordTutor, {
      ...base,
      avatarKey: buddy.avatarKey,
      lesson: { language: "en", prompt: "A dog", ways: [], steps },
    } as unknown as Parameters<typeof WordTutor>[0]),
};

const inSoftMint = (page: ReactElement) =>
  createElement(CalmSketchLook, {} as Parameters<typeof CalmSketchLook>[0], page);

/** The window alone: before it stand only picture preloads. */
const html = (page: ReactElement) => {
  const all = renderToStaticMarkup(page);
  return all.slice(all.indexOf('role="dialog"'));
};

for (const [name, open] of Object.entries(windows)) {
  it(`${name}: the child's own buddy teaches in Soft Mint, and no lion`, () => {
    const page = html(inSoftMint(open(5)));
    expect(page).toContain('data-animal="penguin"');
    expect(page).toMatch(/penguin[^"]*\.(webp|png)/);
    expect(page).not.toMatch(/lion/i);
  });
  it(`${name}: the lion still teaches in the look before it`, () => {
    expect(html(open(5))).toContain("/mascot/lion-head");
  });
}

it.each(["TutorDo", "SubjectTutor"])("%s: Grade 7 sees no character in either look", (name) => {
  const page = windows[name](7);
  for (const shown of [html(page), html(inSoftMint(page))])
    expect(shown).not.toMatch(/lion|mascot|penguin/i);
});
