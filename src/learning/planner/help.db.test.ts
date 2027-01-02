/**
 * FD-0098 (#146) on the database, with made-up children: what the home, the subject page, the end
 * of a round, the topic's page and the phone offer when a topic is hard, what the offered round
 * really opens, how the ways follow each other day by day, and that rests, the child's free choice
 * and the parent's switch still win. Also looking back at older work.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { learnerOptions } from "@/curriculum/browse";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { parentProgress } from "@/dashboard/parent-progress";
import { scriptedDxAnswer, startCheckup, submitDx } from "@/diagnosis/checkup";
import { CORRECTIONS } from "@/evidence/corrections";
import { homeMessagesFor } from "@/i18n/home";
import { createEvent, updateEvent } from "@/lib/calendar";
import { setClassTopic } from "@/lib/class-topics";
import { resetConfigForTests } from "@/lib/config";
import { giveAccountConsent } from "@/lib/consent";
import { createChild, getChild } from "@/lib/learners";
import { phoneNext } from "@/lib/mobile-tutor";
import { startMemory } from "@/practice/activities";
import { startHelpRound } from "@/practice/help-round";
import { kindOf, opensWithLesson, startWithLesson } from "@/practice/lesson-first";
import { learningProgress } from "@/practice/child-progress";
import { seededRng } from "@/practice/numbers";
import { hasPracticeQuestions, questionsForTopics, startPractice } from "@/practice/session";
import { showMeHow } from "@/practice/show-me-how";
import { ATTACHED } from "@/practice/subjects/attached";
import { plannerFacts } from "./facts";
import { homeInvitation, subjectStep, topicHelp } from "./home";
import { plan } from "./plan";
import { startLessonRound } from "./start-help";
import { startStudyRound } from "./study-round";

const db = testDb();
const DAY = 86_400_000;
const DAY1 = new Date("2027-03-01T08:00:00Z");
const day = (n: number, minutes = 0) => new Date(DAY1.getTime() + (n - 1) * DAY + minutes * 60_000);
const drafts = { allowDraftContent: true };

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  vi.stubEnv("INTELLIGENT_HOME", "true");
  vi.stubEnv("TEACHING_ENGINE", "true");
  vi.stubEnv("ALLOW_DRAFT_CONTENT", "true");
  resetConfigForTests();
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
});
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

let made = 0;
async function family(gradeNumber = 4, language: "en" | "af" = "en") {
  const parent = await db.user.create({
    data: { email: `help-${++made}@example.test`, emailVerified: true },
  });
  await giveAccountConsent(db, parent.id);
  const c = await createChild(db, parent.id, {
    nickname: "Lindi",
    gradeNumber,
    avatarKey: "lion",
    language,
    homeLanguage: "en",
    pin: "1234",
    consent: true,
  });
  const device = await db.familyDevice.create({
    data: { userId: parent.id, tokenHash: `hash-help-${made}` },
  });
  return { parentId: parent.id, deviceId: device.id, child: await getChild(db, parent.id, c.id) };
}
type Family = Awaited<ReturnType<typeof family>>;

const topicBy = (code: string) => db.topic.findFirstOrThrow({ where: { code } });

/**
 * Answers a round by hand, the given number right (or all but the question at `miss`), as
 * submitAnswer stores first answers.
 */
async function finish(f: Family, sessionId: string, right: number, at: Date, miss?: number) {
  const s = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
  const plan = s.plan as {
    items: { objectiveId: string; questionId: string }[];
    exampleBefore?: number[];
    lessonFirst?: boolean;
  };
  // The lesson opened by itself, as the page does (its opening is recorded in the plan).
  if (plan.lessonFirst && !plan.exampleBefore) {
    plan.exampleBefore = [0];
    await db.practiceSession.update({ where: { id: sessionId }, data: { plan: plan as never } });
  }
  for (const [i, item] of plan.items.entries())
    await db.attempt.create({
      data: {
        practiceSessionId: sessionId,
        learnerProfileId: f.child.id,
        objectiveId: item.objectiveId,
        questionId: item.questionId,
        questionIndex: i,
        shown: { prompt: `${sessionId}-${i}` },
        answerGiven: "1",
        isCorrect: miss === undefined ? i < right : i !== miss,
        exampleShown: !!plan.exampleBefore?.includes(i),
        answeredAt: at,
      },
    });
  await db.practiceSession.update({
    where: { id: sessionId },
    data: { completedAt: at, questionCount: plan.items.length, correctCount: right },
  });
  for (const objectiveId of new Set(plan.items.map((i) => i.objectiveId)))
    await db.mastery.upsert({
      where: { learnerProfileId_objectiveId: { learnerProfileId: f.child.id, objectiveId } },
      create: {
        learnerProfileId: f.child.id,
        objectiveId,
        level: "getting_started",
        attemptsCount: 1,
        sessionsCount: 1,
        lastPractisedAt: at,
      },
      update: { lastPractisedAt: at },
    });
}
/** An ordinary round, chosen by the child. */
async function round(f: Family, topicId: string, right: number, at: Date, size: 5 | 10 = 5) {
  const id = await startPractice(db, f.child, topicId, {
    ...drafts,
    now: at,
    size,
    rng: seededRng(made),
  });
  await finish(f, id!, right, at);
  return id!;
}
const home = (f: Family, now: Date) =>
  homeInvitation(db, f.deviceId, f.child, homeMessagesFor(f.child.language), { ...drafts, now });
const wayOf = (a: { detail?: unknown } | null) => (a?.detail as { way?: string } | undefined)?.way;
const partsOf = (id: string) => planOf(id).then((p) => p.items.map((i) => i.objectiveId));
const planOf = (id: string) =>
  db.practiceSession.findUniqueOrThrow({ where: { id } }).then(
    (s) =>
      s.plan as Record<string, unknown> & {
        items: { objectiveId: string; templateKey?: string }[];
      },
  );

