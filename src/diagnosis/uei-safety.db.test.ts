/**
 * S3 and S4 (docs/specs/uei2-uei3-specification.md, section 2), reached through the real check-up
 * functions with the real Grade 6 fractions content: check-ups, the plan's own steps, answers and
 * the help after a wrong one.
 *  - S3: the later check (about a week after a skill is learnt) must end in an answer.
 *  - S4: the report and the journey check must say the same about an earlier gap.
 * Made-up children only; nothing here says that children learn.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { messagesFor } from "@/i18n";
import { questionKey } from "@/learning/fractions-brain";
import { seededRng } from "@/practice/numbers";
import { takeOut } from "@/practice/open-work";
import {
  askNow,
  completeLesson,
  laterRecheckStatus,
  openLesson,
  scriptedDxAnswer,
  scriptedDxHelp,
  startCheckup,
  startSkillSession,
  submitDx,
  submitDxHelp,
} from "./checkup";
import { startCheckupToday } from "./checkup-today";
import { startOpenStep } from "./held-steps";
import type { EvidenceAttempt } from "./evidence";
import type { DxQuestion } from "./generators";
import { generateAny } from "./registry";
import { checkupSkillGap, earlierGap, topicDiagnosis } from "./report";

const db = testDb();
const DRAFTS = { allowDraftContent: true };
const en = messagesFor("en");
const DAY = 86_400_000;
const LONG = 120_000;
/** A Monday afternoon in South Africa. */
const T0 = new Date("2026-11-02T13:00:00Z").getTime();
const day = (n: number, minutes = 0) => new Date(T0 + n * DAY + minutes * 60_000);
const at = (d: Date) => ({ ...DRAFTS, now: d, rng: seededRng((d.getTime() / 60_000) % 997) });

let topicId = "";
let skillIds: Record<string, string> = {};
beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
  topicId = (await db.topic.findFirstOrThrow({ where: { code: "G6-T2-05" } })).id;
  const skills = await db.diagnosticSkill.findMany({ where: { topicId } });
  skillIds = Object.fromEntries(skills.map((s) => [s.code, s.id]));
}, 600_000);
beforeEach(() => db.learnerProfile.deleteMany());
afterAll(() => db.$disconnect());

async function makeChild(nickname = "Thabo") {
  const c = await db.learnerProfile.create({
    data: { nickname, gradeNumber: 6, avatarKey: "rhino", pinHash: "x" },
  });
  return { id: c.id, gradeNumber: 6, language: "en", homeLanguage: "en", artForms: [] };
}
type Child = Awaited<ReturnType<typeof makeChild>>;
type Item = { skillId: string; skillCode: string; laterRecheck?: boolean };
const itemsOf = async (id: string) =>
  ((await db.practiceSession.findUniqueOrThrow({ where: { id } })).plan as { items: Item[] }).items;

/** Play a whole session as on the screen: after a wrong answer in practice comes the help. */
async function play(
  child: Child,
  id: string,
  from: Date,
  right: (it: Item, i: number) => boolean,
  [first, end] = [0, Infinity],
) {
  let minute = 0;
  const now = () => at(new Date(from.getTime() + ++minute * 30_000));
  for (let index = first; index < Math.min(end, (await itemsOf(id)).length); index++) {
    const how = right((await itemsOf(id))[index], index) ? "right" : "wrong";
    const answer = await scriptedDxAnswer(db, id, index, how);
    const r = await submitDx(db, child.id, { sessionId: id, index, answer }, now());
    expect(r.ok, JSON.stringify(r)).toBe(true);
    for (let help; (help = await scriptedDxHelp(db, id, true));) {
      const h = await submitDxHelp(db, child.id, { sessionId: id, ...help }, now());
      expect(h.ok, JSON.stringify(h)).toBe(true);
    }
  }
}
const started = (r: object) => {
  expect(r).toMatchObject({ ok: true });
  return (r as { sessionId: string }).sessionId;
};
async function checkup(child: Child, when: Date, right: (it: Item, i: number) => boolean) {
  const id = started(await startCheckupToday(db, child, topicId, at(when)));
  await play(child, id, when, right);
  return id;
}
const report = async (child: Child, when: Date) =>
  (await topicDiagnosis(db, child, topicId, at(when)))!;
