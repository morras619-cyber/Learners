/**
 * LE8 (#67 gap 15), with a real database and made-up children: the parent's "How it is going" and
 * weekly pages say the same as the child's own My Progress (one source), keep help apart from own
 * work, say "we don't know yet" when evidence is thin, show teaching without claiming a cause,
 * read fully in English and Afrikaans, and never show another family's child.
 */
import { createElement, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ db: undefined as unknown, parentId: "", email: "" }));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }) }));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});
vi.mock("@/lib/session", () => ({
  requireParent: async () => ({ userId: state.parentId, email: state.email, role: "parent" }),
}));

import AccountPage from "@/app/account/page";
import ChildPage from "@/app/account/children/[childId]/page";
import ProgressDetailsPage from "@/app/account/children/[childId]/progress/details/page";
import { ProgressDetails } from "@/app/account/children/[childId]/progress/ProgressDetails";
import { PlainAnswer } from "@/app/account/children/[childId]/progress/ProgressParts";
import { plainAnswer } from "@/app/account/children/[childId]/progress/plain-answer";
import { ProgressView } from "@/app/account/children/[childId]/progress/ProgressView";
import ProgressPage from "@/app/account/children/[childId]/progress/page";
import { WeekView } from "@/app/account/children/[childId]/week/WeekView";
import MonthPage from "@/app/account/children/[childId]/month/page";
import LearningPage from "@/app/account/children/[childId]/learning/page";
import WeekPage from "@/app/account/children/[childId]/week/page";
import { englishIn, textsOf } from "@/app/account/children/[childId]/learning/bilingual-check";
import { displayTitle } from "@/components/kids/title";
import { renderPage } from "@/app/kids/__fixtures__/render-page";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { scriptedDxAnswer, startSkillSession, submitDx } from "@/diagnosis/checkup";
import { startChosenTest, submitTestAnswer } from "@/exams/practice-test";
import { upcomingReady } from "@/exams/ready";
import { readFilter } from "./progress-filter";
import {
  checkupAnswers,
  driveSitting,
  makeFamily,
  skillRow,
} from "@/learning/engine/__fixtures__/journeys";
import { startSkillSitting } from "@/learning/engine/sitting";
import { referredJourney } from "@/learning/planner/__fixtures__/referred";
import { resetConfigForTests } from "@/lib/config";
import { createEvent, mondayOf, todayInSA } from "@/lib/calendar";
import { evidenceOf } from "@/evidence/child";
import { ChildNotFoundError, getChild } from "@/lib/learners";
import { parentChildProgress, parentHome } from "@/lib/mobile-parent";
import { planFor } from "@/lib/study";
import { childProgress } from "@/practice/child-progress";
import { seededRng } from "@/practice/numbers";
import { testAnswers } from "./parent-activity";
import { parentProgress, tally } from "./parent-progress";
import { parentMonth, parentWeek } from "./parent-week";

const db = testDb();
state.db = db;
const DAY = 86_400_000;
/** Wednesday 3 March 2027, 12:00 in South Africa. */
const NOW = new Date("2027-03-03T10:00:00Z");
const opts = (language: "en" | "af" = "en", now = NOW) => ({
  language,
  allowDraftContent: true,
  teachingEngine: true,
  now,
});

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
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
  switchTo(true);
});
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

let made = 0;
const family = (nickname = "Neo") => makeFamily(db, `parent-${++made}@example.test`, nickname);
const as = (parentId: string) => (state.parentId = parentId);

/** Grade 6 multiplication practice: `right` of 5 on every practisable part, on each day ago. */
async function practise(
  childId: string,
  days: number[],
  o: { right?: number; hint?: boolean; now?: Date } = {},
) {
  const { right = 5, hint = false, now = NOW } = o;
  const topic = await db.topic.findFirstOrThrow({
    where: {
      subject: { code: "MATH" },
      grade: { number: 6 },
      code: { not: "G6-T2-05" },
      kind: "topic",
      objectives: { some: { questions: { some: { source: "template" } } } },
    },
    orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
  });
  const objectives = await db.objective.findMany({
    where: { topicId: topic.id, questions: { some: {} } },
    include: { questions: { take: 1 } },
  });
  for (const [n, ob] of objectives.entries()) {
    for (const d of days) {
      const at = new Date(now.getTime() - d * DAY + n * 60_000);
      const s = await db.practiceSession.create({
        // A round of today keeps `allowDraft` in its plan; without it help was not recorded yet.
        data: {
          learnerProfileId: childId,
          topicId: topic.id,
          startedAt: at,
          completedAt: at,
          plan: { allowDraft: true },
        },
      });
      await db.attempt.createMany({
        data: [0, 1, 2, 3, 4].map((i) => ({
          practiceSessionId: s.id,
          learnerProfileId: childId,
          objectiveId: ob.id,
          questionId: ob.questions[0].id,
          questionIndex: i,
          shown: { prompt: `Question ${d}-${i}-${hint}` },
          answerGiven: "1",
          isCorrect: i < right,
          hintShown: hint,
          timeTakenMs: 20_000,
          answeredAt: new Date(at.getTime() + i * 1000),
        })),
      });
    }
    if (hint) continue;
    const progress = {
      level: right === 5 && days.length > 1 ? ("strong" as const) : ("getting_started" as const),
      attemptsCount: 5 * days.length,
      correctCount: right * days.length,
      sessionsCount: days.length,
      needsPractice: right < 3 && days.length > 1,
    };
    await db.mastery.upsert({
      where: {
        learnerProfileId_objectiveId: { learnerProfileId: childId, objectiveId: ob.id },
      },
      create: { learnerProfileId: childId, objectiveId: ob.id, ...progress },
      update: progress,
    });
  }
  return { topic, parts: objectives.length };
}

/** Everything the parent can read: the dashboard, and the details page behind it. */
const both = (d: Parameters<typeof ProgressView>[0]) =>
  renderToStaticMarkup(createElement(ProgressView, d)) +
  renderToStaticMarkup(createElement(ProgressDetails, d));
const html = async (childId: string, parentId: string, language: "en" | "af" = "en") =>
  both({ p: await parentProgress(db, parentId, childId, opts(language)) });
const week = async (childId: string, parentId: string, language: "en" | "af", asked?: string) =>
  renderToStaticMarkup(
    createElement(
      WeekView,
      await parentWeek(db, parentId, childId, { ...opts(language), week: asked }),
    ),
  );
const groups = (page: string) => [...page.matchAll(/data-item="(\w+)"/g)].map((m) => m[1]);
const words = (page: string) => textsOf(page).join(" ");
/** Parent wording rules, in both languages. */
const FORBIDDEN =
  /%|per ?cent|master|proven|diagnos|struggl|sukkel|weak|swak|fail|behind|lazy|because of (the|our) (lesson|teaching)|thanks to|danksy/i;

