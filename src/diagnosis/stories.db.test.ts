/**
 * Comparing decimals, and comparing them in a story, read apart (FD-0126): the report, both checks,
 * the Brain, the parent's page and the phone, in both languages. Real database, made-up children:
 * this shows what the app says, not that a child learns.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ db: undefined as unknown, parentId: "", language: "en" }));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }) }));
vi.mock("@/lib/parent-language", () => ({ parentLanguage: async () => state.language }));
vi.mock("@/db/client", async (original) => ({
  ...(await original<typeof import("@/db/client")>()),
  getDb: () => state.db,
}));
vi.mock("@/lib/session", () => ({
  requireParent: async () => ({ userId: state.parentId, email: "p@example.test", role: "parent" }),
}));

import CheckupReportPage from "@/app/account/children/[childId]/checkup/page";
import { asked, renderPage } from "@/app/kids/__fixtures__/render-page";
import { parentProgress } from "@/dashboard/parent-progress";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { classifyAnswers } from "@/learning/brain";
import { DAY, makeFamily, skillRow } from "@/learning/engine/__fixtures__/journeys";
import { helpFacts } from "@/learning/planner/difficulty";
import { journeyCards } from "@/learning/engine/sitting";
import { topicBrain } from "@/learning/topic-brain";
import { getChild } from "@/lib/learners";
import { resetConfigForTests } from "@/lib/config";
import { parentLearningInsights } from "@/lib/mobile-parent-insights";
import { FOR_THE_CHILD } from "@/practice/brain-states";
import { seededRng } from "@/practice/numbers";
import {
  laterRecheckStatus,
  scriptedDxAnswer,
  startCheckup,
  startSkillSession,
  submitDx,
} from "./checkup";
import { saDay } from "./evidence";
import { checkupSkillGap, topicDiagnosis } from "./report";
import { ONLY_READS, READ_APART } from "./stories";

const db = testDb();
state.db = db;
const SKILL = "DEC6-COMPARE";
const drafts = { allowDraftContent: true };
/** Real time: the pages read the clock themselves. */
const at = (ago: number, minutes = 0) => new Date(Date.now() - ago * DAY + minutes * 60_000);
const KINDS = ["conceptual", "procedural", "application"] as const;
type Kind = (typeof KINDS)[number];
let skillId = "";
let topicId = "";

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
  ({ id: skillId, topicId } = await skillRow(db, SKILL));
}, 600_000);
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
  for (const s of ["INTELLIGENT_HOME", "ALLOW_DRAFT_CONTENT", "UEI_PILOT"]) vi.stubEnv(s, "true");
  vi.stubEnv("TEACHING_ENGINE", "false");
  resetConfigForTests();
});
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

let made = 0;
async function family() {
  const f = await makeFamily(db, `stories-${++made}@example.test`, "Lindi");
  state.parentId = f.parentId;
  return f;
}
type Family = Awaited<ReturnType<typeof family>>;

/** One sitting with these answers, each on a question of its own. */
async function answered(
  f: Family,
  kind: "checkup" | "guided" | "independent" | "retest",
  when: Date,
  answers: { kind: Kind; right: boolean; hint?: boolean; later?: boolean }[],
) {
  const items = await db.diagnosticItem.findMany({ where: { skillId }, orderBy: { id: "asc" } });
  const s = await db.practiceSession.create({
    data: {
      learnerProfileId: f.childId,
      topicId,
      kind,
      skillId: kind === "checkup" ? null : skillId,
      startedAt: when,
      completedAt: new Date(+when + answers.length * 60_000),
      questionCount: answers.length,
      correctCount: answers.filter((a) => a.right).length,
      plan: {},
    },
  });
  for (const [questionIndex, a] of answers.entries()) {
    const item = items.find((i) => i.category === a.kind)!;
    await db.attempt.create({
      data: {
        practiceSessionId: s.id,
        learnerProfileId: f.childId,
        objectiveId: item.objectiveId,
        diagnosticItemId: item.id,
        skillId,
        category: a.kind,
        questionIndex,
        shown: { prompt: `${s.id} ${questionIndex}`, generatorKey: item.generatorKey },
        answerGiven: a.right ? "1" : "2",
        isCorrect: a.right,
        hintShown: a.hint ?? false,
        laterRecheck: a.later ?? false,
        answeredAt: new Date(+when + questionIndex * 60_000),
      },
    });
  }
  return s.id;
}
/** Days 1, 2, 3 and 5 of a week: one question of each kind a day, of each the first so many right. */
async function week(
  f: Family,
  right: readonly number[],
  o: { oneDay?: boolean; hint?: boolean } = {},
) {
  for (const [n, ago] of [7, 6, 5, 3].entries())
    await answered(
      f,
      o.hint ? "independent" : "checkup",
      // Midday in South Africa, or a run just after midnight there spreads them over two days.
      o.oneDay ? new Date(+new Date(`${saDay(at(3))}T10:00:00Z`) + n * 600_000) : at(ago),
      KINDS.map((kind, k) => ({ kind, right: n < right[k], hint: o.hint })),
    );
}
const reportOf = async (f: Family, now = new Date()) =>
  (await topicDiagnosis(db, f.learner, topicId, { ...drafts, now }))!;