const inReport = async (child: Child, when: Date, code: string) =>
  (await report(child, when)).skills.find((s) => s.code === code)!;

/**
 * The plan's own steps for `code` on day n, each opened as the topic page opens it (startOpenStep).
 * Then "show what you learnt" the next day, with everything right or wrong; null: stop before
 * "practise on my own".
 */
async function steps(child: Child, n: number, code: string, retest: "right" | "wrong" | null) {
  for (let i = 0; i < 5; i++) {
    const plan = (await report(child, day(n, 20 * i))).plans.find((p) => p.code === code)!;
    const next = plan.steps.find((s) => s.status === "next");
    if (!next || (next.kind === "independent" && retest === null)) break;
    const when = day(n, 20 * i + 1);
    const r = await startOpenStep(db, child, topicId, skillIds[code], next.kind, at(when));
    if (next.kind === "lesson") {
      expect(r).toMatchObject({ ok: true, kind: "lesson" });
      const { explanation } = plan;
      await completeLesson(db, child, skillIds[code], { ...at(when), explanation });
    } else await play(child, started(r), when, () => true);
  }
  if (retest === null) return;
  const r = await startOpenStep(db, child, topicId, skillIds[code], "retest", at(day(n + 1)));
  await play(child, started(r), day(n + 1), () => retest === "right");
}

const EQUIV = "FR6-EQUIV";
const ADDSUB = "FR6-ADDSUB";
/** Equal fractions and adding were hard; equal fractions were then learnt on day 5. */
async function learntEquiv() {
  const child = await makeChild();
  for (const n of [0, 1, 2, 3])
    await checkup(child, day(n), (it) => it.skillCode !== EQUIV && it.skillCode !== ADDSUB);
  await steps(child, 4, EQUIV, "right");
  expect((await inReport(child, day(5, 60), EQUIV)).loop).toMatchObject({ phase: "learnt" });
  return child;
}

const laterIn = async (id: string) => (await itemsOf(id)).filter((i) => i.laterRecheck).length;
/** On day 12 the later check rides along with "practise on my own" of adding. */
async function laterCheckInPractice(child: Child, right: (k: number) => boolean) {
  await steps(child, 12, ADDSUB, null);
  const when = day(12, 100);
  const open = await startOpenStep(db, child, topicId, skillIds[ADDSUB], "independent", at(when));
  const id = started(open);
  expect(await laterIn(id)).toBe(3);
  let k = 0;
  await play(child, id, when, (it) => !it.laterRecheck || right(k++));
}
/** A check-up on each of the next two weeks' days: how many of them asked the later check. */
async function twoWeeksOfCheckups(child: Child, right: (it: Item) => boolean) {
  let asked = 0;
  for (let n = 13; n < 27; n++)
    if ((await laterIn(await checkup(child, day(n), right))) > 0) asked++;
  return asked;
}