describe("How it is going", () => {
  it("a new child: nothing to show yet, nothing alarming, nothing asked", async () => {
    const f = await family();
    const page = await html(f.childId, f.parentId);
    expect(page).toContain("There is nothing to show yet");
    expect(page).toContain("It is too early to say.");
    expect(page).toContain("You do not need to do anything now.");
    expect(groups(page)).toEqual([]);
  });

  it.each([
    ["right alone over two sessions", [4, 1], 5, "alone"],
    ["one good sitting is not enough", [1], 5, "unknown"],
    ["mostly right, not all", [4, 1], 3, "learning"],
    ["under half right over two sessions", [4, 1], 1, "needs"],
  ])("%s", async (_, days, right, group) => {
    const f = await family();
    await practise(f.childId, days, { right });
    const p = await parentProgress(db, f.parentId, f.childId, opts());
    expect(p.subjects.flatMap((s) => s.items.map((x) => x.group))).toEqual([group]);
    // The same source as the child's own page: never two accounts.
    const learner = await getChild(db, f.parentId, f.childId);
    const child = await childProgress(db, learner, { allowDraftContent: true });
    expect(child.subjects.flatMap((s) => s.items.map((x) => x.state))).toEqual([
      group === "needs" ? "learning" : group,
    ]);
    // The child's data carries no reason and no "needs teaching" flag.
    expect(Object.keys(child.subjects[0].items[0]).sort()).toEqual([
      "id",
      "state",
      "title",
      "topicId",
    ]);
    const page = both({ p });
    expect(words(page)).not.toMatch(FORBIDDEN);
    // Beside many answers that were not right "nothing to do" is not said, nor "show me an example"
    // of what was mostly not right (walk and review of 26 December): only a chat.
    const nothing = "You do not need to do anything now.";
    if (group === "needs") {
      expect(page).toContain("If you like, ask Neo what they learnt.");
      expect(page).not.toContain("to show you an example");
      expect(page).not.toContain(nothing);
      expect(page).toContain("Not sure of any topic alone yet; 1 topic needs more teaching.");
    } else expect(page).toContain(nothing);
  });

  it("help never counts as alone: the two are counted apart, with the numbers in words", async () => {
    const f = await family();
    const { parts } = await practise(f.childId, [1], { right: 2 });
    await practise(f.childId, [2], { right: 5, hint: true });
    const p = await parentProgress(db, f.parentId, f.childId, opts());
    // Of 5 answers the third is the first mistake. It is explained, so the last two (also wrong) came
    // straight after that explanation: with help, where this said "alone" before (gap 7).
    expect(tally(p.subjects[0].answers)).toMatchObject({
      own: { right: 2 * parts, of: 3 * parts },
      helped: { right: 5 * parts, of: 7 * parts },
      after: 0,
      kinds: { taught: { right: 0, of: 2 * parts } },
    });
    const page = await html(f.childId, f.parentId);
    expect(words(page)).toContain(`Alone: ${2 * parts} of ${3 * parts} right`);
    expect(words(page)).toContain(`With help or seen before: ${5 * parts} of ${7 * parts} right`);
  });

  it("only work with help: we don't know yet, never 'can do alone'", async () => {
    const f = await family();
    await practise(f.childId, [4, 1], { hint: true });
    const page = await html(f.childId, f.parentId);
    expect(groups(page)).toEqual([]);
    expect(page).toContain("Too early to say anything about a topic here.");
    expect(words(page)).toContain("Alone: no answers");
  });

  it("a lesson, then right alone on other days: 'after the lesson', with both numbers", async () => {
    const f = await family();
    const skill = await checkupAnswers(
      db,
      f.childId,
      "FR6-EQUIV",
      new Date(NOW.getTime() - 19 * DAY),
      {
        answers: 6,
        right: 1,
        days: 3,
      },
    );
    const taught = new Date(NOW.getTime() - 18 * DAY);
    await db.practiceSession.create({
      data: {
        learnerProfileId: f.childId,
        topicId: skill.topicId,
        skillId: skill.id,
        kind: "lesson",
        startedAt: taught,
        completedAt: new Date(taught.getTime() + 300_000),
      },
    });
    const before = await parentProgress(db, f.parentId, f.childId, opts());
    expect(before.lessons.map((l) => l.record.verdict)).toEqual(["not_checked_another_day"]);
    expect(await html(f.childId, f.parentId)).toContain("so we cannot say how it went");

    for (const ago of [15, 14, 13, 12]) {
      const at = (m: number) => ({
        allowDraftContent: true,
        now: new Date(NOW.getTime() - ago * DAY + m * 60_000),
        rng: seededRng(ago * 100 + m + 1),
      });
      const r = await startSkillSession(db, f.learner, skill.id, "independent", at(0));
      if (!r.ok) throw new Error(r.reason);
      const s = await db.practiceSession.findUniqueOrThrow({ where: { id: r.sessionId } });
      for (let i = 0; i < (s.plan as { items: unknown[] }).items.length; i++) {
        const answer = await scriptedDxAnswer(db, r.sessionId, i, "right");
        await submitDx(db, f.childId, { sessionId: r.sessionId, index: i, answer }, at(i + 1));
      }
    }
    const p = await parentProgress(db, f.parentId, f.childId, opts());
    expect(p.lessons.map((l) => l.record.verdict)).toEqual(["improved_after_teaching"]);
    expect(p.lessons[0].record.before).toMatchObject({ right: 1, answers: 6 });
    expect(p.lessons[0].record.anotherDay).toMatchObject({ right: 3, answers: 3 });
    const page = await html(f.childId, f.parentId);
    expect(words(page)).toContain("Neo did better alone after the lesson.");
    expect(words(page)).not.toMatch(FORBIDDEN);
    // A teaching journey's own later checks went well. The Brain does not read them, and the page
    // still never says "not seen yet" beside "still there at the later checks".
    const shown = (x: typeof p) => x.improved.map((g) => [g.level, g.day]);
    expect(shown(p).map(([level]) => level)).toEqual(["can_do_alone"]);
    const checkedOn = new Date("2027-03-01");
    const journey = (open: true | null, previousId: string | null, kinds: "remembered"[]) =>
      db.skillJourney.create({
        data: {
          learnerProfileId: f.childId,
          skillId: skill.id,
          packKey: "grade6-fractions",
          rulesVersion: "v4.3",
          poolVersion: "g6-pool-2",
          basis: "skill_gap",
          episode: previousId ? 2 : 1,
          previousJourneyId: previousId,
          startedOn: taught,
          open,
          finishedAt: open ? null : checkedOn,
          phase: open ? "starting" : "finished",
          decisions: {
            create: kinds.map((kind, seq) => ({
              learnerProfileId: f.childId,
              seq,
              kind,
              day: 21,
              decidedOn: checkedOn,
              evidence: [],
              independentOnly: true,
              note: "test",
              rulesVersion: "v4.3",
            })),
          },
        },
      });
    const first = await journey(null, null, ["remembered"]);
    expect(shown(await parentProgress(db, f.parentId, f.childId, opts()))).toEqual([
      ["remembers_it", "2027-03-01"],
    ]);
    // Everyday practice of the same work three days before that check: then it followed practice,
    // not a break, and only "shown alone" is said (#106).
    const { objectiveId } = await db.diagnosticSkillObjective.findFirstOrThrow({
      where: { skillId: skill.id },
    });
    const between = await db.practiceSession.create({
      data: {
        learnerProfileId: f.childId,
        topicId: skill.topicId,
        plan: { allowDraft: true },
        attempts: {
          create: {
            learnerProfileId: f.childId,
            objectiveId,
            questionIndex: 0,
            shown: { prompt: "In between" },
            answerGiven: "1",
            isCorrect: true,
            answeredAt: new Date("2027-02-26T10:00:00Z"),
          },
        },
      },
    });
    expect(shown(await parentProgress(db, f.parentId, f.childId, opts()))[0][0]).toBe(
      "can_do_alone",
    );
    await db.practiceSession.delete({ where: { id: between.id } });
    // Being taught again: the older check is no longer said of it.
    const second = await journey(true, first.id, []);
    const levels = async () =>
      shown(await parentProgress(db, f.parentId, f.childId, opts())).map(([level]) => level);
    expect(await levels()).toEqual(["can_do_alone"]);
    await db.skillJourney.update({
      where: { id: second.id },
      data: { open: null, finishedAt: checkedOn, phase: "finished" },
    });
    expect(await levels()).toEqual(["remembers_it"]);
    // Forgotten at a later check since: the older good check no longer counts.
    await db.learningDecision.create({
      data: {
        journeyId: second.id,
        learnerProfileId: f.childId,
        seq: 0,
        kind: "forgotten",
        day: 30,
        decidedOn: new Date("2027-03-02"),
        evidence: [],
        independentOnly: true,
        note: "test",
        rulesVersion: "v4.3",
      },
    });
    expect(await levels()).toEqual(["can_do_alone"]);
    // The teaching record waits for a teacher's review: never without the draft setting.
    const noDrafts = await parentProgress(db, f.parentId, f.childId, {
      ...opts(),
      allowDraftContent: false,
    });
    expect(noDrafts.lessons).toEqual([]);
  });

  it("a teaching journey is told in its own words only, never with a second verdict", async () => {
    const f = await family();
    await referredJourney(db, f.childId, NOW);
    const p = await parentProgress(db, f.parentId, f.childId, opts());
    expect(p.journeys).toHaveLength(1);
    expect(p.lessons).toEqual([]);
    expect(await html(f.childId, f.parentId)).toContain('data-testid="taught-journey"');
  });

  it("answers in a teaching journey are counted, helped apart from alone (LE9 walk-through)", async () => {
    const f = await family();
    const other = await family("Sipho");
    const { skillId } = await referredJourney(db, f.childId, NOW);
    await sitting(f.childId, skillId, 1);
    const p = await parentProgress(db, f.parentId, f.childId, opts());
    const all = tally(p.subjects.flatMap((x) => x.answers));
    // Guided practice, a hint first and a repeat: help. The last came a second after help in the same
    // sitting, so it is not alone either (gap 7; it was before). The try after help is one more try,
    // not one more question, so it is not counted (one count everywhere).
    expect(all).toMatchObject({ own: { right: 0, of: 0 }, helped: { right: 3, of: 4 }, after: 1 });
    const item = p.subjects.flatMap((x) => x.items).find((x) => tally(x.answers).helped.of > 0);
    if (item) expect(tally(item.answers)).toEqual(all);
    expect(await html(f.childId, f.parentId)).not.toContain(
      "With help or seen before:</strong> no answers",
    );
    // The week: a child who only did teaching sittings did practise.
    const w = await parentWeek(db, f.parentId, f.childId, opts());
    expect(tally(w.answers)).toEqual(all);
    expect(await week(f.childId, f.parentId, "en")).not.toContain("Nothing to show for");
    // Never another child's.
    const o = await parentProgress(db, other.parentId, other.childId, opts());
    expect(o.subjects.flatMap((x) => x.answers)).toEqual([]);
  });

  it("what comes next is the planner's; the parent's own switch is respected", async () => {
    const f = await family();
    const p = await parentProgress(db, f.parentId, f.childId, opts());
    expect(["offer", "none"]).toContain(p.next.kind);
    await db.learnerProfile.update({ where: { id: f.childId }, data: { missionsOn: false } });
    expect((await parentProgress(db, f.parentId, f.childId, opts())).next).toEqual({ kind: "off" });
  });
});

