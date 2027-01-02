/**
 * The fraction answer boxes and "How did you choose your answer?" on a phone (second walk of
 * 26 December 2026): 3 1/5 + 1 4/5 is 5, and the child can give it; the reasons have short labels.
 */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {} }) }));
vi.mock("./actions", () => ({ dxAnswerAction: null, dxHelpAction: null, dxReasonAction: null }));

import { generateDx, markDx, type DxQuestion } from "@/diagnosis/generators";
import { messagesFor } from "@/i18n";
import { fractionPadFor } from "@/i18n/fraction-pad";
import { shortReasons } from "@/i18n/reason-short";
import { readIdeaContent } from "@/learning/idea-content";
import { seededRng } from "@/practice/numbers";
import { DxCard } from "./[sessionId]/DxCard";

const items = [
  JSON.parse(readFileSync("data/diagnostics/grade6_fractions.json", "utf8")) as unknown,
].flatMap(function walk(x: unknown): { generator: string; params: unknown }[] {
  if (x === null || typeof x !== "object") return [];
  const o = x as { generator?: string; params?: unknown };
  const here =
    typeof o.generator === "string" ? [{ generator: o.generator, params: o.params }] : [];
  return [...here, ...Object.values(x).flatMap(walk)];
});

describe.each(["en", "af"] as const)("a whole number as the answer (%s)", (language) => {
  const m = messagesFor(language);
  const dx = m.dx.ui;
  const show = (question: Partial<DxQuestion>) =>
    renderToStaticMarkup(
      createElement(DxCard, {
        sessionId: "s",
        kind: "checkup",
        index: 0,
        total: null,
        question: { hint: null, visual: null, choices: null, ...question } as never,
        language,
        grade: 6,
        xp: null,
      }),
    );

  it("every real question whose answer is a whole number has the box, and marks it right", () => {
    const wholes = items
      .filter((i) => /mixed-add-sub|mixed-story|add-sub/.test(i.generator))
      .flatMap((i) =>
        Array.from({ length: 80 }, (_, s) => generateDx(i.generator, i.params, seededRng(s), m)),
      )
      .filter((q) => q.type === "fraction" && /^\d+$/.test(q.answer));
    expect(wholes.length).toBeGreaterThan(20);
    for (const q of wholes) {
      if (q.type !== "fraction") continue;
      expect(q.allowWhole).toBe(true);
      expect(markDx(q, q.answer)).toMatchObject({ ok: true, correct: true, misconception: null });
      expect(markDx(q, String(Number(q.answer) + 1))).toMatchObject({ ok: true, correct: false });
    }
  });

  it("the whole box is there from the start, chosen first where the question has mixed numbers", () => {
    const pad = fractionPadFor(language);
    const pressed = (html: string) =>
      html.match(/aria-label="([^"]*): -" aria-pressed="true"/)?.[1];
    const mixed = show({ type: "fraction", allowWhole: true, prompt: "3 1/5 + 1 4/5 = ?" });
    expect(pressed(mixed)).toBe(pad.whole);
    const plain = show({ type: "fraction", allowWhole: true, prompt: "1/2 + 1/4 = ?" });
    expect(plain).toContain(`${pad.whole}: -`);
    expect(pressed(plain)).toBe(dx.topBox);
    const never = show({ type: "fraction", allowWhole: false, prompt: "1/2 = ?/4" });
    expect(never).not.toContain(pad.whole);
    // No "top number first" where a whole number may come first.
    for (const html of [mixed, plain, never]) expect(html).not.toContain(dx.fractionHelp);
  });
});

it("every reason a check-up offers has a short label, the same on the phone", () => {
  const { reasons } = readIdeaContent();
  const phone = createRequire(import.meta.url)("../../../../mobile/liveCheckup.cjs");
  for (const [i, language] of (["en", "af"] as const).entries()) {
    const short = shortReasons(language);
    expect(phone.SHORT_REASONS[i]).toEqual(short);
    for (const code of reasons.checkup.items.flatMap((x) => x.choices)) {
      expect(short[code], code).toBeTruthy();
      expect(short[code].length).toBeLessThanOrEqual(21);
    }
  }
});