describe("S3: the later check ends in an answer", () => {
  it(
    "control: not asked too early; asked when due; three answers alone settle it, once",
    async () => {
      const child = await learntEquiv();
      expect(await laterIn(await checkup(child, day(8), () => true))).toBe(0);
      expect(await laterIn(await checkup(child, day(12), () => true))).toBe(3);
      expect((await inReport(child, day(12, 60), EQUIV)).laterRecheck).toMatchObject({
        answered: 3,
        right: 3,
        outcome: "learnt",
      });
      expect(await twoWeeksOfCheckups(child, () => true)).toBe(0);
    },
    LONG,
  );

  // GAP S3: after the first wrong answer the child is helped, so the next two are not the child's
  // own work. The report counts one of three and waits; the scheduler (checkup.ts
  // laterRecheckStatus, called without the own work) counts three and never asks again.
  it(
    "one wrong, then help, then two right: it is asked again, and settled",
    async () => {
      const child = await learntEquiv();
      await laterCheckInPractice(child, (k) => k > 0);
      expect((await inReport(child, day(12, 200), EQUIV)).laterRecheck).toMatchObject({
        answered: 1,
        outcome: null,
      });
      const asked = await twoWeeksOfCheckups(child, () => true);
      const { laterRecheck } = await inReport(child, day(27), EQUIV);
      expect({ askedAgain: asked > 0, outcome: laterRecheck!.outcome }).toEqual({
        askedAgain: true,
        outcome: "learnt",
      });
    },
    LONG,
  );

  // Help teaches: the wait of RULES.retention.earliestDays starts again, as for "Remembers it" in the
  // Brain. Three right on the day after the help show what was just explained, not memory.
  it(
    "after help it is asked again only when the wait is over, and never on the same day",
    async () => {
      const child = await learntEquiv();
      await laterCheckInPractice(child, () => false);
      const asked: number[] = [];
      for (const n of [12, 13, 14, 15, 16, 17]) {
        const id = await checkup(child, day(n, 240), () => true);
        if ((await laterIn(id)) > 0) asked.push(n);
      }
      expect(asked).toEqual([]);
      const waiting = (await inReport(child, day(17, 300), EQUIV)).laterRecheck;
      expect(waiting).toMatchObject({ due: false, outcome: null });
      expect(await laterIn(await checkup(child, day(18), () => true))).toBe(3);
      expect((await inReport(child, day(18, 60), EQUIV)).laterRecheck).toMatchObject({
        right: 3,
        outcome: "learnt",
      });
    },
    LONG,
  );

  /** What can teach a skill between "show what you learnt" and the later check, on day 10. */
  const TEACHING: [string, (child: Child) => Promise<unknown>][] = [
    ["a lesson opened", (c) => openLesson(db, c, skillIds[EQUIV], at(day(10)))],
    [
      "practice with hints",
      async (c) => {
        const r = await startSkillSession(db, c, skillIds[EQUIV], "guided", at(day(10)));
        await play(c, started(r), day(10), () => true);
      },
    ],
    [
      "help after one wrong answer",
      async (c) => {
        const r = await startSkillSession(db, c, skillIds[EQUIV], "independent", at(day(10)));
        await play(c, started(r), day(10), (_, i) => i > 0);
      },
    ],
    [
      "a journey sitting with a worked example",
      (c) =>
        db.practiceSession.create({
          data: {
            ...{ learnerProfileId: c.id, topicId, skillId: skillIds[EQUIV], kind: "journey" },
            ...{ startedAt: day(10), completedAt: day(10, 9), plan: { example: {} } },
          },
        }),
    ],
  ];
  for (const [what, teach] of TEACHING)
    it(
      `${what} starts the wait again`,
      async () => {
        const child = await learntEquiv();
        await teach(child);
        const dueOn = async (n: number) =>
          (await laterRecheckStatus(db, child.id, [skillIds[EQUIV]], day(n)))[0].due;
        expect([await dueOn(15), await dueOn(16)]).toEqual([false, true]);
      },
      LONG,
    );

  it(
    "a finished one with fewer than three answers is no result: it is asked again",
    async () => {
      const child = await learntEquiv();
      const id = started(await startCheckupToday(db, child, topicId, at(day(12))));
      const list = await itemsOf(id);
      const [mine, rest] = [
        list.filter((i) => i.laterRecheck),
        list.filter((i) => !i.laterRecheck),
      ];
      const reorder = async (items: Item[]) => {
        const { plan } = await db.practiceSession.findUniqueOrThrow({ where: { id } });
        const data = { plan: { ...(plan as object), items } as never };
        await db.practiceSession.update({ where: { id }, data });
      };
      const due = async () =>
        (await laterRecheckStatus(db, child.id, [skillIds[EQUIV]], day(13)))[0].due;
      await reorder([mine[0], rest[0], ...mine.slice(1)]);
      for (const index of [0, 1]) {
        const answer = await scriptedDxAnswer(db, id, index, "right");
        await submitDx(db, child.id, { sessionId: id, index, answer }, at(day(12, index + 1)));
      }
      // Still going on: its other questions wait there.
      expect(await due()).toBe(false);
      await takeOut(db, child.id, "session", id, (i) => i.skillId === skillIds[EQUIV], day(12, 5));
      expect(await due()).toBe(true);
      expect(await laterIn(await checkup(child, day(13), () => true))).toBe(3);
      expect((await inReport(child, day(13, 60), EQUIV)).laterRecheck!.outcome).toBe("learnt");
    },
    LONG,
  );

  it("one that keeps coming back never holds up another skill's", () => {
    const x = (skillId: string, learnt: number, asked: number | null, due = true) => ({
      ...{ skillId, due, learntAt: day(learnt), lastAskedAt: asked === null ? null : day(asked) },
      ...{ answered: 0, right: 0, lastAnsweredAt: null, outcome: null },
    });
    const all = [x("b", 2, null), x("again", 0, 10), x("a", 1, null), x("today", 0, 12)];
    const order = askNow([...all, x("settled", 0, 9, false)], day(12, 60)).map((r) => r.skillId);
    expect(order).toEqual(["a", "b", "again"]);
  });

  /**
   * On day 12 the child starts adding alone, with the later check in it, answers until `answers` of
   * its three are done and leaves. Then a check-up a day, until the later check is asked or day 20. `wrong`: what goes wrong in those.
   */
  async function leftHalfway(
    answers: number,
    right: boolean,
    wrong: (it: Partial<Item>) => boolean = () => false,
  ) {
    const child = await learntEquiv();
    await steps(child, 12, ADDSUB, null);
    const when = day(12, 100);
    const id = started(
      await startOpenStep(db, child, topicId, skillIds[ADDSUB], "independent", at(when)),
    );
    const items = await itemsOf(id);
    const places = items.flatMap((i, n) => (i.laterRecheck ? [n] : []));
    expect(places).toHaveLength(3);
    const stop = answers ? places[answers - 1] + 1 : places[0];
    await play(child, id, when, (it) => !it.laterRecheck || right, [0, stop]);
    for (let n = 13; n <= 20; n++) {
      const offered = (await report(child, day(n))).plans.some(
        (p) => p.code === ADDSUB && p.steps.some((s) => s.kind === "independent"),
      );
      const asked = await checkup(child, day(n), (it) => !wrong(it));
      if (n < 20 && (await laterIn(asked)) === 0) continue;
      expect(offered).toBe(wrong({ skillCode: ADDSUB }));
      return { child, id, stop, asked, n };
    }
    throw new Error("unreachable");
  }
  const questions = async (id: string) => {
    type Made = { generatorKey: string; q: DxQuestion; laterRecheck?: boolean };
    return ((await itemsOf(id)) as unknown as Made[])
      .filter((i) => i.laterRecheck)
      .map(({ generatorKey, q }) =>
        questionKey({
          ...{ generatorKey, prompt: q.prompt, correctAnswer: q.answer },
          choices: q.type === "multiple_choice" ? q.choices : null,
        }),
      );
  };

  it(
    "a practice left halfway and not offered any more does not hold it; what it holds stays seen",
    async () => {
      const { child, id, stop, asked, n } = await leftHalfway(1, false);
      const [old, fresh] = [await questions(id), await questions(asked)];
      expect(fresh).toHaveLength(3);
      expect(fresh.filter((q) => old.includes(q))).toEqual([]);
      const before = (await inReport(child, day(n, 60), EQUIV)).laterRecheck;
      expect(before).toMatchObject({ right: 3, outcome: "learnt" });
      // Back to the old one: it is finished, and nothing is judged again.
      await play(child, id, day(n + 1), () => false, [stop, Infinity]);
      expect((await inReport(child, day(n + 1, 60), EQUIV)).laterRecheck).toMatchObject({
        answered: 3,
        right: 3,
        outcome: "learnt",
      });
    },
    LONG,
  );

  it(
    "a practice left halfway that is still offered holds it",
    async () => {
      const { child, id, asked } = await leftHalfway(1, false, (it) => it.skillCode === ADDSUB);
      expect(await laterIn(asked)).toBe(0);
      const again = at(day(20, 90));
      expect(
        started(await startOpenStep(db, child, topicId, skillIds[ADDSUB], "independent", again)),
      ).toBe(id);
    },
    LONG,
  );

  it(
    "two right and then left: asked elsewhere, and that answer stands when the child comes back",
    async () => {
      const { child, id, stop, asked, n } = await leftHalfway(2, true);
      expect(await laterIn(asked)).toBe(3);
      const settled = await inReport(child, day(n, 60), EQUIV);
      expect(settled.laterRecheck).toMatchObject({ answered: 3, right: 3, outcome: "learnt" });
      await play(child, id, day(n + 1), (it) => it.skillCode !== EQUIV, [stop, Infinity]);
      const after = await inReport(child, day(n + 1, 60), EQUIV);
      expect(after.laterRecheck).toEqual({
        ...settled.laterRecheck,
        lastAskedAt: after.laterRecheck!.lastAskedAt,
      });
    },
    LONG,
  );

  it(
    "the story over time keeps that answer too: forgotten stays forgotten",
    async () => {
      const { child, id, stop, n } = await leftHalfway(2, true, (it) => !!it.laterRecheck);
      // Right ever since: only the later check keeps it from "learnt".
      for (let d = 1; d <= 8; d++) await checkup(child, day(n + d), () => true);
      const settled = await inReport(child, day(n + 8, 60), EQUIV);
      expect(settled.laterRecheck).toMatchObject({ right: 0, outcome: "fell_back" });
      expect(settled.evidence.state).toBe("strong");
      await play(child, id, day(n + 9), () => true, [stop, Infinity]);
      const after = await inReport(child, day(n + 9, 60), EQUIV);
      expect(after.laterRecheck).toMatchObject({ right: 0, outcome: "fell_back" });
      expect([after.word, after.history.at(-1)!.word]).toEqual([settled.word, settled.word]);
    },
    LONG,
  );

  /** The child forgot on day n, and learnt equal fractions again: shown alone on the day returned. */
  async function learntAgain(child: Child, n: number) {
    await steps(child, n + 1, EQUIV, "right");
    expect((await inReport(child, day(n + 2, 60), EQUIV)).loop).toMatchObject({ phase: "learnt" });
    return n + 2;
  }
  const notJudged = { due: false, outcome: null };

  it(
    "an old practice finished the day after it was learnt again is not judged; the first day allowed is",
    async () => {
      const { child, id, stop, n } = await leftHalfway(0, true, (it) => !!it.laterRecheck);
      expect((await inReport(child, day(n, 60), EQUIV)).laterRecheck!.outcome).toBe("fell_back");
      const pass = await learntAgain(child, n);
      await play(child, id, day(pass + 1), () => true, [stop, Infinity]);
      const early = await inReport(child, day(pass + 1, 60), EQUIV);
      expect(early.laterRecheck).toMatchObject(notJudged);
      expect(early.history.map((h) => h.word)).not.toContain("learnt");
      expect(await laterIn(await checkup(child, day(pass + 5), () => true))).toBe(0);
      expect(await laterIn(await checkup(child, day(pass + 6), () => true))).toBe(3);
      const { laterRecheck } = await inReport(child, day(pass + 6, 60), EQUIV);
      expect(laterRecheck).toMatchObject({ answered: 3, right: 3, outcome: "learnt" });
    },
    LONG,
  );

  for (const answered of [0, 1])
    it(
      `a check-up left after ${answered} of the three, then a lesson, then the rest: not judged`,
      async () => {
        const child = await learntEquiv();
        const id = started(await startCheckupToday(db, child, topicId, at(day(12))));
        const places = (await itemsOf(id)).flatMap((i, n) => (i.laterRecheck ? [n] : []));
        await play(child, id, day(12), () => true, [0, places[answered]]);
        expect(await openLesson(db, child, skillIds[EQUIV], at(day(12, 60)))).toBe(true);
        await play(child, id, day(13), () => true, [places[answered], Infinity]);
        const early = await inReport(child, day(13, 60), EQUIV);
        expect(early.laterRecheck).toMatchObject(notJudged);
        expect(early.history.map((h) => h.word)).not.toContain("learnt");
        expect(await laterIn(await checkup(child, day(17), () => true))).toBe(0);
        expect(await laterIn(await checkup(child, day(18), () => true))).toBe(3);
        expect((await inReport(child, day(18, 60), EQUIV)).laterRecheck!.outcome).toBe("learnt");
      },
      LONG,
    );

  it(
    "one begun before it was learnt again and finished after does not hide the real one",
    async () => {
      const { child, id, stop, n } = await leftHalfway(2, true, (it) => !!it.laterRecheck);
      const pass = await learntAgain(child, n);
      await play(child, id, day(pass + 1), () => true, [stop, Infinity]);
      for (let d = 2; d < 6; d++) await checkup(child, day(pass + d), () => true);
      expect(await laterIn(await checkup(child, day(pass + 6), () => true))).toBe(3);
      const s = await inReport(child, day(pass + 6, 60), EQUIV);
      expect([s.laterRecheck!.outcome, s.word, s.history.at(-1)!.word]).toEqual([
        "learnt",
        "learnt",
        "learnt",
      ]);
    },
    LONG,
  );

  // GAP S3, where it hurts: this child forgot. "Fell back" is never reached, so the skill stays
  // "learnt" in the plan and is never taught again, while every check-up shows it is hard.
  it(
    "all three wrong, with help: the child who forgot is taught again",
    async () => {
      const child = await learntEquiv();
      await laterCheckInPractice(child, () => false);
      const asked = await twoWeeksOfCheckups(child, (it) => it.skillCode !== EQUIV);
      const d = await report(child, day(27));
      const s = d.skills.find((x) => x.code === EQUIV)!;
      expect({
        needsHelp: s.evidence.state === "needs_help",
        askedAgain: asked > 0,
        outcome: s.laterRecheck!.outcome,
        planned: d.plans.some((p) => p.code === EQUIV),
      }).toEqual({ needsHelp: true, askedAgain: true, outcome: "fell_back", planned: true });
    },
    LONG,
  );

  // GAP S3: a lesson looked at again on the day of the check made none of the three the child's own.
  // The report then said "due" for ever and no check-up asked. Teaching now starts the wait again, so
  // it is not wasted on that day, and it does come.
  it(
    "the lesson was opened again on the day it was due: asked when the wait is over",
    async () => {
      const child = await learntEquiv();
      expect(await openLesson(db, child, skillIds[EQUIV], at(day(12)))).toBe(true);
      expect(await laterIn(await checkup(child, day(12, 30), () => true))).toBe(0);
      const after = (await inReport(child, day(12, 90), EQUIV)).laterRecheck;
      expect(after).toMatchObject({ answered: 0, due: false, outcome: null });
      expect(await laterIn(await checkup(child, day(17), () => true))).toBe(0);
      expect(await laterIn(await checkup(child, day(18), () => true))).toBe(3);
      expect((await inReport(child, day(18, 60), EQUIV)).laterRecheck!.outcome).toBe("learnt");
    },
    LONG,
  );
});

