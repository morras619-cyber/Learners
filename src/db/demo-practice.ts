/**
 * Made-up practice history for the demo child Lindi, so the parent dashboard has something
 * to show on local and preview links. Never run in production. It goes through the real
 * practice code (same marking, mastery and XP rules), only with past dates.
 *
 * Lindi's story: good at multiplication, still finding division hard (2 sessions, so the
 * cautious rule flags it), one session of addition, and one session she stopped early.
 */
import type { Db } from "@/db/client";
import { seededRng } from "@/practice/numbers";
import { startPractice, submitAnswer } from "@/practice/session";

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
    const s = await db.practiceSession.findUniqueOrThrow({ where: { id } });
    const items = (s.plan as { items: { type: string; answer: string; choices?: string[] }[] })
      .items;
    for (let i = 0; i < answered; i++) {
      const item = items[i];
      const right = rng() < rightShare;
      let answer: string;
      if (item.type === "numeric") answer = right ? item.answer : String(Number(item.answer) + 1);
      else {
        const k = item.choices!.indexOf(item.answer);
        answer = String(right ? k : (k + 1) % item.choices!.length);
      }
      const timeTakenMs = 8_000 + Math.floor(rng() * 35_000);
      at = new Date(at.getTime() + timeTakenMs);
      await submitAnswer(db, lindi.id, { sessionId: id, index: i, answer, timeTakenMs }, at);
    }
    created++;
  }
  return { created };
}
