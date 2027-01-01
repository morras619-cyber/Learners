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
import { seededRng } from "@/practice/numbers";
import {
  askNow,
  completeLesson,
  openLesson,
  scriptedDxAnswer,
  scriptedDxHelp,
  submitDx,
  submitDxHelp,
} from "./checkup";
import { startCheckupToday } from "./checkup-today";
import { startOpenStep } from "./held-steps";
import { checkupSkillGap, topicDiagnosis } from "./report";

const db = testDb();
const DRAFTS = { allowDraftContent: true };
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
async function play(child: Child, id: string, from: Date, right: (it: Item, i: number) => boolean) {
  let minute = 0;
  const now = () => at(new Date(from.getTime() + ++minute * 30_000));
  for (let index = 0; index < (await itemsOf(id)).length; index++) {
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

  it(
    "one that could not be judged is never asked again on the same day",
    async () => {
      const child = await learntEquiv();
      await laterCheckInPractice(child, () => false);
      expect(await laterIn(await checkup(child, day(12, 240), () => true))).toBe(0);
      expect(await laterIn(await checkup(child, day(13), () => true))).toBe(3);
      expect((await inReport(child, day(13, 60), EQUIV)).laterRecheck).toMatchObject({
        right: 3,
        outcome: "learnt",
      });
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

  // GAP S3: the lesson was looked at again that day, so none of the three is the child's own. The
  // report says "due" for ever; no check-up asks.
  it(
    "asked on the day the lesson was opened again: asked again on another day",
    async () => {
      const child = await learntEquiv();
      expect(await openLesson(db, child, skillIds[EQUIV], at(day(12)))).toBe(true);
      expect(await laterIn(await checkup(child, day(12, 30), () => true))).toBe(3);
      const after = (await inReport(child, day(12, 90), EQUIV)).laterRecheck;
      expect(after).toMatchObject({ answered: 0, due: true, outcome: null });
      expect(await twoWeeksOfCheckups(child, () => true)).toBeGreaterThan(0);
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
});