describe("S3: a later check asks only questions that are new to the child", () => {
  const SMALL = "ADD1-TO5";
  /** Grade 1, adding to 5: the smallest pool (48 questions), learnt on day 0. `seen`: met before. */
  async function small(seen: (key: string, all: number) => boolean) {
    const skill = await db.diagnosticSkill.findFirstOrThrow({
      where: { code: SMALL },
      include: { items: { where: { use: "recheck" }, orderBy: { generatorKey: "asc" } } },
    });
    const c = await db.learnerProfile.create({
      data: { nickname: "Ana", gradeNumber: 1, avatarKey: "rhino", pinHash: "x" },
    });
    const child = { id: c.id, gradeNumber: 1, language: "en", homeLanguage: "en", artForms: [] };
    const mine = { learnerProfileId: c.id, topicId: skill.topicId };
    const old = await db.practiceSession.create({
      data: { ...mine, kind: "checkup", startedAt: day(-9), completedAt: day(-9), plan: {} },
    });
    const met = new Map<string, { item: (typeof skill.items)[number]; shown: object }>();
    const rng = seededRng(11);
    for (const item of skill.items)
      for (let i = 0; i < 1500; i++) {
        const shown = shownOf(item.generatorKey, generateAny(item.generatorKey, {}, rng, en));
        met.set(questionKey(shown), { item, shown });
      }
    expect(met.size).toBe(48);
    const keys = [...met.keys()];
    const before = keys.filter((_, i) => seen(keys[i], i));
    await db.attempt.createMany({
      data: before.map((k, questionIndex) => {
        const { item, shown } = met.get(k)!;
        return {
          ...{ learnerProfileId: c.id, practiceSessionId: old.id, questionIndex, shown },
          ...{ skillId: skill.id, diagnosticItemId: item.id, objectiveId: item.objectiveId },
          ...{ category: item.category, answerGiven: "1", isCorrect: true, answeredAt: day(-9) },
        };
      }),
    });
    await db.practiceSession.create({
      data: {
        ...{ ...mine, skillId: skill.id, kind: "retest", plan: {}, questionCount: 5 },
        ...{ correctCount: 5, startedAt: day(0), completedAt: day(0, 5) },
      },
    });
    return { child, skill, before: new Set(before) };
  }
  const shownOf = (generatorKey: string, q: DxQuestion) => ({
    ...{ generatorKey, prompt: q.prompt, correctAnswer: q.answer },
    choices: q.type === "multiple_choice" ? q.choices : null,
  });
  type Drawn = Item & { generatorKey: string; q: DxQuestion };
  const later = async (x: Awaited<ReturnType<typeof small>>, when: Date, seed: number) => {
    const opts = { ...DRAFTS, now: when, rng: seededRng(seed) };
    const id = started(await startCheckup(db, x.child, x.skill.topicId, opts));
    const drawn = ((await itemsOf(id)) as Drawn[]).filter((i) => i.laterRecheck);
    return { id, keys: drawn.map((i) => questionKey(shownOf(i.generatorKey, i.q))) };
  };

  it(
    "half of them met before: three new ones, all different, and one sitting settles it",
    async () => {
      const x = await small((_, i) => i % 2 === 0);
      for (let seed = 1; seed <= 12; seed++) {
        const { id, keys } = await later(x, day(7), seed);
        expect(new Set(keys).size).toBe(3);
        expect(keys.filter((k) => x.before.has(k))).toEqual([]);
        if (seed < 12) await db.practiceSession.delete({ where: { id } });
        else await play(x.child, id, day(7), () => true);
      }
      const [r] = await laterRecheckStatus(db, x.child.id, [x.skill.id], day(7, 60));
      expect(r).toMatchObject({ answered: 3, outcome: "learnt" });
    },
    LONG,
  );

  it(
    "too few new ones left: none is asked, and it is never called learnt",
    async () => {
      const x = await small((_, i) => i > 1);
      for (const n of [7, 8, 20]) {
        const { id, keys } = await later(x, day(n), n);
        expect(keys).toEqual([]);
        await play(x.child, id, day(n), () => true);
      }
      const d = (await topicDiagnosis(db, x.child, x.skill.topicId, at(day(20, 60))))!;
      const s = d.skills.find((k) => k.code === SMALL)!;
      expect(s.laterRecheck).toMatchObject({ answered: 0, outcome: null });
      expect(s.word).not.toBe("learnt");
    },
    LONG,
  );
});