describe("Check-up answers outside Grade 6 fractions (independent review, 26 December 2026)", () => {
  /** One answered check-up question on a skill, `at` that moment. */
  async function answered(childId: string, code: string, at: Date, isCorrect = true) {
    const skill = await db.diagnosticSkill.findFirstOrThrow({ where: { code } });
    const item = await db.diagnosticItem.findFirstOrThrow({ where: { skillId: skill.id } });
    const s = await db.practiceSession.create({
      data: {
        learnerProfileId: childId,
        topicId: skill.topicId,
        kind: "checkup",
        startedAt: at,
        completedAt: at,
      },
    });
    await db.attempt.create({
      data: {
        practiceSessionId: s.id,
        learnerProfileId: childId,
        skillId: skill.id,
        diagnosticItemId: item.id,
        objectiveId: item.objectiveId,
        category: item.category,
        questionIndex: 0,
        shown: { prompt: `${code} ${at.toISOString()}` },
        answerGiven: "1",
        isCorrect,
        answeredAt: at,
      },
    });
    return skill;
  }

  it("an answer straight after a lesson stays 'with help', whatever other topics hold", async () => {
    const f = await family();
    await db.learnerProfile.update({ where: { id: f.childId }, data: { gradeNumber: 7 } });
    const rule = await db.diagnosticSkill.findFirstOrThrow({ where: { code: "FUN7-RULE" } });
    const taught = new Date(NOW.getTime() - 5 * DAY);
    await db.practiceSession.create({
      data: {
        learnerProfileId: f.childId,
        topicId: rule.topicId,
        skillId: rule.id,
        kind: "lesson",
        startedAt: taught,
        completedAt: new Date(taught.getTime() + 300_000),
      },
    });
    await answered(f.childId, "FUN7-RULE", new Date(taught.getTime() + 360_000));
    const totals = async () => {
      const p = await parentProgress(db, f.parentId, f.childId, opts());
      const t = tally(p.subjects.flatMap((x) => x.answers));
      return [t.own.right, t.own.of, t.helped.right, t.helped.of];
    };
    expect(await totals()).toEqual([0, 0, 1, 1]);
    // A second topic: each topic's answers keep to their own lessons.
    await answered(f.childId, "OPS7-ORDER", new Date(taught.getTime() + 2 * DAY));
    await answered(f.childId, "OPS7-ORDER", new Date(taught.getTime() + 3 * DAY), false);
    expect(await totals()).toEqual([1, 2, 1, 1]);
  });
});

/** One teaching sitting: guided, hinted, repeated and wholly own questions, and one help try. */
async function sitting(childId: string, skillId: string, daysAgo: number) {
  const at = new Date(NOW.getTime() - daysAgo * DAY);
  const skill = await db.diagnosticSkill.findUniqueOrThrow({ where: { id: skillId } });
  const journey = await db.skillJourney.findFirstOrThrow({ where: { learnerProfileId: childId } });
  const item = await db.diagnosticItem.findFirstOrThrow({ where: { skillId } });
  const items = [
    { purpose: "practice" },
    { purpose: "check", hintBefore: true },
    { purpose: "check", repeat: true },
    { purpose: "check" },
  ];
  const s = await db.practiceSession.create({
    data: {
      learnerProfileId: childId,
      topicId: skill.topicId,
      skillId,
      kind: "journey",
      startedAt: at,
      completedAt: at,
      plan: { journeyId: journey.id, items },
    },
  });
  for (const [i] of items.entries()) {
    const a = await db.attempt.create({
      data: {
        practiceSessionId: s.id,
        learnerProfileId: childId,
        skillId,
        skillJourneyId: journey.id,
        diagnosticItemId: item.id,
        objectiveId: item.objectiveId,
        questionIndex: i,
        shown: { prompt: `Sitting ${i}` },
        answerGiven: "1",
        isCorrect: i !== 0,
        hintShown: false,
        timeTakenMs: 20_000,
        answeredAt: new Date(at.getTime() + i * 1000),
      },
    });
    if (i === 0)
      await db.helpTry.create({
        data: {
          attemptId: a.id,
          learnerProfileId: childId,
          step: "again",
          help: "hint",
          answerGiven: "2",
          isCorrect: true,
          answeredAt: new Date(at.getTime() + 500),
        },
      });
  }
}

describe("The week", () => {
  it("only that week's work; an earlier week is not mixed in and asks nothing", async () => {
    const f = await family();
    const { parts } = await practise(f.childId, [8, 1]); // Tuesday last week, Tuesday this week
    const now = await parentWeek(db, f.parentId, f.childId, opts());
    expect([now.from, now.to]).toEqual(["2027-03-01", "2027-03-07"]);
    expect(tally(now.answers).own).toEqual({ right: 5 * parts, of: 5 * parts });
    expect(now.sessions).toBe(parts);
    const last = await parentWeek(db, f.parentId, f.childId, { ...opts(), week: "2027-02-24" });
    expect(last.from).toBe("2027-02-22");
    expect(tally(last.answers).own.of).toBe(5 * parts);
    const page = await week(f.childId, f.parentId, "en", "2027-02-24");
    expect(page).not.toContain('data-testid="msg-you"');
    expect(await week(f.childId, f.parentId, "en")).toContain('data-testid="msg-you"');
  });

  it("no practice: said kindly", async () => {
    const f = await family();
    const page = await week(f.childId, f.parentId, "en");
    expect(page).toContain("Nothing to show for Neo this week. A break is fine.");
    expect(words(page)).not.toMatch(FORBIDDEN);
  });
});

describe("The month, the shop games and 'practised so far' (LE8.15, LE8.19, LE8.06)", () => {
  const month = async (f: { childId: string; parentId: string }, l: "en" | "af", asked?: string) =>
    renderToStaticMarkup(
      createElement(
        WeekView,
        await parentMonth(db, f.parentId, f.childId, { ...opts(l), month: asked }),
      ),
    );
  const playGame = (childId: string, finishedAt: Date | null) =>
    db.gameSession.create({
      data: {
        learnerProfileId: childId,
        game: "pizza",
        grade: 6,
        term: 1,
        orders: [],
        progress: {},
        startedAt: NOW,
        finishedAt,
      },
    });

  it("only that month's work and games; counts, in both languages, never a claim", async () => {
    const f = await family();
    const { parts } = await practise(f.childId, [0, 40]);
    await playGame(f.childId, NOW);
    await playGame(f.childId, null); // stopped early: not counted, and not mentioned
    const now = await parentMonth(db, f.parentId, f.childId, opts());
    expect(now).toMatchObject({ kind: "month", after: null, games: 1, sessions: parts });
    const en = await month(f, "en");
    expect(en).toContain(
      "Neo finished 1 Pizza Shop game. We count it as play, not as proof of learning.",
    );
    expect(en).toContain('data-testid="msg-next"');
    const af = await month(f, "af");
    expect(englishIn(af, en, ["Neo"])).toEqual([]);
    for (const page of [en, af]) expect(words(page)).not.toMatch(FORBIDDEN);
    // An earlier month has its own work, no game, and asks nothing.
    const before = await month(f, "en", now.before!.slice(0, 7));
    expect(before).not.toContain('data-testid="games"');
    expect(before).not.toContain('data-testid="msg-next"');
    // The week shows the same game, once.
    expect((await week(f.childId, f.parentId, "en")).match(/data-testid="games"/g)).toHaveLength(1);
  });

  it("practised so far: topics practised of the topics there are, with both numbers", async () => {
    const f = await family();
    await practise(f.childId, [1]);
    const [maths] = (await parentProgress(db, f.parentId, f.childId, opts())).subjects;
    expect(maths.practised.done).toBe(1);
    expect(maths.practised.of).toBeGreaterThan(10);
    expect(await html(f.childId, f.parentId)).toContain(
      `1 of ${maths.practised.of} topics practised`,
    );
    // The count is never offered as a mark or as the whole year's work.
    expect(await html(f.childId, f.parentId)).toContain("It is not a school mark");
    expect(await html(f.childId, f.parentId, "af")).toContain(
      `1 van ${maths.practised.of} onderwerpe geoefen`,
    );
  });
});

