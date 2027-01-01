/**
 * LE7 (#67 gap 10), with a real database: the child's My Progress page says only what the existing
 * rules can support, from the child's own work, in kind words and with no score; it shows nothing
 * of another child; and it exists only with the intelligent homepage switch.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  db: undefined as unknown,
  learner: undefined as unknown,
  deviceId: "none",
}));
vi.mock("server-only", () => ({}));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});
vi.mock("@/lib/child-session", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/child-session")>()),
  requireChild: async () => ({ learner: state.learner, deviceId: state.deviceId }),
}));

import ProgressPage from "@/app/kids/progress/page";
import { renderPage } from "@/app/kids/__fixtures__/render-page";
import { childProgressMessagesFor } from "@/i18n/child-progress";
import { parentTopicName } from "@/i18n/topic-names-for-parents";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { resetConfigForTests } from "@/lib/config";
import { drive, replay } from "@/learning/engine/replay";
import { rulesOf } from "@/learning/engine/store";
import type { EngineEvent, EngineRequest } from "@/learning/engine/types";
import { packFor } from "@/learning/packs";
import { scriptedDxAnswer, startSkillSession, submitDx } from "@/diagnosis/checkup";
import { seededRng } from "@/practice/numbers";
import { parentProgress } from "@/dashboard/parent-progress";
import { brainStudyNeed } from "./brain-states";
import { learningProgress } from "./child-progress";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { learningPageData } from "@/app/account/children/[childId]/learning/learning-data";
import { LearningView } from "@/app/account/children/[childId]/learning/LearningView";
import { topicSays } from "@/i18n/parent/topic-says";
import { progressWords } from "@/app/account/children/[childId]/progress/progress-words";
import { PARENT_WORDS_EN } from "@/learning/engine/parent-words";
import { PARENT_WORDS_AF } from "@/learning/engine/parent-words-af";
import { checkupAnswers } from "@/learning/engine/__fixtures__/journeys";
import { addDays, createEvent, todayInSA } from "@/lib/calendar";
import { studyPlanForParent } from "@/lib/study";
import { parentMonth, parentWeek } from "@/dashboard/parent-week";
import { parentChildProgress } from "@/lib/mobile-parent";
import { parentLearningInsights } from "@/lib/mobile-parent-insights";
import { giveAccountConsent } from "@/lib/consent";
import { createFamilyDevice } from "@/lib/family-device";
import { createChild, getChild } from "@/lib/learners";

const db = testDb();
state.db = db;

function switchTo(on: boolean) {
  vi.stubEnv("INTELLIGENT_HOME", String(on));
  vi.stubEnv("TEACHING_ENGINE", "true");
  vi.stubEnv("ALLOW_DRAFT_CONTENT", "true");
  resetConfigForTests();
}
beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  await db.user.deleteMany();
  await db.learnerProfile.deleteMany();
  switchTo(true);
});
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

let made = 0;
async function child(gradeNumber = 6, language: "en" | "af" = "en") {
  const parent = await db.user.create({
    data: { email: `progress-${++made}@example.test`, emailVerified: true },
  });
  await giveAccountConsent(db, parent.id);
  const c = await createChild(db, parent.id, {
    nickname: "Lindi",
    gradeNumber,
    avatarKey: "lion",
    language,
    homeLanguage: "en",
    pin: "1234",
    consent: true,
  });
  const { device } = await createFamilyDevice(db, parent.id);
  const learner = await getChild(db, parent.id, c.id);
  state.learner = learner;
  state.deviceId = device.id;
  return { parentId: parent.id, childId: c.id, learner };
}

const page = () => renderPage(ProgressPage());
const states = (html: string) => [...html.matchAll(/data-state="(\w+)"/g)].map((x) => x[1]);
const day = 86_400_000;

/** `right` answers of 5 on every practisable objective, on each of `days`; `repeat`: same question. */
async function practise(
  learnerId: string,
  topicId: string,
  days: number[],
  opts: { right?: number; repeat?: boolean; hint?: boolean } = {},
) {
  const { right = 5, repeat = false, hint = false } = opts;
  const objectives = await db.objective.findMany({
    where: { topicId, questions: { some: {} } },
    include: { questions: { take: 1 } },
  });
  const level = hint
    ? "not_started"
    : right === 5 && days.length > 1
      ? "strong"
      : "getting_started";
  for (const [n, o] of objectives.entries()) {
    for (const d of days) {
      const at = new Date(Date.now() - d * day + n * 3_600_000);
      const s = await db.practiceSession.create({
        // A round of today keeps `allowDraft` in its plan; without it help was not recorded yet.
        data: {
          learnerProfileId: learnerId,
          topicId,
          startedAt: at,
          completedAt: at,
          plan: { allowDraft: true },
        },
      });
      await db.attempt.createMany({
        data: [0, 1, 2, 3, 4].map((i) => ({
          practiceSessionId: s.id,
          learnerProfileId: learnerId,
          objectiveId: o.id,
          questionId: o.questions[0].id,
          questionIndex: i,
          // The top level, as a round keeps it with each answer.
          shown: { prompt: repeat ? "The same one" : `Question ${d}-${i}`, level: 3 },
          answerGiven: "1",
          isCorrect: i < right,
          hintShown: hint,
          answeredAt: new Date(at.getTime() + i * 60_000),
        })),
      });
    }
    await db.mastery.create({
      data: {
        learnerProfileId: learnerId,
        objectiveId: o.id,
        level,
        attemptsCount: 5 * days.length,
        correctCount: right * days.length,
        sessionsCount: hint ? 0 : days.length,
      },
    });
  }
  return objectives.length;
}
const aTopic = (grade = 5) =>
  db.topic.findFirstOrThrow({
    where: {
      subject: { code: "MATH" },
      grade: { number: grade },
      kind: "topic",
      objectives: { some: { questions: { some: { source: "template" } } } },
    },
    orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
  });

