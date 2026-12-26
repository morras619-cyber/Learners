/**
 * The end of a check-up keeps its word (walk review of 26 December 2026, H1 and H2), in both looks
 * and both languages: a next step is only named when one opens now; else an honest line and one
 * lesson to do together, recorded as an opened lesson so that the Brain knows of it. Real database, made-up children only.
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
import { journeySkillIds } from "@/learning/engine/sitting";
import { fractionsBrain } from "@/learning/fractions-brain";
import { exportChildData } from "@/lib/child-data";
import { checkupAnswers, makeFamily, skillRow } from "@/learning/engine/__fixtures__/journeys";
import { resetConfigForTests } from "@/lib/config";
import { lookTogether, openTogether, togetherTopic } from "@/practice/look-together";
import { seededRng } from "@/practice/numbers";
import { referredJourney } from "@/learning/planner/__fixtures__/referred";
import { canPractiseNow } from "@/practice/after-checkup";
import { sessionEndMessagesFor } from "@/i18n/session-end";
import { lookTogetherAction, practiseAfterCheckupAction } from "./actions";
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
/** What an answer, help or reward would leave behind: the lesson adds none of it. */
const answersAndRewards = async () =>
  JSON.stringify(
    await Promise.all([
      db.attempt.findMany({ orderBy: { id: "asc" } }),
      db.helpTry.count(),
      db.xpLedger.count(),
      db.mastery.count(),
      db.auditLog.count(),
      db.practiceSession.findMany({ where: { kind: { not: "lesson" } }, orderBy: { id: "asc" } }),
    ]),
  );
const lessonRows = (kid: Kid) =>
  db.practiceSession.findMany({
    where: { learnerProfileId: kid.id, kind: "lesson" },
    include: { skill: { select: { code: true } } },
  });
/** `count` right answers on their own, each on a question of its own, one minute apart. */
async function rightAlone(kid: Kid, code: string, at: Date, count: number) {
  const skill = await skillRow(db, code);
  const items = await db.diagnosticItem.findMany({
    where: { skillId: skill.id },
    orderBy: [{ category: "asc" }, { generatorKey: "asc" }],
  });
  // One of each kind of question first (an idea, a calculation, a story).
  const kinds = [...new Set(items.map((i) => i.category))];
  const s = await db.practiceSession.create({
    data: {
      learnerProfileId: kid.id,
      topicId,
      skillId: skill.id,
      kind: "independent",
      startedAt: at,
      completedAt: new Date(at.getTime() + count * 60_000),
      plan: { items: [] },
    },
  });
  for (let k = 0; k < count; k++) {
    const item = items.find((i) => i.category === kinds[k % kinds.length])!;
    await db.attempt.create({
      data: {
        practiceSessionId: s.id,
        learnerProfileId: kid.id,
        objectiveId: item.objectiveId,
        questionIndex: k,
        shown: { prompt: `question ${s.id} ${k}` },
        answerGiven: "1",
        isCorrect: true,
        diagnosticItemId: item.id,
        skillId: skill.id,
        category: item.category,
        answeredAt: new Date(at.getTime() + (k + 1) * 60_000),
      },
    });
  }
}