describe("English and Afrikaans", () => {
  it("the same groups and numbers, and no English on the Afrikaans pages", async () => {
    const f = await family();
    const { topic } = await practise(f.childId, [4, 1], { right: 1 });
    await checkupAnswers(db, f.childId, "FR6-EQUIV", new Date(NOW.getTime() - DAY), {
      answers: 6,
      right: 1,
      days: 3,
    });
    const skill = await skillRow(db, "FR6-EQUIV");
    await db.practiceSession.create({
      data: {
        learnerProfileId: f.childId,
        topicId: skill.topicId,
        skillId: skill.id,
        kind: "lesson",
        startedAt: NOW,
        completedAt: NOW,
      },
    });
    for (const [en, af] of [
      [await html(f.childId, f.parentId), await html(f.childId, f.parentId, "af")],
      [await week(f.childId, f.parentId, "en"), await week(f.childId, f.parentId, "af")],
    ]) {
      expect(groups(af)).toEqual(groups(en));
      expect(af.match(/data-verdict="\w+"/g)).toEqual(en.match(/data-verdict="\w+"/g));
      expect(englishIn(af, en, ["Neo"])).toEqual([]);
      expect(words(af)).not.toMatch(FORBIDDEN);
    }
    expect(topic.title).toBeTruthy();
  });
});

describe("One subject and one period (LE8.37)", () => {
  const open = async (childId: string, q: Record<string, string> = {}) => {
    const props = { params: Promise.resolve({ childId }), searchParams: Promise.resolve(q) };
    return (await renderPage(ProgressPage(props))) + (await renderPage(ProgressDetailsPage(props)));
  };
  const subjectsOn = (page: string) => [...page.matchAll(/data-subject="(\w+)"/g)].map((m) => m[1]);
  const own = (page: string) =>
    page.match(/data-answers="own".*?<\/p>/)![0].match(/\d+ of \d+/)?.[0];

  it("plain links; the groups stay about now, only the work shown changes", async () => {
    const f = await family();
    const now = new Date();
    // Over two sessions long ago: "can do alone"; nothing at all in this month.
    const { parts } = await practise(f.childId, [80, 70], { now });
    as(f.parentId);
    const all = await open(f.childId);
    expect(subjectsOn(all)).toEqual(["MATH"]);
    expect(own(all)).toBe(`${10 * parts} of ${10 * parts}`);
    const base = `/account/children/${f.childId}/progress`;
    for (const href of [`${base}?period=week`, `${base}?period=month`])
      expect(all).toContain(`href="${href}"`);
    const week = await open(f.childId, { period: "week" });
    expect(subjectsOn(week)).toEqual([]);
    expect(week).toContain("to show for this period. A break is fine.");
    expect(week).toContain('data-testid="msg-next"');
    expect(week).toContain('data-testid="msg-you"');
    // Something today: only that is counted, and the choice stays in the other links.
    await practise(f.childId, [0], { now, right: 2 });
    const today = await open(f.childId, { subject: "MATH", period: "week", lang: "af" });
    expect(own(today.replace(/ van /g, " of "))).toBe(`${2 * parts} of ${3 * parts}`);
    expect(today).toContain(`href="${base}?subject=MATH&amp;period=month&amp;lang=af"`);
    // The other language, with the same choice (kept for every parent page: LE8.25).
    expect(today).toContain(`name="back" value="${base}?subject=MATH&amp;period=week"`);
    expect(today).toContain('name="language" value="en"');
    expect(words(today)).not.toMatch(FORBIDDEN);
    expect(
      englishIn(today, await open(f.childId, { subject: "MATH", period: "week" }), ["Neo"]),
    ).toEqual([]);
  });

  it("with more than one subject: each is a link, and the others' work is left out", async () => {
    const f = await family();
    await practise(f.childId, [4, 1]);
    const p = await parentProgress(db, f.parentId, f.childId, opts());
    const science = { ...p.subjects[0], code: "NST", name: "Science" };
    const page = both({
      p: { ...p, subjects: [...p.subjects, science] },
      filter: { subject: "NST", period: "all" },
      today: todayInSA(NOW),
    });
    expect(subjectsOn(page)).toEqual(["NST"]);
    const base = `/account/children/${f.childId}/progress`;
    for (const href of [base, `${base}?subject=MATH`, `${base}?subject=NST&amp;period=month`])
      expect(page).toContain(`href="${href}"`);
    expect(page).toMatch(/<strong aria-current="true"[^>]*>Science</);
    expect(page).toContain("only in Grade 6 fractions for now");
  });

  it("a made-up subject or period shows everything; never another family's child", async () => {
    const f = await family();
    await practise(f.childId, [4, 1], { now: new Date() });
    as(f.parentId);
    const odd = await open(f.childId, { subject: "NOPE", period: "1 OR 1=1" });
    expect(odd).toBe(await open(f.childId));
    const other = await family("Sipho");
    as(other.parentId);
    await expect(open(f.childId, { subject: "MATH" })).rejects.toMatchObject({
      digest: expect.stringContaining("404"),
    });
  });
});

