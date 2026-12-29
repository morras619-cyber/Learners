/**
 * Ten days with the one planner, for made-up children who always take the home's invitation, two
 * sittings a day, through the real check-up, practice and teaching code. The same days are played
 * once with the facts of FD-0098 left out ("before") and once with them ("after"). The rules below
 * are checked on every day; the sequences can be written to a file for a reader:
 *   PLANNER_WEEK=/tmp/week.txt npx vitest run --project db src/learning/planner/week.db.test.ts
 */
import { appendFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { learnerOptions } from "@/curriculum/browse";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import {
  completeLesson,
  scriptedDxAnswer,
  startCheckup,
  startSkillSession,
  submitDx,
} from "@/diagnosis/checkup";
import { setClassTopic } from "@/lib/class-topics";
import { resetConfigForTests } from "@/lib/config";
import { giveAccountConsent } from "@/lib/consent";
import { createChild, getChild } from "@/lib/learners";
import { startMemory } from "@/practice/activities";
import { helpRounds } from "@/practice/help-round";
import { seededRng } from "@/practice/numbers";
import { scriptedAnswer, startPractice, submitAnswer } from "@/practice/session";
import { driveSitting, wrongOf } from "../engine/__fixtures__/journeys";
import { startSkillSitting } from "../engine/sitting";
import type { TutorStep } from "../tutor";
import { plannerFacts } from "./facts";
import { plan } from "./plan";
import { startLessonRound } from "./start-help";
import type { Candidate } from "./types";

const db = testDb();
const drafts = { allowDraftContent: true };
const DAY = 86_400_000;
const START = new Date("2027-03-01T13:00:00Z").getTime();
const DAYS = 10;

beforeAll(async () => {
  vi.stubEnv("INTELLIGENT_HOME", "true");
  vi.stubEnv("TEACHING_ENGINE", "true");
  vi.stubEnv("ALLOW_DRAFT_CONTENT", "true");
  resetConfigForTests();
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
afterAll(async () => {
  vi.unstubAllEnvs();
  resetConfigForTests();
  await db.$disconnect();
});

/** How many of ten questions this child gets right on a topic, by its code and past help there. */
type Ability = (code: string, helped: number) => number;
type Story = {
  name: string;
  grade: number;
  language?: "en" | "af";
  inClass?: string;
  /** Rounds the child chose before the week: [topic code, days before]. */
  earlier: [string, number][];
  ability: Ability;
  days?: number;
  /** From this day on adults hear of it at every sitting: nothing helped, and nothing got better. */
  toldFrom?: number;
};
type Line = {
  day: number;
  topicId: string;
  code: string;
  what: string;
  ordinary: boolean;
  right: number;
  /** Was there other work to offer, that the child was not helped with already today? */
  otherWork: boolean;
};

let made = 0;
async function play(s: Story, withHelp: boolean): Promise<Line[]> {
  const parent = await db.user.create({
    data: { email: `week-${++made}@example.test`, emailVerified: true },
  });
  await giveAccountConsent(db, parent.id);
  const { id } = await createChild(db, parent.id, {
    nickname: "Lindi",
    gradeNumber: s.grade,
    avatarKey: "lion",
    language: s.language ?? "en",
    homeLanguage: s.language ?? "en",
    pin: "1234",
    consent: true,
  });
  const child = await getChild(db, parent.id, id);
  const device = await db.familyDevice.create({
    data: { userId: parent.id, tokenHash: `hash-week-${made}` },
  });
  let seed = 100;
  const rng = () => seededRng(seed++);
  const topicId = async (code: string) => (await db.topic.findFirstOrThrow({ where: { code } })).id;
  const skill = async (tid: string) =>
    s.ability(
      (await db.topic.findUniqueOrThrow({ where: { id: tid } })).code,
      (await helpRounds(db, child.id, { topicId: tid })).length,
    );

  /** A practice round to its end; mistakes are not tried again. */
  async function practise(sessionId: string, tid: string, at: Date) {
    const right = await skill(tid);
    const items = (
      (await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } })).plan as {
        items: unknown[];
      }
    ).items.length;
    let got = 0;
    for (let i = 0; i < items; i++) {
      const ok = (i * 7 + 3) % 10 < right;
      const answer = await scriptedAnswer(db, sessionId, i, ok);
      const now = new Date(at.getTime() + i * 20_000);
      await submitAnswer(
        db,
        child.id,
        { sessionId, index: i, answer, hintShown: false } as Parameters<typeof submitAnswer>[2],
        now,
        rng(),
      );
      // A wrong first answer opens help: the child leaves it, as a page closed and opened again.
      await db.$executeRaw`UPDATE app.practice_sessions SET plan = plan - 'pending' WHERE id = ${sessionId}::uuid`;
      if (ok) got++;
    }
    await db.practiceSession.updateMany({
      where: { id: sessionId, completedAt: null },
      data: { completedAt: at, questionCount: items, correctCount: got },
    });
    return got / items;
  }

  async function open(a: Candidate, at: Date): Promise<number> {
    const now = { ...drafts, now: at, rng: rng() };
    const step = a.detail as TutorStep | undefined;
    if (a.source === "difficulty") {
      const sid = await startLessonRound(db, device.id, child, a.topicId, { ...drafts, now: at });
      return practise(sid!, a.topicId, at);
    }
    if (a.source === "look_back") {
      const sid = await startMemory(db, child, { subjectCode: a.subjectCode }, now);
      return practise(sid!, a.topicId, at);
    }
    if (!a.source.startsWith("brain:")) {
      return practise((await startPractice(db, child, a.topicId, now))!, a.topicId, at);
    }
    const right = await skill(a.topicId);
    if (step?.kind === "journey") {
      const r = await startSkillSitting(db, child, step.skillId, at);
      if (r.ok)
        await driveSitting(db, child, r.sessionId, at, {
          answer: (q) => (right >= 5 ? q.answer : wrongOf(q)),
        });
      return right / 10;
    }
    if (step?.kind === "step" && step.step === "lesson") {
      await completeLesson(db, child, step.skillId, { ...now, explanation: step.explanation });
      return 1;
    }
    const r =
      step?.kind === "step"
        ? await startSkillSession(db, child, step.skillId, step.step as "guided", now)
        : await startCheckup(db, child, a.topicId, now);
    if (!r.ok) return right / 10;
    for (let i = 0; ; i++) {
      const row = await db.practiceSession.findUniqueOrThrow({ where: { id: r.sessionId } });
      const { items } = row.plan as { items: unknown[] };
      if (row.completedAt || i >= items.length || i > 40) break;
      const how = (i * 7 + 3) % 10 < right ? "right" : "wrong";
      const answer = await scriptedDxAnswer(db, r.sessionId, i, how);
      await submitDx(
        db,
        child.id,
        { sessionId: r.sessionId, index: i, answer },
        { ...drafts, now: new Date(at.getTime() + i * 20_000), rng: rng() },
      );
      await db.$executeRaw`UPDATE app.practice_sessions SET plan = plan - 'pending' WHERE id = ${r.sessionId}::uuid`;
    }
    return right / 10;
  }

  if (s.inClass)
    await setClassTopic(db, child.id, await topicId(s.inClass), learnerOptions(child, true));
  for (const [code, before] of s.earlier) {
    const tid = await topicId(code);
    const at = new Date(START - before * DAY);
    await practise(
      (await startPractice(db, child, tid, { ...drafts, now: at, size: 5, rng: rng() }))!,
      tid,
      at,
    );
  }

  const lines: Line[] = [];
  for (let day = 0; day < (s.days ?? DAYS); day++) {
    for (const turn of [0, 1]) {
      const at = new Date(START + day * DAY + turn * 3_600_000);
      const facts = await plannerFacts(db, parent.id, child.id, { ...drafts, now: at });
      if (!withHelp)
        for (const k of [
          "difficulties",
          "helpedToday",
          "workedToday",
          "checkedToday",
          "lookBack",
          "testedSoon",
        ] as const)
          delete facts[k];
      const p = plan(facts, "home");
      const told = p.forAdults.length > 0 ? " [grown-ups are told]" : "";
      if (!p.primary) {
        lines.push({
          day,
          topicId: "",
          code: "",
          what: `nothing${told}`,
          ordinary: false,
          right: 1,
          otherWork: false,
        });
        continue;
      }
      const a = p.primary;
      const way = (a.detail as { way?: string } | undefined)?.way;
      const { code, title } = await db.topic.findUniqueOrThrow({ where: { id: a.topicId } });
      const right = await open(a, at);
      lines.push({
        day,
        topicId: a.topicId,
        code,
        what: `${title.slice(0, 40)}: ${way ? `help (${way})` : a.source === "look_back" ? "look back" : `${a.kind}, ${a.purpose}`} -> ${Math.round(right * 100)}%${told}`,
        ordinary:
          a.kind === "practice" && ["class_topic", "next_topic", "calendar"].includes(a.source),
        right,
        otherWork: p.alternatives.some(
          (c) => c.topicId !== a.topicId && !facts.helpedToday?.includes(c.topicId),
        ),
      });
    }
  }
  return lines;
}

