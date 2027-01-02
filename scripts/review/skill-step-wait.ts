/**
 * The shared skill step (issue #6, FD-0127): the later questions wait for days without work on the
 * same part. How often does the app itself break that wait, by inviting to an ordinary round on the
 * same topic? Made-up children do the lesson and the questions alone, and then take the one invitation
 * of the maths page on every school day for four weeks, with the topic marked as the class topic and
 * without. It measures only; nothing is changed or blocked, and it says nothing about real children.
 *
 *   INTELLIGENT_HOME=true TEACHING_ENGINE=true ALLOW_DRAFT_CONTENT=true SKILL_STEP=true \
 *     npx tsx --tsconfig tsconfig.json scripts/review/skill-step-wait.ts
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
  inMaths,
  lesson,
  planOf,
  play,
  round,
} from "@/learning/planner/__fixtures__/skill-step";
import { quietHere } from "@/learning/planner/home";
import { isQuiet, skillOf } from "@/learning/planner/plan";
import { skillStepOn, startFreshQuestions } from "@/learning/planner/skill-check";
import { setClassTopic } from "@/lib/class-topics";
import { learnerOptions } from "@/curriculum/browse";
import { startOwnPractice } from "@/practice/todays-holds";

const all = () => true;
const none = () => false;
const PER_GRADE = 3;
const FIRST = 4;
const LAST = 31;

async function main() {
  const drafts = { allowDraftContent: true };
  if (!skillStepOn(drafts)) throw new Error("Turn the switches on first.");
  const url = process.env.DATABASE_URL ?? "";
  if (!/@?(localhost|127\.0\.0\.1)[:/]/.test(url)) throw new Error("A local database only.");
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

  for (const marked of [true, false]) {
    let children = 0;
    let broken = 0;
    let restarts = 0;
    let never = 0;
    let quiet = 0;
    const days: number[] = [];
    for (let grade = 1; grade <= 7; grade++) {
      const mine = topics.filter((t) => t.grade.number === grade);
      // Spread over the year, in the order of the curriculum.
      const order = mine.map((_, i) => mine[(i * 7 + 1) % mine.length]);
      let done = 0;
      for (const t of new Set(order)) {
        if (done === PER_GRADE) break;
        const f = await family(db, grade, "en");
        try {
          const [part] = await askable(db, f, t.id);
          if (!part) continue;
          await round(db, f, t.id, [part], none, day(1));
          if (!(await lesson(db, f, t.id, all, day(2)))) continue;
          const one = await check(db, f, t.id, day(3));
          if (one?.skill.step !== "alone") continue;
          await play(db, f, one.id, all, day(3));
          const parts = new Set((await planOf(db, one.id)).items.map((i) => i.objectiveId));
          if (marked) await setClassTopic(db, f.child.id, t.id, learnerOptions(f.child, true));
          done++;
          children++;
          let here = 0;
          let offered: number | null = null;
          for (let n = FIRST; n <= LAST && offered === null; n++) {
            if ([6, 0].includes(day(n).getUTCDay())) continue;
            const a = (await inMaths(db, f, day(n)))?.activity;
            if (!a) {
              quiet++;
              continue;
            }
            if (a.topicId === t.id && skillOf(a)?.step === "later") {
              offered = n;
              break;
            }
            // A check-up, a journey or a memory challenge is never an ordinary round on this topic.
            if (a.source.startsWith("brain:") || a.source === "look_back") continue;
            const now = { ...drafts, now: day(n) };
            const alone = !!(a.detail as { alone?: true } | undefined)?.alone;
            if (a.source === "difficulty" && !alone) {
              await lesson(db, f, a.topicId, all, day(n));
              continue;
            }
            const id =
              (skillOf(a) ? await startFreshQuestions(db, f.child, a.topicId, now) : null) ??
              (await startOwnPractice(db, f.child, a.topicId, {
                ...now,
                ...(isQuiet(a) && {
                  heldObjectives: await quietHere(db, f.deviceId, f.child, a.topicId, now),
                }),
              }));
            if (!id) continue;
            await play(db, f, id, all, day(n));
            if (
              a.topicId === t.id &&
              (await planOf(db, id)).items.some((i) => parts.has(i.objectiveId))
            ) {
              here++;
              console.error(`${t.code}: day ${n}, ${a.source} ${JSON.stringify(a.detail ?? null)}`);
            }
          }
          if (here > 0) broken++;
          restarts += here;
          if (offered === null) never++;
          else days.push(offered - 3);
          console.error(`${t.code}: restarted ${here} times, offered ${offered ?? "never"}`);
        } finally {
          await db.learnerProfile.delete({ where: { id: f.child.id } });
          await db.user.delete({ where: { id: f.parentId } });
        }
      }
    }
    days.sort((a, b) => a - b);
    console.log(
      `${marked ? "Class topic" : "Not the class topic"}: ${children} made-up children; the app's own ` +
        `invitations restarted the wait for ${broken} (${restarts} times in all); the later ` +
        `questions came for ${days.length}, after ${days[0] ?? "-"} to ${days.at(-1) ?? "-"} days ` +
        `(middle ${days[Math.floor(days.length / 2)] ?? "-"}), and not within four weeks for ${never}; ${quiet} school days without an invitation in maths`,
    );
  }
  await db.$disconnect();
}
void main();
