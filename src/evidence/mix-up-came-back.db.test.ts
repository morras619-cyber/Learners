/**
 * S2 (docs/specs/uei2-uei3-specification.md, section 2): three readers say "the same mix-up came
 * back" about one child: the evening help note (exams/help-tonight.ts), the parent's page
 * (dashboard/parent-parts.ts) and the planner (learning/planner/difficulty.ts). The planner's rule
 * is the one written down (docs/specs/recommendation-planner.md, "Once hard"): the child's own work,
 * among the latest answers (RECENT_WINDOW), at least MIX_UP_MIN times, in WEAK.minSessions rounds.
 *
 * Every answer here goes through the app's own round: made, answered, helped and stored by
 * practice/session.ts. Made-up children only; nothing here says that children learn.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { itemParts } from "@/dashboard/parent-parts";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { helpTonight } from "@/exams/help-tonight";
import { hardParts } from "@/learning/planner/difficulty";
import { giveAccountConsent } from "@/lib/consent";
import { createChild, getChild } from "@/lib/learners";
import { seededRng } from "@/practice/numbers";
import {
  createSession,
  questionsForTopics,
  scriptedAnswer,
  scriptedHelpAnswer,
  submitAnswer,
  submitHelp,
  type PracticeQuestion,
} from "@/practice/session";
import { evidenceOf } from "./child";

const db = testDb();
const NOW = new Date("2027-08-25T13:00:00Z");
const DAY = 86_400_000;
const DRAFTS = { allowDraftContent: true };
/** An ordinary mix-up of Grade 7 Natural Sciences: no Brain follows these skills by itself. */
const CODE = "MIXES_UP_HEAT_TRANSFER";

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
async function family() {
  const email = `came-back-${++made}@example.test`;
  const parent = await db.user.create({ data: { email, emailVerified: true } });
  await giveAccountConsent(db, parent.id);
  const c = await createChild(db, parent.id, {
    nickname: "Neo",
    gradeNumber: 7,
    avatarKey: "lion",
    pin: "1234",
    consent: true,
  });
  const child = await getChild(db, parent.id, c.id);
  const { objective } = await db.question.findFirstOrThrow({
    where: {
      content: { path: ["mixUpText", CODE], not: "null" as never },
      objective: { topic: { grade: { number: 7 } } },
    },
    orderBy: { authoredKey: "asc" },
    include: { objective: { include: { topic: { include: { subject: true } } } } },
  });
  const pool = (await questionsForTopics(db, child, [objective.topicId], true))
    .filter((q) => q.source === "authored")
    .sort((a, b) => a.authoredKey!.localeCompare(b.authoredKey!));
  return { child, topic: objective.topic, pool };
}
type Family = Awaited<ReturnType<typeof family>>;

const shows = (q: PracticeQuestion) => {
  const c = q.content as { format?: string; mixUps?: Record<string, string> } | null;
  return c?.format === "choose_one" && Object.values(c.mixUps ?? {}).includes(CODE);
};
/** The parts of the topic that have such a question, and everything asked about them. */
function partsOf(f: Family) {
  const ids = [...new Set(f.pool.filter(shows).map((q) => q.objectiveId))];
  return ids.map((id) => {
    const all = f.pool.filter((q) => q.objectiveId === id);
    return { mixed: all.filter(shows), others: all.filter((q) => !shows(q)), all };
  });
}

type Asked = { q: PracticeQuestion; how: "right" | "mix-up"; hint?: true };
const right = (q: PracticeQuestion): Asked => ({ q, how: "right" });
const mixUp = (q: PracticeQuestion): Asked => ({ q, how: "mix-up" });

/** One round `ago` days back, played as on the screen: after a wrong answer comes the help. */
async function round(f: Family, ago: number, asked: Asked[]) {
  const at = new Date(NOW.getTime() - ago * DAY);
  const id = (await createSession(
    db,
    f.child,
    f.topic.id,
    asked.map((a) => a.q),
    { ...DRAFTS, activity: "round", inOrder: true, size: asked.length, now: at, rng: seededRng(7) },
  ))!;
  let minute = 0;
  const clock = () => new Date(at.getTime() + ++minute * 60_000);
  for (const [index, a] of asked.entries()) {
    const { plan } = await db.practiceSession.findUniqueOrThrow({ where: { id } });
    const item = (plan as unknown as { items: { mark: { mixUps?: Record<string, string> } }[] })
      .items[index];
    const answer =
      a.how === "right"
        ? await scriptedAnswer(db, id, index, true)
        : Object.entries(item.mark.mixUps!).find(([, code]) => code === CODE)![0];
    const input = { sessionId: id, index, answer, ...(a.hint && { hintShown: true }) };
    const r = await submitAnswer(db, f.child.id, input, clock(), seededRng(index));
    expect(r, `question ${index}`).toMatchObject({ ok: true, correct: a.how === "right" });
    for (let help; (help = await scriptedHelpAnswer(db, id, true));) {
      const h = await submitHelp(db, f.child.id, { sessionId: id, ...help }, clock(), seededRng(3));
      expect(h.ok).toBe(true);
    }
  }
}

/** What each of the three says about this child's topic today. */
async function readers(f: Family) {
  const evidence = await evidenceOf(db, f.child.id);
  const asTopic = { topicId: f.topic.id, alone: false, progress: [], practisable: 1 };
  const page = (await itemParts(db, f.child.id, evidence, [asTopic], "en")).get(f.topic.id)!;
  const opts = { ...DRAFTS, now: NOW };
  const note = await helpTonight(db, f.child, f.topic, f.topic.subject.code, opts);
  const plan = await hardParts(db, f.child, f.topic.id, opts);
  return {
    note: note.watchOut?.kind === "own",
    page: page.mixUps.length > 0,
    planner: plan.objectives.size > 0,
  };
}
const ALL = { note: true, page: true, planner: true };
const NONE = { note: false, page: false, planner: false };

