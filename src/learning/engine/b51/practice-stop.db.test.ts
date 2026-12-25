/**
 * The stop after an unproductive practice (b51/practice-stop.ts), in the database, on the real
 * routes: the tutor's next step, the topic card (web and phone) and the start itself. Made-up
 * children only. The practice with nothing right is really taken (startExtraPractice, every
 * answer wrong); the later teaching sittings are constructed, because one engine sitting a day
 * would need weeks to reach each case.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { tutorNextStep } from "@/learning/tutor";
import {
  checkupAnswers,
  driveSitting,
  makeFamily,
  skillRow,
} from "@/learning/engine/__fixtures__/journeys";
import { resetConfigForTests } from "@/lib/config";
import { cardForPhone } from "@/lib/mobile-checkups";
import { ENGINE_RULES } from "../rules";
import { journeyCards, startExtraPractice, startSkillSitting } from "../sitting";
import { practiceStopped } from "./practice-stop";

const db = testDb();
const SKILL = "FR6-ADDSUB";
const MIX = "ADDS_TOPS_AND_BOTTOMS";
const NOW = new Date("2027-06-01T08:00:00Z");
const DAY = 86_400_000;
const MIN = 60_000;
const later = (days: number, minutes = 0) => new Date(NOW.getTime() + days * DAY + minutes * MIN);

function set(on: Record<string, string>) {
  for (const k of ["TEACHING_ENGINE", "ALLOW_DRAFT_CONTENT", "B51_SLICE1"]) delete process.env[k];
  Object.assign(process.env, on);
  resetConfigForTests();
}
const ON = { TEACHING_ENGINE: "true", ALLOW_DRAFT_CONTENT: "true", B51_SLICE1: "true" };

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
  set(ON);
});
afterEach(() => set({}));
afterAll(() => db.$disconnect());

type Kid = Awaited<ReturnType<typeof afterBadPractice>>;

/** A child whose teaching sitting for today is done and whose practice after it had `right`. */
async function afterBadPractice(email: string, allRight = false) {
  const f = await makeFamily(db, email, "Ana");
  await checkupAnswers(db, f.childId, SKILL, NOW, { answers: 6, right: 0, days: 3, code: MIX });
  const skill = await skillRow(db, SKILL);
  const s = await startSkillSitting(db, f.learner, skill.id, NOW);
  if (!s.ok) throw new Error("no sitting");
  const wrong = (q: { answer: string; wrong: Record<string, unknown> }) =>
    Object.keys(q.wrong)[0] ?? "0/1";
  expect(await driveSitting(db, f.learner, s.sessionId, NOW, { answer: wrong })).toBeNull();
  const p = await startExtraPractice(db, f.learner, skill.id, later(0, 20));
  if (!p.ok) throw new Error("no practice to take");
  expect(
    await driveSitting(db, f.learner, p.sessionId, later(0, 25), {
      answer: allRight ? (q) => q.answer : wrong,
    }),
  ).toBeNull();
  const done = await db.practiceSession.findUniqueOrThrow({ where: { id: p.sessionId } });
  // It happened: a finished practice, with nothing right (or everything, for the control).
  expect(done.completedAt).not.toBeNull();
  expect(done.correctCount > 0).toBe(allRight);
  const journey = await db.skillJourney.findFirstOrThrow({
    where: { learnerProfileId: f.childId },
  });
  return { ...f, skill, journey };
}