describe("nothing right in division on two days (the real case)", () => {
  it("one bad day changes only the topic's next round; two days make help with division lead", async () => {
    const f = await family();
    const division = await topicBy("G4-T2-02");
    await round(f, division.id, 0, day(1));
    const facts1 = await plannerFacts(db, f.parentId, f.child.id, { ...drafts, now: day(2) });
    expect(facts1.difficulties).toMatchObject([{ topicId: division.id, persistent: false }]);
    expect(plan(facts1, "home").forAdults).toEqual([]);

    await round(f, division.id, 0, day(2));
    const { activity, board } = await home(f, day(3));
    expect(activity).toMatchObject({
      topicId: division.id,
      source: "difficulty",
      purpose: "teach",
    });
    expect(board).toMatchObject({ title: "Let me show you", action: "Show me" });
    expect(`${board.title} ${board.mission}`).not.toMatch(/hard|struggl|again|wrong/i);
  });

  it("every surface offers the same, even when the class topic is another one", async () => {
    const f = await family();
    const division = await topicBy("G4-T2-02");
    const addition = await topicBy("G4-T1-03");
    await setClassTopic(db, f.child.id, addition.id, learnerOptions(f.child, true));
    const now = new Date();
    const ago = (n: number) => new Date(now.getTime() - n * DAY);
    await round(f, division.id, 0, ago(2));
    await round(f, division.id, 0, ago(1));
    await round(f, addition.id, 5, ago(1));
    const at = { ...drafts, now };
    const m = homeMessagesFor("en");
    expect((await home(f, now)).activity?.topicId).toBe(division.id);
    // The subject's page, and the end of a good round on another topic of the subject.
    for (const opts of [at, { ...at, topicIds: [addition.id] }]) {
      const s = await subjectStep(db, f.deviceId, f.child, "MATH", m, opts);
      expect(s?.activity).toMatchObject({ topicId: division.id, source: "difficulty" });
      expect(s?.board.target).toBe(`/kids/topics/${division.id}`);
    }
    // After a test, a topic it showed as not right yet still comes first.
    const test = await subjectStep(db, f.deviceId, f.child, "MATH", m, {
      ...at,
      notYetIds: [addition.id],
    });
    expect(test?.activity.topicId).toBe(addition.id);
    expect(await topicHelp(db, f.deviceId, f.child, division.id, at)).toMatchObject({
      way: "lesson",
    });
    expect(await topicHelp(db, f.deviceId, f.child, addition.id, at)).toBeNull();
    const phone = await phoneNext(db, { deviceId: f.deviceId, learner: f.child });
    expect(phone.next).toEqual({
      kind: "topic",
      topicId: division.id,
      subjectCode: "MATH",
      begin: "lesson",
    });
    expect(phone.board?.title).toBe("Let me show you");
  });

  it("the offered round is short, opens the lesson, and the next day begins with the second way", async () => {
    const f = await family();
    const division = await topicBy("G4-T2-02");
    await round(f, division.id, 0, day(1));
    await round(f, division.id, 0, day(2));
    const start = (now: Date) =>
      startLessonRound(db, f.deviceId, f.child, division.id, { ...drafts, now });

    const one = (await start(day(3)))!;
    expect(await planOf(one)).toMatchObject({ size: 5, lessonFirst: true, helpWay: "lesson" });
    expect(await opensWithLesson(db, f.child.id, one)).toBe(true);
    // Tapped again before it is finished: the same round, not another one.
    expect(await start(day(3, 10))).toBe(one);
    expect((await home(f, day(3, 10))).activity).toMatchObject({
      topicId: division.id,
      inProgress: true,
    });
    const first = await showMeHow(db, f.child.id, one, { drafts: true, rng: seededRng(4) });
    await finish(f, one, 1, day(3, 20));
    // Enough for one day: the planner moves on, and the topic's page is as always.
    expect((await home(f, day(3, 30))).activity?.topicId).not.toBe(division.id);
    expect(
      await topicHelp(db, f.deviceId, f.child, division.id, { ...drafts, now: day(3, 30) }),
    ).toBeNull();

    const next = await home(f, day(4));
    expect(wayOf(next.activity)).toBe("second_way");
    expect(next.board.title).toBe("Another way");
    const two = (await start(day(4)))!;
    expect(await planOf(two)).toMatchObject({ helpWay: "second_way", secondWay: true });
    const second = await showMeHow(db, f.child.id, two, { drafts: true, rng: seededRng(4) });
    expect(second!.steps.length).toBeGreaterThan(0);
    // Which way stands first is really the other one: the steps are of another shape.
    const says = (x: typeof first) => x!.steps.map((s) => s.say.replace(/\d+/g, "#")).join("|");
    expect(says(second)).not.toBe(says(first));
    await finish(f, two, 1, day(4, 20));

    // Division has its own check-up: now that finds out what is behind it.
    expect((await home(f, day(5))).activity).toMatchObject({
      topicId: division.id,
      kind: "checkup",
      purpose: "diagnose",
    });
    // Nothing right there either: no check-ups day after day, and a grown-up is told.
    const checkup = await startCheckup(db, f.child, division.id, { ...drafts, now: day(5) });
    if (!checkup.ok) throw new Error(checkup.reason);
    for (let i = 0; i < 40; i++) {
      const s = await db.practiceSession.findUniqueOrThrow({ where: { id: checkup.sessionId } });
      if (s.completedAt || i >= (s.plan as { items: unknown[] }).items.length) break;
      await submitDx(
        db,
        f.child.id,
        {
          sessionId: s.id,
          index: i,
          answer: await scriptedDxAnswer(db, s.id, i, "wrong"),
        },
        { ...drafts, now: day(5, i), rng: seededRng(i) },
      );
      await db.$executeRaw`UPDATE app.practice_sessions SET plan = plan - 'pending' WHERE id = ${s.id}::uuid`;
    }
    for (const n of [6, 7, 8]) {
      const later = plan(
        await plannerFacts(db, f.parentId, f.child.id, { ...drafts, now: day(n) }),
        "home",
      );
      expect(later.primary?.kind === "checkup" && later.primary.topicId === division.id).toBe(
        false,
      );
      expect(later.forAdults).toMatchObject([{ topicId: division.id }]);
    }
  });

  /** Explains one kind on day 3; day 4 shows what "Another way" is about (seeded: never by chance). */
  async function explainedTwice(f: Family, topicId: string, seed: number) {
    const all = await db.objective.findMany({ where: { topicId } });
    const hard = new Set(all.map((o) => o.id));
    const start = async (way: "lesson" | "second_way", n: number) => {
      const id = (await startHelpRound(db, f.child, topicId, way, hard, {
        ...drafts,
        rng: seededRng(seed + n * 100),
        now: day(n),
      }))!;
      const first = (await planOf(id)).items[0] as unknown as {
        templateKey?: string;
        authoredKey?: string;
      };
      await finish(f, id, 0, day(n, 20));
      return first;
    };
    const one = await start("lesson", 3);
    return { one, two: await start("second_way", 4) };
  }

  // Acceptance test of 29 December: remainders were explained, and "Another way" then explained a story sum.
  it.each(["en", "af"] as const)(
    "another way explains the same kind of sum again, not another kind (%s)",
    async (language) => {
      const division = await topicBy("G4-T2-02");
      const kinds = new Set<string>();
      for (let seed = 1; seed <= 8; seed++) {
        const { one, two } = await explainedTwice(await family(4, language), division.id, seed);
        kinds.add(one.templateKey!);
        expect(two.templateKey).toBe(one.templateKey);
      }
      // Not simply one kind for everybody: the topic still teaches what comes up first.
      expect(kinds.size).toBeGreaterThan(1);
    },
  );

  // Word problems and rates are two kinds of sum in ONE part of the plan: that part being hard does
  // not say which of the two needs the lesson. The answers do.
  it.each(["word-problem", "ratio-rate", "divide-remainder"])(
    "the lesson is about the kind that went wrong, which is then tried alone (%s)",
    async (kind) => {
      const division = await topicBy("G4-T2-02");
      const idOf = async (templateKey: string) =>
        (
          await db.question.findFirstOrThrow({
            where: { templateKey, objective: { topicId: division.id } },
          })
        ).id;
      for (let seed = 1; seed <= 3; seed++) {
        const f = await family();
        for (const n of [1, 2, 3]) {
          const practiceSessionId = await round(f, division.id, 10, day(n), 10);
          await db.attempt.updateMany({
            where: { practiceSessionId, questionId: await idOf(kind) },
            data: { isCorrect: false },
          });
          // Its neighbour in the same part went wrong too, but only every other time.
          const other = kind === "word-problem" ? "ratio-rate" : "word-problem";
          if (kind !== "divide-remainder")
            await db.attempt.updateMany({
              where: { practiceSessionId, questionIndex: { lt: 5 }, questionId: await idOf(other) },
              data: { isCorrect: false },
            });
        }
        const id = await startLessonRound(db, f.deviceId, f.child, division.id, {
          ...drafts,
          now: day(4),
        });
        const plan = await planOf(id!);
        expect(plan).toMatchObject({ helpWay: "lesson", lessonFirst: true });
        const kinds = plan.items.map((x) => x.templateKey);
        expect(kinds).toHaveLength(5);
        expect(kinds.slice(0, 2)).toEqual([kind, kind]);
        // Turn by turn with what else is hard, where there is more than this one kind.
        if (kind !== "divide-remainder") expect(new Set(kinds).size).toBeGreaterThan(1);
      }
    },
  );

  it("in a language too: a slip in one kind of question is not answered with a lesson on another", async () => {
    let topics = 0;
    let kinds = 0;
    for (const t of await db.topic.findMany({
      where: { code: { startsWith: "ENGHL-G6" }, kind: "topic" },
      orderBy: { code: "asc" },
    })) {
      const f = await family(6);
      const all = await questionsForTopics(db, f.child, [t.id], true);
      const byKind = Map.groupBy(all, (q) => kindOf(q, "ENGHL", f.child));
      byKind.delete(null);
      if (byKind.size < 2 || topics === 3) continue;
      topics++;
      const hard = new Set(all.map((q) => q.objectiveId));
      for (const [kind, [one]] of [...byKind].slice(0, 4)) {
        const kid = (await family(6)).child;
        const id = await startHelpRound(db, kid, t.id, "lesson", hard, {
          ...drafts,
          missed: [one.id],
          now: day(1),
        });
        const [first] = (await planOf(id!)).items as unknown as { questionId: string }[];
        expect(
          kindOf(
            all.find((q) => q.id === first.questionId)!,
            "ENGHL",
            kid,
          ),
        ).toBe(kind);
        kinds++;
      }
    }
    expect(topics).toBe(3);
    expect(kinds).toBeGreaterThan(5);
  });

  it("the kind stays when only the part it was explained in is not hard any more", async () => {
    const division = await topicBy("G4-T2-02");
    const parts = await db.objective.findMany({
      where: { topicId: division.id, questions: { some: { templateKey: "divide" } } },
    });
    expect(parts.length).toBe(2);
    let seen = 0;
    for (let seed = 1; seed <= 8; seed++) {
      const f = await family();
      const all = await db.objective.findMany({ where: { topicId: division.id } });
      const begin = (way: "lesson" | "second_way", n: number, without?: string) =>
        startHelpRound(
          db,
          f.child,
          division.id,
          way,
          new Set(all.map((o) => o.id).filter((id) => id !== without)),
          { ...drafts, rng: seededRng(seed + n * 100), now: day(n) },
        );
      const one = (await begin("lesson", 3))!;
      const first = (await planOf(one)).items[0] as { templateKey?: string; objectiveId?: string };
      if (first.templateKey !== "divide") continue;
      seen++;
      await finish(f, one, 0, day(3, 20));
      const two = (await planOf((await begin("second_way", 4, first.objectiveId))!)).items[0];
      expect(two).toMatchObject({ templateKey: "divide" });
      expect((two as { objectiveId?: string }).objectiveId).not.toBe(first.objectiveId);
    }
    expect(seen).toBeGreaterThan(1);
  });

  it("a hand-written question: another way stays with the drawn lesson that was shown", async () => {
    const circuits = await topicBy("NST-G6-T3-01");
    const kinds = new Set<string>();
    for (let seed = 1; seed <= 10; seed++) {
      const { one, two } = await explainedTwice(await family(6), circuits.id, seed);
      const drawn = (q: typeof one) => ATTACHED[q.authoredKey!]?.kind;
      kinds.add(`${drawn(one)}`);
      expect(drawn(two)).toBe(drawn(one));
    }
    expect(kinds.size).toBeGreaterThan(1);
  });

  it("where that kind may not be asked today, another way still begins", async () => {
    const f = await family();
    const division = await topicBy("G4-T2-02");
    await round(f, division.id, 0, day(1));
    await round(f, division.id, 0, day(2));
    const begin = { ...drafts, rng: seededRng(3) };
    const all = await db.objective.findMany({ where: { topicId: division.id } });
    const hard = new Set(all.map((o) => o.id));
    const one = (await startHelpRound(db, f.child, division.id, "lesson", hard, {
      ...begin,
      now: day(3),
    }))!;
    const { objectiveId } = (await planOf(one)).items[0] as unknown as { objectiveId: string };
    await finish(f, one, 0, day(3, 20));
    const two = await startHelpRound(db, f.child, division.id, "second_way", hard, {
      ...begin,
      heldObjectives: new Set([objectiveId]),
      now: day(4),
    });
    const { items, secondWay } = await planOf(two!);
    expect(secondWay).toBe(true);
    expect(items.map((i) => (i as unknown as { objectiveId: string }).objectiveId)).not.toContain(
      objectiveId,
    );
  });

  it("after help that went well: an ordinary round, and right alone there ends the help", async () => {
    const f = await family();
    const division = await topicBy("G4-T2-02");
    await round(f, division.id, 0, day(1));
    await round(f, division.id, 0, day(2));
    const at = (n: number, minutes = 0) => ({ ...drafts, now: day(n, minutes) });
    const id = await startLessonRound(db, f.deviceId, f.child, division.id, at(3));
    // One mistake, on a part of the topic this round asked only once.
    const parts = await partsOf(id!);
    const miss = parts.findIndex((o, i) => i > 0 && parts.filter((x) => x === o).length === 1);
    expect(miss).toBeGreaterThan(0);
    await finish(f, id!, 4, day(3), miss);
    // Not the lesson again: the child shows it alone, in the ordinary words of a round.
    const next = await home(f, day(4));
    expect(next.activity).toMatchObject({
      topicId: division.id,
      source: "difficulty",
      purpose: "practice",
      detail: { alone: true },
    });
    expect(next.board.title).not.toBe("Let me show you");
    expect(await topicHelp(db, f.deviceId, f.child, division.id, at(4))).toBeNull();
    await round(f, division.id, 5, day(4));
    // Enough of this topic for one day.
    const later = await plannerFacts(db, f.parentId, f.child.id, at(4, 30));
    expect(plan(later, "home").primary?.topicId).not.toBe(division.id);
    const facts = await plannerFacts(db, f.parentId, f.child.id, at(5));
    expect(facts.difficulties).toEqual([]);
  });

  it("taught the hardest part and wrong there again: one good round alone does not end it yet", async () => {
    const f = await family();
    const division = await topicBy("G4-T2-02");
    const ordinary = await planOf(await round(f, division.id, 0, day(1)));
    await round(f, division.id, 0, day(2));
    const at = (n: number) => ({ ...drafts, now: day(n) });
    const id = await startLessonRound(db, f.deviceId, f.child, division.id, at(3));
    // The part every ordinary round asks twice, wrong four times so far: made the lesson and the
    // next question here, with three questions on the other parts after it.
    const p = await planOf(id!);
    const twice = ordinary.items.filter(
      (x) => ordinary.items.filter((y) => y.objectiveId === x.objectiveId).length === 2,
    );
    expect(twice).toHaveLength(2);
    const others = ordinary.items.filter((x) => !twice.includes(x));
    p.items = [...twice, ...others];
    await db.practiceSession.update({ where: { id: id! }, data: { plan: p as never } });
    await finish(f, id!, 4, day(3), 1);
    await round(f, division.id, 5, day(4));
    // Right alone twice, but wrong in three rounds before that: by the existing rule, the wrong
    // answers still outnumber the right ones, so help carries on.
    const facts = await plannerFacts(db, f.parentId, f.child.id, at(5));
    expect(facts.difficulties).toMatchObject([
      { topicId: division.id, persistent: true, alone: true },
    ]);
  });

  it('a round the child began with "Show me first" is help too, never right alone', async () => {
    const f = await family();
    const division = await topicBy("G4-T2-02");
    const at = (n: number, minutes = 0) => ({ ...drafts, now: day(n, minutes) });
    const showMeFirst = async (n: number, right: number) =>
      finish(f, (await startWithLesson(db, f.child, division.id, at(n)))!, right, day(n));
    const hard = async (n: number) =>
      (await plannerFacts(db, f.parentId, f.child.id, at(n))).difficulties;
    await round(f, division.id, 0, day(1));
    await round(f, division.id, 0, day(2));
    // All right with the lesson first: still to be seen alone, and enough for this day.
    await showMeFirst(3, 10);
    expect((await home(f, day(3, 30))).activity?.topicId).not.toBe(division.id);
    expect(await hard(4)).toMatchObject([{ topicId: division.id, persistent: true, alone: true }]);
    // The planner's help went well too, and the child took the lesson once more: nothing is over.
    const id = await startLessonRound(db, f.deviceId, f.child, division.id, at(4));
    await finish(f, id!, 5, day(4));
    await showMeFirst(5, 10);
    expect(await hard(6)).toMatchObject([{ topicId: division.id, persistent: true, alone: true }]);
    await round(f, division.id, 5, day(6));
    expect(await hard(7)).toEqual([]);
  });

  it('"Show me first" that went badly: the other way comes next, also on a new topic', async () => {
    const f = await family();
    const division = await topicBy("G4-T2-02");
    const id = await startWithLesson(db, f.child, division.id, { ...drafts, now: day(1) });
    await finish(f, id!, 2, day(1));
    const facts = await plannerFacts(db, f.parentId, f.child.id, { ...drafts, now: day(2) });
    expect(facts.difficulties).toMatchObject([
      { topicId: division.id, persistent: false, failed: ["lesson"] },
    ]);
    expect(plan(facts, "home").forAdults).toEqual([]);
  });

  it("one bad round after many good ones is never persistent, whatever is stored", async () => {
    const f = await family();
    const division = await topicBy("G4-T2-02");
    await round(f, division.id, 10, day(1), 10);
    await round(f, division.id, 10, day(2), 10);
    await round(f, division.id, 2, day(3), 10);
    await db.mastery.updateMany({
      where: { learnerProfileId: f.child.id },
      data: { needsPractice: true, sessionsCount: 3 },
    });
    const of = async (n: number) =>
      (await plannerFacts(db, f.parentId, f.child.id, { ...drafts, now: day(n) })).difficulties;
    expect(await of(4)).toMatchObject([{ topicId: division.id, persistent: false }]);
    // The parent's page says no more than that either, though the stored flag is there.
    const items = async () =>
      (await learningProgress(db, f.child, drafts)).subjects
        .flatMap((s) => s.items)
        .filter((i) => i.topicId === division.id && i.needsTeaching);
    expect(await items()).toEqual([]);
    // A second bad session, also when one round fills the whole window: now it is.
    await round(f, division.id, 2, day(4), 10);
    expect(await of(5)).toMatchObject([{ topicId: division.id, persistent: true }]);
    await db.mastery.updateMany({
      where: { learnerProfileId: f.child.id },
      data: { needsPractice: true, sessionsCount: 4 },
    });
    expect(await items()).toHaveLength(1);
  });

  it("without the intelligent homepage switch no page says a word of it", async () => {
    const f = await family();
    const division = await topicBy("G4-T2-02");
    await round(f, division.id, 0, day(1));
    await round(f, division.id, 0, day(2));
    vi.stubEnv("INTELLIGENT_HOME", "false");
    resetConfigForTests();
    const at = { ...drafts, now: day(3) };
    expect(await topicHelp(db, f.deviceId, f.child, division.id, at)).toBeNull();
    const id = await startLessonRound(db, f.deviceId, f.child, division.id, at);
    expect(await planOf(id!)).not.toHaveProperty("helpWay");
  });
});

