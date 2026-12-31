/**
 * WP10 follow-up (founder, 31 December 2026), with a real database and a made-up child: a topic that
 * goes well in total with one hard part is told by its parts, in the same words on the dashboard,
 * the progress page and the phone, with the one planner's next step.
 */
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { ProgressDetails } from "@/app/account/children/[childId]/progress/ProgressDetails";
import { textsOf } from "@/app/account/children/[childId]/learning/bilingual-check";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { makeFamily } from "@/learning/engine/__fixtures__/journeys";
import { parentChildProgress } from "@/lib/mobile-parent";
import { topicSays } from "@/i18n/parent/topic-says";
import { parentProgress } from "./parent-progress";

const db = testDb();
const DAY = 86_400_000;
const NOW = new Date("2027-03-03T10:00:00Z");
const opts = (language: "en" | "af" = "en") => ({
  language,
  allowDraftContent: true,
  teachingEngine: true,
  now: NOW,
});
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
async function grade4() {
  const f = await makeFamily(db, `parts-${++made}@example.test`, "Neo");
  const grade = await db.grade.findFirstOrThrow({ where: { number: 4 } });
  await db.learnerProfile.update({ where: { id: f.childId }, data: { gradeNumber: grade.number } });
  const objectives = await db.objective.findMany({
    where: { code: { in: ["G4-T1-03-01", "G4-T1-03-03"] } },
    include: { questions: { where: { templateKey: { not: null } } } },
  });
  return { ...f, objectives };
}
type Kind = "add" | "subtract" | "word-problem";
type Work = [kind: Kind, right: number, wrong: number, hint?: boolean, level?: number];
/** Rounds of made-up answers, by the day before NOW; what is stored is what the app would store. */
async function rounds(f: Awaited<ReturnType<typeof grade4>>, days: [number, Work[]][]) {
  const { objectives, childId } = f;
  const about = (kind: string) => {
    const objective = objectives.find((o) => o.questions.some((q) => q.templateKey === kind))!;
    return { objective, question: objective.questions.find((q) => q.templateKey === kind)! };
  };
  for (const [d, work] of days) {
    const at = new Date(NOW.getTime() - d * DAY);
    const s = await db.practiceSession.create({
      data: {
        learnerProfileId: childId,
        topicId: objectives[0].topicId,
        startedAt: at,
        completedAt: at,
        plan: { allowDraft: true },
      },
    });
    const all = work.flatMap(([kind, right, wrong, hint = false, level = 3]) =>
      Array.from({ length: right + wrong }, (_, i) => ({ kind, right: i < right, hint, level })),
    );
    await db.attempt.createMany({
      data: all.map((a, i) => ({
        practiceSessionId: s.id,
        learnerProfileId: childId,
        objectiveId: about(a.kind).objective.id,
        questionId: about(a.kind).question.id,
        questionIndex: i,
        shown: { prompt: `Question ${d}-${i}`, level: a.level },
        answerGiven: "1",
        isCorrect: a.right,
        hintShown: a.hint,
        timeTakenMs: 20_000,
        answeredAt: new Date(at.getTime() + i * 1000),
      })),
    });
  }
  const did = days.flatMap(([, w]) => w);
  for (const [objective, work] of Map.groupBy(did, ([kind]) => about(kind).objective)) {
    const [right, wrong] = [1, 2].map((i) => work.reduce((n, w) => n + (w[i] as number), 0));
    await db.mastery.create({
      data: {
        learnerProfileId: childId,
        objectiveId: objective.id,
        level: wrong > 0 ? "building_confidence" : "strong",
        attemptsCount: right + wrong,
        correctCount: right,
        sessionsCount: days.length,
        needsPractice: wrong > right,
      },
    });
  }
}
const itemOf = async (f: { parentId: string; childId: string }, language: "en" | "af" = "en") => {
  const p = await parentProgress(db, f.parentId, f.childId, opts(language));
  return { p, x: p.subjects.flatMap((s) => s.items)[0] };
};