/** Adding fractions is hard. Of its two Grade 5 skills, only `weak` is hard too. */
async function addingIsHard(days: number, weak: readonly string[]) {
  const child = await makeChild();
  for (let n = 0; n < days; n++)
    await checkup(child, day(n), (it) => it.skillCode !== ADDSUB && !weak.includes(it.skillCode));
  const when = day(days - 1, 60);
  const d = await report(child, when);
  const s = d.skills.find((x) => x.code === ADDSUB)!;
  expect(s.evidence.state).toBe("needs_help");
  const journey = await checkupSkillGap(db, child.id, topicId, ADDSUB);
  const warmUp = d.plans
    .find((p) => p.code === ADDSUB)!
    .earlierSkillIds.map((id) => d.skills.find((x) => x.id === id)!.code);
  return { child, d, earlier: s.earlier!, journey, warmUp };
}
const [PLUS5, EQUIV5] = ["FR5-ADDSUB", "FR5-EQUIV"];
const nameOf = (x: Awaited<ReturnType<typeof addingIsHard>>, code: string) =>
  x.d.skills.find((s) => s.code === code)!.name;
const judged = (x: Awaited<ReturnType<typeof addingIsHard>>) =>
  Object.fromEntries(x.journey.earlierSkills.map((e) => [e.skill, `${e.right} of ${e.answers}`]));