describe.each(["en", "af"])("the end of a check-up (%s)", (language) => {
  const dx = messagesFor(language).dx.ui;
  const w = kindEndMessagesFor(language);

  it("every answer right: straight on to practice, with no lesson on adding fractions first", async () => {
    const kid = await child(language);
    const sessionId = await checkup(kid, "right");
    expect((await childSteps(db, kid, topicId, opts))!.now).toBeNull();
    for (const look of [true, false]) {
      settings({ look });
      const html = await page(sessionId);
      expect(html).toContain(w.checkupThanks);
      expect(html).not.toContain(w.together);
      expect(html).toContain('data-testid="practise-after"');
      expect(html).toContain(sessionEndMessagesFor(language).stop);
    }
    expect(await lookTogetherAction(sessionId)).toBeNull();
    expect(await lessonRows(kid)).toEqual([]);
  }, 240_000);

  it.each(["wrong"] as const)(
    "no step yet (all %s): 'my next steps' is never said, and one lesson is offered",
    async (how) => {
      const kid = await child(language);
      const sessionId = await checkup(kid, how);
      expect((await childSteps(db, kid, topicId, opts))!.now).toBeNull();
      for (const look of [true, false]) {
        settings({ look });
        const html = await page(sessionId);
        for (const promise of [dx.nextSteps, w.nextStep, dx.checkupThanks, w.another])
          expect(html).not.toContain(promise);
        // One calm sentence for every child, one lesson, and always a place to stop.
        expect(html).toContain(w.checkupThanks);
        expect(html).toContain(w.together);
        expect(html).toContain(sessionEndMessagesFor(language).stop);
      }
      const before = await answersAndRewards();
      const from = Date.now();
      const lesson = (await lookTogetherAction(sessionId))!;
      expect(lesson.steps.length).toBeGreaterThan(1);
      expect(lesson.prompt).toMatch(/\d\/\d/);
      // Recorded as an opened lesson for what it teaches: no answer, no reward, not "read".
      const rows = await lessonRows(kid);
      expect(rows.map((r) => r.skill!.code)).toContain("FR6-ADDSUB");
      for (const r of rows) {
        expect(r).toMatchObject({ topicId, completedAt: null, plan: { together: true } });
        expect(r.startedAt.getTime()).toBeGreaterThanOrEqual(from);
      }
      // The lesson was opened: the same button is gone, practice in this topic is the main one.
      const after = await page(sessionId);
      expect(after).not.toContain(w.together);
      expect(after).toContain('data-testid="practise-after"');
      expect(after).toContain(w.practise(""));
      // Opened again: each skill keeps one record.
      for (let i = 0; i < 6; i++) await lookTogetherAction(sessionId);
      const again = await lessonRows(kid);
      expect(new Set(again.map((r) => r.skillId)).size).toBe(again.length);
      expect(await answersAndRewards()).toBe(before);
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

describe("practice in the same topic after a check-up", () => {
  const go = async (id: string) => {
    try {
      await practiseAfterCheckupAction(id);
    } catch (e) {
      return String((e as { digest?: string }).digest).split(";")[2];
    }
  };
  it("starts an ordinary round there, for this child's own finished check-up only", async () => {
    const kid = await child("en");
    const running = await start(kid);
    expect(await go(running)).toBe("/kids/home");
    expect(await go("not-an-id")).toBe("/kids/home");
    const other = await child("en");
    const done = await checkup(other, "right");
    state.learner = kid;
    expect(await go(done)).toBe("/kids/home");
    state.learner = other;
    const to = (await go(done))!;
    const round = await db.practiceSession.findUniqueOrThrow({
      where: { id: to.replace("/kids/practice/", "") },
    });
    expect(round).toMatchObject({ learnerProfileId: other.id, topicId, kind: "practice" });
    // The phone's end of the same check-up names the same practice.
    expect(
      await afterEnd(db, other, { kind: "checkup", topic: { id: topicId } } as never, opts),
    ).toEqual({ kind: "practise" });
  }, 240_000);

  it("never in a topic the Brain rests: not offered, and not started by an old button", async () => {
    vi.stubEnv("TEACHING_ENGINE", "true");
    resetConfigForTests();
    const kid = await child("en");
    const done = await checkup(kid, "wrong");
    await referredJourney(db, kid.id, new Date());
    expect(await canPractiseNow(db, kid, topicId, opts)).toBe(false);
    const html = await page(done);
    expect(html).not.toContain('data-testid="practise-after"');
    expect(await go(done)).toBe(`/kids/topics/${topicId}`);
    expect(
      await db.practiceSession.count({ where: { learnerProfileId: kid.id, kind: "practice" } }),
    ).toBe(0);
  }, 240_000);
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

  it("only on the day the check-up was finished: later it is not offered, opened or recorded", async () => {
    const kid = await child("en");
    const old = await checkup(kid, "wrong", new Date(Date.now() - DAY));
    expect(await page(old)).not.toContain(kindEndMessagesFor("en").together);
    expect(await lookTogetherAction(old)).toBeNull();
    expect(await lessonRows(kid)).toEqual([]);
  }, 240_000);

  it("the Brain knows of it: 'can do it alone', where without the record it says 'remembers it'", async () => {
    const kid = await child("en");
    const at = (d: number, minute = 0) => new Date(Date.UTC(2027, 2, 1 + d, 8, minute));
    for (const [d, n] of [
      [0, 4],
      [1, 4],
      [2, 4],
      [8, 3],
    ])
      await rightAlone(kid, "FR6-ADDSUB", at(d), n);
    const level = async () => {
      const b = await fractionsBrain(db, kid, topicId, { now: at(8, 30), ...opts });
      return b!.skills.find((s) => s.code === "FR6-ADDSUB")!.understanding.level;
    };
    // The check-up of day 5: only that it was finished then matters here.
    const { id } = await db.practiceSession.create({
      data: {
        learnerProfileId: kid.id,
        topicId,
        kind: "checkup",
        startedAt: at(5),
        completedAt: at(5, 5),
        plan: { items: [] },
      },
    });
    expect(await level()).toBe("remembers_it");
    expect(await openTogether(db, kid, id, { drafts: true, now: at(5, 6) })).not.toBeNull();
    expect(await level()).toBe("can_do_alone");
  }, 240_000);

  it("with the teaching engine on: offered, but never beside a journey that teaches these skills", async () => {
    vi.stubEnv("TEACHING_ENGINE", "true");
    resetConfigForTests();
    const kid = await child("en");
    const id = await checkup(kid, "wrong");
    expect(await togetherTopic(db, kid, id, { drafts: true })).toBe(topicId);
    // A clear mix-up in adding fractions: now a journey teaches it.
    const gap = { answers: 6, right: 0, days: 3, code: "ADDS_TOPS_AND_BOTTOMS" };
    const { id: skillId } = await checkupAnswers(db, kid.id, "FR6-ADDSUB", new Date(), gap);
    expect(await journeySkillIds(db, kid, topicId)).toContain(skillId);
    expect(await lookTogetherAction(id)).toBeNull();
    expect(await lessonRows(kid)).toEqual([]);
  }, 240_000);

  it("the parent's export says what it was, and deleting the child removes it", async () => {
    const f = await makeFamily(db, `checkup-end-${++made}@example.test`, "Lindi");
    const kid = await db.learnerProfile.findUniqueOrThrow({ where: { id: f.childId } });
    state.learner = kid;
    await lookTogetherAction(await checkup(kid, "wrong"));
    const data = await exportChildData(db, f.parentId, kid.id);
    const lessons = data.practiceSessions.filter((s) => s.kind === "lesson");
    expect(lessons.length).toBeGreaterThan(0);
    for (const l of lessons) {
      expect(l).toMatchObject({ lookedAtTogether: true, completedAt: null });
      expect(l).not.toHaveProperty("explanation");
    }
    await db.learnerProfile.delete({ where: { id: kid.id } });
    expect(await lessonRows(kid)).toEqual([]);
  }, 240_000);

  it.each(["en", "af"])(
    "ends with its own example, never with 'now you' (%s)",
    async (language) => {
      const kid = await child(language);
      let lessons = 0;
      for (let seed = 1; seed <= 60; seed++) {
        const l = (await lookTogether(db, kid, topicId, { rng: seededRng(seed) }))?.lesson;
        if (!l) continue;
        lessons++;
        expect(l.prompt).toMatch(/\d\/\d/); // about fractions, as the check-up was
        for (const steps of [l.steps, l.another]) {
          expect(steps.length).toBeGreaterThan(1);
          const said = steps.map((s) => s.say).join(" ");
          expect(said).not.toMatch(
            /Now you\b|Your story|Nou jy|Jou storie|Now you try|Now your question|Yours has|Probeer nou self|Nou jou|Joune/,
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
    expect(end.lines).toEqual([
      "Thank you! Your answers help me teach you.",
      "We will look a little more another day.",
    ]);
    expect(end.celebrate).toBe(false);
  });
});