/** 12 of 14 right alone; 13 more with help. The two wrong ones and most help: story sums. */
const like = (kind: Kind): [number, Work[]][] => [
  [
    6,
    [
      ["add", 6, 0],
      [kind, 0, 1],
      [kind, 0, 3, true],
    ],
  ],
  [
    3,
    [
      ["add", 6, 0],
      [kind, 0, 1],
      [kind, 1, 3, true],
      ["add", 6, 0, true],
    ],
  ],
];
const LIKE_LINDIE = like("word-problem");

describe("one hard part in a topic that goes well", () => {
  it("is told as that part, with the same words on every page and the planner's own next step", async () => {
    const f = await grade4();
    await rounds(f, LIKE_LINDIE);
    const { p, x } = await itemOf(f);
    expect(x.group).toBe("needs");
    const says = topicSays(x, "Neo", "en");
    expect(says.alone).toBe("12 of 14 questions answered correctly alone.");
    expect(says.label).toBe("1 part needs more teaching");
    expect(says.lines.map((l) => [l.id, l.text])).toEqual([
      ["well", "Adding."],
      ["needs", "Story sums."],
    ]);
    // The planner's offer, and nothing it does not hold.
    expect(p.next).toMatchObject({ kind: "offer" });
    expect(x.plan).toMatchObject({ kind: "offer", first: true });
    expect(says.next!.text).toMatch(/^A short lesson on what was hard/);
    expect(says.more.join(" ")).toContain("Story sums, so far: 0 of 2 right alone, 1 of 7 right");

    const page = textsOf(renderToStaticMarkup(createElement(ProgressDetails, { p }))).join(" ");
    const phone = await parentChildProgress(db, f.parentId, f.childId, opts());
    const told = phone!.subjects[0].items[0].says;
    expect(told.label).toBe(says.label);
    expect(told.more).toEqual(says.more);
    for (const text of [...says.lines.map((l) => l.text), says.next!.text, ...says.more])
      expect(page).toContain(text);
    expect(told.lines.map((l) => l.text)).toEqual([
      ...says.lines.map((l) => l.text),
      says.next!.text,
    ]);
  });

  it("one kind of question hard inside a good school-plan part: told, and no lesson promised", async () => {
    const f = await grade4();
    await rounds(f, like("subtract"));
    const { x } = await itemOf(f);
    // The one status stays as it was: this page changes nobody's group.
    expect(x.group).toBe("learning");
    const says = topicSays(x, "Neo", "en");
    expect(says.lines.map((l) => l.text)).toEqual(["Adding.", "Subtracting."]);
    expect(says.next!.text).not.toContain("lesson");
  });

  it("in Afrikaans", async () => {
    const f = await grade4();
    await rounds(f, LIKE_LINDIE);
    const { x } = await itemOf(f, "af");
    const says = topicSays(x, "Neo", "af");
    expect(says.lines.map((l) => l.text)).toEqual(["Optel.", "Woordsomme."]);
    expect(says.next!.text).toMatch(/^'n Kort les/);
  });

  it("later own work, as hard as before, ends it; the page says it went better", async () => {
    const f = await grade4();
    await rounds(f, [
      [
        20,
        [
          ["add", 5, 0],
          ["subtract", 0, 5],
        ],
      ],
      [
        18,
        [
          ["add", 5, 0],
          ["subtract", 0, 5],
        ],
      ],
      [10, [["subtract", 5, 0]]],
      [8, [["subtract", 5, 0]]],
    ]);
    const { x } = await itemOf(f);
    expect(x.group).not.toBe("needs");
    const says = topicSays(x, "Neo", "en");
    expect(says.lines.find((l) => l.id === "needs")).toBeUndefined();
    expect(JSON.stringify(says.lines)).toContain("Subtracting (better than before)");
  });

  it("another family's child is never read", async () => {
    const [f, other] = [await grade4(), await grade4()];
    await rounds(f, LIKE_LINDIE);
    await expect(parentProgress(db, other.parentId, f.childId, opts())).rejects.toThrow();
    expect((await itemOf(other)).x).toBeUndefined();
  });
});