const STORIES: Story[] = [
  {
    name: "Grade 4, nothing right in division on two days, helped by the second way",
    grade: 4,
    earlier: [
      ["G4-T2-02", 2],
      ["G4-T2-02", 1],
    ],
    ability: (code, helped) => (code === "G4-T2-02" ? (helped >= 2 ? 9 : 0) : 8),
  },
  {
    name: "Grade 4, division stays hard; multiplication is the class topic",
    grade: 4,
    inClass: "G4-T1-05",
    earlier: [
      ["G4-T1-03", 9],
      ["G4-T2-02", 2],
      ["G4-T2-02", 1],
    ],
    ability: (code) => (code === "G4-T2-02" ? 1 : 9),
  },
  {
    name: "Grade 7, one poor round on integers",
    grade: 7,
    earlier: [["G7-T2-03", 1]],
    ability: (code, helped) => (code === "G7-T2-03" ? (helped >= 1 ? 8 : 2) : 7),
  },
  {
    name: "Grade 6, fractions never right: no check-up day after day",
    grade: 6,
    days: 14,
    // Both ways on days 1 and 2, its check-up on day 3, all with nothing right.
    toldFrom: 4,
    earlier: [
      ["G6-T2-05", 2],
      ["G6-T2-05", 1],
    ],
    ability: (code) => (code === "G6-T2-05" ? 0 : 8),
  },
  {
    name: "Grade 2 in Afrikaans, everything goes well",
    grade: 2,
    language: "af",
    earlier: [],
    ability: () => 9,
  },
];