describe("My Progress", () => {
  it("a new child: says so, with something to do, never a zero", async () => {
    await child(5);
    const html = await page();
    expect(html).toContain("Nothing to show yet");
    expect(states(html)).toEqual([]);
  });

  it.each([
    ["their own right answers over two sessions", [4, 1], {}, ["alone"]],
    ["one good sitting is not enough", [1], {}, ["unknown"]],
    ["two sessions, mostly wrong", [4, 1], { right: 1 }, ["learning"]],
    ["the same question over and over", [4, 1], { repeat: true }, ["unknown"]],
    ["only answers with a hint: done, and not known yet", [4, 1], { hint: true }, ["unknown"]],
  ])("%s", async (_, days, opts, expected) => {
    const f = await child(5);
    const topic = await aTopic();
    expect(await practise(f.childId, topic.id, days, opts)).toBeGreaterThan(0);
    const html = await page();
    expect(states(html)).toEqual(expected);
    if (expected.length) expect(html).toContain(`href="/kids/topics/${topic.id}"`);
    // No score, no comparison, no word for a weakness.
    const words = html.replace(/<[^>]+>/g, " ");
    expect(words).not.toMatch(/%|out of|\d+ of \d+|weak|struggl|wrong|behind|fail/i);
  });

  it("one strong part of a topic never speaks for the whole topic", async () => {
    const f = await child(5);
    const topic = await db.topic.findFirstOrThrow({
      where: {
        subject: { code: "MATH" },
        grade: { number: 5 },
        AND: [0, 1].map(() => ({ objectives: { some: { questions: { some: {} } } } })),
      },
      include: { objectives: { where: { questions: { some: {} } } } },
      orderBy: { objectives: { _count: "desc" } },
    });
    expect(topic.objectives.length).toBeGreaterThan(1);
    await practise(f.childId, topic.id, [4, 1]);
    expect(states(await page())).toEqual(["alone"]);
    await db.mastery.delete({
      where: {
        learnerProfileId_objectiveId: {
          learnerProfileId: f.childId,
          objectiveId: topic.objectives[0].id,
        },
      },
    });
    expect(states(await page())).toEqual(["learning"]);
  });

  it("Grade 6 fractions: skill by skill, from the Learning Brain", async () => {
    const f = await child(6);
    const skill = await db.diagnosticSkill.findFirstOrThrow({ where: { code: "FR6-EQUIV" } });
    // Four days of "practise on my own", all right, as in fractions-brain.db.test.ts.
    for (const ago of [5, 4, 3, 2]) {
      const opts = (minute: number) => ({
        allowDraftContent: true,
        now: new Date(Date.now() - ago * day + minute * 60_000),
        rng: seededRng(ago * 100 + minute + 1),
      });
      const r = await startSkillSession(db, f.learner!, skill.id, "independent", opts(0));
      if (!r.ok) throw new Error(r.reason);
      const s = await db.practiceSession.findUniqueOrThrow({ where: { id: r.sessionId } });
      for (let index = 0; index < (s.plan as { items: unknown[] }).items.length; index++) {
        const answer = await scriptedDxAnswer(db, r.sessionId, index, "right");
        const input = { sessionId: r.sessionId, index, answer };
        expect((await submitDx(db, f.childId, input, opts(index + 1))).ok).toBe(true);
      }
      if (ago === 5) expect(states(await page())).toEqual(["unknown"]);
    }
    const html = await page();
    expect(states(html)).toEqual(["alone"]);
    expect(html).toContain(`href="/kids/topics/${skill.topicId}"`);
  });

  it("shows only this child's progress, in the child's language", async () => {
    const other = await child(5);
    await practise(other.childId, (await aTopic()).id, [4, 1]);
    await child(5, "af");
    const html = await page();
    expect(states(html)).toEqual([]);
    expect(html).toContain(childProgressMessagesFor("af").none);
  });

  it("switch off: the page does not exist", async () => {
    await child(5);
    switchTo(false);
    await expect(ProgressPage().props.children.type()).rejects.toMatchObject({
      digest: expect.stringContaining("404"),
    });
  });
});

