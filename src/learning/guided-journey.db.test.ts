/**
 * P0.1/P0.2 (founder, 19 December 2026): the whole guided Grade 6 fractions journey, as the
 * child's one "Start learning" button drives it, for made-up children with different knowledge.
 * Every day the tutor (src/learning/tutor.ts) names the next activity and the child does it
 * through the same server functions the phone's routes call: check-up, lesson, planned step,
 * teaching sitting, practice. Nothing here is evidence that the app helps real children learn;
 * it shows that the connected system behaves sensibly for very different learners.
 */
import { writeFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { giveAccountConsent } from "@/lib/consent";
import { createChild } from "@/lib/learners";
import { resetConfigForTests } from "@/lib/config";
import {
  completeLesson,
  dxView,
  startCheckup,
  submitDx,
  submitDxHelp,
  type Learner,
} from "@/diagnosis/checkup";
import { startPlannedStep } from "@/diagnosis/report";
import type { DxQuestion } from "@/diagnosis/generators";
import { checkupFocus, tutorNextStep, type TutorStep } from "./tutor";
import {
  finishJourneyLesson,
  sittingView,
  startExtraPractice,
  startSkillSitting,
  submitJourneyAnswer,
  submitJourneyHelp,
} from "./engine/sitting";

const db = testDb();
const START = new Date("2027-03-01T07:00:00Z");
const day = (d: number, hour = 0) => new Date(START.getTime() + d * 86_400_000 + hour * 3_600_000);
const opts = (now: Date) => ({ allowDraftContent: true, now, rng: seeded(now.getTime()) });
function seeded(seed: number) {
  let s = seed % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

type Item = { skillCode: string; q: DxQuestion };
/**
 * A made-up child. `gap` holds the mix-ups they bring, each with the skills that must each have
 * been taught (a lesson finished) before it goes away; null: it never goes away on the app's
 * teaching alone. Right answers everywhere else.
 */
type Profile = { name: string; gap: Record<string, string[] | null> };
type Child = Profile & { learner: Learner; taught: Set<string>; log: string[] };

function answerFor(c: Child, item: Item): string {
  for (const [code, needs] of Object.entries(c.gap)) {
    if (needs && needs.every((k) => c.taught.has(k))) continue;
    const wrong = Object.entries(item.q.wrong).find(([, m]) => m === code)?.[0];
    if (wrong) return wrong;
  }
  return item.q.answer;
}

async function makeChild(p: Profile, n: number): Promise<Child> {
  const parent = await db.user.create({
    data: { email: `guided-${n}@example.com`, emailVerified: true },
  });
  await giveAccountConsent(db, parent.id);
  const child = await createChild(db, parent.id, {
    nickname: p.name,
    gradeNumber: 6,
    avatarKey: "lion",
    pin: "1234",
    consent: true,
  });
  const learner = await db.learnerProfile.findUniqueOrThrow({
    where: { id: child.id },
    select: { id: true, gradeNumber: true, language: true, homeLanguage: true, artForms: true },
  });
  return { ...p, learner, taught: new Set(), log: [] };
}

async function planItem(sessionId: string, index: number): Promise<Item> {
  const s = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
  return (s.plan as unknown as { items: Item[] }).items[index];
}

/** A check-up or planned step session, answered to the end. Returns right/total. */
async function dxSession(c: Child, sessionId: string, now: Date) {
  let right = 0;
  let total = 0;
  for (let guard = 0; guard < 200; guard++) {
    const v = (await dxView(db, c.learner.id, sessionId))!;
    if (v.completed) return `${right}/${total}`;
    if (v.help) {
      await submitDxHelp(
        db,
        c.learner.id,
        { sessionId, index: v.index, step: v.help.step, gaveUp: true },
        opts(now),
      );
      continue;
    }
    const item = await planItem(sessionId, v.index);
    const answer = answerFor(c, item);
    total++;
    if (answer === item.q.answer) right++;
    const r = await submitDx(db, c.learner.id, { sessionId, index: v.index, answer }, opts(now));
    expect(r.ok).toBe(true);
  }
  throw new Error("session did not end");
}

/** A teaching sitting (or extra practice) to the end. */
async function sitting(c: Child, sessionId: string, code: string, now: Date) {
  let right = 0;
  let total = 0;
  for (let guard = 0; guard < 300; guard++) {
    const v = (await sittingView(db, c.learner.id, sessionId))!;
    if (v.completed) return { score: `${right}/${total}`, end: v.end };
    if (v.lesson) {
      c.taught.add(code);
      expect(await finishJourneyLesson(db, c.learner, sessionId, v.lesson, now)).toBe(true);
      continue;
    }
    if (v.help) {
      await submitJourneyHelp(
        db,
        c.learner,
        { sessionId, index: v.index, step: v.help.step, gaveUp: true },
        now,
      );
      continue;
    }
    const item = await planItem(sessionId, v.index);
    const answer = answerFor(c, item);
    total++;
    if (answer === item.q.answer) right++;
    const r = await submitJourneyAnswer(db, c.learner, { sessionId, index: v.index, answer }, now);
    expect(r.ok).toBe(true);
  }
  throw new Error("sitting did not end");
}

const skillCode = async (id: string) =>
  (await db.diagnosticSkill.findUniqueOrThrow({ where: { id } })).code;

/** Do what the tutor names, as the phone does. Returns a line for the log, or null at rest. */
async function act(c: Child, step: TutorStep, now: Date): Promise<string | null> {
  switch (step.kind) {
    case "none":
    case "rest":
      return null;
    case "checkup": {
      // As the routes do: the check-up looks back when the tutor would.
      const focus = await checkupFocus(db, c.learner, step.topicId, opts(now));
      const r = await startCheckup(db, c.learner, step.topicId, { ...opts(now), focus });
      if (!r.ok) return `check-up refused: ${r.reason}`;
      const on = focus.length ? ` ${(await Promise.all(focus.map(skillCode))).join("+")}` : "";
      return `check-up (${step.why}${on}) ${await dxSession(c, r.sessionId, now)}`;
    }
    case "step": {
      const code = await skillCode(step.skillId);
      const r = await startPlannedStep(
        db,
        c.learner,
        step.topicId,
        step.skillId,
        step.step,
        opts(now),
      );
      if (!r.ok) return `${step.step} ${code} refused: ${r.reason}`;
      if (r.kind === "lesson") {
        c.taught.add(code);
        await completeLesson(db, c.learner, step.skillId, {
          ...opts(now),
          explanation: r.explanation,
        });
        return `lesson ${code} (explanation ${r.explanation}, ${step.why})`;
      }
      return `${step.step} ${code} ${await dxSession(c, r.sessionId, now)}`;
    }
    case "journey":
    case "practice": {
      const code = await skillCode(step.skillId);
      const r =
        step.kind === "journey"
          ? await startSkillSitting(db, c.learner, step.skillId, now)
          : await startExtraPractice(db, c.learner, step.skillId, now);
      if (!r.ok) return `${step.kind} ${code} refused: ${r.reason}`;
      const s = await sitting(c, r.sessionId, code, now);
      const end = s.end?.finished ? ` -> ${s.end.finished}` : "";
      return `${step.kind === "journey" ? `teaching (${step.why})` : "practice"} ${code} ${s.score}${end}`;
    }
  }
}

/** Up to `days` days, at most five activities a day (a child stops before that). */
async function live(c: Child, days: number) {
  for (let d = 0; d < days; d++) {
    for (let k = 0; k < 3; k++) {
      const now = day(d, k);
      const step = await tutorNextStep(db, c.learner, opts(now));
      const line = await act(c, step, now);
      if (line === null) {
        c.log.push(`day ${d + 1}: rest${step.kind === "rest" ? ` (${step.why})` : ""}`);
        break;
      }
      c.log.push(`day ${d + 1}: ${line}`);
      if (/refused/.test(line)) break;
    }
  }
  return c.log;
}

beforeAll(async () => {
  process.env.ALLOW_DRAFT_CONTENT = "true";
  process.env.TEACHING_ENGINE = "true";
  resetConfigForTests();
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
afterAll(async () => {
  delete process.env.TEACHING_ENGINE;
  delete process.env.ALLOW_DRAFT_CONTENT;
  resetConfigForTests();
  await db.$disconnect();
});

const lines = (log: string[], re: RegExp) => log.filter((l) => re.test(l));
const dayOf = (l: string) => Number(/^day (\d+):/.exec(l)![1]);
/** The safeguards every child's month must keep. */
function expectSafeJourney(log: string[]) {
  expect(lines(log, /refused/)).toEqual([]);
  // At most one practice sitting a day.
  const practiceDays = lines(log, /: practice /).map(dayOf);
  expect(new Set(practiceDays).size).toBe(practiceDays.length);
  // Never a practice again straight after one with nothing right, without teaching progress.
  const zeroPractice = lines(log, /: practice .* 0\//);
  expect(zeroPractice.length).toBeLessThanOrEqual(1);
}

describe("the guided Grade 6 fractions journey, made-up children (P0.1/P0.2)", () => {
  const logs = new Map<string, string[]>();
  beforeAll(async () => {
    const profiles: Profile[] = [
      // Knows Grade 6 fractions already.
      { name: "Ayanda", gap: {} },
      // One mix-up that a lesson on adding and subtracting fixes.
      { name: "Sipho", gap: { ADDS_TOPS_AND_BOTTOMS: ["FR6-ADDSUB"] } },
      // A missing earlier idea (equivalent fractions) behind the adding trouble.
      {
        name: "Lerato",
        gap: {
          EQUIV_CHANGES_ONE_PART: ["FR6-EQUIV"],
          NO_COMMON_DENOMINATOR: ["FR6-EQUIV", "FR6-ADDSUB"],
        },
      },
      // A mix-up the app's teaching does not fix: a grown-up should be called in.
      { name: "Marike", gap: { WHOLE_NUMBER_THINKING: null } },
    ];
    for (const [n, p] of profiles.entries()) {
      const c = await makeChild(p, n);
      logs.set(p.name, await live(c, 30));
    }
    if (process.env.GUIDED_LOG) {
      const out = [...logs].map(([name, log]) => `${name}\n  ` + log.join("\n  "));
      writeFileSync(process.env.GUIDED_LOG, out.join("\n\n") + "\n");
    }
  }, 600_000);

  it("Ayanda (knows it): a short first check-up, no teaching she does not need, then a check-up a week later to see what stuck", () => {
    const log = logs.get("Ayanda")!;
    expectSafeJourney(log);
    expect(log[0]).toMatch(/^day 1: check-up \(discover\)/);
    expect(lines(log, /teaching|lesson|practice|guided|independent|retest/)).toEqual([]);
    const memory = lines(log, /check-up \(memory_check\)/).map(dayOf);
    expect(memory.length).toBeGreaterThanOrEqual(2);
    expect(memory[0]).toBeGreaterThanOrEqual(8);
    expect(log.at(-1)).toMatch(/rest \(well_done\)/);
  });

  it("Sipho (one mix-up): taught it, practised while learning, never practised while a memory check waits, can do it alone", () => {
    const log = logs.get("Sipho")!;
    expectSafeJourney(log);
    const firstTeach = lines(log, /teaching \(teach\) FR6-ADDSUB/)[0];
    expect(dayOf(firstTeach)).toBeLessThanOrEqual(3);
    expect(lines(log, /FR6-ADDSUB .* -> alone/)).toHaveLength(1);
    // The journey reached "can do it alone" on day 7: no practice until its memory check.
    expect(
      lines(log, /: practice /)
        .map(dayOf)
        .filter((d) => d > 7 && d < 14),
    ).toEqual([]);
    // No lesson again for a skill the journey taught well (the weekly check-up kept the
    // Brain's evidence fresh).
    expect(lines(log, /: lesson FR6-ADDSUB/)).toEqual([]);
  });

  it("Lerato (missing earlier idea): looks back, finds equivalent fractions, teaches them first, then adding works", () => {
    const log = logs.get("Lerato")!;
    expectSafeJourney(log);
    const lookBack = lines(log, /check-up \(look_back .*FR6-EQUIV/);
    expect(lookBack.length).toBeGreaterThanOrEqual(1);
    const equivLesson = lines(log, /: lesson FR6-EQUIV/)[0];
    expect(equivLesson).toBeDefined();
    expect(log.indexOf(lookBack[0])).toBeLessThan(log.indexOf(equivLesson));
    // Adding unlike fractions shown alone afterwards (fresh questions, no help).
    const passed = lines(log, /: (retest|independent) FR6-ADDSUB (5\/5|6\/6)/)[0];
    expect(passed).toBeDefined();
    expect(log.indexOf(equivLesson)).toBeLessThan(log.indexOf(passed));
    expect(dayOf(passed)).toBeLessThanOrEqual(7);
    expect(lines(log, /grown-up/)).toEqual([]);
  });

  it("Marike (the app cannot fix it): a grown-up is called in, and the same mix-up is then given a rest", () => {
    const log = logs.get("Marike")!;
    expectSafeJourney(log);
    const referral = lines(log, /FR6-COMPARE .* -> grown-up/)[0];
    expect(referral).toBeDefined();
    const after = log.slice(log.indexOf(referral) + 1);
    expect(lines(after, /teaching|lesson|practice|guided/)).toEqual([]);
    expect(lines(after, /rest \(grown_up\)/).length).toBeGreaterThan(0);
  });
});