/** A topic with a lesson but no check-up of its own. */
async function plainTopic(f: Family) {
  const rows = await db.topic.findMany({
    where: {
      subject: { code: "MATH" },
      grade: { number: f.child.gradeNumber },
      kind: "topic",
      diagnosticSkills: { none: {} },
      objectives: { some: { questions: { some: { source: "template" } } } },
    },
    orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
  });
  for (const t of rows) if (await hasPracticeQuestions(db, f.child, t.id, true)) return t;
  throw new Error("no plain topic");
}

describe("when the ways run out", () => {
  it("says calmly that a grown-up can help, rests the offer 14 days, then begins again", async () => {
    const f = await family(7, "af");
    const topic = await plainTopic(f);
    await round(f, topic.id, 0, day(1));
    await round(f, topic.id, 0, day(2));
    const ways: string[] = [];
    let n = 3;
    for (; n < 8; n++) {
      const h = await topicHelp(db, f.deviceId, f.child, topic.id, { ...drafts, now: day(n) });
      if (!h?.way) break;
      ways.push(h.way);
      const id = await startLessonRound(db, f.deviceId, f.child, topic.id, {
        ...drafts,
        now: day(n),
      });
      await finish(f, id!, 0, day(n));
    }
    expect(ways).toEqual(["lesson", "second_way"]);
    // Known at the end of the last of these rounds itself, so its page can say it.
    expect(
      await topicHelp(db, f.deviceId, f.child, topic.id, { ...drafts, now: day(n - 1, 30) }),
    ).toEqual({ way: null });
    const at = { ...drafts, now: day(n) };
    expect(await topicHelp(db, f.deviceId, f.child, topic.id, at)).toEqual({ way: null });
    const p = plan(await plannerFacts(db, f.parentId, f.child.id, at), "home");
    expect(p.forAdults).toMatchObject([{ topicId: topic.id, kind: "qualified_support" }]);
    expect(p.primary?.topicId).not.toBe(topic.id);
    // The parent's page names the topic, so a grown-up knows; no other family can read it.
    const page = { language: "af" as const, ...at, teachingEngine: true };
    const { youCan, next } = await parentProgress(db, f.parentId, f.child.id, page);
    expect(youCan).toMatchObject({ kind: "try_together", tried: true });
    // Not told a second time as "not planned yet".
    expect(next).not.toHaveProperty("before");
    // Never opened, so never "shown"; and nothing is offered there, so it is not "there to choose".
    await db.$executeRaw`UPDATE app.practice_sessions SET plan = plan - 'exampleBefore'
      WHERE "learnerProfileId" = ${f.child.id}::uuid`;
    const unseen = await parentProgress(db, f.parentId, f.child.id, page);
    expect(unseen.youCan).not.toHaveProperty("tried");
    expect(unseen.next).not.toMatchObject({ before: { where: "choice" } });
    const other = await family();
    await expect(parentProgress(db, other.parentId, f.child.id, page)).rejects.toThrow();
    // The free choice stays: an ordinary round on the topic starts as always.
    expect(await startPractice(db, f.child, topic.id, at)).not.toBeNull();
    const later = { ...drafts, now: day(4 + 14) };
    expect(await topicHelp(db, f.deviceId, f.child, topic.id, later)).toMatchObject({
      way: "lesson",
      words: { title: "Kom ek wys jou", action: "Wys my" },
    });
  });
});