/** A teaching journey on a skill the Grade 6 fractions Brain does not know, stored as the app does. */
/** The day the store keeps for a visit that may not come before it; none once a check is begun. */
function dueOn(
  mixUp: string | null,
  rules: Parameters<typeof replay>[1],
  events: EngineEvent[],
  finishedAt: Date,
  today: number,
) {
  const { next } = replay(mixUp, rules, events);
  if (next?.type !== "visit" || next.notBefore === null) return null;
  const startedOn = +finishedAt - (today + 1) * day;
  return new Date(new Date(startedOn + next.notBefore * day).toISOString().slice(0, 10));
}

async function taughtJourney(
  learnerId: string,
  how: {
    right: boolean;
    open?: boolean;
    upTo?: number;
    /** Stop where the child has shown it without help and the later check is still to come. */
    waiting?: boolean;
    /** Answers to the later check then given (right, wrong, the mix-up, or a break in days). */
    checked?: (boolean | "mix" | number)[];
    version?: string;
    changed?: boolean;
    daysAgo?: number;
    episode?: number;
    mixUp?: string;
    skill?: string;
  },
) {
  const pack = packFor(how.skill ?? "FUN7-RULE")!;
  const rules = how.version ? rulesOf(pack, how.version)! : pack.rules;
  let today = -1;
  let n = 0;
  const respond = (req: EngineRequest): EngineEvent => {
    if (req.type === "visit") {
      today = Math.max(today + 1, req.notBefore ?? 0);
      return { type: "visit", day: today };
    }
    if (req.type === "session") return { type: "session" };
    if (req.type === "help-again") return { type: "help-again", correct: how.right };
    return {
      type: "ask",
      answer: {
        correct: how.right,
        notSure: false,
        misconception: null,
        form: `f${n % 3}`,
        category: req.kind === "application" || n++ % 2 === 0 ? "application" : "procedural",
      },
    };
  };
  const all = drive(how.mixUp ?? null, rules, respond).events;
  const shownAt = all.findIndex((_, i) =>
    replay(how.mixUp ?? null, rules, all.slice(0, i)).trace.decisions.some(
      (d) => d.kind === "independent-confirmed",
    ),
  );
  const events = all.slice(0, how.waiting ? shownAt : how.upTo);
  if (how.waiting) today = Math.max(...events.map((e) => (e.type === "visit" ? e.day : 0)));
  for (const said of how.checked ?? []) {
    if (typeof said === "number") {
      today += said;
      continue;
    }
    for (;;) {
      const { next } = replay(how.mixUp ?? null, rules, events);
      if (next!.type === "ask") break;
      events.push(respond(next!));
    }
    events.push({
      type: "ask",
      answer: {
        correct: said === true,
        notSure: false,
        misconception: said === "mix" ? how.mixUp! : null,
        form: "f9",
        category: "procedural",
      },
    });
  }
  if (how.waiting) today = Math.max(...events.map((e) => (e.type === "visit" ? e.day : 0)));
  const skill = await db.diagnosticSkill.findFirstOrThrow({
    where: { code: how.skill ?? "FUN7-RULE" },
  });
  const finishedAt = new Date(Date.now() - (how.daysAgo ?? 1) * day);
  const journey = await db.skillJourney.create({
    data: {
      learnerProfileId: learnerId,
      skillId: skill.id,
      packKey: pack.key,
      rulesVersion: rules.version,
      poolVersion: pack.poolVersion,
      ...(how.mixUp ? { basis: "misconception", mixUp: how.mixUp } : { basis: "skill_gap" }),
      episode: how.episode ?? 1,
      ...(how.changed && { closedReason: "questions_changed" }),
      startedOn: new Date(finishedAt.getTime() - (today + 1) * day),
      open: how.open ? true : null,
      finishedAt: how.open ? null : finishedAt,
      nextDueOn: how.waiting ? dueOn(how.mixUp ?? null, rules, events, finishedAt, today) : null,
      phase: how.waiting ? "waiting_for_later_check" : how.open ? "starting" : "finished",
      events: events as never,
      eventCount: events.length,
    },
  });
  // Its conclusions beside it, as the store keeps them (the parent's box reads these).
  const { decisions } = replay(how.mixUp ?? null, rules, events).trace;
  await db.learningDecision.createMany({
    data: decisions.map((d, seq) => ({
      journeyId: journey.id,
      learnerProfileId: learnerId,
      seq,
      kind: d.kind.replaceAll("-", "_") as never,
      day: d.day,
      decidedOn: new Date(journey.startedOn.getTime() + d.day * day),
      evidence: d.evidence,
      independentOnly: true,
      note: d.note,
      rulesVersion: rules.version,
      laterCheck: d.check?.number ?? null,
    })),
  });
  return skill;
}

