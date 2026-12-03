/**
 * The parent dashboard against the test database: figures, labels, suggestions, activity,
 * weekly summary - and that one family can never see another family's child.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedDemoPractice } from "@/db/demo-practice";
import { seedCurriculum, seedDemoFamily } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { giveAccountConsent } from "@/lib/consent";
import { ChildNotFoundError, createChild } from "@/lib/learners";
import { seededRng } from "@/practice/numbers";
import { startPractice, submitAnswer } from "@/practice/session";
import { childProgress, familyOverview, weeklySummary } from "./dashboard";

const db = testDb();
// Thursday 3 Dec 2026, 10:00 South African time
const NOW = new Date("2026-12-03T08:00:00Z");
const DAY = 24 * 3600_000;

let topicIds: Record<string, string> = {};

async function makeFamily(email: string, nickname: string) {
  const parent = await db.user.create({ data: { email, emailVerified: true } });
  await giveAccountConsent(db, parent.id);
  const child = await createChild(db, parent.id, {
    nickname,
    gradeNumber: 4,
    avatarKey: "lion",
    pin: "1234",
    consent: true,
  });
  return { parentId: parent.id, child: { id: child.id, gradeNumber: 4 } };
}

/** Play a session at `at`; `right` = share of answers right; `answered` how many questions. */
async function play(
  child: { id: string; gradeNumber: number },
  code: string,
  at: Date,
  right: number,
  answered = 10,
  msPerAnswer = 20_000,
) {
  const rng = seededRng(at.getTime());
  const id = (await startPractice(db, child, topicIds[code], {
    allowDraftContent: true,
    rng,
    now: at,
  }))!;
  const s = await db.practiceSession.findUniqueOrThrow({ where: { id } });
  const items = (s.plan as { items: { type: string; answer: string; choices?: string[] }[] }).items;
  let t = at.getTime();
  for (let i = 0; i < answered; i++) {
    const ok = i < Math.round(right * 10);
    const it = items[i];
    const answer =
      it.type === "numeric"
        ? ok
          ? it.answer
          : String(Number(it.answer) + 1)
        : String((it.choices!.indexOf(it.answer) + (ok ? 0 : 1)) % it.choices!.length);
    t += msPerAnswer;
    await submitAnswer(
      db,
      child.id,
      { sessionId: id, index: i, answer, timeTakenMs: msPerAnswer },
      new Date(t),
    );
  }
  return id;
}

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
  const topics = await db.topic.findMany({ select: { id: true, code: true } });
  topicIds = Object.fromEntries(topics.map((t) => [t.code, t.id]));
});
beforeEach(async () => {
  await db.user.deleteMany();
  await db.learnerProfile.deleteMany();
});
afterAll(() => db.$disconnect());

describe("family overview", () => {
  it("shows each child's last activity and this week's figures", async () => {
    const { parentId, child } = await makeFamily("a@example.com", "Lindi");
    await play(child, "G4-T1-05", new Date(NOW.getTime() - 8 * DAY), 0.8); // last week
    await play(child, "G4-T1-05", new Date(NOW.getTime() - 2 * DAY), 0.8); // Tuesday
    await play(child, "G4-T2-02", new Date(NOW.getTime() - 3600_000), 0.5, 4); // today, stopped
    const [card] = await familyOverview(db, parentId, NOW);
    expect(card.nickname).toBe("Lindi");
    expect(card.thisWeek).toEqual({ sessions: 2, minutes: 5, topics: 2 }); // 14 answers x 20s
    expect(card.lastActiveAt!.getTime()).toBe(NOW.getTime() - 3600_000 + 4 * 20_000);
    expect(card.locked).toBe(false);
  });

  it("a phone left on one question does not count as hours of practice", async () => {
    const { parentId, child } = await makeFamily("b@example.com", "Sipho");
    await play(child, "G4-T1-05", new Date(NOW.getTime() - DAY), 1, 2, 2 * 3600_000);
    const [card] = await familyOverview(db, parentId, NOW);
    expect(card.thisWeek.minutes).toBe(6); // 2 answers, each counted as at most 3 minutes
  });

  it("a child who has not practised shows nothing as zero, not as a problem", async () => {
    const { parentId } = await makeFamily("c@example.com", "Ayanda");
    const [card] = await familyOverview(db, parentId, NOW);
    expect(card.lastActiveAt).toBeNull();
    expect(card.thisWeek).toEqual({ sessions: 0, minutes: 0, topics: 0 });
  });
});