type Shape = {
  skill: string;
  right: boolean;
  purpose?: "check" | "practice" | "transfer";
  hintBefore?: boolean;
  exampleShown?: boolean;
  repeat?: boolean;
};
/** A finished teaching sitting on the main skill with these answers. */
async function teachingSitting(
  k: Kid,
  when: Date,
  answers: Shape[],
  o: { lessonToday?: boolean; completed?: boolean } = {},
) {
  const rows = [];
  for (const a of answers) {
    const s = await skillRow(db, a.skill);
    const item = await db.diagnosticItem.findFirstOrThrow({ where: { skillId: s.id } });
    rows.push({ ...a, s, item });
  }
  const session = await db.practiceSession.create({
    data: {
      learnerProfileId: k.childId,
      topicId: k.skill.topicId,
      kind: "journey",
      skillId: k.skill.id,
      startedAt: when,
      completedAt: o.completed === false ? null : new Date(when.getTime() + 5 * MIN),
      questionCount: rows.length,
      correctCount: rows.filter((r) => r.right).length,
      plan: {
        // Another journey's sitting (the engine's own journey stays where it is).
        journeyId: crypto.randomUUID(),
        language: "en",
        showsDraft: true,
        day: 0,
        shownKeys: [],
        items: [
          ...rows.map((r) => ({
            purpose: r.purpose ?? "check",
            hintBefore: !!r.hintBefore,
            exampleShown: !!r.exampleShown,
            ...(r.repeat && { repeat: true }),
          })),
          ...(o.lessonToday ? [{ purpose: "after-explain" }] : []),
        ],
      },
    },
  });
  for (const [i, r] of rows.entries())
    await db.attempt.create({
      data: {
        practiceSessionId: session.id,
        learnerProfileId: k.childId,
        objectiveId: r.item.objectiveId,
        questionIndex: i,
        shown: {},
        answerGiven: "1",
        isCorrect: r.right,
        diagnosticItemId: r.item.id,
        skillId: r.s.id,
        category: r.item.category,
        answeredAt: new Date(when.getTime() + (i + 1) * 1000),
      },
    });
}

/** Whether practice on the main skill is offered or can be started, on every route. */
async function routes(k: Kid, now: Date) {
  const step = await tutorNextStep(db, k.learner, { allowDraftContent: true, now });
  const card = (await journeyCards(db, k.learner, k.skill.topicId, now)).find(
    (c) => c.skillId === k.skill.id,
  );
  const start = await startExtraPractice(db, k.learner, k.skill.id, now);
  // Leave nothing behind: a started practice is removed again.
  if (start.ok) await db.practiceSession.delete({ where: { id: start.sessionId } });
  return {
    state: card?.state,
    tutor: step.kind === "practice" && step.skillId === k.skill.id,
    webCard: card?.state === "wait" && !card.practiceStopped,
    phoneCard: card?.state === "wait" && !cardForPhone(card, "en").stopped,
    start: start.ok,
  };
}
/** The next day, after today's own teaching sitting, so the card waits and practice could come. */
async function afterTeachingOnDay(k: Kid, day: number) {
  const s = await startSkillSitting(db, k.learner, k.skill.id, later(day));
  if (!s.ok) throw new Error("no sitting that day");
  expect(
    await driveSitting(db, k.learner, s.sessionId, later(day), {
      answer: (q) => Object.keys(q.wrong)[0] ?? "0/1",
    }),
  ).toBeNull();
  // Today's check-up is done too (still wrong), so the tutor has only practice left to offer:
  // a "no" from it below is the stop, not a check-up coming first (witnessed by the lift test).
  await checkupAnswers(db, k.childId, SKILL, later(day), {
    answers: 2,
    right: 0,
    days: 1,
    code: MIX,
  });
}
const STOPPED = { state: "wait", tutor: false, webCard: false, phoneCard: false, start: false };
const OPEN = { state: "wait", webCard: true, phoneCard: true, start: true };