describe("Grade 2", () => {
  it.each([
    ["en", "Let me show you"],
    ["af", "Kom ek wys jou"],
  ] as const)("very few words (%s)", async (language, title) => {
    const f = await family(2, language);
    const topic = await db.topic.findFirstOrThrow({
      where: {
        subject: { code: "MATH" },
        grade: { number: 2 },
        objectives: { some: { questions: { some: { source: "template" } } } },
      },
      orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
    });
    await round(f, topic.id, 0, day(1));
    await round(f, topic.id, 0, day(2));
    const { activity, board } = await home(f, day(3));
    expect(activity).toMatchObject({ topicId: topic.id, source: "difficulty" });
    expect(board.title).toBe(title);
    expect(`${board.title} ${board.mission}`.split(/\s+/).length).toBeLessThan(12);
  });
});

describe("whose child, and who decides", () => {
  it("another family's phone gets no offer and starts no help round", async () => {
    const f = await family();
    const other = await family();
    const division = await topicBy("G4-T2-02");
    await round(f, division.id, 0, day(1));
    await round(f, division.id, 0, day(2));
    vi.spyOn(console, "error").mockImplementation(() => {});
    const at = { ...drafts, now: day(3) };
    expect(await topicHelp(db, other.deviceId, f.child, division.id, at)).toBeNull();
    await expect(plannerFacts(db, other.parentId, f.child.id, at)).rejects.toThrow();
    const id = await startLessonRound(db, other.deviceId, f.child, division.id, at);
    expect(id === null || (await planOf(id)).helpWay === undefined).toBe(true);
    // Nor does one child's hard topic reach another child.
    const facts = await plannerFacts(db, other.parentId, other.child.id, at);
    expect(facts.difficulties ?? []).toEqual([]);
  });

  it("a parent who switched suggestions off: no offer, on no surface", async () => {
    const f = await family();
    const division = await topicBy("G4-T2-02");
    await round(f, division.id, 0, day(1));
    await round(f, division.id, 0, day(2));
    await db.learnerProfile.update({
      where: { id: f.child.id },
      data: { missionsOn: false },
    });
    expect(
      await topicHelp(db, f.deviceId, f.child, division.id, { ...drafts, now: day(3) }),
    ).toBeNull();
  });

  it("asking only reads: nothing is written until the child taps", async () => {
    const f = await family();
    const division = await topicBy("G4-T2-02");
    await round(f, division.id, 0, day(1));
    await round(f, division.id, 0, day(2));
    const count = () => db.practiceSession.count({ where: { learnerProfileId: f.child.id } });
    const before = await count();
    await home(f, day(3));
    await topicHelp(db, f.deviceId, f.child, division.id, { ...drafts, now: day(3) });
    expect(await count()).toBe(before);
  });
});