describe("a skill that Wraggies taught step by step (family journey, 25 December 2026)", () => {
  it("finished and still known later: on my own; a wrong check-up answer since: still learning", async () => {
    const { childId } = await child(7);
    const skill = await taughtJourney(childId, { right: true });
    let html = await page();
    expect(states(html)).toEqual(["alone"]);
    expect(html).toContain(skill.childName);

    const objective = await db.objective.findFirstOrThrow({ where: { topicId: skill.topicId } });
    const item = await db.diagnosticItem.findFirstOrThrow({ where: { skillId: skill.id } });
    const s = await db.practiceSession.create({
      data: { learnerProfileId: childId, topicId: skill.topicId, kind: "checkup" },
    });
    await db.attempt.create({
      data: {
        practiceSessionId: s.id,
        learnerProfileId: childId,
        skillId: skill.id,
        objectiveId: objective.id,
        questionIndex: 0,
        shown: { prompt: "?" },
        // A real check-up question: a mark is only used when we can tell which question it was.
        diagnosticItemId: item.id,
        answerGiven: "1",
        isCorrect: false,
      },
    });
    html = await page();
    expect(states(html)).toEqual(["learning"]);
  });

  it("still being taught, or a grown-up was asked: learning, never on my own", async () => {
    const one = await child(7);
    await taughtJourney(one.childId, { right: true, open: true, upTo: 4 });
    expect(states(await page())).toEqual(["learning"]);
    const two = await child(7);
    await taughtJourney(two.childId, { right: false });
    expect(states(await page())).toEqual(["learning"]);
  });

  it("another child's lessons never show, and with teaching off nothing is said of them", async () => {
    const one = await child(7);
    await taughtJourney(one.childId, { right: true });
    await child(7);
    expect(states(await page())).toEqual([]);
    state.learner = one.learner;
    vi.stubEnv("TEACHING_ENGINE", "false");
    resetConfigForTests();
    expect(states(await page())).toEqual([]);
  });
  it("a grown-up is asked for until newer teaching began or ended", async () => {
    const c = await child(7);
    const flags = async () =>
      (await learningProgress(db, c.learner as never, { allowDraftContent: true })).subjects
        .flatMap((s) => s.items)
        .map((x) => [x.state, x.needsTeaching]);
    await taughtJourney(c.childId, { right: false, daysAgo: 20 });
    expect(await flags()).toEqual([["learning", true]]);
    await taughtJourney(c.childId, { right: true, mixUp: "ANOTHER_MIX_UP" });
    expect(await flags()).toEqual([["learning", false]]);
  });

  it("older teaching never hides a request for a grown-up (second review)", async () => {
    const flags = async (c: Awaited<ReturnType<typeof child>>) =>
      (await learningProgress(db, c.learner as never, { allowDraftContent: true })).subjects
        .flatMap((s) => s.items)
        .map((x) => [x.state, x.needsTeaching]);
    // An older journey is still open.
    const one = await child(7);
    await taughtJourney(one.childId, { right: false });
    await taughtJourney(one.childId, { right: true, open: true, upTo: 4, mixUp: "ANOTHER_MIX_UP" });
    await db.skillJourney.updateMany({
      where: { learnerProfileId: one.childId, open: true },
      data: { startedOn: new Date(Date.now() - 60 * day) },
    });
    expect(await flags(one)).toEqual([["learning", true]]);
    // Another was closed at the same moment, with nothing to say.
    const two = await child(7);
    await taughtJourney(two.childId, { right: false });
    await taughtJourney(two.childId, { right: true, upTo: 4, mixUp: "ANOTHER_MIX_UP" });
    const at = new Date(Date.now() - day);
    await db.skillJourney.updateMany({
      where: { learnerProfileId: two.childId },
      data: { finishedAt: at },
    });
    expect(await flags(two)).toEqual([["learning", true]]);
  });

  it("never on my own while one of its plans was cut short by changed questions", async () => {
    const c = await child(7);
    await taughtJourney(c.childId, { right: true, changed: true, daysAgo: 20 });
    await taughtJourney(c.childId, { right: true, mixUp: "ANOTHER_MIX_UP" });
    expect(states(await page())).toEqual(["learning"]);
  });

  it("the parent is never told a whole topic is shown because one taught skill is", async () => {
    const c = await child(7);
    const skill = await taughtJourney(c.childId, { right: true, skill: "OPS7-ORDER" });
    const p = await parentProgress(db, c.parentId, c.childId, {
      language: "en",
      allowDraftContent: true,
      teachingEngine: true,
      now: new Date(),
    });
    // The planner does invite the child to this very topic next, to find out more.
    const topic = await db.topic.findUniqueOrThrow({ where: { id: skill.topicId } });
    expect(p.next).toMatchObject({
      kind: "offer",
      purpose: "diagnose",
      title: parentTopicName(c.learner)(topic.title),
    });
    expect(p.next).not.toHaveProperty("allAlone");
  });

  it("lessons whose questions were changed afterwards still happened", async () => {
    const c = await child(7);
    await taughtJourney(c.childId, { right: true, changed: true });
    expect(states(await page())).toEqual(["learning"]);
  });

  it("a draft skill always brings the prototype banner, and is hidden where drafts are", async () => {
    const c = await child(7);
    const { id, topicId } = await taughtJourney(c.childId, { right: true });
    const read = (allowDraftContent: boolean) =>
      learningProgress(db, c.learner as never, { allowDraftContent });
    const { subjectId } = await db.topic.findUniqueOrThrow({ where: { id: topicId } });
    const approved = { status: "approved" as const };
    await db.topic.updateMany({ where: { subjectId }, data: approved });
    try {
      const seen = await read(true);
      expect(seen.subjects.flatMap((s) => s.items).map((x) => x.id)).toEqual([id]);
      expect(seen.showsDraft).toBe(true);
      expect((await read(false)).subjects.flatMap((s) => s.items)).toEqual([]);
    } finally {
      await db.topic.updateMany({
        where: { subjectId },
        data: { status: "draft" },
      });
    }
  });
});

