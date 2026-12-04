/**
 * Made-up check-up history for the demo child Thabo (Grade 6), so the parent check-up report
 * has something to show on local and preview links. Never run in production. It goes through
 * the real check-up code (same questions, marking and evidence rules), only with past dates.
 *
 * Thabo's story: comfortable with most of fractions, but adds fractions by adding the tops and
 * the bottoms (3 check-ups on 3 different days, so there is enough evidence to say so).
 */
import type { Db } from "@/db/client";
import { scriptedDxAnswer, startCheckup, submitDx } from "@/diagnosis/checkup";
import { seededRng } from "@/practice/numbers";

const HOUR = 3600_000;
const DAY = 24 * HOUR;
const DAYS_AGO = [6, 4, 2];
const ADDING = ["FR6-ADDSUB", "FR5-ADDSUB"];
const MIX_UP = "ADDS_TOPS_AND_BOTTOMS";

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
  if (await db.practiceSession.count({ where: { learnerProfileId: thabo.id, kind: "checkup" } })) {
    return { created: 0 }; // already has history: safe to run again
  }
  const version = await db.curriculumVersion.findFirstOrThrow({ where: { isActive: true } });
  const topic = await db.topic.findUnique({
    where: { curriculumVersionId_code: { curriculumVersionId: version.id, code: "G6-T2-05" } },
  });
  if (!topic) return { created: 0 };
  const opts = { allowDraftContent: true };
  let created = 0;
  for (const [n, daysAgo] of DAYS_AGO.entries()) {
    // Afternoons, after school (about 15:00 South African time).
    let at = new Date(Math.floor((now.getTime() - daysAgo * DAY) / DAY) * DAY + 13 * HOUR);
    const r = await startCheckup(db, thabo, topic.id, { ...opts, now: at, rng: seededRng(60 + n) });
    if (!r.ok) continue;
    for (let i = 0; ; i++) {
      const s = await db.practiceSession.findUniqueOrThrow({ where: { id: r.sessionId } });
      const items = (s.plan as { items: { skillCode: string; q: { wrong: object } }[] }).items;
      if (i >= items.length) break;
      const it = items[i];
      const how = ADDING.includes(it.skillCode)
        ? Object.values(it.q.wrong).includes(MIX_UP)
          ? { misconception: MIX_UP }
          : ("wrong" as const)
        : ("right" as const);
      const answer = await scriptedDxAnswer(db, r.sessionId, i, how);
      at = new Date(at.getTime() + 30_000);
      await submitDx(
        db,
        thabo.id,
        { sessionId: r.sessionId, index: i, answer },
        { ...opts, now: at, rng: seededRng(100 * n + i) },
      );
    }
    created++;
  }
  return { created };
}