describe("looking back at older work", () => {
  it("after the class work of today, once a day, in its own words and never as a memory check", async () => {
    const f = await family();
    const [add, mult] = [await topicBy("G4-T1-03"), await topicBy("G4-T1-05")];
    await round(f, add.id, 9, day(1), 10);
    await round(f, mult.id, 9, day(1), 10);
    await setClassTopic(db, f.child.id, mult.id, learnerOptions(f.child, true));
    const facts = await plannerFacts(db, f.parentId, f.child.id, { ...drafts, now: day(9) });
    expect(facts.lookBack).toMatchObject([{ subjectCode: "MATH" }]);
    expect(
      (await plannerFacts(db, f.parentId, f.child.id, { ...drafts, now: day(7) })).lookBack,
    ).toEqual([]);
    expect((await home(f, day(9))).activity?.topicId).toBe(mult.id);

    // The class round is done; older objectives of the other topic are still waiting.
    const only = await db.mastery.findMany({
      where: { learnerProfileId: f.child.id, objective: { topicId: add.id } },
    });
    await round(f, mult.id, 9, day(9), 10);
    const after = await home(f, day(9, 30));
    if (only.length >= 3) {
      expect(after.activity).toMatchObject({ source: "look_back", purpose: "explore" });
      expect(after.board).toMatchObject({ title: "Look back", target: "/kids/subjects/MATH" });
      const id = await startMemory(
        db,
        f.child,
        { subjectCode: "MATH" },
        { ...drafts, now: day(9, 31) },
      );
      await finish(f, id!, 4, day(9, 40));
      const s = await db.practiceSession.findUniqueOrThrow({ where: { id: id! } });
      // An ordinary memory challenge: never a check the Brain counts as remembering.
      expect(s).toMatchObject({ kind: "practice", activity: "memory", skillId: null });
    }
    expect(
      (await plannerFacts(db, f.parentId, f.child.id, { ...drafts, now: day(9, 50) })).lookBack,
    ).toEqual([]);
  });
});