describe("S4: the report and the journey check say the same about an earlier gap", () => {
  it(
    "control: both earlier skills weak, or both fine: the two agree",
    async () => {
      const weak = await addingIsHard(5, [PLUS5, EQUIV5]);
      expect([weak.earlier.verdict, weak.journey.earlier]).toEqual([
        "starts_earlier",
        "starts_earlier",
      ]);
      expect(weak.earlier.names).toEqual([nameOf(weak, EQUIV5), nameOf(weak, PLUS5)]);
      const fine = await addingIsHard(5, []);
      expect([fine.earlier.verdict, fine.journey.earlier]).toEqual([
        "earlier_fine",
        "earlier_fine",
      ]);
      expect(fine.warmUp).toEqual([]);
    },
    LONG,
  );

  // GAP S4: 6 of 6 and 0 of 6 are pooled to "half right": unknown. The parent is told nothing
  // about the earlier gap and the practice has no warm-up on it.
  it(
    "one skill 0 of 6, the other 6 of 6: the gap is not hidden",
    async () => {
      const x = await addingIsHard(8, [EQUIV5]);
      expect(judged(x)).toEqual({ [PLUS5]: "6 of 6", [EQUIV5]: "0 of 6" });
      expect(x.journey).toMatchObject({ earlier: "starts_earlier", earlierSkill: EQUIV5 });
      expect({ verdict: x.earlier.verdict, warmUp: x.warmUp }).toEqual({
        verdict: "starts_earlier",
        warmUp: [EQUIV5],
      });
    },
    LONG,
  );

  // GAP S4: the pooled verdict names every earlier skill, so the parent reads that the child
  // "also found hard" a skill with 3 of 3 right, and the child warms up on it.
  it(
    "only the weak earlier skill is named to the parent and warmed up",
    async () => {
      const x = await addingIsHard(5, [EQUIV5]);
      expect(judged(x)).toEqual({ [PLUS5]: "3 of 3", [EQUIV5]: "0 of 5" });
      expect({ names: x.earlier.names, warmUp: x.warmUp }).toEqual({
        names: [nameOf(x, EQUIV5)],
        warmUp: [EQUIV5],
      });
    },
    LONG,
  );

  // GAP S4: 0 of 2 and 1 of 1 make "3 answers" only together. Neither skill has the 3 answers the
  // rule asks for (RULES.earlier), yet the parent is told that the gap starts earlier.
  it(
    "two answers on one skill and one on another are not enough to say where a gap starts",
    async () => {
      const x = await addingIsHard(2, [PLUS5]);
      expect(judged(x)).toEqual({ [PLUS5]: "0 of 2", [EQUIV5]: "1 of 1" });
      expect(x.journey.earlier).toBe("unknown");
      expect(x.earlier.verdict).toBe("unknown");
    },
    LONG,
  );

  // GAP S4: after two rounds without progress the child "goes back a step" to the first earlier
  // skill in the list, which this child can do, and not to the weak one.
  it(
    "the step back goes to the weak earlier skill",
    async () => {
      const { child } = await addingIsHard(5, [EQUIV5]);
      await steps(child, 5, ADDSUB, "wrong");
      await steps(child, 7, ADDSUB, "wrong");
      const d = await report(child, day(8, 60));
      expect(d.skills.find((s) => s.code === ADDSUB)!.loop.phase).toBe("go_back");
      const back = d.plans.find((p) => p.stepBackFor !== null)!;
      expect(back).toMatchObject({ why: "go_back", code: EQUIV5 });
    },
    LONG,
  );

  // Both are weak, unequally: the report and the journey go to the weakest one first.
  for (const weakest of [PLUS5, EQUIV5])
    it(
      `both earlier skills weak, ${weakest} the most: both start there`,
      async () => {
        const child = await makeChild();
        let once = false;
        const right = (it: Item) => {
          if (it.skillCode === ADDSUB || it.skillCode === weakest) return false;
          if (it.skillCode !== PLUS5 && it.skillCode !== EQUIV5) return true;
          const first = !once;
          once = true;
          return first;
        };
        for (let n = 0; n < 7; n++) await checkup(child, day(n), right);
        const journey = await checkupSkillGap(db, child.id, topicId, ADDSUB);
        const verdicts = journey.earlierSkills.map((e) => e.verdict);
        expect(verdicts).toEqual(["starts_earlier", "starts_earlier"]);
        const plan = (await report(child, day(6, 60))).plans.find((p) => p.code === ADDSUB)!;
        expect([journey.earlierSkill, plan.earlierSkillIds[0]]).toEqual([
          weakest,
          skillIds[weakest],
        ]);
      },
      LONG,
    );

  it("the order of the links does not matter", () => {
    const answers = (right: number, of: number) =>
      Array.from({ length: of }, (_, i) => ({ correct: i < right }) as EvidenceAttempt);
    const [a, b] = [
      { id: "a", skill: "A", attempts: answers(1, 3) },
      { id: "b", skill: "B", attempts: answers(0, 5) },
    ];
    for (const links of [
      [a, b],
      [b, a],
    ])
      expect(earlierGap(links).weak.map((e) => e.skill)).toEqual(["B", "A"]);
  });
});
