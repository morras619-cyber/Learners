/**
 * The end of a check-up keeps its word (walk review of 26 December 2026, H1 and H2), in both looks
 * and both languages: a next step is only named when one opens now; else an honest line and one
 * lesson to do together, which leaves nothing behind. Real database, made-up children only.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ db: undefined as unknown, learner: undefined as unknown }));
vi.mock("server-only", () => ({}));
vi.mock("@/db/client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/db/client")>()),
  getDb: () => state.db,
}));
vi.mock("@/lib/child-session", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/child-session")>()),
  requireChild: async () => ({ learner: state.learner, deviceId: "none" }),
}));

import { renderPage } from "@/app/kids/__fixtures__/render-page";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { childSteps } from "@/diagnosis/child-steps";
import { scriptedDxAnswer, startCheckup, submitDx } from "@/diagnosis/checkup";
import { afterEnd, stepEnd } from "@/diagnosis/step-end";
import { messagesFor } from "@/i18n";
import { kindEndMessagesFor } from "@/i18n/kind-end";
import { makeFamily, skillRow } from "@/learning/engine/__fixtures__/journeys";
import { resetConfigForTests } from "@/lib/config";
import { lookTogether } from "@/practice/look-together";
import { seededRng } from "@/practice/numbers";
import { lookTogetherAction } from "./actions";
import CheckupPage from "./[sessionId]/page";

const db = testDb();
state.db = db;
const opts = { allowDraftContent: true };
const DAY = 86_400_000;

function settings(o: { look?: boolean; drafts?: boolean } = {}) {
  vi.stubEnv("INTELLIGENT_HOME", String(o.look ?? true));
  vi.stubEnv("TEACHING_ENGINE", "false");
  vi.stubEnv("ALLOW_DRAFT_CONTENT", String(o.drafts ?? true));
  resetConfigForTests();
}
let topicId = "";
beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
  topicId = (await skillRow(db, "FR6-EQUIV")).topicId;
}, 600_000);
beforeEach(() => settings());
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

let made = 0;
async function child(language: string) {
  const f = await makeFamily(db, `checkup-end-${++made}@example.test`, "Lindi");
  await db.learnerProfile.update({
    where: { id: f.childId },
    data: { language, homeLanguage: language },
  });
  const learner = await db.learnerProfile.findUniqueOrThrow({ where: { id: f.childId } });
  state.learner = learner;
  return learner;
}
type Kid = Awaited<ReturnType<typeof child>>;
const start = async (kid: Kid, now = new Date()) => {
  const s = await startCheckup(db, kid, topicId, { ...opts, now });
  if (!s.ok) throw new Error(s.reason);
  return s.sessionId;
};
async function checkup(kid: Kid, how: "right" | "wrong", now = new Date()) {
  const sessionId = await start(kid, now);
  for (let index = 0; index < 60; index++) {
    const row = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
    if (row.completedAt) break;
    const answer = await scriptedDxAnswer(db, sessionId, index, how);
    const at = new Date(now.getTime() + index * 1000);
    await submitDx(db, kid.id, { sessionId, index, answer }, { ...opts, now: at });
  }
  return sessionId;
}
const page = async (sessionId: string) =>
  (await renderPage(CheckupPage({ params: Promise.resolve({ sessionId }) } as never))).replaceAll(
    "&#x27;",
    "'",
  );
/** Everything a check-up or practice can store. */
const stored = async () =>
  JSON.stringify(
    await Promise.all([
      db.practiceSession.findMany({ orderBy: { id: "asc" } }),
      db.attempt.findMany({ orderBy: { id: "asc" } }),
      db.helpTry.count(),
      db.xpLedger.count(),
      db.mastery.count(),
      db.auditLog.count(),
    ]),
  );