describe("what may never make, end or offer help (WP03 negative controls)", () => {
  /** Two rounds with nothing right on two days: a persistent difficulty with division. */
  async function hardDivision() {
    const f = await family();
    const division = await topicBy("G4-T2-02");
    const first = await round(f, division.id, 0, day(1));
    const second = await round(f, division.id, 0, day(2));
    const facts = (n: number, minutes = 0) =>
      plannerFacts(db, f.parentId, f.child.id, { ...drafts, now: day(n, minutes) });
    return { f, division, rounds: [first, second], facts };
  }

  it("answers whose question turned out to be wrong make no difficulty; the marks stay", async () => {
    const { f, facts } = await hardDivision();
    expect((await facts(3)).difficulties).toMatchObject([{ persistent: true }]);
    const mine = { learnerProfileId: f.child.id };
    const answers = await db.attempt.findMany({ where: mine });
    const keys = CORRECTIONS.filter((c) => c.kind === "marking" && c.source === "superseded");
    const made: string[] = [];
    const like = await db.question.findFirstOrThrow({
      where: { source: "authored" },
      omit: { id: true },
    });
    // Each answer was, for now, to one of the questions that were replaced later.
    for (const [i, a] of answers.entries()) {
      const { key } = keys[i % keys.length];
      const q =
        (await db.question.findUnique({ where: { authoredKey: key } })) ??
        (await db.question.create({
          // Any hand-written question will do: only its key says that it was replaced.
          data: { ...like, objectiveId: a.objectiveId!, authoredKey: key } as never,
        }));
      made.push(q.id);
      await db.attempt.update({ where: { id: a.id }, data: { questionId: q.id } });
    }
    expect((await facts(3)).difficulties).toEqual([]);
    expect(plan(await facts(3), "home").forAdults).toEqual([]);
    expect(await db.attempt.count({ where: { ...mine, isCorrect: false } })).toBe(answers.length);
    await db.learnerProfile.deleteMany();
    await db.question.deleteMany({ where: { id: { in: made } } });
  });

  it("success somewhere else, or with help, or in one part of the topic, ends nothing", async () => {
    const { f, division, facts } = await hardDivision();
    const addition = await topicBy("G4-T1-03");
    await round(f, addition.id, 10, day(3), 10);
    expect((await facts(4)).difficulties).toMatchObject([
      { topicId: division.id, persistent: true },
    ]);
    // Everything that went wrong was in the other parts of division; now a round on one part that
    // never went wrong, all right on another day. It says nothing about the parts that did.
    const mine = { learnerProfileId: f.child.id };
    const [never, wrong] = await db.objective.findMany({ where: { topicId: division.id } });
    await db.attempt.updateMany({
      where: { ...mine, objectiveId: never.id },
      data: { objectiveId: wrong.id },
    });
    const id = await round(f, division.id, 5, day(4));
    await db.attempt.updateMany({
      where: { practiceSessionId: id },
      data: { objectiveId: never.id },
    });
    expect((await facts(5)).difficulties).toMatchObject([
      { topicId: division.id, persistent: true },
    ]);
  });

  it("the way really on the screen counts: the child turned to the other way in the first round", async () => {
    const { f, division, facts } = await hardDivision();
    const id = (await startLessonRound(db, f.deviceId, f.child, division.id, {
      ...drafts,
      now: day(3),
    }))!;
    await finish(f, id, 0, day(3, 10));
    const stored = await planOf(id);
    expect(stored).toMatchObject({ helpWay: "lesson" });
    const seen = { ...stored, ways: { "0:first": "second_way" } };
    await db.practiceSession.update({ where: { id }, data: { plan: seen as never } });
    const [d] = (await facts(4)).difficulties!;
    // The first way was planned and opened, the second was read: neither comes again tomorrow...
    expect([...d.failed].sort()).toEqual(["lesson", "second_way"]);
    // ...and adults are only told of the one the answers followed.
    expect(d.shown).toEqual(["second_way"]);
    expect(plan(await facts(4), "home").primary).toMatchObject({
      topicId: division.id,
      kind: "checkup",
    });
  });

  it('"Look again", the child\'s own choice, is never followed by an offer the planner did not make', async () => {
    const f = await family();
    const division = await topicBy("G4-T2-02");
    const id = (await startWithLesson(db, f.child, division.id, { ...drafts, now: day(1) }))!;
    await finish(f, id, 10, day(1));
    const stored = await planOf(id);
    const as = async (extra: object) => {
      await db.practiceSession.update({
        where: { id },
        data: { plan: { ...stored, ...extra } as never },
      });
      const at = { ...drafts, now: day(2) };
      return (await plannerFacts(db, f.parentId, f.child.id, at)).difficulties;
    };
    expect(await as({ helpWay: "lesson", lookAgainOf: id })).toEqual([]);
    // The planner's own help that went well: one ordinary round follows, and it is not persistent.
    expect(await as({ helpWay: "lesson" })).toMatchObject([{ persistent: false, alone: true }]);
  });

  it("the offer is asked again at the tap: switched off meanwhile, no help round begins", async () => {
    const { f, division } = await hardDivision();
    const at = { ...drafts, now: day(3) };
    const start = async () => {
      const id = await startLessonRound(db, f.deviceId, f.child, division.id, at);
      const { helpWay } = await planOf(id!);
      await db.practiceSession.delete({ where: { id: id! } });
      return helpWay;
    };
    expect(await topicHelp(db, f.deviceId, f.child, division.id, at)).toMatchObject({
      way: "lesson",
    });
    await db.learnerProfile.update({ where: { id: f.child.id }, data: { missionsOn: false } });
    expect(await start()).toBeUndefined();
    await db.learnerProfile.update({ where: { id: f.child.id }, data: { missionsOn: true } });
    expect(await start()).toBe("lesson");
    vi.stubEnv("INTELLIGENT_HOME", "false");
    resetConfigForTests();
    expect(await start()).toBeUndefined();
  });

  it("declining costs nothing: another choice opens as always, and the offer stays the same", async () => {
    const { f, division, facts } = await hardDivision();
    const addition = await topicBy("G4-T1-03");
    const before = (await facts(3)).difficulties;
    expect((await home(f, day(3))).activity?.topicId).toBe(division.id);
    const own = (await startPractice(db, f.child, addition.id, { ...drafts, now: day(3) }))!;
    expect((await planOf(own)).helpWay).toBeUndefined();
    await finish(f, own, 5, day(3));
    // Division itself is still there as an ordinary round, for a child who wants just that.
    const plain = await startPractice(db, f.child, division.id, { ...drafts, now: day(3) });
    expect((await planOf(plain!)).helpWay).toBeUndefined();
    await db.practiceSession.delete({ where: { id: plain! } });
    expect((await facts(4)).difficulties).toEqual(before);
    expect((await home(f, day(4))).activity?.topicId).toBe(division.id);
  });

  it("a class topic of another term neither ends nor forgets it, and all four places agree", async () => {
    const { f, division, facts } = await hardDivision();
    const later = await topicBy("G4-T4-01");
    for (const topic of [await topicBy("G4-T1-03"), later]) {
      await setClassTopic(db, f.child.id, topic.id, learnerOptions(f.child, true));
      expect((await facts(3)).difficulties).toMatchObject([
        { topicId: division.id, persistent: true, failed: [] },
      ]);
      const at = { ...drafts, now: day(3) };
      expect((await home(f, day(3))).activity?.topicId).toBe(division.id);
      const m = homeMessagesFor("en");
      const page = await subjectStep(db, f.deviceId, f.child, "MATH", m, at);
      expect(page?.activity.topicId).toBe(division.id);
      expect(await topicHelp(db, f.deviceId, f.child, division.id, at)).toMatchObject({
        way: "lesson",
      });
      expect(await topicHelp(db, f.deviceId, f.child, topic.id, at)).toBeNull();
    }
    // The help comes first that day, then the new class topic: one help a day, never two.
    const id = await startLessonRound(db, f.deviceId, f.child, division.id, {
      ...drafts,
      now: day(3),
    });
    await finish(f, id!, 0, day(3, 10));
    expect((await home(f, day(3, 30))).activity).toMatchObject({
      topicId: later.id,
      source: "class_topic",
    });
  });
});