/**
 * Question 580 (#167, FD-0110): Lerato's check-ups showed a mix-up, she was taught, did it alone and
 * still knew it later. The Brain does not see those sittings, so the overview went on saying "needs
 * more teaching" beside "she knew it alone". One skill has one status on every page.
 */
describe("Lerato: one status for one skill, on every page", () => {
  const SKILL = "FR6-ADDSUB";
  const MIX = "ADDS_TOPS_AND_BOTTOMS";
  const hard = (childId: string, daysAgo: number, code = MIX, right = 0) =>
    checkupAnswers(db, childId, SKILL, new Date(Date.now() - daysAgo * day), {
      answers: 9,
      right,
      days: 3,
      code,
    });
  type Family = Awaited<ReturnType<typeof child>>;

  /** The skill's status on: her own page, the overview, "What Wraggies knows" and the phone. */
  async function everywhere(f: Family, language: "en" | "af") {
    const o = { language, allowDraftContent: true, teachingEngine: true, now: new Date() };
    const id = (await db.diagnosticSkill.findFirstOrThrow({ where: { code: SKILL } })).id;
    const item = (subjects: { items: { id: string; group: string }[] }[]) =>
      subjects.flatMap((s) => s.items).find((x) => x.id === id)?.group;
    const own = (
      await learningProgress(db, f.learner as never, { allowDraftContent: true })
    ).subjects
      .flatMap((s) => s.items)
      .find((x) => x.id === id);
    const web = await parentProgress(db, f.parentId, f.childId, o);
    const { hasJourneys, ...data } = await learningPageData(db, f.parentId, f.childId, {
      ...o,
      today: todayInSA(o.now),
    });
    expect(hasJourneys).toBe(true);
    const only = {
      ...data,
      topics: data.topics.map((t) => ({ ...t, skills: t.skills.filter((s) => s.code === SKILL) })),
    };
    const details = renderToStaticMarkup(
      createElement(LearningView, { ...only, oneNextStep: true, pretendDay: null }),
    );
    const words = progressWords(language).group;
    const said = (Object.keys(words) as (keyof typeof words)[]).filter((g) =>
      details.includes(`>${words[g]}<`),
    );
    const boxSays = (shown: string, l: "en" | "af" = language) => {
      const said = shown.replaceAll("&#x27;", "'");
      const { waiting, finished } = (l === "af" ? PARENT_WORDS_AF : PARENT_WORDS_EN).journey;
      if (said === waiting.status(name)) return "waits";
      if (said === finished.remembered(name)) return "remembered";
      return said === waiting.doubted(name) || said === finished.doubted(name)
        ? "doubted"
        : "other";
    };
    const name = f.learner.nickname;
    const phone = await parentChildProgress(db, f.parentId, f.childId, o);
    const topicId = own!.topicId;
    const plan = (await brainStudyNeed(db, f.learner as never, [topicId], o)).get(topicId);
    const week = await parentWeek(db, f.parentId, f.childId, o);
    const month = await parentMonth(db, f.parentId, f.childId, o);
    // The phone's own journeys (no route uses them yet, and only in English) say the same.
    const insights = await parentLearningInsights(db, f.parentId, f.childId, o);
    const phoneBoxes = insights!.journeys.map((j) => boxSays(j.view.status, "en")).sort();
    const boxes = [...details.matchAll(/data-testid="journey-status">([^<]*)</g)];
    expect(phoneBoxes).toEqual(boxes.map(([, said]) => boxSays(said)).sort());
    return {
      child: own?.state,
      overview: item(web.subjects as never),
      details: said,
      // "extra time: found hard" beside the topic on the parent's study plan.
      planSaysHard: plan?.evidence === "difficult",
      // What the boxes of journeys that wait for their later check say, in the same words.
      boxes: [...details.matchAll(/data-testid="journey-status">([^<]*)</g)].map(([, said]) =>
        boxSays(said),
      ),
      later: web.subjects
        .flatMap((s) => s.items)
        .filter((x) => x.id === id && (x.notYetLater || x.slippedSince)).length,
      elsewhere: [phone!, week.p, month.p].map((x) => item(x.subjects as never)),
    };
  }

  it.each(["en", "af"] as const)("taught, alone, still known later (%s)", async (language) => {
    const f = await child(6, language);
    await hard(f.childId, 60);
    await taughtJourney(f.childId, { right: false, open: true, upTo: 3, skill: SKILL, mixUp: MIX });
    // Still being taught: her own check-ups are what is known.
    expect(await everywhere(f, language)).toMatchObject({
      child: "learning",
      overview: "needs",
      details: ["needs"],
      planSaysHard: true,
      elsewhere: ["needs", "needs", "needs"],
    });
    await db.skillJourney.deleteMany({ where: { learnerProfileId: f.childId } });
    await taughtJourney(f.childId, { right: true, skill: SKILL, mixUp: MIX });
    expect(await everywhere(f, language)).toMatchObject({
      child: "alone",
      overview: "alone",
      details: ["alone"],
      planSaysHard: false,
      later: 0,
      elsewhere: ["alone", "alone", "alone"],
    });
  });

  it.each(["en", "af"] as const)(
    "shown alone, waiting for the later check: one thing is said, and it is not 'alone' yet (%s)",
    async (language) => {
      const f = await child(6, language);
      await hard(f.childId, 60);
      const waits = { right: true, open: true, waiting: true, skill: SKILL, daysAgo: 3 };
      await taughtJourney(f.childId, { ...waits, mixUp: MIX });
      const waiting = {
        child: "learning",
        overview: "learning",
        details: ["learning"],
        planSaysHard: false,
        later: 0,
        elsewhere: ["learning", "learning", "learning"],
        boxes: ["waits"],
      };
      expect(await everywhere(f, language)).toMatchObject(waiting);
      const o = { language, allowDraftContent: true, teachingEngine: true, now: new Date() };
      const p = await parentProgress(db, f.parentId, f.childId, o);
      const item = p.subjects.flatMap((s) => s.items).find((x) => x.waiting)!;
      const words = progressWords(language);
      const name = p.child.nickname;
      expect(topicSays(item, name, language)).toMatchObject({
        label: words.group.learning,
        means: words.waiting.later(name),
        notes: [],
      });
      expect(JSON.stringify([p.next, p.youCan])).not.toContain('"needs"');
      // A wrong check-up answer since: nothing is waited for, it needs teaching again.
      await hard(f.childId, 0);
      expect(await everywhere(f, language)).toMatchObject({
        child: "learning",
        overview: "needs",
        details: ["needs"],
        planSaysHard: true,
        elsewhere: ["needs", "needs", "needs"],
        boxes: ["doubted"],
      });
    },
  );

  const OTHER = "ANOTHER_MIX_UP";
  const WAITS = {
    right: true,
    open: true,
    waiting: true,
    skill: SKILL,
    mixUp: MIX,
    daysAgo: 3,
  } as const;

  it("the later check is going badly: no longer waiting, before the check itself is finished", async () => {
    const f = await child(6);
    await hard(f.childId, 60);
    await taughtJourney(f.childId, { ...WAITS, checked: [false, false, false] });
    expect(await everywhere(f, "en")).toMatchObject({
      boxes: ["doubted"],
      child: "learning",
      overview: "needs",
      details: ["needs"],
      planSaysHard: true,
      elsewhere: ["needs", "needs", "needs"],
    });
  });

  it("a wrong check-up answer stays, however the later check goes after it", async () => {
    const f = await child(6);
    await hard(f.childId, 60);
    // Shown alone a week before the later check; half of that check was right, so it is not settled.
    await taughtJourney(f.childId, { ...WAITS, checked: [true, true, false, false] });
    expect(await everywhere(f, "en")).toMatchObject({ overview: "learning" });
    await hard(f.childId, 5);
    expect(await everywhere(f, "en")).toMatchObject({ overview: "needs", details: ["needs"] });
  });

  it("one slip at a check-up since: the box no longer says it only waits", async () => {
    const f = await child(6);
    await hard(f.childId, 60);
    await taughtJourney(f.childId, WAITS);
    await hard(f.childId, 0, MIX, 8);
    expect(await everywhere(f, "en")).toMatchObject({
      overview: "learning",
      details: ["learning"],
      boxes: ["doubted"],
    });
  });

  it("a newer difficulty stays, when another mix-up is shown alone after it", async () => {
    const f = await child(6);
    await hard(f.childId, 60);
    await hard(f.childId, 55, OTHER);
    await taughtJourney(f.childId, { ...WAITS, daysAgo: 20 });
    // Wrong again in the first way, and only then the other one is shown alone.
    await hard(f.childId, 10);
    await taughtJourney(f.childId, { ...WAITS, mixUp: OTHER, daysAgo: 3 });
    expect(await everywhere(f, "en")).toMatchObject({
      overview: "needs",
      details: ["needs"],
      planSaysHard: true,
      elsewhere: ["needs", "needs", "needs"],
      boxes: ["doubted", "waits"],
    });
    // The same where both were finished and still known at their later checks.
    await db.skillJourney.deleteMany({ where: { learnerProfileId: f.childId } });
    const ended = { right: true, skill: SKILL };
    await taughtJourney(f.childId, { ...ended, mixUp: MIX, daysAgo: 20 });
    await taughtJourney(f.childId, { ...ended, mixUp: OTHER, daysAgo: 3 });
    expect(await everywhere(f, "en")).toMatchObject({
      overview: "needs",
      details: ["needs"],
      // Only the one that went wrong since may no longer say "still there".
      boxes: ["doubted", "remembered"],
    });
  });

  it.each(["en", "af"] as const)(
    "finished and remembered, then forgotten: page and box both take it back (%s)",
    async (language) => {
      const f = await child(6, language);
      await hard(f.childId, 60);
      await taughtJourney(f.childId, { right: true, skill: SKILL, mixUp: MIX, daysAgo: 20 });
      expect(await everywhere(f, language)).toMatchObject({
        overview: "alone",
        boxes: ["remembered"],
      });
      await hard(f.childId, 2);
      expect(await everywhere(f, language)).toMatchObject({
        overview: "needs",
        details: ["needs"],
        elsewhere: ["needs", "needs", "needs"],
        boxes: ["doubted"],
      });
    },
  );

  it("a waiting skill and a test soon: practice that goes wrong keeps its preparation time (#167)", async () => {
    vi.stubEnv("INTELLIGENT_HOME", "true");
    resetConfigForTests();
    const f = await child(6);
    const { topicId } = await db.diagnosticSkill.findFirstOrThrow({ where: { code: SKILL } });
    const other = (await aTopic(6)).id;
    expect(other).not.toBe(topicId);
    await hard(f.childId, 60);
    await taughtJourney(f.childId, { ...WAITS, daysAgo: 6 });
    const o = { allowDraftContent: true, now: new Date() };
    const part = await db.objective.findFirstOrThrow({
      where: { topicId, questions: { some: {} } },
    });
    const exam = async (title: string, ahead: number, parts: string[]) =>
      createEvent(
        db,
        f.parentId,
        f.childId,
        {
          kind: "test",
          title,
          date: addDays(todayInSA(), ahead),
          subjectCode: "MATH",
          topicIds: [topicId, other],
          ...(parts.length > 0 && { partIds: parts }),
        },
        o,
      );
    await exam("Whole", 12, []);
    await exam("Parts", 13, [part.id]);
    const look = async () => {
      const p = await studyPlanForParent(db, f.parentId, f.childId, o);
      const here = (title: string) => p.tests.find((t) => t.title === title)!;
      // Whether each study day, in order, is for this topic (the two papers share the calendar).
      const days = p.plan
        .filter((d) => d.kind === "study")
        .map((d) => d.topics.some((x) => x.id === topicId));
      const of = (title: string) => here(title).topics.find((t) => t.id === topicId)!;
      return { whole: of("Whole"), parts: of("Parts"), days };
    };
    const before = await look();
    expect(before.whole).toMatchObject({ evidence: "in_progress" });
    expect(before.whole.practiceHard).toBeUndefined();
    await practise(f.childId, topicId, [4, 2, 1], { right: 1 });
    const after = await look();
    // The parent's words stay those of the page; the days are those of a hard topic.
    expect(after.whole).toMatchObject({ evidence: "in_progress", practiceHard: true });
    expect(after.parts.evidence).toBe("difficult");
    const many = (days: boolean[]) => days.filter(Boolean).length;
    expect(before.days[0]).toBe(false);
    expect(after.days[0]).toBe(true);
    expect(many(after.days)).toBeGreaterThanOrEqual(many(before.days));
    expect(await everywhere(f, "en")).toMatchObject({ overview: "learning", planSaysHard: false });
  });

  it("both mix-ups shown alone since their own last wrong answer: both wait", async () => {
    const f = await child(6);
    await hard(f.childId, 60);
    await taughtJourney(f.childId, { ...WAITS, daysAgo: 20 });
    // The other one showed after that, and was taught for it.
    await hard(f.childId, 15, OTHER);
    await taughtJourney(f.childId, { ...WAITS, mixUp: OTHER, daysAgo: 3 });
    expect(await everywhere(f, "en")).toMatchObject({
      overview: "learning",
      details: ["learning"],
      planSaysHard: false,
      boxes: ["waits", "waits"],
    });
  });

  it("the later check is under way: the page says it can be done now, as the box does", async () => {
    const f = await child(6);
    await hard(f.childId, 60);
    await taughtJourney(f.childId, { ...WAITS, checked: [true] });
    const o = { language: "en" as const, allowDraftContent: true, teachingEngine: true };
    const p = await parentProgress(db, f.parentId, f.childId, o);
    expect(p.subjects.flatMap((s) => s.items).find((x) => x.waiting)?.waiting).toBe("due");
  });

  it("half right, then a long break: the fresh check is counted on its own, as the teaching does", async () => {
    const f = await child(6);
    await hard(f.childId, 60);
    const half = [true, true, false, false];
    await taughtJourney(f.childId, { ...WAITS, checked: [...half, 12, ...half] });
    expect(await everywhere(f, "en")).toMatchObject({ overview: "learning" });
  });

  it("half right, then the old mix-up again: that check cannot be passed any more", async () => {
    const f = await child(6);
    await hard(f.childId, 60);
    await taughtJourney(f.childId, { ...WAITS, checked: [true, true, false, false, "mix"] });
    expect(await everywhere(f, "en")).toMatchObject({ overview: "needs", details: ["needs"] });
  });

  it("the same with the newer versions of the teaching, where another check comes first", async () => {
    for (const version of ["v4.4", "v4.5"]) {
      const f = await child(6);
      await hard(f.childId, 60);
      await taughtJourney(f.childId, { ...WAITS, version });
      expect(await everywhere(f, "en"), version).toMatchObject({
        child: "learning",
        overview: "learning",
        details: ["learning"],
        planSaysHard: false,
      });
    }
  });

  it("waiting, but another mix-up was never taught: that one still stands", async () => {
    const f = await child(6);
    await hard(f.childId, 60);
    await taughtJourney(f.childId, {
      right: true,
      open: true,
      waiting: true,
      skill: SKILL,
      mixUp: "ANOTHER_MIX_UP",
    });
    expect(await everywhere(f, "en")).toMatchObject({ overview: "needs", details: ["needs"] });
  });

  it("wrong again at a check-up since: not called alone any more, on any page", async () => {
    const f = await child(6);
    await hard(f.childId, 60);
    await taughtJourney(f.childId, { right: true, skill: SKILL, mixUp: MIX, daysAgo: 10 });
    await hard(f.childId, 1);
    expect(await everywhere(f, "en")).toMatchObject({
      child: "learning",
      overview: "needs",
      details: ["needs"],
      planSaysHard: true,
      elsewhere: ["needs", "needs", "needs"],
    });
  });

  it("teaching that did not end alone changes nothing", async () => {
    const f = await child(6);
    await hard(f.childId, 60);
    await taughtJourney(f.childId, { right: false, skill: SKILL, mixUp: MIX });
    expect(await everywhere(f, "en")).toMatchObject({
      child: "learning",
      overview: "needs",
      details: ["needs"],
      planSaysHard: true,
      elsewhere: ["needs", "needs", "needs"],
    });
  });

  it("another mix-up that was never taught still stands", async () => {
    const f = await child(6);
    await hard(f.childId, 60);
    await taughtJourney(f.childId, { right: true, skill: SKILL, mixUp: "ANOTHER_MIX_UP" });
    expect(await everywhere(f, "en")).toMatchObject({
      child: "learning",
      overview: "needs",
      details: ["needs"],
      planSaysHard: true,
      elsewhere: ["needs", "needs", "needs"],
    });
  });
});