describe("Nothing the records do not support (independent review, 25 December 2026)", () => {
  const read = async (
    of: typeof parentWeek | typeof parentMonth,
    f: { childId: string; parentId: string },
    l: "en" | "af",
    o: object = {},
  ) =>
    textsOf(
      renderToStaticMarkup(
        createElement(WeekView, await of(db, f.parentId, f.childId, { ...opts(l), ...o })),
      ),
    ).join(" | ");

  it("a week with only a practice test is not called a week without work", async () => {
    const f = await family();
    const learner = await getChild(db, f.parentId, f.childId);
    const topic = await db.topic.findFirstOrThrow({
      where: {
        subject: { code: "MATH" },
        grade: { number: 6 },
        code: { not: "G6-T2-05" },
        objectives: { some: { questions: { some: { source: "template" } } } },
      },
    });
    const scope = { subjectCode: "MATH", topicIds: [topic.id] };
    const testId = (await startChosenTest(db, learner, scope, {
      allowDraftContent: true,
      now: NOW,
    }))!;
    // Not finished: nothing is claimed about it.
    expect(await read(parentWeek, f, "en")).toContain("Nothing to show for Neo");
    for (let index = 0; index < 60; index++) {
      const r = await submitTestAnswer(db, f.childId, { testId, index, answer: "0" });
      if (!r.ok) break;
    }
    const done = await db.practiceTest.findUniqueOrThrow({ where: { id: testId } });
    expect(done.completedAt).not.toBeNull();
    await db.practiceTest.update({ where: { id: testId }, data: { completedAt: NOW } });
    // LE8 section 6: the dashboard shows the result itself, with its day and marks.
    const { tests } = await parentProgress(db, f.parentId, f.childId, opts());
    expect(tests).toEqual([
      expect.objectContaining({
        id: testId,
        subject: "MATH",
        at: NOW,
        marks: done.marksAwarded,
        of: done.marksTotal,
        waiting: done.waitingCount,
      }),
    ]);
    for (const of of [parentWeek, parentMonth]) {
      const en = await read(of, f, "en");
      expect(en).toContain("Neo finished 1 practice test.");
      expect(en).not.toContain("Nothing to show for Neo");
      expect(await read(of, f, "af")).toContain("Neo het 1 oefentoets klaargemaak.");
      const html = renderToStaticMarkup(
        createElement(WeekView, await of(db, f.parentId, f.childId, opts())),
      );
      expect(html).toContain(`href="/account/children/${f.childId}/tests"`);
    }
    expect(await read(parentWeek, f, "en", { week: "2027-02-22" })).toContain(
      "Nothing to show for Neo this week.",
    );
  });

  it("an earlier month with teaching never says there were no lessons", async () => {
    const f = await family();
    await checkupAnswers(db, f.childId, "FR6-ADDSUB", NOW, {
      answers: 6,
      right: 0,
      days: 3,
      code: "ADDS_TOPS_AND_BOTTOMS",
    });
    await checkupAnswers(db, f.childId, "FR5-EQUIV", NOW, { answers: 5, right: 5, days: 3 });
    const { id } = await skillRow(db, "FR6-ADDSUB");
    const s = await startSkillSitting(db, f.learner, id, NOW);
    if (!s.ok) throw new Error("no sitting");
    await driveSitting(db, f.learner, s.sessionId, NOW, {
      answer: (q) => Object.keys(q.wrong)[0] ?? "0/1",
    });
    const later = { now: new Date("2027-04-20T10:00:00Z") };
    const month = await parentMonth(db, f.parentId, f.childId, {
      ...opts(),
      ...later,
      month: "2027-03",
    });
    expect(month.taught).toBeGreaterThan(0);
    const en = await read(parentMonth, f, "en", { ...later, month: "2027-03" });
    expect(en).not.toContain("No lessons this month.");
    expect(en).toContain("Wraggies taught in 1 session here.");
    expect(en).toContain("How that teaching is going is on");
    const af = await read(parentMonth, f, "af", { ...later, month: "2027-03" });
    expect(af).not.toContain("Geen lesse hierdie maand nie.");
    // A lesson listed in the same month does not hide the other teaching (N5).
    const row = month.p.journeys[0];
    const lesson = {
      subject: "MATH",
      title: "X",
      record: {
        idea: "x",
        taughtAt: NOW,
        before: { right: 0, answers: 0 },
        anotherDay: { right: 0, answers: 0 },
        later: null,
        verdict: "not_checked_another_day",
      },
    };
    expect(row).toBeDefined();
    const both = renderToStaticMarkup(
      createElement(WeekView, {
        ...month,
        taught: 2,
        lessons: [lesson] as unknown as typeof month.lessons,
      }),
    );
    expect(both).toContain("Wraggies taught in 2 sessions here.");
    // A month without teaching still says so.
    expect((await parentMonth(db, f.parentId, f.childId, { ...opts(), ...later })).taught).toBe(0);
  });

  it("teaching that was only opened, never done, is not called teaching", async () => {
    const f = await family();
    const { id: skillId, topicId } = await skillRow(db, "FR6-ADDSUB");
    const opened = { learnerProfileId: f.childId, topicId, skillId, startedAt: NOW };
    await db.practiceSession.createMany({
      data: [
        { ...opened, kind: "lesson" },
        { ...opened, kind: "guided" },
        { ...opened, kind: "journey", plan: { scene: { done: false }, items: [] } },
        // Closed by the app, unfinished (question 351).
        { ...opened, kind: "journey", completedAt: NOW, plan: { lesson: true, end: "closed" } },
      ],
    });
    expect((await parentWeek(db, f.parentId, f.childId, opts())).taught).toBe(0);
    expect(await read(parentWeek, f, "en")).toContain("Nothing to show for Neo");
    await db.practiceSession.create({ data: { ...opened, kind: "lesson", completedAt: NOW } });
    expect((await parentWeek(db, f.parentId, f.childId, opts())).taught).toBe(1);
  });

  it("a journey begun under an older curriculum version stays on the parent's page", async () => {
    const f = await family();
    await checkupAnswers(db, f.childId, "FR6-ADDSUB", NOW, {
      answers: 6,
      right: 0,
      days: 3,
      code: "ADDS_TOPS_AND_BOTTOMS",
    });
    await checkupAnswers(db, f.childId, "FR5-EQUIV", NOW, { answers: 5, right: 5, days: 3 });
    const { id } = await skillRow(db, "FR6-ADDSUB");
    expect((await startSkillSitting(db, f.learner, id, NOW)).ok).toBe(true);
    const active = await db.curriculumVersion.findMany({ where: { isActive: true } });
    const ids = { id: { in: active.map((v) => v.id) } };
    await db.curriculumVersion.updateMany({ where: ids, data: { isActive: false } });
    try {
      const p = await parentProgress(db, f.parentId, f.childId, opts());
      expect(p.journeys).toHaveLength(1);
      expect(p.journeys[0].title).not.toBe("");
    } finally {
      await db.curriculumVersion.updateMany({ where: ids, data: { isActive: true } });
    }
  });

  it("two hard sessions on one afternoon are never called 'several days'", async () => {
    const f = await family();
    const p = await parentProgress(db, f.parentId, f.childId, opts());
    for (const language of ["en", "af"] as const) {
      const item = { id: "x", title: "X", group: "needs" as const, answers: [] };
      const subjects = [
        { code: "MATH", name: "M", items: [item], answers: [], practised: { done: 1, of: 2 } },
      ];
      const page = both({ p: { ...p, language, subjects } });
      expect(page).not.toMatch(/several days|verskeie dae/i);
      expect(page).toMatch(/not right yet, so it needs|nog nie reg nie, so dit/);
    }
  });

  it("check-up work without ordinary practice is never 'not practised yet'", async () => {
    const f = await family();
    await checkupAnswers(db, f.childId, "FR6-ADDSUB", NOW, { answers: 6, right: 6, days: 3 });
    const { topicId } = await skillRow(db, "FR6-ADDSUB");
    await createEvent(
      db,
      f.parentId,
      f.childId,
      {
        kind: "test",
        title: "T",
        date: "2027-03-12",
        subjectCode: "MATH",
        topicIds: [topicId],
      },
      { allowDraftContent: true, now: NOW },
    );
    for (const language of ["en", "af"] as const) {
      const o = { allowDraftContent: true, now: NOW, language };
      const { cards } = await upcomingReady(db, f.parentId, o);
      expect(cards[0].topics[0]).toMatchObject({ readiness: "too_early", tried: true });
      expect(cards[0].sentence).toMatch(/cannot judge yet|nog nie kan oordeel/);
    }
  });

  it("the test card is never 'Ready' for a topic the Brain says is still hard", async () => {
    const f = await family();
    await checkupAnswers(db, f.childId, "FR6-ADDSUB", NOW, {
      answers: 6,
      right: 0,
      days: 3,
      code: "ADDS_TOPS_AND_BOTTOMS",
    });
    await checkupAnswers(db, f.childId, "FR5-EQUIV", NOW, { answers: 5, right: 5, days: 3 });
    const { topicId } = await skillRow(db, "FR6-ADDSUB");
    for (const ob of await db.objective.findMany({ where: { topicId } }))
      await db.mastery.create({
        data: {
          learnerProfileId: f.childId,
          objectiveId: ob.id,
          level: "strong",
          needsPractice: false,
          attemptsCount: 12,
          correctCount: 12,
          sessionsCount: 3,
        },
      });
    const event = { kind: "test" as const, title: "T", date: "2027-03-12", subjectCode: "MATH" };
    await createEvent(
      db,
      f.parentId,
      f.childId,
      { ...event, topicIds: [topicId] },
      { allowDraftContent: true, now: NOW },
    );
    const o = { allowDraftContent: true, now: NOW };
    const { cards } = await upcomingReady(db, f.parentId, o);
    expect(cards[0].topics.map((t) => t.readiness)).toEqual(["needs_work"]);
    const child = await getChild(db, f.parentId, f.childId);
    const plan = await planFor(db, child, { ...o, forParent: true });
    expect(plan.tests[0].topics[0]).toMatchObject({ evidence: "difficult", brain: true });
    const p = await parentProgress(db, f.parentId, f.childId, opts());
    expect(p.subjects.flatMap((s) => s.items.map((x) => x.group))).toContain("needs");
  });
});