describe("a test that asks only some parts of the hard topic (#176)", () => {
  it("never goes on with an unfinished help round that asks more than its own parts", async () => {
    const f = await family();
    const division = await topicBy("G4-T2-02");
    await round(f, division.id, 0, day(1), 10);
    const second = await round(f, division.id, 0, day(2), 10);
    const [one, other] = [...new Set(await partsOf(second))];
    expect(other).toBeTruthy();
    // Every round begins a minute after the one before, as real ones do.
    let minute = 0;
    const at = () => ({ ...drafts, now: day(3, minute++) });
    const input = (partIds: string[]) => ({
      kind: "test" as const,
      title: "Maths test",
      date: "2027-03-05",
      subjectCode: "MATH",
      scope: "confirmed" as const,
      topicIds: [division.id],
      partIds,
    });
    const paper = async (partIds: string[]) =>
      (await createEvent(db, f.parentId, f.child.id, input(partIds), at()))[0];
    const open = async (eventId: string) =>
      (await startStudyRound(db, f.deviceId, f.child, { topicId: division.id, eventId }, at()))!;
    const asks = async (id: string) => [...new Set(await partsOf(id))];

    // Help on the whole topic, left unfinished; then the card of a test on one part.
    const whole = (await startLessonRound(db, f.deviceId, f.child, division.id, at()))!;
    expect((await asks(whole)).length).toBeGreaterThan(1);
    const a = await paper([one]);
    const forA = await open(a);
    expect((await planOf(forA)).helpWay).toBeTruthy();
    expect(await asks(forA)).toEqual([one]);
    // The other test on the same topic gets its own; each goes on with its own unfinished one.
    const b = await paper([other]);
    const forB = await open(b);
    expect(await asks(forB)).toEqual([other]);
    expect(await open(a)).toBe(forA);
    expect(await open(b)).toBe(forB);
    // The parent ticks other parts: the old round is not this test's any more.
    await updateEvent(db, f.parentId, a, input([other]), at());
    expect(await asks(await open(a))).toEqual([other]);
    // The topic's own page goes on with an unfinished round, as always.
    const before = await db.practiceSession.count();
    expect(await startLessonRound(db, f.deviceId, f.child, division.id, at())).toBe(whole);
    expect(await db.practiceSession.count()).toBe(before);
  });
});
