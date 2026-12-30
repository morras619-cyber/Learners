/**
 * Old answers to a question that had a mistake (#117, src/evidence/corrections.ts) steer neither
 * the Learning Brain nor the check-up report nor the start of a teaching journey (WP05, #51). What
 * the child did stays recorded as it was. Made-up children only, a controlled clock.
 *
 * The main test compares two reads of the SAME child: before and after the faulty answers were
 * given. Whatever is concluded must be the same; only "what they did" may grow.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { laterRecheckStatus, type Learner } from "@/diagnosis/checkup";
import { checkupMixUps, checkupSkillGap, topicDiagnosis } from "@/diagnosis/report";
import { CORRECTIONS } from "@/evidence/corrections";
import { DAY, makeFamily } from "@/learning/engine/__fixtures__/journeys";
import {
  childJourney,
  journeyStartCheck,
  NotLikelyError,
  parentJourneys,
  positionOf,
  startJourney,
} from "@/learning/engine/store";
import { earlierGapOf } from "@/learning/engine/b51/earlier-first";
import { fractionsBrain } from "./fractions-brain";

const db = testDb();
const DRAFTS = { allowDraftContent: true };
/** 10:00 in South Africa. */
const NOW = new Date("2027-03-01T08:00:00Z");
const TOPS = "ADDS_TOPS_AND_BOTTOMS";
const LABEL_ONLY = "NST-G6-T2-03-02-Q2";

type Item = Awaited<ReturnType<typeof readItems>>[number];
const readItems = () =>
  db.diagnosticItem.findMany({
    include: { skill: { select: { id: true, code: true, topicId: true } } },
    orderBy: { generatorKey: "asc" },
  });
let items: Item[] = [];
let topicId = "";
let made = 0;
beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
  topicId = (await db.topic.findFirstOrThrow({ where: { code: "G6-T2-05" } })).id;
  items = await readItems();
}, 600_000);
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
});
afterAll(() => db.$disconnect());

type Given = {
  /** "SKILL/form". */
  key: string;
  /** Days before NOW. */
  ago: number;
  right?: boolean;
  code?: string;
  kind?: "checkup" | "guided" | "independent" | "retest";
  /** Part of the check a week after the skill was learnt. */
  later?: boolean;
  /** What the answer kept of the question. Default: words of its own, and its kind. */
  shown?: Record<string, unknown>;
  /** `form`: the kind of question a twin was (default: the same as the question). */
  tries?: { step: "again" | "twin"; right: boolean; form?: string }[];
};
let word = 0;
/** One session per call, answered on the days given; a minute between answers. */
async function give(learner: Learner, given: Given[], minute = 0, unfinished = false) {
  const asked = given.map((g) => items.find((i) => `${i.skill.code}/${i.generatorKey}` === g.key)!);
  expect(asked).not.toContain(undefined);
  const at = (k: number) => new Date(+NOW - given[k].ago * DAY + (minute + k) * 60_000);
  const kind = given[0].kind ?? "checkup";
  const session = await db.practiceSession.create({
    data: {
      learnerProfileId: learner.id,
      topicId,
      skillId: kind === "checkup" ? null : asked[0].skill.id,
      kind,
      startedAt: at(0),
      completedAt: unfinished ? null : at(given.length - 1),
      questionCount: given.length,
      correctCount: given.filter((g) => g.right).length,
      plan: {
        items: given.map((g, k) => ({
          generatorKey: asked[k].generatorKey,
          q: { answer: "1", wrong: { "2": g.code ?? TOPS } },
        })),
      },
    },
  });
  for (const [k, g] of given.entries()) {
    const right = g.right ?? false;
    await db.attempt.create({
      data: {
        practiceSessionId: session.id,
        learnerProfileId: learner.id,
        objectiveId: asked[k].objectiveId,
        questionIndex: k,
        shown: (g.shown ?? {
          prompt: `question ${++word}`,
          correctAnswer: "1",
          generatorKey: asked[k].generatorKey,
        }) as object,
        answerGiven: right ? "1" : "2",
        isCorrect: right,
        diagnosticItemId: asked[k].id,
        skillId: asked[k].skill.id,
        category: asked[k].category,
        laterRecheck: g.later ?? false,
        misconceptionCode: right ? null : (g.code ?? null),
        answeredAt: at(k),
        helpTries: {
          create: (g.tries ?? []).map((t) => ({
            learnerProfileId: learner.id,
            step: t.step,
            help: "hint",
            answerGiven: "1",
            isCorrect: t.right,
            answeredAt: new Date(+at(k) + 30_000),
            ...(t.step === "twin" && {
              shown: {
                prompt: `twin ${++word}`,
                generatorKey: t.form ?? asked[k].generatorKey,
                diagnosticItemId: asked[k].id,
              },
            }),
          })),
        },
      },
    });
  }
}
const child = async () => makeFamily(db, `corrected-${++made}@example.test`);