describe("ten days of invitations", () => {
  it.each(STORIES)(
    "$name",
    async (story) => {
      const before = await play(story, false);
      const after = await play(story, true);
      if (process.env.PLANNER_WEEK) {
        const show = (l: Line[]) => l.map((x) => `  day ${x.day + 1}  ${x.what}`).join("\n");
        appendFileSync(
          process.env.PLANNER_WEEK,
          `\n${story.name}\nBEFORE\n${show(before)}\nAFTER\n${show(after)}\n`,
        );
      }
      after.forEach((x, i) => {
        // An ordinary round that went badly is never followed by the same ordinary round.
        const last = after.slice(0, i).findLast((y) => y.topicId === x.topicId);
        if (last && last.right < 0.5) expect(x.ordinary).toBe(false);
        // A topic that just went badly is not offered again on the same day, in any form.
        if (last && last.right < 0.5) expect(last.day).toBeLessThan(x.day);
        // Never two help rounds on one day.
        const today = after.filter((y) => y.day === x.day && y.what.includes("help ("));
        expect(today.length).toBeLessThanOrEqual(1);
      });
      // A check-up that went badly leads once more as help, never day after day: only when there is
      // no other work left at all is it still there to do (plan.ts, `choose`; open question 568).
      for (const code of new Set(after.map((x) => x.code))) {
        const bad = after.filter(
          (x) =>
            x.code === code &&
            x.right < 0.5 &&
            x.what.includes(": checkup, diagnose") &&
            x.otherWork,
        );
        expect(bad.length, code).toBeLessThanOrEqual(2);
      }
      expect(after.some((x) => x.what.includes("nothing ["))).toBe(false);
      if (story.toldFrom)
        for (const x of after.filter((l) => l.day + 1 >= story.toldFrom!))
          expect(x.what, `day ${x.day + 1}`).toContain("[grown-ups are told]");
    },
    600_000,
  );
});
