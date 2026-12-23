/**
 * Made-up learning history for the demo child Thabo (Grade 6), so the parent report and the
 * child's next steps have something to show on local and preview links. Never run in
 * production. It goes through the real code (same questions, marking, evidence rules and
 * learning loop), only with past dates.
 *
 * Thabo's story, over about four weeks (Stage 24e):
 *  - 3 check-ups: comfortable with most of fractions, but equivalent fractions need help, and
 *    he adds fractions by adding the tops and the bottoms;
 *  - equivalent fractions: lesson, practice, "show what you learnt" 5 of 5, and right again in
 *    the re-check about a week later: Learnt;
 *  - adding fractions: a first round ends "not yet" (2 of 5), a second round "learn it another
 *    way" ends "nearly" (3 of 5). Next: practise on his own once more.
 * He practises on his own the day after each lesson (MIF1.2, 20 December 2026): answers on the
 * lesson's own day show recall straight after teaching, not his own later work.
 */
import type { Db } from "@/db/client";
import {
  completeLesson,
  scriptedDxAnswer,
  scriptedDxHelp,
  startCheckup,
  startSkillSession,
  submitDx,
  submitDxHelp,
} from "@/diagnosis/checkup";
import { saDay } from "@/diagnosis/evidence";
import { seededRng } from "@/practice/numbers";

const HOUR = 3600_000;
const DAY = 24 * HOUR;
const MIX_UP = "ADDS_TOPS_AND_BOTTOMS";

type Item = { skillCode: string; laterRecheck?: boolean; q: { wrong: object } };
type How = "right" | "wrong" | { misconception: string };
/** How Thabo answers question i of a session. */
type Answer = (item: Item, i: number) => How;

const addingMixUp = (it: Item): How =>
  Object.values(it.q.wrong).includes(MIX_UP) ? { misconception: MIX_UP } : "wrong";