/** Everything concluded about the child, without what they did. */
async function concluded(learner: Learner) {
  const [brain, report, mixUps] = await Promise.all([
    fractionsBrain(db, learner, topicId, { ...DRAFTS, now: NOW }),
    topicDiagnosis(db, learner, topicId, { ...DRAFTS, now: NOW }),
    checkupMixUps(db, learner.id, topicId),
  ]);
  const gaps = await Promise.all(
    brain!.skills.map((s) => checkupSkillGap(db, learner.id, topicId, s.code)),
  );
  return {
    brain: brain!.skills.map(({ evidence, understanding, next, code }) => ({
      code,
      // "shown" only counts help that was given; no conclusion or screen reads it.
      evidence: {
        ...evidence,
        supported: {
          ...evidence.supported,
          because: { ...evidence.supported.because, shown: 0 },
        },
      },
      understanding,
      next,
    })),
    report: {
      skills: report!.skills,
      overall: report!.overall,
      sure: report!.sure,
      workOnNext: report!.workOnNext,
      findings: report!.findings,
      wordProblems: report!.wordProblems,
      plans: report!.plans,
    },
    mixUps,
    gaps,
  };
}
const did = async (learner: Learner, skill: string) =>
  (await fractionsBrain(db, learner, topicId, { ...DRAFTS, now: NOW }))!.skills.find(
    (s) => s.code === skill,
  )!.activity;

/** Ordinary answers on every skill, near its limits, so a few more would move a conclusion. */
const ORDINARY: Given[] = [9, 8].flatMap((ago) =>
  [
    ["FR6-EQUIV/equiv-choose", true],
    ["FR6-EQUIV/equiv-missing", false],
    ["FR6-MIXED/mixed-concept", true],
    ["FR6-MIXED/mixed-add-sub", false],
    ["FR6-PERCENT/percent-equiv", true],
    ["FR6-PERCENT/percent-of", false],
    ["FR6-OF/of-concept", false],
    ["FR6-OF/of-whole", false],
    ["FR5-OF/of-whole", true],
    ["FR5-OF/of-dots", false],
  ].map(([key, right]) => ({ key: key as string, right: right as boolean, ago, code: TOPS })),
);
/** The check-up questions on the list: "SKILL/form". */
const FAULTY = CORRECTIONS.filter((c) => c.key.includes("/")).map((c) => c.key);