describe("The dashboard is short (LE8.03, LE8.41, LE8.43; founder, 25 December 2026)", () => {
  const dash = (d: Parameters<typeof ProgressView>[0]) =>
    renderToStaticMarkup(createElement(ProgressView, d));

  it("counts once, in one picture; topic lists, answers and lessons are on the details page", async () => {
    const f = await family();
    await practise(f.childId, [4, 1], { right: 1 });
    const page = dash({ p: await parentProgress(db, f.parentId, f.childId, opts()) });
    expect(page.match(/data-testid="status-now"/g)).toHaveLength(1);
    expect(page.match(/data-group="needs"/g)).toHaveLength(1);
    for (const long of ["data-item=", 'data-testid="answers"', 'data-testid="taught"'])
      expect(page).not.toContain(long);
    expect(page).toContain(`href="/account/children/${f.childId}/progress/details"`);
  });

  it("the picture of improvement never sits behind a fold, and invents nothing", async () => {
    const f = await family();
    await practise(f.childId, [4, 1]);
    const page = dash({ p: await parentProgress(db, f.parentId, f.childId, opts()) });
    const chart = page.split('data-testid="msg-improved"')[1];
    expect(chart.indexOf('data-testid="answer-bars"')).toBeGreaterThan(0);
    expect(chart.indexOf('data-testid="answer-bars"')).toBeLessThan(chart.indexOf("<details"));
    expect(page).not.toContain("too early to say");
    expect(chart).not.toContain('data-testid="gain"');
  });

  it("the plain answer comes before the pictures: a request, or 'nothing to do' before an idea", async () => {
    const f = await family();
    const p = await parentProgress(db, f.parentId, f.childId, opts());
    const answer = (page: string) => page.split('data-testid="progress-filter"')[0];
    const before = (page: string, a: string, b: string) => {
      expect(page).toContain(a);
      expect(page).toContain(b);
      expect(page.indexOf(a), `${a} before ${b}`).toBeLessThan(page.indexOf(b));
    };
    const asking = dash({
      p: { ...p, youCan: { kind: "asked", title: "Fractions", teacher: true } },
    });
    before(asking, 'data-testid="msg-you"', 'data-testid="status-now"');
    expect(asking).toContain("We need your help");
    expect(asking).toContain("Please have a short chat with Neo&#x27;s teacher about: Fractions.");
    // An idea is no request, and "nothing to do" is not said beside it. It says why it is named.
    const idea = dash({
      p: { ...p, youCan: { kind: "try_together", title: "Fractions", needs: true } },
    });
    before(idea, 'data-testid="msg-you"', 'data-testid="status-now"');
    expect(idea).toContain(
      "If you like, ask Neo to show you an example: Fractions (still needs more teaching).",
    );
    expect(idea).not.toContain("You do not need to do anything now.");
    expect(idea).not.toContain("We need your help");
    expect(answer(idea)).toContain('data-testid="msg-next"');
    // OQ327: beside open teaching "nothing to do" is never said.
    expect(dash({ p: { ...p, youCan: { kind: "chat" } } })).not.toContain("You do not need to do");
    // Growth is told only where the Brain's own history has it.
    expect(asking).not.toContain('data-testid="remembered"');
    const gain = { subject: "MATH", title: "Halves", day: "2027-03-01", aloneOn: "2027-02-01" };
    const kept = dash({ p: { ...p, improved: [{ ...gain, level: "remembers_it" }] } });
    expect(kept).toContain("still remembered it at a later check");
    // Said once: the skill's steps are drawn here, so no line above counts them as well. The
    // child's own page has no steps, so there the line stands.
    expect(kept).not.toContain("1 skill shown alone and still remembered later.");
    const child = { ...p, improved: [{ ...gain, level: "remembers_it" }] } as typeof p;
    expect(
      renderToStaticMarkup(createElement(PlainAnswer, { p: child, growth: true, counts: false })),
    ).toContain("1 skill shown alone and still remembered later.");
    expect(dash({ p: { ...p, improved: [{ ...gain, level: "can_do_alone" }] } })).not.toContain(
      "still remembered later",
    );
    // Two requests: both are there.
    const two = dash({
      p: {
        ...p,
        youCan: { kind: "asked", title: "Fractions", status: "Done what we can for now." },
        alsoAsked: [{ kind: "check_answers", count: 2 }],
      },
    });
    expect(two).toContain("Please help a little with: Fractions.");
    // The reason for the request is never left out.
    expect(two).toContain("Done what we can for now.");
    expect(two).toContain("See how you can help");
    expect(two).toContain("2 written answers from Neo");
    expect(two).toContain("Check the answers");
    // Whatever subject or period is chosen, the request stays.
    const filter = { subject: "NST", period: "week" as const };
    const asked = { ...p, youCan: { kind: "asked" as const, title: "Fractions" } };
    expect(dash({ p: asked, filter, today: todayInSA(NOW) })).toContain("Fractions");
  });

  it("only practice tests done: the results, a subject to choose, and no 'nothing to show'", async () => {
    const f = await family();
    const maths = await db.subject.findFirstOrThrow({ where: { code: "MATH" } });
    const test = (learnerProfileId: string, kind: "full" | "check", marksAwarded: number) =>
      db.practiceTest.create({
        data: {
          learnerProfileId,
          subjectId: maths.id,
          kind,
          plan: { items: [], missingTopicIds: [], onPaper: [] },
          questionCount: 20,
          marksTotal: 20,
          marksAwarded,
          minutes: 30,
          startedAt: NOW,
          completedAt: NOW,
        },
      });
    const mine = await test(f.childId, "full", 11);
    await test(f.childId, "check", 3);
    // A brother or sister, and a child of another family.
    const other = await family("Sipho");
    await db.learnerProfile.update({
      where: { id: other.childId },
      data: {
        guardianLinks: { deleteMany: {}, create: { userId: f.parentId, relationship: "primary" } },
      },
    });
    await test(other.childId, "full", 7);
    await test((await family("Zandi")).childId, "full", 8);

    const p = await parentProgress(db, f.parentId, f.childId, opts());
    expect(p.subjects).toEqual([]);
    expect(p.tests.map((t) => [t.id, t.marks, t.metBefore])).toEqual([[mine.id, 11, 0]]);
    const page = dash({ p });
    expect(page).toContain("11/20");
    expect(page).not.toContain("There is nothing to show yet");
    expect(page).toContain("Too early to say anything about a topic here.");
    expect(page).toContain('data-testid="progress-filter"');
    expect(readFilter({ subject: "MATH" }, p).subject).toBe("MATH");
  });

  it("coming tests are this child's only, not a brother's or sister's", async () => {
    const f = await family();
    const other = await family("Sipho");
    await db.learnerProfile.update({
      where: { id: other.childId },
      data: {
        guardianLinks: { deleteMany: {}, create: { userId: f.parentId, relationship: "primary" } },
      },
    });
    const { topicId } = await skillRow(db, "FR6-ADDSUB");
    const event = {
      kind: "test" as const,
      date: "2027-03-12",
      subjectCode: "MATH",
      topicIds: [topicId],
    };
    const o = { allowDraftContent: true, now: NOW };
    await createEvent(db, f.parentId, f.childId, { ...event, title: "Mine" }, o);
    await createEvent(db, f.parentId, other.childId, { ...event, title: "Theirs" }, o);
    const { cards } = await upcomingReady(db, f.parentId, { ...o, childId: f.childId });
    expect(cards.map((c) => c.title)).toEqual(["Mine"]);
  });

  it("another child of the same parent is one tap away; no other family's child is named", async () => {
    const a = await family("Lindi");
    const other = await family("Sipho");
    const link = await db.learnerProfile.update({
      where: { id: other.childId },
      data: {
        guardianLinks: { deleteMany: {}, create: { userId: a.parentId, relationship: "primary" } },
      },
    });
    const stranger = await family("Zandi");
    as(a.parentId);
    const page = await renderPage(
      ProgressPage({
        params: Promise.resolve({ childId: a.childId }),
        searchParams: Promise.resolve({}),
      }),
    );
    expect(page).toContain(`href="/account/children/${link.id}/progress"`);
    expect(page).not.toContain("Zandi");
    expect(page).not.toContain(stranger.childId);
  });
});

describe("Only this parent's own child", () => {
  it("another family's child is not found, on every function and page", async () => {
    const a = await family("Lindi");
    const b = await family("Sipho");
    await practise(b.childId, [4, 1]);
    for (const read of [
      () => parentProgress(db, a.parentId, b.childId, opts()),
      () => parentWeek(db, a.parentId, b.childId, opts()),
      () => parentMonth(db, a.parentId, b.childId, opts()),
    ])
      await expect(read()).rejects.toBeInstanceOf(ChildNotFoundError);
    as(a.parentId);
    const props = {
      params: Promise.resolve({ childId: b.childId }),
      searchParams: Promise.resolve({}),
    };
    for (const page of [ProgressPage, ProgressDetailsPage, WeekPage, MonthPage])
      await expect(renderPage(page(props))).rejects.toMatchObject({
        digest: expect.stringContaining("404"),
      });
    // And b's work is nowhere in a's own pages.
    const own = await parentProgress(db, a.parentId, a.childId, opts());
    expect(own.subjects).toEqual([]);
  });
});

