/**
 * For the browser tests only: start "practise with hints" for a made-up Grade 6 child, (questions with choices moved to the front, so the
 * first two have them), and say which place holds a wrong answer to the first and the
 * right answer to the second. Refuses to run in
 * production.
 *   npx tsx e2e/start-skill-practice.ts <child id>
 */
import { createDb } from "@/db/client";
import { scriptedDxAnswer, startSkillSession } from "@/diagnosis/checkup";
import type { DxQuestion } from "@/diagnosis/generators";
import { parseConfig } from "@/lib/config";

try {
  process.loadEnvFile?.(".env");
} catch {
  // use the real environment
}

async function main() {
  const cfg = parseConfig(process.env);
  if (cfg.isProduction) throw new Error("Refusing to start a test round in production.");
  const db = createDb(cfg.databaseUrl);
  try {
    const child = await db.learnerProfile.findUniqueOrThrow({ where: { id: process.argv[2] } });
    const skills = await db.diagnosticSkill.findMany({
      where: { code: { startsWith: "FR6-" }, topic: { curriculumVersion: { isActive: true } } },
    });
    for (let n = 0; n < 200; n++) {
      const skill = skills[n % skills.length];
      const r = await startSkillSession(db, child, skill.id, "guided", { allowDraftContent: true });
      if (!r.ok) continue;
      const s = await db.practiceSession.findUniqueOrThrow({ where: { id: r.sessionId } });
      const plan = s.plan as unknown as { items: { q: DxQuestion }[] };
      const hasChoices = ({ q }: { q: DxQuestion }) =>
        q.type === "multiple_choice" && q.choices.length > 2;
      if (plan.items.filter(hasChoices).length >= 2) {
        // The round's own questions, those with choices moved to the front.
        const items = [...plan.items].sort((a, b) => +hasChoices(b) - +hasChoices(a));
        await db.practiceSession.update({
          where: { id: s.id },
          data: { plan: JSON.parse(JSON.stringify({ ...plan, items })) },
        });
        const place = async (index: number, way: "wrong" | "right") => {
          const key = await scriptedDxAnswer(db, s.id, index, way);
          const { q } = items[index];
          return q.type === "multiple_choice" ? q.choices.findIndex((c) => c.key === key) : -1;
        };
        const [wrong, right] = [await place(0, "wrong"), await place(1, "right")];
        console.log(JSON.stringify({ sessionId: s.id, wrong, right }));
        return;
      }
      await db.practiceSession.delete({ where: { id: s.id } });
    }
    throw new Error("No round with two choice questions.");
  } finally {
    await db.$disconnect();
  }
}
main();