describe("a faulty question's answers change nothing that is concluded", () => {
  it("covers the seven check-up questions of the list", () => expect(FAULTY).toHaveLength(7));

  it.each(FAULTY.flatMap((key) => [true, false].map((kept) => [key, kept] as const)))(
    "%s (the answer kept its kind of question: %s)",
    async (key, kept) => {
      for (const right of [true, false]) {
        const { learner } = await child();
        await give(learner, ORDINARY);
        const before = await concluded(learner);
        await give(
          learner,
          [7, 6, 5, 4, 3, 2].map((ago) => ({
            key,
            ago,
            right,
            code: TOPS,
            shown: { prompt: `faulty ${++word}`, ...(kept && { generatorKey: key.split("/")[1] }) },
            tries: right ? [] : [{ step: "again", right: true }],
          })),
        );
        expect(await concluded(learner)).toEqual(before);
      }
    },
    120_000,
  );

  it("control: the same answers to an ordinary question do change it", async () => {
    for (const right of [true, false]) {
      const { learner } = await child();
      await give(learner, ORDINARY);
      const before = await concluded(learner);
      await give(
        learner,
        [7, 6, 5, 4, 3, 2].map((ago) => ({ key: "FR6-EQUIV/equiv-odd-one-out", ago, right })),
      );
      const after = await concluded(learner);
      expect(after.brain).not.toEqual(before.brain);
      expect(after.report.skills).not.toEqual(before.report.skills);
      expect(after.gaps).not.toEqual(before.gaps);
    }
  });

  it("still says what the child did, and leaves every stored answer as it was", async () => {
    const { learner } = await child();
    await give(learner, ORDINARY);
    const before = await did(learner, "FR6-EQUIV");
    await give(learner, [
      { key: "FR6-EQUIV/simplify", ago: 3, code: TOPS, tries: [{ step: "twin", right: true }] },
    ]);
    const rows = () =>
      db.attempt.findMany({
        where: { learnerProfileId: learner.id },
        include: { helpTries: true },
        orderBy: { id: "asc" },
      });
    const stored = await rows();
    await concluded(learner);
    const after = await did(learner, "FR6-EQUIV");
    expect(after.questionsAnswered).toBe(before.questionsAnswered + 1);
    expect(after.triesAfterHelp).toBe(before.triesAfterHelp + 1);
    expect(after.answersShown).toBe(before.answersShown);
    expect(await rows()).toEqual(stored);
  });
});

describe("what a faulty question taught still counts as teaching", () => {
  const equiv = async (learner: Learner) =>
    (await fractionsBrain(db, learner, topicId, { ...DRAFTS, now: NOW }))!.skills.find(
      (s) => s.code === "FR6-EQUIV",
    )!.evidence;

  it("a question seen before is still not new", async () => {
    const { learner } = await child();
    const same = { prompt: "the same words", correctAnswer: "1", generatorKey: "simplify" };
    await give(learner, [{ key: "FR6-EQUIV/simplify", ago: 5, shown: same }]);
    await give(learner, [
      { key: "FR6-EQUIV/equiv-missing", ago: 2, right: true, shown: same },
      { key: "FR6-EQUIV/equiv-missing", ago: 2, right: true },
    ]);
    // The first of the two kept the faulty question's own words, so it is that question too.
    expect((await equiv(learner)).independent.answers).toBe(1);
  });

  it("practice with hints on a day of its own still makes that day's answers 'after teaching'", async () => {
    for (const key of ["FR6-EQUIV/simplify", "FR6-EQUIV/equiv-missing"]) {
      const { learner } = await child();
      // Opened six days ago, gone on with three days ago, finished yesterday.
      await give(learner, [
        { key, ago: 6, kind: "guided" },
        { key, ago: 3, kind: "guided" },
        { key, ago: 1, kind: "guided" },
      ]);
      await give(learner, [{ key: "FR6-EQUIV/equiv-choose", ago: 3, right: true }], 30);
      const e = await equiv(learner);
      expect([key, e.independent.answers, e.onlyAfterTeaching]).toEqual([key, 0, 1]);
    }
  });
});