describe("one child's progress", () => {
  it("groups topics by subject and term with gentle labels, and lists recent sessions", async () => {
    const { parentId, child } = await makeFamily("d@example.com", "Lindi");
    await play(child, "G4-T1-05", new Date(NOW.getTime() - 3 * DAY), 0.7);
    await play(child, "G4-T2-02", new Date(NOW.getTime() - DAY), 0.5, 3);
    const p = await childProgress(db, parentId, child.id);
    expect(p.subjects).toHaveLength(1);
    expect(p.subjects[0].terms.map((t) => t.number)).toEqual([1, 2]);
    const labels = p.subjects[0].terms.flatMap((t) => t.topics.map((x) => x.label));
    for (const l of labels)
      expect(["Getting started", "Building confidence", "Strong"]).toContain(l);
    expect(JSON.stringify(p)).not.toMatch(/%|percent/i);
    expect(p.recent.map((r) => [r.topicTitle, r.finished, r.answered])).toEqual([
      ["WHOLE NUMBERS: DIVISION", false, 3],
      ["WHOLE NUMBERS: MULTIPLICATION", true, 10],
    ]);
    expect(p.showsDraft).toBe(true); // the curriculum is still draft
  });

  it("one bad session gives no suggestion; a second one does, with the figures behind it", async () => {
    const { parentId, child } = await makeFamily("e@example.com", "Lindi");
    await play(child, "G4-T2-02", new Date(NOW.getTime() - 4 * DAY), 0.2);
    expect((await childProgress(db, parentId, child.id)).suggestions).toEqual([]);
    await play(child, "G4-T2-02", new Date(NOW.getTime() - DAY), 0.2);
    const { suggestions } = await childProgress(db, parentId, child.id);
    expect(suggestions.length).toBeGreaterThan(0);
    for (const s of suggestions) {
      expect(s.topicTitle).toBe("WHOLE NUMBERS: DIVISION");
      expect(s.sessions).toBe(2);
      expect(s.answers).toBeGreaterThanOrEqual(6);
    }
  });
});

describe("families are kept apart", () => {
  it("a parent cannot open another family's child, or see them in any list", async () => {
    const a = await makeFamily("f@example.com", "Lindi");
    const b = await makeFamily("g@example.com", "Sipho");
    await play(b.child, "G4-T1-05", new Date(NOW.getTime() - DAY), 0.8);

    await expect(childProgress(db, a.parentId, b.child.id)).rejects.toBeInstanceOf(
      ChildNotFoundError,
    );
    await expect(childProgress(db, a.parentId, "not-a-uuid")).rejects.toBeInstanceOf(
      ChildNotFoundError,
    );
    const overview = await familyOverview(db, a.parentId, NOW);
    expect(overview.map((c) => c.nickname)).toEqual(["Lindi"]);
    const summary = await weeklySummary(db, a.parentId, NOW);
    expect(summary.children.map((c) => c.nickname)).toEqual(["Lindi"]);
    expect(summary.children[0].sessions).toBe(0);
  });
});

describe("weekly summary (for a later email)", () => {
  it("covers Monday to Monday and only that week's practice", async () => {
    const { parentId, child } = await makeFamily("h@example.com", "Lindi");
    await play(child, "G4-T1-05", new Date(NOW.getTime() - 8 * DAY), 0.8); // previous week
    await play(child, "G4-T1-05", new Date(NOW.getTime() - DAY), 0.8);
    await play(child, "G4-T2-02", new Date(NOW.getTime() - 2 * DAY), 0.2);
    await play(child, "G4-T2-02", new Date(NOW.getTime() - DAY), 0.2);
    const s = await weeklySummary(db, parentId, NOW);
    expect(s.version).toBe(1);
    expect(s.weekStart.toISOString()).toBe("2026-11-29T22:00:00.000Z");
    expect(s.weekEnd.toISOString()).toBe("2026-12-06T22:00:00.000Z");
    const [c] = s.children;
    expect(c.sessions).toBe(3);
    expect(c.topicsPractised.map((t) => t.title).sort()).toEqual([
      "WHOLE NUMBERS: DIVISION",
      "WHOLE NUMBERS: MULTIPLICATION",
    ]);
    expect(c.needsPractice).toEqual([{ title: "WHOLE NUMBERS: DIVISION", subject: "Mathematics" }]);
    // Only nickname and figures: nothing else about the child
    expect(Object.keys(c).sort()).toEqual(
      ["childId", "minutes", "needsPractice", "nickname", "sessions", "topicsPractised"].sort(),
    );
  });
});

describe("demo practice history", () => {
  it("is never created in production", async () => {
    await expect(seedDemoPractice(db, { isProduction: true })).rejects.toThrow(/production/);
  });

  it("gives the demo child a history once, and is safe to run again", async () => {
    await seedDemoFamily(db, { isProduction: false });
    const first = await seedDemoPractice(db, { isProduction: false, now: NOW });
    expect(first.created).toBeGreaterThan(5);
    const again = await seedDemoPractice(db, { isProduction: false, now: NOW });
    expect(again.created).toBe(0);
    const parent = await db.user.findUniqueOrThrow({ where: { email: "demo.parent@example.com" } });
    const [lindi] = await familyOverview(db, parent.id, NOW);
    const p = await childProgress(db, parent.id, lindi.id);
    expect(p.suggestions.length).toBeGreaterThan(0);
    expect(p.recent.length).toBeGreaterThan(5);
  });
});
