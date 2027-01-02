/** A full-screen lesson covers the page's own notice, so it carries the prototype notice itself. */
import { createElement, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { messagesFor } from "@/i18n";
import { SubjectTutor } from "./SubjectTutor";
import { Tutor } from "./Tutor";
import { TutorDo } from "./TutorDo";
import { WordTutor } from "./WordTutor";

const buddy = { avatarKey: "zebra", hat: null, background: null };
const steps = [{ say: "Look.", scene: { kind: "lines" as const, lines: [] } }];
const onClose = () => {};

const windows: Record<string, (language: "en" | "af") => ReactElement> = {
  Tutor: (language) =>
    createElement(Tutor, {
      heading: "An example",
      prompt: "2 + 3",
      steps,
      language,
      buddy,
      onClose,
    }),
  TutorDo: (language) =>
    createElement(TutorDo, {
      heading: "An example",
      prompt: "2 + 3",
      steps,
      language,
      buddy,
      handsOn: { grade: 3 },
      onClose,
    } as unknown as Parameters<typeof TutorDo>[0]),
  SubjectTutor: (language) =>
    createElement(SubjectTutor, {
      lesson: {
        language,
        prompt: "Why?",
        steps: [],
        subject: {
          kind: "path",
          prompt: "Why?",
          grade: 6,
          question: "A question",
          choices: [],
          steps: [{ ask: "Look." }],
        },
      },
      avatarKey: buddy.avatarKey,
      language,
      onClose,
    }),
  WordTutor: (language) =>
    createElement(WordTutor, {
      lesson: { language, prompt: "A dog", ways: [], steps: [{ say: "Look." }] },
      avatarKey: buddy.avatarKey,
      language,
      onClose,
    } as unknown as Parameters<typeof WordTutor>[0]),
};

for (const [name, lesson] of Object.entries(windows))
  it.each(["en", "af"] as const)(
    `${name} shows the prototype notice inside its window (%s)`,
    (lang) => {
      const page = renderToStaticMarkup(lesson(lang));
      const html = page.slice(page.indexOf('role="dialog"')); // before it: only picture preloads
      expect(page).toContain('role="dialog"');
      expect(html).toContain('role="note"');
      expect(html).toContain(messagesFor(lang).prototype);
    },
  );