describe("checks of what was learnt", () => {
  const forms = ["equiv-choose", "equiv-missing", "equiv-story", "equiv-odd-one-out"];
  const right = (n: number, ago: number): Given[] =>
    Array.from({ length: n }, (_, i) => ({
      key: `FR6-EQUIV/${forms[i % forms.length]}`,
      ago,
      right: true,
      kind: "independent",
    }));

  it("a faulty question in practice with hints never costs 'remembers it'", async () => {
    const levels: [string, string][] = [];
    for (const key of ["FR6-EQUIV/simplify", "FR6-EQUIV/equiv-same-amount"]) {
      const { learner } = await child();
      for (const ago of [20, 19, 18, 17]) await give(learner, right(3, ago), 60);
      // Practice with hints, opened on the first day, one answer much later, never finished.
      await give(
        learner,
        [
          { key: "FR6-EQUIV/equiv-choose", ago: 20, kind: "guided", right: true },
          { key, ago: 14, kind: "guided", right: true },
        ],
        600,
        true,
      );
      await give(learner, right(3, 9), 60);
      const b = await concluded(learner);
      levels.push([key, b.brain.find((s) => s.code === "FR6-EQUIV")!.understanding.level]);
    }
    expect(levels.map(([, level]) => level)).toEqual(["remembers_it", "remembers_it"]);
  });

  it("a week-later check with a faulty question in it is asked again, not left hanging", async () => {
    const skillId = items.find((i) => i.skill.code === "FR6-EQUIV")!.skill.id;
    for (const [third, due, outcome] of [
      ["FR6-EQUIV/simplify", true, null],
      ["FR6-EQUIV/equiv-story", false, "fell_back"],
    ] as const) {
      const { learner } = await child();
      await give(
        learner,
        right(5, 12).map((g) => ({ ...g, kind: "retest" })),
      );
      await give(
        learner,
        ["FR6-EQUIV/equiv-choose", "FR6-EQUIV/equiv-missing", third].map((key) => ({
          key,
          ago: 4,
          later: true,
        })),
      );
      // The same answer for the report and for choosing the next check's questions.
      const [chosen] = await laterRecheckStatus(db, learner.id, [skillId], NOW);
      const report = await topicDiagnosis(db, learner, topicId, { ...DRAFTS, now: NOW });
      const said = report!.skills.find((s) => s.id === skillId)!.laterRecheck;
      expect([chosen.due, chosen.outcome]).toEqual([due, outcome]);
      expect(said).toEqual(chosen);
    }
  });

  it("a faulty twin says nothing; the question it came from still counts", async () => {
    const got = [];
    for (const form of ["simplify", "equiv-missing"]) {
      const { learner } = await child();
      await give(learner, [
        { key: "FR6-EQUIV/equiv-missing", ago: 3, tries: [{ step: "twin", right: true, form }] },
      ]);
      const { independent, supported } = (await concluded(learner)).brain.find(
        (s) => s.code === "FR6-EQUIV",
      )!.evidence;
      got.push([form, independent.answers, supported.right]);
    }
    expect(got).toEqual([
      ["simplify", 1, 0],
      ["equiv-missing", 1, 1],
    ]);
  });
});

describe("only the mix-up it named was wrong", () => {
  const label = () => ({ authoredKey: LABEL_ONLY, prompt: `label ${++word}` });

  it("keeps the mark and drops the mix-up, in the Brain and the report", async () => {
    const [plain, corrected] = [(await child()).learner, (await child()).learner];
    const sightings = (shown?: () => Record<string, unknown>): Given[] =>
      ["add-sub", "add-story", "add-concept"].map((form, i) => ({
        key: `FR6-ADDSUB/${form}`,
        ago: 5 - i,
        code: TOPS,
        ...(shown && { shown: shown() }),
      }));
    await give(plain, sightings());
    await give(corrected, sightings(label));
    const [a, b] = [await concluded(plain), await concluded(corrected)];
    expect(a.mixUps.map((m) => [m.code, m.status])).toEqual([[TOPS, "likely"]]);
    expect(b.mixUps).toEqual([]);
    const own = (x: typeof a) => x.brain.find((s) => s.code === "FR6-ADDSUB")!.evidence;
    expect(own(a).mixUps).toHaveLength(1);
    expect(own(b).mixUps).toEqual([]);
    expect(own(b).independent).toEqual(own(a).independent);
    expect(own(b).independent.answers).toBe(3);
  });

  it("nor may its right answers clear a mix-up that is really there", async () => {
    for (const [shown, status] of [
      [label, "likely"],
      [undefined, "grown_out_of"],
    ] as const) {
      const { learner } = await child();
      await give(learner, [
        { key: "FR6-ADDSUB/add-sub", ago: 9, code: TOPS },
        { key: "FR6-ADDSUB/add-story", ago: 8, code: TOPS },
      ]);
      await give(
        learner,
        [5, 4, 3].map((ago) => ({
          key: "FR6-ADDSUB/add-sub",
          ago,
          right: true,
          ...(shown && { shown: shown() }),
        })),
      );
      const [found] = await checkupMixUps(db, learner.id, topicId);
      expect(found.status).toBe(status);
      // The Brain itself, and what it teaches next.
      const skill = (await concluded(learner)).brain.find((s) => s.code === "FR6-ADDSUB")!;
      expect(skill.evidence.mixUps.map((m) => m.status)).toEqual([status]);
      expect(skill.next.step === "look_underneath").toBe(status === "likely");
    }
  });
});

