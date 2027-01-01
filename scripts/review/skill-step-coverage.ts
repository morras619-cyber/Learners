/**
 * The shared skill step (issue #6, FD-0127): how far it really reaches, found by playing it. For
 * every maths topic without a check-up, and every part of it that can be asked, one made-up child
 * gets that part wrong, takes the lesson the planner offers, and comes back on other days. An
 * objective counts only when a question on it was really asked alone, or really asked later. So this
 * is no count of links in the data, and it says nothing about children who learn.
 *
 *   INTELLIGENT_HOME=true TEACHING_ENGINE=true ALLOW_DRAFT_CONTENT=true SKILL_STEP=true \
 *     npx tsx --tsconfig tsconfig.json scripts/review/skill-step-coverage.ts [--language af] [--list]
 *
 * Use a local database that is seeded from the same commit (DATABASE_URL). The children are removed.
 */
import "@/practice/fair-draw";
import { createDb } from "@/db/client";
import {
  askable,
  check,
  day,
  family,
  lesson,
  planOf,
  play,
  round,
} from "@/learning/planner/__fixtures__/skill-step";
import { skillStepOn } from "@/learning/planner/skill-check";

const all = () => true;
const none = () => false;

async function main() {
  if (!skillStepOn({ allowDraftContent: true })) throw new Error("Turn the switches on first.");
  const url = process.env.DATABASE_URL ?? "";
  if (!/@?(localhost|127\.0\.0\.1)[:/]/.test(url)) throw new Error("A local database only.");
  const language = process.argv.includes("af") ? "af" : "en";
  const db = createDb(url);
  const topics = await db.topic.findMany({
    where: {
      subject: { code: "MATH" },
      diagnosticSkills: { none: {} },
      objectives: { some: { questions: { some: {} } } },
    },
    select: { id: true, code: true, grade: { select: { number: true } } },
    orderBy: { code: "asc" },
  });
  type Count = { askable: number; alone: number; later: number };
  const grades = new Map<number, Count>();
  const missed: string[] = [];
  for (const t of topics) {
    const alone = new Set<string>();
    const later = new Set<string>();
    let parts: string[] = [];
    const why = new Map<string, string>();
    for (let i = 0; i === 0 || i < parts.length; i++) {
      const f = await family(db, t.grade.number, language);
      try {
        if (i === 0) {
          parts = await askable(db, f, t.id);
          if (parts.length === 0) break;
        }
        const part = parts[i];
        await round(db, f, t.id, [part], none, day(1));
        if (!(await lesson(db, f, t.id, all, day(2)))) {
          why.set(part, "no lesson was offered");
          continue;
        }
        const one = await check(db, f, t.id, day(3));
        if (one?.skill.step !== "alone") {
          why.set(part, "too few new questions of the kind alone");
          continue;
        }
        const asked = async (id: string, into: Set<string>) =>
          (await planOf(db, id)).items.forEach((x) => into.add(x.objectiveId));
        await asked(one.id, alone);
        await play(db, f, one.id, all, day(3));
        const two = await check(db, f, t.id, day(10));
        if (two?.skill.step === "later") await asked(two.id, later);
        else why.set(part, "alone, but nothing new later");
      } finally {
        await db.learnerProfile.delete({ where: { id: f.child.id } });
        await db.user.delete({ where: { id: f.parentId } });
      }
    }
    const g = grades.get(t.grade.number) ?? { askable: 0, alone: 0, later: 0 };
    g.askable += parts.length;
    g.alone += parts.filter((p) => alone.has(p)).length;
    g.later += parts.filter((p) => later.has(p)).length;
    grades.set(t.grade.number, g);
    const names = new Map(
      (
        await db.objective.findMany({
          where: { id: { in: parts } },
          select: { id: true, code: true },
        })
      ).map((o) => [o.id, o.code]),
    );
    for (const p of parts)
      if (!later.has(p))
        missed.push(
          `${names.get(p)}: ${why.get(p) ?? (alone.has(p) ? "alone; the later questions were on other parts" : "the questions were on other parts")}`,
        );
    console.error(`${t.code}: ${parts.length} parts, ${alone.size} alone, ${later.size} later`);
  }
  const line = (name: string, c: Count) =>
    console.log(`${name}: alone ${c.alone} of ${c.askable}, later ${c.later} of ${c.askable}`);
  console.log(`Maths topics without a check-up, played in ${language}: ${topics.length}`);
  const total: Count = { askable: 0, alone: 0, later: 0 };
  for (const [n, c] of [...grades].sort(([a], [b]) => a - b)) {
    line(`Grade ${n}`, c);
    for (const k of ["askable", "alone", "later"] as const) total[k] += c[k];
  }
  line("Together", total);
  if (process.argv.includes("--list")) missed.forEach((m) => console.log(m));
  await db.$disconnect();
}
void main();