describe("after a practice with nothing right, no practice on that skill on any route", () => {
  it("the same day, and the next day after teaching that went no better", async () => {
    const k = await afterBadPractice("stop@example.com");
    expect(await routes(k, later(0, 40))).toEqual(STOPPED);
    await afterTeachingOnDay(k, 1);
    expect(await routes(k, later(1, 40))).toEqual(STOPPED);
  });

  it("control: after a practice with something right there is no stop", async () => {
    const k = await afterBadPractice("fine@example.com", true);
    expect(await practiceStopped(db, k.childId, [k.skill.id], later(1))).toEqual(new Set());
    expect(await routes(k, later(0, 40))).toMatchObject(OPEN);
  });

  it.each<[string, Shape[], { lessonToday?: boolean; completed?: boolean }?]>([
    [
      "right only on an easier earlier skill",
      [
        { skill: "FR5-ADDSUB", right: true },
        { skill: SKILL, right: false },
      ],
    ],
    [
      "right only on a related skill",
      [
        { skill: "FR6-EQUIV", right: true },
        { skill: SKILL, right: false },
      ],
    ],
    ["right with a hint", [{ skill: SKILL, right: true, hintBefore: true }]],
    ["right after an example", [{ skill: SKILL, right: true, exampleShown: true }]],
    ["right in guided practice", [{ skill: SKILL, right: true, purpose: "practice" }]],
    ["right on a question asked before", [{ skill: SKILL, right: true, repeat: true }]],
    ["right straight after the lesson", [{ skill: SKILL, right: true }], { lessonToday: true }],
    ["right in a sitting left unfinished", [{ skill: SKILL, right: true }], { completed: false }],
  ])("%s never lifts it", async (name, answers, o) => {
    const k = await afterBadPractice(`${name.replaceAll(" ", "-")}@example.com`);
    await afterTeachingOnDay(k, 1);
    await teachingSitting(k, later(1, 20), answers, o);
    expect(await routes(k, later(1, 40))).toEqual(STOPPED);
  });

  it("a right answer alone on the skill itself lifts it, on every route", async () => {
    const k = await afterBadPractice("lift@example.com");
    await afterTeachingOnDay(k, 1);
    // One given BEFORE the bad practice would not: the order matters.
    await teachingSitting(k, later(0, 10), [{ skill: SKILL, right: true }]);
    expect(await routes(k, later(1, 15))).toEqual(STOPPED);
    await teachingSitting(k, later(1, 20), [{ skill: SKILL, right: true }]);
    expect(await routes(k, later(1, 40))).toMatchObject({ ...OPEN, tutor: true });
  });

  it("a teaching sitting with nothing right after the lift brings the stop back, on every route", async () => {
    // Lerato-B (simulated, standard seed 20270302): two journeys on one skill. A right answer
    // alone in the first lifted the stop; the second then went with nothing right, and practice
    // was still offered straight after it, five days in a row with nothing right.
    const k = await afterBadPractice("back@example.com");
    await afterTeachingOnDay(k, 1);
    await teachingSitting(k, later(1, 20), [{ skill: SKILL, right: true }]);
    expect(await routes(k, later(1, 26))).toMatchObject(OPEN);
    await teachingSitting(k, later(1, 30), [
      { skill: SKILL, right: false, purpose: "practice" },
      { skill: SKILL, right: false, purpose: "practice" },
    ]);
    expect(await routes(k, later(1, 40))).toEqual(STOPPED);
    // And a new right answer alone lifts it again: never a stop without a way out.
    await teachingSitting(k, later(1, 45), [{ skill: SKILL, right: true }]);
    expect(await routes(k, later(1, 55))).toMatchObject(OPEN);
  });

  it.each<[string, Shape[]]>([
    [
      "with something right on the skill, even with help",
      [
        { skill: SKILL, right: false },
        { skill: SKILL, right: true, hintBefore: true },
      ],
    ],
    ["with nothing right on another skill only", [{ skill: "FR6-EQUIV", right: false }]],
  ])(
    "control: a teaching sitting after the lift %s does not bring it back",
    async (name, answers) => {
      const k = await afterBadPractice(`${name.replace(/[^a-z]+/g, "-")}@example.com`);
      await afterTeachingOnDay(k, 1);
      await teachingSitting(k, later(1, 20), [{ skill: SKILL, right: true }]);
      await teachingSitting(k, later(1, 30), answers);
      expect(await routes(k, later(1, 40))).toMatchObject(OPEN);
    },
  );

  it("a transfer check with nothing right does not bring it back: it is no teaching sitting", async () => {
    const k = await afterBadPractice("transfer@example.com");
    await afterTeachingOnDay(k, 1);
    await teachingSitting(k, later(1, 20), [{ skill: SKILL, right: true }]);
    await teachingSitting(k, later(1, 30), [
      { skill: SKILL, right: false, purpose: "transfer" },
      { skill: SKILL, right: false, purpose: "transfer" },
    ]);
    expect(await routes(k, later(1, 40))).toMatchObject(OPEN);
  });

  it("a right answer in a transfer check does not lift it either: its result changes nothing else", async () => {
    const k = await afterBadPractice("transfer-right@example.com");
    await afterTeachingOnDay(k, 1);
    await teachingSitting(k, later(1, 20), [{ skill: SKILL, right: true, purpose: "transfer" }]);
    const r = await routes(k, later(1, 30));
    expect(r.state).toBe("wait");
    expect(r.webCard).toBe(false);
  });

  it("control: a teaching sitting with nothing right, with no bad practice before it, stops nothing", async () => {
    const k = await afterBadPractice("noneyet@example.com", true);
    await teachingSitting(k, later(0, 30), [{ skill: SKILL, right: false }]);
    expect(await practiceStopped(db, k.childId, [k.skill.id], later(1))).toEqual(new Set());
  });

  it("the stop does not fade: more than 40 later sittings change nothing", async () => {
    const k = await afterBadPractice("many@example.com");
    await afterTeachingOnDay(k, 1);
    for (let i = 0; i < 45; i++)
      await teachingSitting(k, later(1, 5 + i / 10), [{ skill: "FR6-EQUIV", right: true }]);
    expect(await routes(k, later(1, 40))).toEqual(STOPPED);
  });

  it("another child's right answer never lifts it", async () => {
    const k = await afterBadPractice("mine@example.com");
    const other = await afterBadPractice("other@example.com");
    await teachingSitting(other, later(1), [{ skill: SKILL, right: true }]);
    expect(await practiceStopped(db, k.childId, [k.skill.id], later(2))).toEqual(
      new Set([k.skill.id]),
    );
    expect(await practiceStopped(db, other.childId, [k.skill.id], later(2))).toEqual(new Set());
  });

  it("teaching goes on while practice is stopped", async () => {
    const k = await afterBadPractice("teach@example.com");
    const card = (await journeyCards(db, k.learner, k.skill.topicId, later(1))).find(
      (c) => c.skillId === k.skill.id,
    );
    expect(card).toMatchObject({ state: "ready" });
    expect((await startSkillSitting(db, k.learner, k.skill.id, later(1))).ok).toBe(true);
  });
});

