import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ dailyLimit: false, intelligentHome: true }));
vi.mock("server-only", () => ({}));
vi.mock("@/db/client", () => ({ getDb: () => ({}) }));
vi.mock("@/db/learner-db", () => ({ getLearnerDb: () => ({}) }));
vi.mock("@/diagnosis/checkup-today", () => ({
  checkupRests: async () => ({ resting: false, left: true }),
}));
vi.mock("@/lib/config", () => ({
  getConfig: () => ({ allowDraftContent: true, intelligentHome: state.intelligentHome }),
}));
vi.mock("./actions", () => ({ startCheckupAction: () => {}, startStepAction: () => {} }));
vi.mock("@/learning/engine/sitting", () => ({ journeyCards: async () => [] }));
vi.mock("@/learning/engine/b51/guard", () => ({
  guardPlans: async (_db: unknown, _id: string, plans: unknown) => plans,
}));
vi.mock("@/learning/engine/daily-limit", () => ({
  questionsLeftToday: async () => (state.dailyLimit ? 0 : null),
}));
vi.mock("@/diagnosis/report", () => ({
  topicDiagnosis: async () => ({
    checkups: { dailyLimit: state.dailyLimit, unfinished: false, doneToday: false, finished: 1 },
    plans: [
      {
        skillId: "s1",
        childName: "Halves",
        childNameAf: "Helftes",
        explanation: 1,
        why: null,
        steps: [
          { kind: "lesson", status: "done" },
          { kind: "guided", status: "next" },
          { kind: "independent", status: "later" },
        ],
      },
    ],
  }),
}));

import { messagesFor } from "@/i18n";
import { journeyMessagesFor } from "@/i18n/journey";
import { CheckupPanel } from "./CheckupPanel";

const panel = async (language: string) =>
  renderToStaticMarkup(
    createElement(
      "div",
      null,
      await CheckupPanel({ learner: { id: "c1", language } as never, topicId: "t1" }),
    ),
  );
const buttons = (html: string) => html.match(/<button/g)?.length ?? 0;

it.each([
  ["en", true],
  ["af", true],
  ["en", false],
])("at the daily limit the steps can be read but not opened (%s, new look %s)", async (l, look) => {
  state.intelligentHome = look;
  const step = messagesFor(l).dx.ui.stepGuided;
  const limit = renderToStaticMarkup(createElement("p", null, journeyMessagesFor(l).dailyLimit));
  const said = limit.slice(3, -4);
  state.dailyLimit = false;
  const ordinary = await panel(l);
  expect(buttons(ordinary)).toBe(2); // the check-up and the next step
  expect(ordinary).not.toContain(said);
  state.dailyLimit = true;
  const full = await panel(l);
  expect(full).toContain(said);
  expect(full).toContain(step);
  expect(buttons(full)).toBe(0);
  expect(full).not.toContain("<form");
});
