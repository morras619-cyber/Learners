/**
 * Made-up practice history for the demo child Lindi, so the parent dashboard has something
 * to show on local and preview links. Never run in production. It goes through the real
 * practice code (same marking, mastery and XP rules), only with past dates.
 *
 * Lindi's story: good at multiplication, still finding division hard (2 sessions, so the
 * cautious rule flags it), one session of addition, and one session she stopped early.
 * Stage 34: yesterday she passed a mastery challenge on multiplication (7 of 8), so the star
 * shows on her topic page and her parent's progress list.
 */
import type { Db } from "@/db/client";
import { seededRng } from "@/practice/numbers";
import {
  scriptedAnswer,
  scriptedHelpAnswer,
  startPractice,
  submitAnswer,
  submitHelp,
} from "@/practice/session";
import { startMastery } from "@/practice/activities";

const HOUR = 3600_000;
const DAY = 24 * HOUR;

/** [topic code, days ago, share of answers right, questions answered] */
const HISTORY: [string, number, number, number][] = [
  ["G4-T1-05", 13, 0.8, 10],
  ["G4-T1-05", 11, 0.9, 10],
  ["G4-T2-02", 9, 0.3, 10],
  ["G4-T1-05", 8, 0.9, 10],
  ["G4-T1-05", 6, 1, 10],
  ["G4-T1-05", 5, 0.9, 10],
  ["G4-T2-02", 3, 0.3, 10],
  ["G4-T1-05", 2, 1, 10],
  ["G4-T1-03", 1, 0.7, 10],
  ["G4-T1-01", 0, 0.8, 4],
];

export async function seedDemoPractice(
  db: Db,
  { isProduction, now = new Date() }: { isProduction: boolean; now?: Date },
) {
  if (isProduction) throw new Error("Refusing to create demo practice in production.");
  const lindi = await db.learnerProfile.findFirst({
    where: {
      nickname: "Lindi",
      guardianLinks: { some: { user: { email: "demo.parent@example.com" } } },
    },
  });
  if (!lindi) return { created: 0 };
  if (await db.practiceSession.count({ where: { learnerProfileId: lindi.id } })) {
    return { created: 0 }; // already has history: safe to run again
  }
  const version = await db.curriculumVersion.findFirstOrThrow({ where: { isActive: true } });
  const rng = seededRng(2026);
  const helpRng = seededRng(4902);
  let created = 0;
  for (const [code, daysAgo, rightShare, answered] of HISTORY) {
    const topic = await db.topic.findUnique({
      where: { curriculumVersionId_code: { curriculumVersionId: version.id, code } },
    });
    if (!topic) continue;
    // Afternoons, after school (about 15:00-16:00 South African time).
    let at = new Date(now.getTime() - daysAgo * DAY - (daysAgo === 0 ? HOUR : 0));
    if (daysAgo > 0) at = new Date(Math.floor(at.getTime() / DAY) * DAY + 13 * HOUR);
    const id = await startPractice(db, lindi, topic.id, { allowDraftContent: true, rng, now: at });
    if (!id) continue;
    for (let i = 0; i < answered; i++) {
      const right = rng() < rightShare;
      const answer = await scriptedAnswer(db, id, i, right);
      const timeTakenMs = 8_000 + Math.floor(rng() * 35_000);
      at = new Date(at.getTime() + timeTakenMs);
      const r = await submitAnswer(
        db,
        lindi.id,
        { sessionId: id, index: i, answer, timeTakenMs },
        at,
        helpRng,
      );
      // Stage 49a: after a wrong answer Lindi tries again with help (its own made-up dice, so
      // the first tries above stay exactly as before).
      for (let step = 0; r.ok && r.help && step < 2; step++) {
        const help = await scriptedHelpAnswer(db, id, helpRng() < 0.6);
        if (!help) break;
        at = new Date(at.getTime() + 15_000);
        const h = await submitHelp(db, lindi.id, { sessionId: id, ...help }, at, helpRng);
        if (!h.ok || h.outcome !== "twin") break;
      }
    }
    created++;
  }
  const multiplication = await db.topic.findUnique({
    where: { curriculumVersionId_code: { curriculumVersionId: version.id, code: "G4-T1-05" } },
  });
  if (multiplication) {
    let at = new Date(Math.floor((now.getTime() - DAY) / DAY) * DAY + 14 * HOUR);
    const id = await startMastery(db, lindi, multiplication.id, {
      allowDraftContent: true,
      rng,
      now: at,
    });
    if (id) {
      const n = (
        (await db.practiceSession.findUniqueOrThrow({ where: { id } })).plan as {
          items: unknown[];
        }
      ).items.length;
      for (let i = 0; i < n; i++) {
        const answer = await scriptedAnswer(db, id, i, i !== 3);
        at = new Date(at.getTime() + 20_000);
        await submitAnswer(db, lindi.id, { sessionId: id, index: i, answer }, at);
      }
      created++;
    }
  }
  return { created };
}
