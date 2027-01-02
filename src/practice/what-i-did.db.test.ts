/**
 * What a child DID, for My Progress and for the parent (second walk of 26 December 2026), with the
 * real database and made-up children: true facts only, never how it went, and never another child's.
 */
import { afterAll, beforeAll, beforeEach, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { WeekView } from "@/app/account/children/[childId]/week/WeekView";
import { ProgressDetails } from "@/app/account/children/[childId]/progress/ProgressDetails";
import { PlainAnswer } from "@/app/account/children/[childId]/progress/ProgressParts";
import { parentProgress } from "@/dashboard/parent-progress";
import { parentWeek } from "@/dashboard/parent-week";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { displayTitle } from "@/components/kids/title";
import { makeFamily } from "@/learning/engine/__fixtures__/journeys";
import { renderToStaticMarkup } from "react-dom/server";
import { lessonsOpened, whatIDid } from "./what-i-did";

const db = testDb();
const NOW = new Date("2027-03-03T10:00:00Z");
beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
});
afterAll(() => db.$disconnect());

let made = 0;
/** A Grade 2 child who did three practice questions on "Calculations (context-free)" at `at`. */
async function child(
  at: Date,
  o: { kind?: "practice" | "checkup"; tries?: boolean; grade?: number; about?: string } = {},
) {
  const f = await makeFamily(db, `did-${++made}@example.test`, "Zodwa");
  await db.learnerProfile.update({ where: { id: f.childId }, data: { gradeNumber: o.grade ?? 2 } });
  const topic = await db.topic.findFirstOrThrow({
    where: {
      grade: { number: o.grade ?? 2 },
      subject: { code: "MATH" },
      title: { contains: o.about ?? "context-free", mode: "insensitive" },
      objectives: { some: { questions: { some: {} } } },
    },
    include: { objectives: { where: { questions: { some: {} } }, include: { questions: true } } },
  });
  const s = await db.practiceSession.create({
    data: {
      learnerProfileId: f.childId,
      topicId: topic.id,
      kind: o.kind ?? "practice",
      startedAt: at,
      completedAt: at,
    },
  });
  const [ob] = topic.objectives;
  for (const i of [0, 1, 2]) {
    const a = await db.attempt.create({
      data: {
        practiceSessionId: s.id,
        learnerProfileId: f.childId,
        objectiveId: ob.id,
        questionId: ob.questions[0].id,
        questionIndex: i,
        shown: { prompt: `Question ${i}` },
        answerGiven: "1",
        isCorrect: i === 0,
        exampleShown: i === 0,
        timeTakenMs: 9_000,
        answeredAt: at,
      },
    });
    if (o.tries && i > 0)
      await db.helpTry.create({
        data: {
          attemptId: a.id,
          learnerProfileId: f.childId,
          step: "again",
          help: "example",
          answerGiven: i === 1 ? "2" : "",
          isCorrect: false,
          gaveUp: i === 2,
          answeredAt: at,
        },
      });
  }
  await db.mastery.create({
    data: {
      learnerProfileId: f.childId,
      objectiveId: ob.id,
      level: "getting_started",
      attemptsCount: 3,
      correctCount: 1,
      sessionsCount: 1,
      needsPractice: false,
    },
  });
  return { ...f, title: topic.title };
}
const mine = (id: string, language = "en", allowDraftContent = true) =>
  whatIDid(db, { id, language }, displayTitle, { allowDraftContent, now: NOW });

it("names the topic in the child's own language (third walk: an English title for an Afrikaans child)", async () => {
  const f = await child(NOW, { grade: 5, about: "multiplication" });
  const name = await db.topicTranslation.findFirstOrThrow({
    where: { language: "af", topic: { title: f.title, grade: { number: 5 } } },
  });
  expect(name.title).not.toBe(f.title);
  expect((await mine(f.childId, "af"))!.lines[0]).toBe(
    `Ek het geoefen: ${displayTitle(name.title)}.`,
  );
  // A draft name only where drafts may be shown.
  expect(name.status).toBe("draft");
  expect((await mine(f.childId, "af", false))!.lines[0]).toContain(displayTitle(f.title));
});

it("says what was practised and tried again, in three lines at most, without a mark", async () => {
  const f = await child(NOW, { tries: true });
  const did = await mine(f.childId);
  expect(did!.lines).toEqual([
    `I practised: ${displayTitle(f.title)}.`,
    "When something was not right, I tried again.",
    "I used “Show me how” to learn.",
  ]);
  const af = await mine(f.childId, "af");
  expect(af!.lines[1]).toBe("Toe iets nie reg was nie, het ek weer probeer.");
  for (const line of [...did!.lines, ...af!.lines])
    expect(line).not.toMatch(/%|\d|correct|good|can |kan |master|struggl/i);
});

it("says nothing about an older week, a new child or another child", async () => {
  const old = await child(new Date("2027-02-20T10:00:00Z"));
  expect(await mine(old.childId)).toBeNull();
  await child(NOW, { tries: true });
  const other = await makeFamily(db, `did-${++made}@example.test`, "Mia");
  expect(await mine(other.childId)).toBeNull();
  expect(await lessonsOpened(db, other.childId, {})).toBe(0);
  const checkup = await child(NOW, { kind: "checkup" });
  expect((await mine(checkup.childId))!.lines).toEqual(["I finished a check-up."]);
});

it("tells the parent the child's own topic name, today's work and the lessons that were opened", async () => {
  const f = await child(NOW, { tries: true });
  const o = {
    language: "en" as const,
    allowDraftContent: true,
    teachingEngine: true,
    now: NOW,
  };
  const p = await parentProgress(db, f.parentId, f.childId, o);
  expect(p.subjects[0].items[0].title).toMatch(/^Sums/);
  const details = renderToStaticMarkup(ProgressDetails({ p }));
  expect(details).toMatch(/In the school plan: Calculations \(context-free\)/i);
  // Questions 1 (before the answer), 2 and 3 (after a mistake).
  expect(details).toContain("Zodwa opened “Show me how” on 3 questions so far.");
  expect(details).not.toContain("No lessons to report");
  // Also a child whose topic already stands somewhere: today's work is told.
  const placed = {
    ...p,
    subjects: p.subjects.map((s) => ({
      ...s,
      items: s.items.map((x) => ({ ...x, group: "learning" as const })),
    })),
  };
  expect(renderToStaticMarkup(PlainAnswer({ p: placed }))).toContain("Today: 3 questions");
  const week = renderToStaticMarkup(WeekView(await parentWeek(db, f.parentId, f.childId, o)));
  expect(week).toContain("Zodwa opened “Show me how” on 3 questions this week.");
  expect(week).not.toContain("No lessons this week");
  expect(week).toMatch(/In the school plan: Calculations \(context-free\)/i);
  const af = { ...o, language: "af" as const };
  const weekAf = renderToStaticMarkup(WeekView(await parentWeek(db, f.parentId, f.childId, af)));
  expect(weekAf).toContain("Zodwa het hierdie week by 3 vrae “Wys my hoe” oopgemaak.");
  expect(weekAf).toContain("In die skoolplan: ");
  // Another parent reads nothing.
  const other = await makeFamily(db, `did-${++made}@example.test`, "Mia");
  await expect(parentWeek(db, other.parentId, f.childId, o)).rejects.toThrow();
});