export async function seedDemoCheckups(
  db: Db,
  { isProduction, now = new Date() }: { isProduction: boolean; now?: Date },
) {
  if (isProduction) throw new Error("Refusing to create demo check-ups in production.");
  const thabo = await db.learnerProfile.findFirst({
    where: {
      nickname: "Thabo",
      guardianLinks: { some: { user: { email: "demo.parent@example.com" } } },
    },
  });
  if (!thabo) return { created: 0 };
  const loopKinds = ["checkup", "lesson", "guided", "independent", "retest"] as const;
  const had = await db.practiceSession.groupBy({
    by: ["kind"],
    where: { learnerProfileId: thabo.id, kind: { in: [...loopKinds] } },
    _count: { _all: true },
  });
  const has = (kind: string) => had.some((h) => h.kind === kind);
  if (has("retest") && !(await practisedOnLessonDay(db, thabo.id))) return { created: 0 }; // already has this story: safe to run again
  if (has("checkup")) {
    // An older made-up story (Stage 22, check-ups only; or Stage 24, practising on his own on
    // the lesson's day): replace it with this one. Demo child only, never in production;
    // answers and XP of those sessions go with them.
    await db.practiceSession.deleteMany({
      where: { learnerProfileId: thabo.id, kind: { in: [...loopKinds] } },
    });
  }
  const version = await db.curriculumVersion.findFirstOrThrow({ where: { isActive: true } });
  const topic = await db.topic.findUnique({
    where: { curriculumVersionId_code: { curriculumVersionId: version.id, code: "G6-T2-05" } },
  });
  if (!topic) return { created: 0 };
  const skills = await db.diagnosticSkill.findMany({
    where: { topicId: topic.id },
    select: { id: true, code: true },
  });
  const skillId = (code: string) => skills.find((s) => s.code === code)!.id;

  const opts = { allowDraftContent: true };
  let created = 0;
  let seed = 60;
  /** Afternoons, after school (about 15:00 South African time), plus some minutes. */
  const when = (daysAgo: number, minutes = 0) =>
    new Date(
      Math.floor((now.getTime() - daysAgo * DAY) / DAY) * DAY + 13 * HOUR + minutes * 60_000,
    );

  async function answerAll(sessionId: string, at: Date, how: Answer, hintsFrom = Infinity) {
    for (let i = 0; ; i++) {
      const s = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
      const items = (s.plan as { items: Item[] }).items;
      if (i >= items.length) break;
      const answer = await scriptedDxAnswer(db, sessionId, i, how(items[i], i));
      at = new Date(at.getTime() + 30_000);
      await submitDx(
        db,
        thabo!.id,
        { sessionId, index: i, answer, hintShown: i >= hintsFrom },
        { ...opts, now: at, rng: seededRng(seed++) },
      );
      // Stage 49a: after a wrong answer in practice, Thabo tries again with help (made up).
      for (let step = 0; step < 3; step++) {
        const help = await scriptedDxHelp(db, sessionId, helpRng() < 0.6);
        if (!help) break;
        at = new Date(at.getTime() + 20_000);
        await submitDxHelp(
          db,
          thabo!.id,
          { sessionId, ...help },
          { ...opts, now: at, rng: seededRng(seed++) },
        );
      }
    }
  }
  const helpRng = seededRng(4903);

  async function checkup(daysAgo: number, how: Answer) {
    const at = when(daysAgo);
    const r = await startCheckup(db, thabo!, topic!.id, {
      ...opts,
      now: at,
      rng: seededRng(seed++),
    });
    if (!r.ok) return;
    await answerAll(r.sessionId, at, how);
    created++;
  }

  async function step(
    code: string,
    kind: "lesson" | "guided" | "independent" | "retest",
    daysAgo: number,
    minutes: number,
    how: Answer = () => "right",
    explanation: 1 | 2 = 1,
  ) {
    const at = when(daysAgo, minutes);
    if (kind === "lesson") {
      await completeLesson(db, thabo!, skillId(code), { ...opts, now: at, explanation });
      created++;
      return;
    }
    const r = await startSkillSession(db, thabo!, skillId(code), kind, {
      ...opts,
      now: at,
      rng: seededRng(seed++),
    });
    if (!r.ok) return;
    // In "practise with hints" he opens the hint on the last few questions.
    await answerAll(r.sessionId, at, how, kind === "guided" ? 6 : Infinity);
    created++;
  }

  const firstOf =
    (right: number): Answer =>
    (_, i) =>
      i < right ? "right" : "wrong";
  const everyOther: Answer = (_, i) => (i % 2 === 0 ? "right" : "wrong");

  // Weeks 1: three check-ups.
  const before: Answer = (it) =>
    it.skillCode === "FR6-EQUIV"
      ? "wrong"
      : it.skillCode === "FR6-ADDSUB" || it.skillCode === "FR5-ADDSUB"
        ? addingMixUp(it)
        : "right";
  for (const d of [27, 25, 23]) await checkup(d, before);

  // Equivalent fractions: one round, learnt.
  await step("FR6-EQUIV", "lesson", 22, 0);
  await step("FR6-EQUIV", "guided", 22, 10, everyOther);
  await step("FR6-EQUIV", "independent", 21, 0, (_, i) => (i === 2 ? "wrong" : "right"));
  await step("FR6-EQUIV", "retest", 20, 0);

  // Week 3: a check-up (with the re-check a week later on equivalent fractions, all right).
  const later: Answer = (it) =>
    it.skillCode === "FR6-ADDSUB" || it.skillCode === "FR5-ADDSUB" ? addingMixUp(it) : "right";
  await checkup(13, later);

  // Adding fractions, round 1: not yet (2 of 5).
  await step("FR6-ADDSUB", "lesson", 12, 0);
  await step("FR6-ADDSUB", "guided", 12, 10, everyOther);
  await step("FR6-ADDSUB", "independent", 11, 0, (it, i) => (i < 4 ? "right" : addingMixUp(it)));
  await step("FR6-ADDSUB", "retest", 10, 0, firstOf(2));

  // Round 2, the other explanation: nearly (3 of 5).
  await step("FR6-ADDSUB", "lesson", 6, 0, undefined, 2);
  await step("FR6-ADDSUB", "guided", 6, 10, (_, i) => (i === 1 ? "wrong" : "right"));
  await step("FR6-ADDSUB", "independent", 5, 0, (_, i) => (i % 3 === 2 ? "wrong" : "right"));
  // Every other question right (3 of 5), including the two that could show the adding mix-up:
  // a right answer counts against a mix-up only if its own question could show it (FX1).
  await step("FR6-ADDSUB", "retest", 4, 0, everyOther);

  return { created };
}

/** The Stage 24 story: "practise on my own" on the same South African day as a lesson. */
async function practisedOnLessonDay(db: Db, learnerId: string) {
  const sessions = await db.practiceSession.findMany({
    where: { learnerProfileId: learnerId, kind: { in: ["lesson", "independent"] } },
    select: { kind: true, skillId: true, startedAt: true },
  });
  const lessonDays = new Set(
    sessions.filter((s) => s.kind === "lesson").map((s) => `${s.skillId} ${saDay(s.startedAt)}`),
  );
  return sessions.some(
    (s) => s.kind === "independent" && lessonDays.has(`${s.skillId} ${saDay(s.startedAt)}`),
  );
}
