/**
 * Maintenance fix (founder approval, 21 December 2026): a right answer counts towards "grown out
 * of" a mix-up only if THAT question could have shown the mix-up (could-show.ts). Before the
 * fix, every question made from a form that can reveal the mix-up counted, even one whose
 * numbers make the mix-up give the right answer. Made-up children, a controlled clock, the
 * real code throughout.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { loadTopicHistory } from "@/learning/fractions-brain";
import type { Learner } from "./checkup";
import { GENERATORS, isGeneratorKey } from "./generators";
import { day, loopKit, type KitItem } from "./loop-test-kit";
import { checkupMixUps } from "./report";

const db = testDb();
const kit = loopKit(db, { allowDraftContent: true });
const CODE = "ADDS_TOPS_AND_BOTTOMS";
let topicId = "";
let formOf = new Map<string, string>();

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
  topicId = (await db.topic.findFirstOrThrow({ where: { code: "G6-T2-05" } })).id;
  const items = await db.diagnosticItem.findMany({ select: { id: true, generatorKey: true } });
  formOf = new Map(items.map((i) => [i.id, i.generatorKey]));
});
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
});
afterAll(() => db.$disconnect());

async function makeChild(): Promise<Learner> {
  const child = await db.learnerProfile.create({
    data: { nickname: "Ayanda", gradeNumber: 6, avatarKey: "zebra", pinHash: "x" },
  });
  return { id: child.id, gradeNumber: 6, language: "en" };
}

/** This question could show the mix-up (its own predicted wrong answers include it). */
const shows = (it: KitItem) => Object.values(it.q.wrong).includes(CODE);
/** Its form lists the mix-up, whatever these numbers allow. */
const formReveals = (it: KitItem) => {
  const key = formOf.get(it.itemId) ?? "";
  return isGeneratorKey(key) && (GENERATORS[key].reveals as readonly string[]).includes(CODE);
};
const status = async (learner: Learner) =>
  (await checkupMixUps(db, learner.id, topicId)).find((f) => f.code === CODE)?.status;

/** Check-ups on days 0, 1, 2... showing the mix-up wherever it can, until it is "likely". */
async function likelyFrom(learner: Learner) {
  let n = 0;
  for (; n < 20 && (await status(learner)) !== "likely"; n++)
    await kit.checkup(learner, topicId, day(n), (it) =>
      shows(it) ? { misconception: CODE } : "right",
    );
  expect(await status(learner)).toBe("likely");
  return n;
}

describe("a right answer counts against a mix-up only if its own question could show it", () => {
  it("right answers to questions that cannot show the mix-up never make it 'grown out of'", async () => {
    const learner = await makeChild();
    let n = await likelyFrom(learner);
    // Later: right wherever the question cannot show it, "not sure" wherever it can.
    let blind = 0;
    for (let k = 0; k < 12 && blind < 4; k++, n++)
      await kit.checkup(learner, topicId, day(n), (it) => {
        if (shows(it)) return "notSure";
        if (formReveals(it)) blind++;
        return "right";
      });
    // The case the old rule got wrong is really there: right answers to questions whose form
    // lists the mix-up but whose numbers cannot show it.
    expect(blind).toBeGreaterThanOrEqual(3);
    expect(await status(learner)).toBe("likely");

    // The Brain's history reads the same per-question rule.
    const h = await loadTopicHistory(db, learner.id, topicId);
    const blindAnswers = h.answers.filter((a) => {
      const key = formOf.get(a.form) ?? "";
      const listed =
        isGeneratorKey(key) && (GENERATORS[key].reveals as readonly string[]).includes(CODE);
      return listed && !a.couldShow.includes(CODE);
    });
    expect(blindAnswers.length).toBeGreaterThanOrEqual(3);
  });

  it("right answers to questions that can show it still make it 'grown out of'", async () => {
    const learner = await makeChild();
    let n = await likelyFrom(learner);
    let seen = 0;
    for (let k = 0; k < 12 && seen < 3; k++, n++)
      await kit.checkup(learner, topicId, day(n), (it) => {
        if (shows(it)) seen++;
        return "right";
      });
    expect(seen).toBeGreaterThanOrEqual(3);
    expect(await status(learner)).toBe("grown_out_of");
  });
});