describe("switch off (v4.3, control)", () => {
  it("the cards and the start are exactly as before", async () => {
    set({ TEACHING_ENGINE: "true", ALLOW_DRAFT_CONTENT: "true" });
    const k = await afterBadPractice("off@example.com");
    const r = await routes(k, later(0, 40));
    expect(r).toMatchObject(OPEN);
    expect(r.tutor).toBe(false);
  });
});

describe("practice has a purpose, not a number of questions to reach (LE3.16)", () => {
  it("a practice is short, all on the skill the child is learning, and never counts as proof", async () => {
    const k = await afterBadPractice("purpose@example.test", true);
    const practice = await db.practiceSession.findFirstOrThrow({
      where: {
        learnerProfileId: k.childId,
        kind: "journey",
        plan: { path: ["extra"], equals: true },
      },
      include: { attempts: true },
    });
    const plan = practice.plan as { items: { purpose: string }[] };
    expect(practice.attempts).toHaveLength(ENGINE_RULES.extraPractice.questions);
    expect(practice.attempts.map((a) => a.skillId)).toEqual(
      practice.attempts.map(() => k.skill.id),
    );
    expect(new Set(plan.items.map((i) => i.purpose))).toEqual(new Set(["practice"]));
    // Everything right in practice moves nothing: only the Brain's own checks do.
    const after = await db.skillJourney.findUniqueOrThrow({ where: { id: k.journey.id } });
    expect(after.phase).toBe(k.journey.phase);
    expect(["waiting_for_later_check", "finished"]).not.toContain(after.phase);
  });
});