describe("The switch", () => {
  const props = (childId: string, lang?: string) => ({
    params: Promise.resolve({ childId }),
    searchParams: Promise.resolve(lang ? { lang } : {}),
  });

  it("on: the pages open, the family page leads to them, and the older labels are gone", async () => {
    const f = await family();
    await practise(f.childId, [4, 1], { now: new Date() });
    as(f.parentId);
    expect(await renderPage(ProgressPage(props(f.childId, "af")))).toContain("Hoe dit gaan");
    expect(await renderPage(WeekPage(props(f.childId)))).toContain(`week=${mondayOf(todayInSA())}`);
    const account = await renderToAccount();
    // One tap target for each card: the child's page, and from there to "How it is going".
    expect(account).toContain(`href="/account/children/${f.childId}"`);
    expect(account).not.toContain(`href="/account/children/${f.childId}/progress"`);
    expect(account).toContain('data-testid="group-picture"');
    // LE8.05: one thing the parent can do, in the same words as on "How it is going".
    const you = (html: string) =>
      html.split('data-testid="msg-you"')[1]?.match(/<p[^>]*>(.*?)<\/p>/)?.[1];
    expect(you(account)).toBeTruthy();
    expect(you(account)).toBe(you(await renderPage(ProgressPage(props(f.childId)))));
    expect(account.match(/data-testid="msg-you"/g)).toHaveLength(1);
    const child = await childPage(f.childId);
    expect(child).toContain(`href="/account/children/${f.childId}/progress"`);
    expect(child).toContain(`href="/account/children/${f.childId}/week"`);
    // The same plain answer on the family page, the child's page and "How it is going".
    const answer = (html: string) =>
      html.split('data-testid="answer"')[1]?.match(/<p[^>]*>(.*?)<\/p>/)?.[1];
    expect(answer(account)).toBe("Neo can do 1 thing alone.");
    expect(answer(child)).toBe(answer(account));
    // Download and delete of a child's data are never behind a fold.
    const folded = child.match(/<details[^]*?<\/details>/g)!.join("");
    for (const x of ["/export", "/delete"]) {
      expect(child).toContain(`/account/children/${f.childId}${x}"`);
      expect(folded).not.toContain(`/account/children/${f.childId}${x}"`);
    }
    expect(child).not.toContain("What do these labels mean?");
  });

  it("off: no new page and nothing changed on the old ones", async () => {
    const f = await family();
    await practise(f.childId, [4, 1], { now: new Date() });
    as(f.parentId);
    switchTo(false);
    for (const page of [
      ProgressPage(props(f.childId)),
      ProgressDetailsPage(props(f.childId)),
      WeekPage(props(f.childId)),
      MonthPage(props(f.childId)),
    ])
      await expect(renderPage(page)).rejects.toMatchObject({
        digest: expect.stringContaining("404"),
      });
    const account = await renderToAccount();
    expect(account).not.toContain("/progress");
    expect(account).not.toContain('data-testid="msg-you"');
    const child = await childPage(f.childId);
    expect(child).toContain("What do these labels mean?");
    expect(child).not.toContain("/week");
  });

  const inPage = (page: { props: { children: unknown } }) => {
    // <Page><Suspense>…</Suspense>(a link)</Page>: the part inside <Suspense>.
    const c = page.props.children;
    return renderPage((Array.isArray(c) ? c[0] : c) as never);
  };
  const renderToAccount = () => inPage(AccountPage(props("")));
  const childPage = (childId: string) => inPage(ChildPage(props(childId)));
});