const wordOf = async (f: Family, now = new Date()) =>
  (await reportOf(f, now)).skills.find((s) => s.id === skillId)!;

const SAYS = {
  en: "Lindi does well with comparing decimals and their place value, but finds it harder in a story. We can't tell why yet.",
  af: "Lindi vaar goed met vergelyking van desimale breuke en hul plekwaarde, maar vind dit moeiliker in 'n storie. Ons kan nog nie sê hoekom nie.",
};
const NOT_YET = {
  en: "We don't know yet how Lindi does with comparing decimals and their place value in a story.",
  af: "Ons weet nog nie hoe Lindi met vergelyking van desimale breuke en hul plekwaarde in 'n storie vaar nie.",
};
const pageText = async (f: Family) =>
  (
    await renderPage(
      asked(CheckupReportPage({ params: Promise.resolve({ childId: f.childId }) } as never)).props
        .children,
    )
  )
    .replace(/<(style|script)[\s\S]*?<\/\1>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replaceAll("&#x27;", "'")
    .replaceAll("&quot;", '"')
    .replace(/\s+/g, " ");

describe.each(["en", "af"] as const)("what is said (%s)", (language) => {
  beforeEach(() => void (state.language = language));

  it.each([
    ["A: only the stories go wrong", [4, 4, 0], {}, "strong", true],
    ["B: cannot compare", [0, 4, 0], {}, "still_learning", false],
    ["C: everything is hard", [0, 1, 0], {}, "needs_help", false],
    ["D: everything goes well", [4, 4, 4], {}, "strong", false],
    ["E: half of the stories", [4, 4, 2], {}, "strong", false],
    ["F: only the stories go well", [0, 0, 4], {}, "needs_help", false],
    ["A, all on one day", [4, 4, 0], { oneDay: true }, "not_enough_evidence", false],
    ["A, always with a hint", [4, 4, 0], { hint: true }, "not_enough_evidence", false],
  ] as const)(
    "%s",
    async (_, right, how, expected, hurdle) => {
      const f = await family();
      await week(f, right, how);
      const d = await reportOf(f);
      expect(d.skills.find((s) => s.id === skillId)!.evidence.state).toBe(expected);
      expect(d.wordProblems.flagged).toBe(false);
      expect(d.wordProblems.apart ?? []).toEqual(hurdle ? [SKILL] : []);
      // A journey starts from the same conclusion.
      const gap = await checkupSkillGap(db, f.childId, topicId, SKILL);
      expect(gap.evidence.state).toBe(expected);
      // The phone has the same, and both of the website's pages.
      const phone = (await parentLearningInsights(db, f.parentId, f.childId, {
        ...drafts,
        teachingEngine: false,
      }))!.checkups.find((c) => c.topicId === topicId)!;
      expect(phone.skills.find((s) => s.skillId === skillId)!.evidence).toEqual({
        answers: gap.evidence.answers,
        days: gap.evidence.days,
      });
      expect(phone.wordProblems.flagged).toBe(false);
      expect(phone.wordProblems.apart ?? []).toEqual(hurdle ? [skillId] : []);
      for (const calm of ["true", "false"]) {
        vi.stubEnv("INTELLIGENT_HOME", calm);
        resetConfigForTests();
        const text = await pageText(f);
        expect(text.includes(SAYS[language])).toBe(hurdle);
        expect(text).not.toContain(NOT_YET[language]);
        expect(text).not.toMatch(/extra sums|ekstra somme/);
      }
    },
    120_000,
  );

  it("stories that went wrong are never passed over, where the rule cannot say yet", async () => {
    const f = await family();
    const wrong = { kind: "application" as const, right: false };
    const right = (kind: Kind) => ({ kind, right: true });
    await answered(f, "checkup", at(3), [right("conceptual"), right("procedural"), wrong, wrong]);
    await answered(f, "checkup", at(1), [
      ...[right("conceptual"), right("conceptual"), right("procedural")],
      ...[wrong, wrong],
    ]);
    const d = await reportOf(f);
    expect(d.skills.find((s) => s.id === skillId)!.word).toBe("strong");
    expect(d.wordProblems).toMatchObject({ flagged: false, notYet: [SKILL] });
    const phone = (await parentLearningInsights(db, f.parentId, f.childId, {
      ...drafts,
      teachingEngine: false,
    }))!.checkups.find((c) => c.topicId === topicId)!;
    expect(phone.wordProblems.notYet).toEqual([skillId]);
    for (const calm of ["true", "false"]) {
      vi.stubEnv("INTELLIGENT_HOME", calm);
      resetConfigForTests();
      const text = await pageText(f);
      expect(text).toContain(NOT_YET[language]);
      expect(text).not.toContain(SAYS[language]);
    }
  }, 120_000);

  it("the sentences blame nobody, give no cause and hold no number", () => {
    expect(SAYS[language] + NOT_YET[language]).not.toMatch(
      /%|\d|reading|\blees|master|proven|diagnos|struggl|\bweak|\bfail|behind|\blazy|\bswak|sukkel|bemeester/i,
    );
  });
});

describe("the stories change nothing else that is said of the skill", () => {
  it.each([[[4, 4]], [[0, 4]], [[0, 1]]])(
    "with %j right, stories right or wrong",
    async (right) => {
      const read = [];
      for (const stories of [0, 4]) {
        const f = await family();
        await week(f, [...right, stories]);
        const d = await reportOf(f);
        const child = await getChild(db, f.parentId, f.childId);
        const brain = (await topicBrain(db, child, topicId, drafts))!.skills[0];
        const now = new Date();
        const p = await parentProgress(db, f.parentId, f.childId, {
          ...drafts,
          now,
          language: "en",
          teachingEngine: false,
        });
        const help = await helpFacts(db, child, { ...drafts, ...FOR_THE_CHILD, now });
        const { word, change, history, evidence } = d.skills.find((s) => s.id === skillId)!;
        read.push({
          report: { word, change, history: history.map((h) => h.word), state: evidence.state },
          next: [d.overall, d.sure, d.workOnNext?.skillName, d.plans.map((x) => x.steps)],
          brain: [brain.understanding.level, brain.understanding.pattern],
          groups: p.subjects.flatMap((s) => s.items.map((i) => [i.id, i.group])),
          help: help.difficulties?.map((x) => [x.topicId, x.persistent]),
        });
        // All that was done is still told.
        expect(brain.activity.questionsAnswered).toBe(12);
      }
      expect(read[0]).toEqual(read[1]);
    },
    120_000,
  );

  it("a story answered after a hint still marks the day as taught", async () => {
    const own = async (stories: boolean) => {
      const f = await family();
      if (stories)
        await answered(f, "guided", at(3), [{ kind: "application", right: true, hint: true }]);
      await answered(f, "independent", at(3, 20), [{ kind: "conceptual", right: true }]);
      const child = await getChild(db, f.parentId, f.childId);
      const { input } = (await topicBrain(db, child, topicId, drafts))!.skills[0];
      expect(input.history.answers.map((a) => a.category)).toEqual(["conceptual"]);
      return classifyAnswers(input.history, input.familiar);
    };
    expect(await own(false)).toEqual(["independent"]);
    expect(await own(true)).toEqual(["after_teaching"]);
  });
});

type Item = {
  skillId: string;
  category: string;
  generatorKey: string;
  laterRecheck?: boolean;
  followUp?: boolean;
};
const itemsOf = async (id: string) =>
  (
    (await db.practiceSession.findUniqueOrThrow({ where: { id } })).plan as unknown as {
      items: Item[];
    }
  ).items;
/** Answers a sitting to its end. */
async function play(f: Family, sessionId: string, when: Date, right: (i: Item) => boolean) {
  for (let index = 0; ; index++) {
    const item = (await itemsOf(sessionId))[index];
    if (!item) return;
    const answer = await scriptedDxAnswer(db, sessionId, index, right(item) ? "right" : "wrong");
    const now = new Date(+when + index * 60_000);
    const r = await submitDx(db, f.childId, { sessionId, index, answer }, { ...drafts, now });
    if (!r.ok) throw new Error(r.reason);
  }
}
const started = (r: Awaited<ReturnType<typeof startCheckup>>) => {
  if (!r.ok) throw new Error(r.reason);
  return r.sessionId;
};
const opts = (now: Date, seed: number) => ({ ...drafts, now, rng: seededRng(seed) });

describe("both checks", () => {
  // A story among the questions kept for checks too, as in the larger set that is being written.
  let story = "";
  beforeAll(async () => {
    const { objectiveId, params, generatorKey } = await db.diagnosticItem.findFirstOrThrow({
      where: { skillId, category: "conceptual", use: "recheck" },
    });
    const item = { skillId, objectiveId, params: params!, generatorKey };
    ({ id: story } = await db.diagnosticItem.create({
      data: { ...item, category: "application", use: "recheck" },
    }));
  });
  afterAll(() => db.diagnosticItem.delete({ where: { id: story } }));

  it.each(["en", "af"] as const)(
    "hold no story; the child who compares well passes, the other slips later (%s)",
    async (language) => {
      for (const [compares, word] of [
        [true, "learnt"],
        [false, "still_developing"],
      ] as const) {
        const f = await family();
        await db.learnerProfile.update({ where: { id: f.childId }, data: { language } });
        f.learner.language = language;
        await week(f, [4, 4, 0]);
        const check = started(
          await startSkillSession(db, f.learner, skillId, "retest", opts(at(2), made)),
        );
        const asked = await itemsOf(check);
        expect(asked).toHaveLength(5);
        expect(asked.map((i) => i.category)).not.toContain("application");
        await play(f, check, at(2), () => true);
        expect((await wordOf(f, at(1))).loop.phase).toBe("learnt");

        const week2 = new Date(Date.now() + 5 * DAY);
        const next = started(await startCheckup(db, f.learner, topicId, opts(week2, made)));
        const later = (await itemsOf(next)).filter((i) => i.laterRecheck);
        expect(later).toHaveLength(3);
        expect(later.map((i) => i.category)).not.toContain("application");
        await play(f, next, week2, (i) => i.category !== "application" && compares);
        const s = await wordOf(f, new Date(+week2 + DAY));
        expect(s.laterRecheck?.answered).toBe(3);
        expect(s.word).toBe(word);
        // "Goes well, but harder in a story" is not said beside "it slipped".
        const { wordProblems } = await reportOf(f, new Date(+week2 + DAY));
        expect(wordProblems.apart ?? []).toEqual(compares ? [SKILL] : []);
      }
    },
    120_000,
  );

  it("never hold a story, however the questions fall; ordinary work still does", async () => {
    const f = await family();
    const own = new Set<string>();
    for (let seed = 1; seed <= 25; seed++) {
      const ids = [];
      for (const kind of ["retest", "independent"] as const)
        ids.push(started(await startSkillSession(db, f.learner, skillId, kind, opts(at(1), seed))));
      const [check, practice] = await Promise.all(ids.map(itemsOf));
      expect(check.map((i) => i.category)).not.toContain("application");
      practice.forEach((i) => own.add(i.category));
      await db.practiceSession.deleteMany({ where: { id: { in: ids } } });
    }
    expect(own).toContain("application");
  });

  it("a check from before that did hold a story is not passed by it", async () => {
    const kinds: Kind[] = ["conceptual", "procedural", "conceptual", "procedural", "application"];
    const check = (wrong: number) => kinds.map((kind, i) => ({ kind, right: i !== wrong }));
    for (const [wrong, phase] of [
      [0, "learning"],
      [4, "learnt"],
    ] as const) {
      const f = await family();
      await answered(f, "retest", at(8), check(wrong));
      expect((await wordOf(f)).loop.phase).toBe(phase);
      expect(await laterRecheckStatus(db, f.childId, [skillId])).toHaveLength(wrong ? 1 : 0);
    }
    // Nor is the later check finished by one: it is asked again.
    const f = await family();
    await answered(f, "retest", at(9), check(4));
    const later = (kind: Kind) => ({ kind, right: true, later: true });
    await answered(
      f,
      "checkup",
      at(1),
      (["conceptual", "procedural", "application"] as const).map(later),
    );
    expect(await laterRecheckStatus(db, f.childId, [skillId])).toMatchObject([
      { due: true, outcome: null },
    ]);
  });

  it("a later check that held a story says nothing in the history either", async () => {
    const f = await family();
    const right = (kind: Kind) => ({ kind, right: true });
    const kinds: Kind[] = ["conceptual", "procedural", "conceptual"];
    await answered(f, "retest", at(9), [...kinds, "procedural" as const, kinds[0]].map(right));
    await answered(
      f,
      "checkup",
      at(1),
      [...kinds, "application" as const].map((kind) => ({ ...right(kind), later: true })),
    );
    const { word, history } = await wordOf(f);
    expect([word, history.map((h) => h.word)]).toEqual(["strong", ["strong"]]);
  });

  it("with only stories left there is no check, and nothing is called learnt", async () => {
    const f = await family();
    const notStory = { skillId, category: { not: "application" as const } };
    await answered(f, "retest", at(8), Array(5).fill({ kind: "conceptual", right: true }));
    await db.diagnosticItem.updateMany({ where: notStory, data: { status: "retired" } });
    try {
      expect(
        await startSkillSession(db, f.learner, skillId, "retest", opts(new Date(), 1)),
      ).toEqual({ ok: false, reason: "not_available" });
      const id = started(await startCheckup(db, f.learner, topicId, opts(new Date(), 1)));
      expect((await itemsOf(id)).some((i) => i.laterRecheck)).toBe(false);
      expect((await wordOf(f)).word).not.toBe("learnt");
    } finally {
      await db.diagnosticItem.updateMany({ where: notStory, data: { status: "draft" } });
    }
  });
});

describe("the stories of a check-up wait until the skill goes well", () => {
  const plain = [
    { kind: "conceptual" as const, right: true },
    { kind: "procedural" as const, right: true },
  ];
  /** The questions a check-up opens with on the skill (not those added after a wrong answer). */
  const opening = async (id: string) =>
    (await itemsOf(id)).filter((i) => i.skillId === skillId && !i.followUp && !i.laterRecheck);
  const kindsOf = async (id: string) => (await opening(id)).map((i) => i.category);

  it.each([1, 2, 3])(
    "a child who gets it all wrong is taught after the third check-up, as before (draw %i)",
    async (seed) => {
      for (const s of ["TEACHING_ENGINE", "RETEACH_V44"]) vi.stubEnv(s, "true");
      resetConfigForTests();
      const f = await family();
      for (const [n, ago] of [5, 4, 2].entries()) {
        const card = async () =>
          (await journeyCards(db, f.learner, topicId, at(ago, 60))).find(
            (c) => c.skillId === skillId,
          )?.state;
        expect(await card()).toBeUndefined();
        const id = started(await startCheckup(db, f.learner, topicId, opts(at(ago), seed + n)));
        expect(await kindsOf(id)).toHaveLength(2);
        expect(await kindsOf(id)).not.toContain("application");
        await play(f, id, at(ago), (i) => i.skillId !== skillId);
        expect(await card()).toBe(n === 2 ? "start" : undefined);
      }
    },
    120_000,
  );

  it("then they do come, and what they show is still told", async () => {
    const f = await family();
    for (const ago of [12, 11, 10]) await answered(f, "checkup", at(ago), [...plain, ...plain]);
    expect((await wordOf(f)).word).toBe("strong");
    expect((await reportOf(f)).wordProblems.notYet).toEqual([SKILL]);
    for (const ago of [6, 5, 4, 3]) {
      const id = started(await startCheckup(db, f.learner, topicId, opts(at(ago), ago)));
      expect(await kindsOf(id)).toContain("application");
      await play(f, id, at(ago), (i) => i.category !== "application");
    }
    expect((await reportOf(f)).wordProblems.apart).toEqual([SKILL]);
  }, 120_000);

  it("they wait again after a slip, so that the skill is asked about first", async () => {
    const f = await family();
    for (const ago of [12, 11, 10]) await answered(f, "checkup", at(ago), [...plain, ...plain]);
    const stories = [];
    for (const ago of [4, 3]) {
      const id = started(await startCheckup(db, f.learner, topicId, opts(at(ago), ago)));
      stories.push((await kindsOf(id)).filter((k) => k === "application").length);
      await play(f, id, at(ago), (i) => i.skillId !== skillId);
    }
    expect(stories).toEqual([1, 0]);
  }, 120_000);

  it("a skill that is not on the list is asked exactly as before", async () => {
    const other = await skillRow(db, "FR6-ADDSUB");
    const list = READ_APART as string[];
    const planned = async (topic: string, seed: number, nothingApart: boolean) => {
      const f = await family();
      const kept = nothingApart ? list.splice(0) : [];
      try {
        const id = started(await startCheckup(db, f.learner, topic, opts(at(1), seed)));
        return await itemsOf(id);
      } finally {
        list.push(...kept);
      }
    };
    const kinds = new Set<string>();
    let differs = false;
    for (let seed = 1; seed <= 8; seed++) {
      const now = await planned(other.topicId, seed, false);
      expect(now).toEqual(await planned(other.topicId, seed, true));
      for (const i of now) kinds.add(i.category);
      const [a, b] = [await planned(topicId, seed, false), await planned(topicId, seed, true)];
      differs ||= JSON.stringify(a) !== JSON.stringify(b);
    }
    expect(kinds).toContain("application");
    // The comparison can see a difference: on the list, there is one.
    expect(differs).toBe(true);
  }, 120_000);

  it("the place of a waiting story never goes to a question that only reads a number", async () => {
    const list = READ_APART as string[];
    const openingOf = async (seed: number, nothingApart: boolean) => {
      const f = await family();
      const kept = nothingApart ? list.splice(0) : [];
      try {
        return await opening(
          started(await startCheckup(db, f.learner, topicId, opts(at(1), seed))),
        );
      } finally {
        list.push(...kept);
      }
    };
    const given = [];
    for (let seed = 1; seed <= 16; seed++) {
      const [before, now] = [await openingOf(seed, true), await openingOf(seed, false)];
      for (const [i, item] of before.entries())
        if (item.category === "application") given.push(now[i].generatorKey);
        else expect(now[i].generatorKey).toBe(item.generatorKey);
    }
    expect(given.length).toBeGreaterThan(4);
    expect(given.filter((k) => ONLY_READS.includes(k) || k.includes("story"))).toEqual([]);
  }, 120_000);

  it("another skill in the same topic, not on the list, keeps its stories", async () => {
    const own = await db.diagnosticItem.findMany({ where: { skillId } });
    const from = await db.diagnosticSkill.findUniqueOrThrow({ where: { id: skillId } });
    const other = await db.diagnosticSkill.create({
      data: { ...from, id: undefined, code: "MADE-UP" },
    });
    try {
      await db.diagnosticItem.createMany({
        data: own.map((i) => ({
          ...i,
          id: undefined,
          params: i.params ?? {},
          skillId: other.id,
        })),
      });
      const stories = { [SKILL]: 0, "MADE-UP": 0 };
      for (let seed = 1; seed <= 12; seed++) {
        const f = await family();
        const id = started(await startCheckup(db, f.learner, topicId, opts(at(1), seed)));
        for (const i of await itemsOf(id))
          if (i.category === "application") stories[i.skillId === skillId ? SKILL : "MADE-UP"]++;
      }
      expect(stories[SKILL]).toBe(0);
      expect(stories["MADE-UP"]).toBeGreaterThan(0);
    } finally {
      await db.attempt.deleteMany({ where: { skillId: other.id } });
      await db.diagnosticItem.deleteMany({ where: { skillId: other.id } });
      await db.diagnosticSkill.delete({ where: { id: other.id } });
    }
  }, 120_000);

  it.each([0, 1])("no dead end with only %i other question left", async (left) => {
    const others = await db.diagnosticItem.findMany({
      where: { skillId, category: { not: "application" }, use: "practice" },
      orderBy: { id: "asc" },
    });
    const gone = { id: { in: others.slice(left).map((i) => i.id) } };
    await db.diagnosticItem.updateMany({ where: gone, data: { status: "retired" } });
    try {
      const f = await family();
      const id = started(await startCheckup(db, f.learner, topicId, opts(at(1), 1)));
      const kinds = await kindsOf(id);
      expect(kinds).toContain("application");
      expect(kinds.filter((k) => k !== "application")).toHaveLength(left);
      await play(f, id, at(1), () => false);
      const { completedAt } = await db.practiceSession.findUniqueOrThrow({ where: { id } });
      expect(completedAt).not.toBeNull();
    } finally {
      await db.diagnosticItem.updateMany({ where: gone, data: { status: "draft" } });
    }
  });
});
