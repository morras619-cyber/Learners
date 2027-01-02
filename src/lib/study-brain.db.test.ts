/**
 * LE5.09, with a real database and made-up children: for Grade 6 fractions the study plan gives
 * time by the Learning Brain's own level, the same states as My Progress. Switch off: as before.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { checkupAnswers, makeFamily, skillRow } from "@/learning/engine/__fixtures__/journeys";
import * as brainModule from "@/learning/fractions-brain";
import { learningProgress } from "@/practice/child-progress";
import { createEvent } from "./calendar";
import { resetConfigForTests } from "./config";
import { getChild } from "./learners";
import { studyPlanForParent } from "./study";

const db = testDb();
const NOW = new Date("2027-03-01T10:00:00Z");
const opts = { allowDraftContent: true, now: NOW };
function switchTo(on: boolean) {
  vi.stubEnv("INTELLIGENT_HOME", String(on));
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
});
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

/** A child with check-up answers on fractions, and a test on it; what the plan says of the topic. */
async function planned(
  answers: { answers: number; right: number; days: number; code?: string } | null,
  email = "brain-plan@example.test",
) {
  const f = await makeFamily(db, email);
  const { topicId } = await skillRow(db, "FR6-ADDSUB");
  if (answers) await checkupAnswers(db, f.childId, "FR6-ADDSUB", NOW, answers);
  await createEvent(
    db,
    f.parentId,
    f.childId,
    {
      kind: "test",
      title: "Fractions",
      date: "2027-03-19",
      subjectCode: "MATH",
      topicIds: [topicId],
    },
    opts,
  );
  const child = await getChild(db, f.parentId, f.childId);
  const { subjects } = await learningProgress(db, child, opts);
  return {
    topic: (await studyPlanForParent(db, f.parentId, f.childId, opts)).tests[0].topics[0],
    progress: subjects.flatMap((s) => s.items).filter((x) => x.topicId === topicId),
  };
}
const MIX_UP = { answers: 8, right: 0, days: 3, code: "ADDS_TOPS_AND_BOTTOMS" };

describe("Study time follows the Brain's own level (Grade 6 fractions)", () => {
  it("a pattern of mistakes over days: more time, exactly when My Progress says so", async () => {
    switchTo(true);
    const { topic, progress } = await planned(MIX_UP);
    expect(progress.map((x) => x.needsTeaching)).toEqual([true]);
    expect(topic).toMatchObject({ evidence: "difficult", lastPractised: "2027-03-01" });
  });

  it("less time only when EVERY skill is 'on my own', never for one skill alone", async () => {
    switchTo(true);
    // The real Brain report, with the level it concludes on some or all skills set to "alone".
    const real = brainModule.fractionsBrain;
    const withAlone = (which: (i: number) => boolean) =>
      vi.spyOn(brainModule, "fractionsBrain").mockImplementation(async (...args) => {
        const b = (await real(...args))!;
        return {
          ...b,
          skills: b.skills.map((s, i) =>
            which(i)
              ? {
                  ...s,
                  activity: { ...s.activity, questionsAnswered: 6 },
                  understanding: { ...s.understanding, level: "can_do_alone", pattern: "none" },
                }
              : s,
          ),
        };
      });
    withAlone((i) => i === 0);
    const one = await planned(null);
    expect(one.progress.map((x) => x.state)).toEqual(["alone"]);
    expect(one.topic.evidence).toBe("in_progress");
    vi.restoreAllMocks();
    withAlone(() => true);
    const all = await planned(null, "all@example.test");
    expect(all.progress.length).toBeGreaterThan(1);
    expect(all.topic.evidence).toBe("strong");
    vi.restoreAllMocks();
  });

  it("nothing done yet: new, like any other topic", async () => {
    switchTo(true);
    expect((await planned(null)).topic).toMatchObject({ evidence: "new", lastPractised: null });
  });

  it("switch off: the plan is exactly as before", async () => {
    switchTo(false);
    expect((await planned(MIX_UP)).topic).toMatchObject({ evidence: "new", lastPractised: null });
  });
});