describe("controls: where the three already agree", () => {
  it("once in each of two rounds, alone and on new questions: all three say it came back", async () => {
    const f = await family();
    const [a, b, c] = partsOf(f);
    await round(f, 4, [...c.all.slice(0, 4).map(right), mixUp(a.mixed[0])]);
    await round(f, 2, [...c.all.slice(4, 8).map(right), mixUp(b.mixed[0])]);
    expect(await readers(f)).toEqual(ALL);
  });

  it("one wrong answer never says it", async () => {
    const f = await family();
    const [a, , c] = partsOf(f);
    await round(f, 2, [...c.all.slice(0, 4).map(right), mixUp(a.mixed[0])]);
    expect(await readers(f)).toEqual(NONE);
  });

  it("another family's child is told nothing of it", async () => {
    const f = await family();
    const [a, b, c] = partsOf(f);
    await round(f, 4, [...c.all.slice(0, 4).map(right), mixUp(a.mixed[0])]);
    await round(f, 2, [...c.all.slice(4, 8).map(right), mixUp(b.mixed[0])]);
    expect(await readers(await family())).toEqual(NONE);
    expect(await readers(f)).toEqual(ALL);
  });
});

describe("S2: the evening note says it where the written rule does not", () => {
  // GAP S2: help-tonight.ts counts answers, not rounds.
  it("twice in ONE round is one bad moment, not coming back", async () => {
    const f = await family();
    const [a, b, c] = partsOf(f);
    await round(f, 2, [...c.all.slice(0, 3).map(right), mixUp(a.mixed[0]), mixUp(b.mixed[0])]);
    expect(await readers(f)).toEqual(NONE);
  });

  // GAP S2: help-tonight.ts reads 60 days, not the latest own answers.
  it("after ten later right answers alone, on those same parts, it is over", async () => {
    const f = await family();
    const [a, b, c] = partsOf(f);
    const [x, y] = [a.mixed[0], b.mixed[0]];
    await round(f, 20, [...c.all.slice(0, 4).map(right), mixUp(x)]);
    await round(f, 18, [...c.all.slice(4, 8).map(right), mixUp(y)]);
    const later = [...a.all.filter((q) => q !== x), ...b.all.filter((q) => q !== y)];
    expect(later.length).toBeGreaterThanOrEqual(10);
    await round(f, 6, later.slice(0, 5).map(right));
    await round(f, 4, later.slice(5, 10).map(right));
    expect(await readers(f)).toEqual(NONE);
  });

  // GAP S2: help-tonight.ts never asks whether the answer was the child's own work.
  it("after a hint both times, it is not the child's own work", async () => {
    const f = await family();
    const [a, b, c] = partsOf(f);
    const withHint = (q: PracticeQuestion): Asked => ({ ...mixUp(q), hint: true });
    await round(f, 4, [...c.all.slice(0, 4).map(right), withHint(a.mixed[0])]);
    await round(f, 2, [...c.all.slice(4, 8).map(right), withHint(b.mixed[0])]);
    expect(await db.attempt.count({ where: { hintShown: true, isCorrect: false } })).toBe(2);
    expect(await readers(f)).toEqual(NONE);
  });

  // GAP S2: help-tonight.ts counts the same question again as a second sighting.
  it("the same question met again is no second sighting", async () => {
    const f = await family();
    const [a, , c] = partsOf(f);
    await round(f, 4, [...c.all.slice(0, 4).map(right), mixUp(a.mixed[0])]);
    await round(f, 2, [...c.all.slice(4, 8).map(right), mixUp(a.mixed[0])]);
    expect(await readers(f)).toEqual(NONE);
  });
});

describe("S2: other histories where the three disagree", () => {
  // GAP S2, the other way round: 60 days hide from the note what the page and the planner say.
  it("still among the latest answers, but longer ago than 60 days: one answer everywhere", async () => {
    const f = await family();
    const [a, b, c] = partsOf(f);
    await round(f, 72, [...c.all.slice(0, 4).map(right), mixUp(a.mixed[0])]);
    await round(f, 70, [...c.all.slice(4, 8).map(right), mixUp(b.mixed[0])]);
    const r = await readers(f);
    expect(r).toEqual({ note: r.planner, page: r.planner, planner: r.planner });
  });

  // OPEN QUESTION for a teacher, not decided here: the planner's ten leave out right answers on parts
  // where nothing went wrong (its approved behaviour, open question 617, beside 572); the page's and
  // the note's ten do not. So the two that a parent reads agree, and say nothing any more, while the
  // planner still offers help. Whoever answers the question changes the last line.
  it("after ten later right answers on ANOTHER part: what a parent reads is one answer", async () => {
    const f = await family();
    const [a, b, c, d, e] = partsOf(f);
    await round(f, 20, [...c.all.slice(0, 4).map(right), mixUp(a.mixed[0])]);
    await round(f, 18, [...c.all.slice(4, 8).map(right), mixUp(b.mixed[0])]);
    await round(f, 6, d.all.slice(0, 5).map(right));
    await round(f, 4, e.all.slice(0, 5).map(right));
    const r = await readers(f);
    expect({ note: r.note, page: r.page }).toEqual({ note: false, page: false });
    expect(r.planner, "the planner's difference, an open question").toBe(true);
  });
});