describe("The bars and what went well (parent-story.ts)", () => {
  const CLAIMS = /master|proven|struggl|lazy|thanks to/i;
  const sum = (w: { alone: number; helped: number }[]) =>
    w.reduce((n, x) => n + x.alone + x.helped, 0);

  it("alone and with help apart; another try after help is not one more question", async () => {
    const f = await family();
    const { parts } = await practise(f.childId, [1], { right: 2 });
    await practise(f.childId, [2], { hint: true });
    const wrong = await db.attempt.findMany({
      where: { learnerProfileId: f.childId, isCorrect: false },
      include: { objective: { select: { topicId: true } } },
    });
    expect(wrong.length).toBe(3 * parts);
    for (const a of wrong)
      await db.helpTry.create({
        data: {
          attemptId: a.id,
          learnerProfileId: f.childId,
          step: "again",
          help: "example",
          answerGiven: "1",
          isCorrect: true,
          answeredAt: new Date(a.answeredAt.getTime() + 30_000),
        },
      });
    const p = await parentProgress(db, f.parentId, f.childId, opts());
    const none = {
      ...{ unmarked: 0, helpedUnmarked: 0, after: 0, unsure: 0 },
      ...{ taught: 0, taughtRight: 0, later: 0, laterRight: 0 },
    };
    expect(p.work).toEqual([
      {
        day: "2027-03-01",
        subject: "MATH",
        alone: 0,
        right: 0,
        helped: 5 * parts,
        helpedRight: 5 * parts,
        ...none,
      },
      {
        day: "2027-03-02",
        subject: "MATH",
        // The first mistake is explained: the two answers after it are not alone any more.
        alone: 3 * parts,
        right: 2 * parts,
        helped: 2 * parts,
        helpedRight: 0,
        ...none,
        after: 3 * parts,
        taught: 2 * parts,
      },
    ]);
    // The bars and the line above them count the same questions.
    expect(sum(p.work)).toBe(p.activity!.questions);
    // So do "right" and "not right yet", here and on each topic: a try after help is told apart.
    const counted = {
      own: { right: 2 * parts, of: 3 * parts },
      helped: { right: 5 * parts, of: 7 * parts },
      after: 3 * parts,
    };
    expect(tally(p.subjects[0].answers)).toMatchObject(counted);
    const page = words(await html(f.childId, f.parentId));
    expect(page).toContain(`Alone: ${2 * parts} of ${3 * parts} right`);
    expect(page).toContain(`With help or seen before: ${5 * parts} of ${7 * parts} right`);
  });

  it("only this child's own answers, never another child's or another family's", async () => {
    const f = await family();
    const other = await family("Sipho");
    await practise(other.childId, [1]);
    const mine = await parentProgress(db, f.parentId, f.childId, opts());
    expect(mine.work).toEqual([]);
    expect(await html(f.childId, f.parentId)).not.toContain('data-testid="work-chart"');
    await expect(parentProgress(db, f.parentId, other.childId, opts())).rejects.toThrow(
      ChildNotFoundError,
    );
    expect(await evidenceOf(db, f.childId)).toEqual([]);
    expect(await testAnswers(db, f.childId)).toEqual([]);
  });

  it("the family page, the child's page and the learning page have one header and one draft notice", async () => {
    const f = await family();
    await practise(f.childId, [1], { now: new Date() });
    as(f.parentId);
    const props = {
      params: Promise.resolve({ childId: f.childId }),
      searchParams: Promise.resolve({}),
    } as never;
    for (const Open of [AccountPage, ChildPage, ProgressPage, WeekPage, MonthPage, LearningPage]) {
      const frame = Open(props) as ReactElement<{ children: ReactElement }>;
      // The family page and the child's page have <ParentPage> around <Suspense>.
      const page = await renderPage(
        Open === AccountPage || Open === ChildPage ? frame.props.children : frame,
      );
      expect(page.match(/<h1/g), Open.name).toHaveLength(1);
      expect(
        page.match(/Prototype - content not yet teacher-reviewed/g)?.length ?? 0,
        Open.name,
      ).toBeLessThanOrEqual(1);
      expect(page, Open.name).not.toMatch(CLAIMS);
    }
  });

  it("a card between other children is short; an only child has the whole story", async () => {
    const f = await family();
    await practise(f.childId, [1], { now: new Date(), right: 3 });
    as(f.parentId);
    const home = () =>
      renderPage(
        (
          AccountPage({ searchParams: Promise.resolve({}) } as never) as ReactElement<{
            children: ReactElement;
          }>
        ).props.children,
      );
    const one = await home();
    for (const x of ['data-testid="highlights"', 'data-testid="msg-next"'])
      expect(one).toContain(x);
    const other = await makeFamily(db, `parent-${++made}@example.test`, "Lwazi");
    await db.guardianLink.updateMany({
      where: { learnerProfileId: other.childId },
      data: { userId: f.parentId },
    });
    const two = await home();
    expect(two.match(/data-testid="child-card"/g)).toHaveLength(2);
    // The answer, the week, where things stand, and whether to do anything; the rest is one tap away.
    // While nothing is known yet, one fact stands where a row of question marks would.
    for (const x of ["answer", "fact-stuck", "glance-week", "msg-you"])
      expect(two).toContain(`data-testid="${x}"`);
    for (const x of ["fact-worked", "highlights", "msg-next", "group-picture"])
      expect(two).not.toContain(`data-testid="${x}"`);
  });

  it("a card names the topic that needs more teaching, once", async () => {
    const f = await family();
    await practise(f.childId, [4, 1], { right: 1 });
    for (const language of ["en", "af"] as const) {
      const p = await parentProgress(db, f.parentId, f.childId, opts(language));
      const title = displayTitle(p.subjects[0].items[0].title);
      const about = language === "en" ? "needs more teaching." : "dit het nog onderrig nodig: ";
      expect(plainAnswer(p, true).main?.toLowerCase()).toContain(
        language === "en" ? `${title.toLowerCase()} ${about}` : `${about}${title.toLowerCase()}`,
      );
      // Not again where the card already asks something about that topic.
      const asking = { ...p, youCan: { kind: "asked", title: p.subjects[0].items[0].title } };
      expect(plainAnswer(asking as typeof p, true).main?.toLowerCase()).not.toContain(
        title.toLowerCase(),
      );
      // Beside topics that can be done alone it is the card's one fact line.
      const [subject] = p.subjects;
      const fine = { ...subject.items[0], id: "x", title: "Halves", group: "alone" };
      const both = {
        ...p,
        facts: null,
        subjects: [{ ...subject, items: [fine, ...subject.items] }],
      };
      const facts = plainAnswer(both as typeof p, true).facts;
      expect(facts.map((x) => x.id)).toEqual(["needs"]);
      expect(facts[0].text.toLowerCase()).toContain(title.toLowerCase());
    }
  });

  it("draft content always carries the prototype notice, on every parent page and the phone", async () => {
    const f = await family();
    const now = new Date();
    const { topic } = await practise(f.childId, [4, 1], { right: 1, now });
    as(f.parentId);
    const home = () =>
      renderPage(
        (
          AccountPage({ searchParams: Promise.resolve({}) } as never) as ReactElement<{
            children: ReactElement;
          }>
        ).props.children,
      );
    const pages = async () => [
      await home(),
      await html(f.childId, f.parentId),
      await week(f.childId, f.parentId, "en"),
    ];
    const NOTICE = "Prototype - content not yet teacher-reviewed";
    expect(topic.status).toBe("draft");
    for (const page of await pages()) expect(page).toContain(NOTICE);
    const o = { ...opts(), now };
    expect((await parentHome(db, f.parentId, o)).showsDraft).toBe(true);
    expect((await parentChildProgress(db, f.parentId, f.childId, o))!.showsDraft).toBe(true);
  });

  it("what needs more teaching is said once on a page", async () => {
    const f = await family();
    const { topic } = await practise(f.childId, [4, 1], { right: 1 });
    const p = await parentProgress(db, f.parentId, f.childId, opts());
    const title = p.subjects[0].items[0].title;
    expect(topic.id).toBe(p.subjects[0].items[0].id);
    const next = {
      kind: "offer",
      purpose: "diagnose",
      title: "Halves",
      before: { title, why: "needs", chosenBy: "class_topic" },
    };
    const page = words(
      renderToStaticMarkup(
        createElement(ProgressView, {
          p: { ...p, next, youCan: { kind: "nothing" } } as typeof p,
          today: "2027-03-03",
        }),
      ),
    );
    expect(page).toContain("It is the class topic now, so it comes first.");
    expect(page).not.toContain("still needs more teaching too");
    // Its status once; and once in each fact: what was worked on, and where it got stuck.
    const times = (s: string) => s.toLowerCase().split(title.toLowerCase()).length - 1;
    expect(
      [/questions on [^.]*\./, /Not right at first, so far: [^.]*\./].map((x) =>
        times(page.match(x)![0]),
      ),
    ).toEqual([1, 1]);
    expect(times(page)).toBe(3);
  });

  it("while nothing is known yet: what was done and where it stuck, and no 'nothing to do' beside it", async () => {
    const f = await family();
    const other = await family("Sipho");
    const { parts } = await practise(f.childId, [1], { right: 1 });
    const p = await parentProgress(db, f.parentId, f.childId, opts());
    const id = p.subjects[0].items[0].id;
    expect(p.facts?.stuck).toMatchObject([{ topicId: id, notRight: 4 * parts, of: 5 * parts }]);
    expect(p.youCan).toEqual({ kind: "chat" });
    {
      const today = "2027-03-03";
      const page = words(renderToStaticMarkup(createElement(ProgressView, { p, today })));
      // The honest answer stays, beside the facts.
      expect(page).toContain("We don't know yet");
      expect(page).toContain(`${4 * parts} of ${5 * parts} questions)`);
      expect(page).toContain("If you like, ask Neo what they learnt.");
      expect(page).not.toContain("You do not need to do anything now");
      expect(page).not.toMatch(FORBIDDEN);
    }
    // The phone app gets the same facts and the same idea.
    const phone = await parentChildProgress(db, f.parentId, f.childId, opts());
    expect(phone!.answer.facts.join(" ")).toContain(`${4 * parts} of ${5 * parts} questions`);
    expect(phone!.youCan).toEqual({ kind: "chat" });
    // A lesson that was opened, without one answer yet: told as opened, never as "No lessons".
    const skill = await db.diagnosticSkill.findFirstOrThrow();
    await db.practiceSession.create({
      data: {
        learnerProfileId: f.childId,
        topicId: skill.topicId,
        skillId: skill.id,
        kind: "lesson",
        startedAt: NOW,
      },
    });
    const again = await parentProgress(db, f.parentId, f.childId, opts());
    expect(again.facts?.lessons).toMatchObject([{ topicId: skill.topicId, times: 1 }]);
    const inWeek = words(await week(f.childId, f.parentId, "en"));
    expect(inWeek).toContain("Neo opened 1 lesson this week.");
    expect(inWeek).not.toContain("No lessons");
    expect(words(await week(f.childId, f.parentId, "af"))).toContain(
      "Neo het hierdie week 1 les oopgemaak.",
    );
    // Everything right: no "stuck", and "nothing to do" is true.
    const sure = await practise(other.childId, [1], { right: 5 });
    const q = await parentProgress(db, other.parentId, other.childId, opts());
    expect(sure.parts).toBe(parts);
    expect(q.facts?.stuck).toEqual([]);
    expect(q.facts?.right).toMatchObject([{ topicId: id, of: 5 * parts }]); // the good news stays
    expect(q.facts?.lessons).toEqual([]); // never the other family's
    expect(q.youCan).toEqual({ kind: "nothing" });
  });

  it("a practice test counts as practised, and one hard topic is connected with what comes next", async () => {
    const f = await family();
    const maths = await db.subject.findFirstOrThrow({ where: { code: "MATH" } });
    const { topic, parts } = await practise(f.childId, [1], { right: 5 });
    const tested = await db.topic.findFirstOrThrow({
      where: {
        subjectId: maths.id,
        grade: { number: 6 },
        id: { not: topic.id },
        kind: "topic",
        objectives: { some: { questions: { some: { source: "template" } } } },
      },
    });
    const before = await parentProgress(db, f.parentId, f.childId, opts());
    const question = await db.question.findFirstOrThrow({
      where: { objective: { topicId: tested.id } },
    });
    const item = { topicId: tested.id, questionId: question.id, prompt: "1 + 1", type: "number" };
    await db.practiceTest.create({
      data: {
        learnerProfileId: f.childId,
        subjectId: maths.id,
        kind: "full",
        plan: { items: [item, item], missingTopicIds: [], onPaper: [] },
        questionCount: 2,
        marksTotal: 2,
        marksAwarded: 0,
        minutes: 30,
        startedAt: NOW,
        completedAt: NOW,
        answers: {
          create: [0, 1].map((questionIndex) => ({
            questionIndex,
            topicId: tested.id,
            questionId: question.id,
            shown: {},
            answerGiven: "3",
            isCorrect: false,
            marks: 1,
            marksAwarded: 0,
            markedBy: "app" as const,
            answeredAt: NOW,
          })),
        },
      },
    });
    const p = await parentProgress(db, f.parentId, f.childId, opts());
    expect(p.subjects[0].practised.done).toBe(before.subjects[0].practised.done + 1);
    expect(p.facts?.stuck).toMatchObject([{ topicId: tested.id, notRight: 2, of: 2 }]);
    expect(p.facts?.right).toMatchObject([{ topicId: topic.id, of: 5 * parts }]);
    // Two of two not right: a chat, not "show me"; and what was hard has a place beside "Next".
    expect(p.youCan).toEqual({ kind: "chat" });
    if (p.next.kind === "offer" && p.next.title !== p.facts!.stuck[0].title)
      expect(p.next.before).toMatchObject({ why: "notRight", title: p.facts!.stuck[0].title });
    const page = words(
      renderToStaticMarkup(createElement(ProgressView, { p, today: "2027-03-03" })),
    );
    expect(page).toContain("2 of 2 questions");
    expect(page).toContain("right at first");
  });
});