describe("the start of teaching", () => {
  // Two sightings over two days and two kinds of question: just enough for "likely".
  const seen = (second: string): Given[] => [
    { key: "FR6-ADDSUB/add-sub", ago: 3, code: TOPS },
    { key: second, ago: 2, code: TOPS },
  ];

  it("never rests on a faulty question; the same evidence from ordinary ones starts it", async () => {
    const [faulty, plain] = [await child(), await child()];
    await give(faulty.learner, seen("FR6-MIXED/mixed-to-improper"));
    await give(plain.learner, seen("FR6-MIXED/mixed-add-sub"));
    const refused = await journeyStartCheck(db, faulty.childId, "FR6-ADDSUB", TOPS);
    expect(refused.ok).toBe(false);
    expect(refused.error).toBeInstanceOf(NotLikelyError);
    expect((await journeyStartCheck(db, plain.childId, "FR6-ADDSUB", TOPS)).ok).toBe(true);
  });

  it("a journey already started stays exactly as it was", async () => {
    const f = await child();
    await give(f.learner, seen("FR6-MIXED/mixed-add-sub"));
    const j = await startJourney(db, f.childId, "FR6-ADDSUB", TOPS, NOW);
    const before = (await childJourney(db, f.childId, j.id))!;
    // One of its two sightings turns out to have been a faulty question.
    const faulty = items.find((i) => i.generatorKey === "mixed-to-improper")!;
    await db.attempt.updateMany({
      where: { learnerProfileId: f.childId, skillId: faulty.skill.id },
      data: { diagnosticItemId: faulty.id, shown: {} },
    });
    expect(await checkupMixUps(db, f.childId, topicId)).toMatchObject([{ status: "possible" }]);
    const after = (await childJourney(db, f.childId, j.id))!;
    expect(after).toEqual(before);
    expect(positionOf(after)).toEqual(positionOf(before));
    expect(after.open).toBe(true);
  });

  it("a parent is not shown a mix-up seen in another journey's faulty question", async () => {
    const f = await child();
    await give(f.learner, seen("FR6-MIXED/mixed-add-sub"));
    const j = await startJourney(db, f.childId, "FR6-ADDSUB", TOPS, NOW);
    // Another journey of the same child owns both of these answers.
    const row = (await childJourney(db, f.childId, j.id))!;
    const other = await db.skillJourney.create({
      data: {
        ...row,
        id: undefined,
        focus: undefined,
        mixUp: "ANOTHER_MIX_UP",
        events: [],
        eventCount: 0,
      } as never,
    });
    await db.attempt.updateMany({
      where: { learnerProfileId: f.childId },
      data: { skillJourneyId: other.id },
    });
    const seenOf = async () =>
      (await parentJourneys(db, f.parentId, f.childId)).find((x) => x.id === j.id)!.observations;
    expect(await seenOf()).toHaveLength(2);
    const faulty = items.find((i) => i.generatorKey === "mixed-to-improper")!;
    await db.attempt.updateMany({
      where: { learnerProfileId: f.childId, skillId: faulty.skill.id },
      data: { diagnosticItemId: faulty.id, shown: {} },
    });
    expect(await seenOf()).toHaveLength(1);
  });

  it("an earlier skill's gap (the off B51 slice) is not read from a faulty question", async () => {
    const skill = items.find((i) => i.skill.code === "FR6-OF")!.skill.id;
    for (const [key, gap] of [
      ["FR5-OF/of-missing-whole", false],
      ["FR5-OF/of-dots", true],
    ] as const) {
      const f = await child();
      await give(
        f.learner,
        [4, 3, 2].map((ago) => ({ key, ago })),
      );
      expect([key, !!(await earlierGapOf(db, f.childId, skill, NOW))]).toEqual([key, gap]);
    }
  });
});