describe.each(["en", "af"])("the end of a check-up (%s)", (language) => {
  const dx = messagesFor(language).dx.ui;
  const w = kindEndMessagesFor(language);

  it.each(["right", "wrong"] as const)(
    "no step yet (all %s): 'my next steps' is never said, and one lesson is offered",
    async (how) => {
      const kid = await child(language);
      const sessionId = await checkup(kid, how);
      expect((await childSteps(db, kid, topicId, opts))!.now).toBeNull();
      for (const look of [true, false]) {
        settings({ look });
        const html = await page(sessionId);
        for (const promise of [dx.nextSteps, w.nextStep, dx.checkupThanks])
          expect(html).not.toContain(promise);
        expect(html).toContain(w.another);
        expect(html).toContain(w.together);
        expect(html).toContain(w.backTo(""));
      }
      const before = await stored();
      const lesson = (await lookTogetherAction(sessionId))!;
      expect(lesson.steps.length).toBeGreaterThan(1);
      expect(lesson.prompt).toMatch(/\d\/\d/);
      // Nothing of it is stored: it is no answer, no lesson read and no evidence.
      expect(await stored()).toBe(before);
    },
    240_000,
  );

  it("a real step: the button opens that very step", async () => {
    const kid = await child(language);
    const now = Date.now();
    let sessionId = "";
    for (const ago of [3, 2, 1, 0])
      sessionId = await checkup(kid, "wrong", new Date(now - ago * DAY));
    const { now: step } = (await childSteps(db, kid, topicId, opts))!;
    expect(step).toMatchObject({ kind: "step" });
    for (const look of [true, false]) {
      settings({ look });
      const html = await page(sessionId);
      expect(html).toContain(`>${w.nextStep}</button>`);
      expect(html).not.toContain(w.another);
      expect(html).not.toContain(w.together);
    }
  }, 240_000);

  it("another step of the plan: 'my next steps' only while there is a list of steps", async () => {
    const kid = await child(language);
    const { topic } = (await childSteps(db, kid, topicId, opts))!.d;
    const view = { kind: "independent" as const, topic, sessionId: topic.id };
    expect(await afterEnd(db, kid, view as never, opts)).toEqual({ kind: "topic" });
  });

  it("no total while the check-up is still running: its length follows from the answers", async () => {
    const kid = await child(language);
    const sessionId = await start(kid);
    for (const look of [true, false]) {
      settings({ look });
      const text = (await page(sessionId)).replace(/<[^>]+>/g, " ");
      expect(text).toMatch(language === "af" ? /Vraag 1(?! van)/ : /Question 1(?! of)/);
      expect(text).not.toMatch(/(Question 1 of|Vraag 1 van) \d/);
    }
  });
});

describe("the lesson to look at together", () => {
  it("only after this child's own finished check-up, and only where drafts are allowed", async () => {
    const kid = await child("en");
    const running = await start(kid);
    expect(await lookTogetherAction(running)).toBeNull();
    expect(await lookTogetherAction("not-an-id")).toBeNull();
    const other = await child("en");
    const done = await checkup(other, "wrong");
    expect(await lookTogetherAction(done)).not.toBeNull();
    state.learner = kid;
    expect(await lookTogetherAction(done)).toBeNull();
    state.learner = other;
    settings({ drafts: false });
    expect(await lookTogetherAction(done)).toBeNull();
  }, 240_000);

  it.each(["en", "af"])(
    "ends with its own example, never with 'now you' (%s)",
    async (language) => {
      const kid = await child(language);
      let lessons = 0;
      for (let seed = 1; seed <= 60; seed++) {
        const l = await lookTogether(db, kid, topicId, { drafts: true, rng: seededRng(seed) });
        if (!l) continue;
        lessons++;
        expect(l.prompt).toMatch(/\d\/\d/); // about fractions, as the check-up was
        for (const steps of [l.steps, l.another]) {
          expect(steps.length).toBeGreaterThan(1);
          const said = steps.map((s) => s.say).join(" ");
          expect(said).not.toMatch(
            /Now you try|Now your question|Yours has|Probeer nou self|Nou jou|Joune/,
          );
        }
      }
      expect(lessons).toBeGreaterThan(50);
    },
    240_000,
  );

  it("without a step the words promise none, whatever the caller found", async () => {
    const kid = await child("en");
    const view = { kind: "checkup" as const, sessionId: kid.id, topic: { id: topicId } };
    const end = await stepEnd(db, kid, view as never, opts, { kind: "topic" });
    expect(end.lines).toEqual(["Check-up finished.", "We will look a little more another day."]);
    expect(end.celebrate).toBe(false);
  });
});
