/**
 * Taking something out of work a child has already begun (a round, a check-up, a test): questions
 * not yet asked that may not be asked any more. What was answered stays exactly as it is.
 *
 *  - A question still to come is taken out; the rest carries on.
 *  - Help still open after a wrong answer closes if it is about such a question (or its twin is
 *    one); the answer stays and the rest carries on.
 *  - The question on the screen now, in a round or a check-up: it is never swapped for another one
 *    (an answer sent from an old screen would be marked against the wrong question). The work ends
 *    there, with the answers already given; work with no answer yet is removed, to start afresh.
 *  - The question on the screen now, in a test: a "Where are we?" check is offered once, so ending
 *    it would use it up. The question goes, the rest carries on, and the plan counts the new screen
 *    (`screens`). An answer says which screen it was given on; one from an older screen is refused
 *    (exams/where-are-we.ts). With nothing left to ask, the test ends as above.
 *
 * Only the child's own unfinished work. No XP, no mark and no decision comes from this.
 */
import { z } from "zod";
import type { Db } from "@/db/client";
import type { Prisma } from "@/generated/prisma/client";

/** What the stored plans of rounds, check-ups and tests share. */
export type AskedItem = {
  questionId?: string;
  authoredKey?: string;
  objectiveId?: string;
  topicId?: string;
  skillId?: string;
};
type Plan = {
  screens?: number;
  items?: AskedItem[];
  /** A round: how many questions were taken out since it was made (session.ts, practiceView). */
  leftOut?: number;
  pending?: { index: number; twin?: AskedItem };
};

export type TakenOut =
  /** Nothing to take out (or not this child's unfinished work: its own door says so). */
  | "nothing"
  /** Questions still to come, or open help, went; the rest carries on. */
  | "shortened"
  /** It ended with the answers given, or was removed because there were none. */
  | "ended";

export async function takeOut(
  db: Db,
  learnerId: string,
  work: "session" | "test",
  id: string,
  out: (item: AskedItem) => boolean,
  now = new Date(),
): Promise<TakenOut> {
  if (!z.uuid().safeParse(id).success) return "nothing";
  const where = { id, learnerProfileId: learnerId };
  for (let attempt = 0; attempt < 3; attempt++) {
    const row =
      work === "session"
        ? await db.practiceSession.findFirst({
            where,
            select: { plan: true, completedAt: true, _count: { select: { attempts: true } } },
          })
        : await db.practiceTest.findFirst({
            where,
            select: { plan: true, completedAt: true, _count: { select: { answers: true } } },
          });
    if (!row) return "nothing";
    const count = row._count as { attempts?: number; answers?: number };
    const answered = count.attempts ?? count.answers ?? 0;
    const plan = row.plan as Plan;
    const items = plan.items ?? [];
    // Help open after a wrong answer: that question was answered, and nothing after it was shown.
    const help = plan.pending;
    // A finished round can still have help open on its last question; nothing else changes there.
    if (row.completedAt && !help) return "nothing";
    const closesHelp =
      !!help &&
      ((!!items[help.index] && out(items[help.index])) || (!!help.twin && out(help.twin)));
    const later = items.slice(answered);
    if (!closesHelp && !later.some(out)) return "nothing";
    // The question on the screen now (none while help is open) is never swapped for another.
    const onScreen = help ? undefined : later[0];
    const swaps = !!onScreen && out(onScreen);
    const left = swaps && work === "session" ? [] : later.filter((i) => !out(i));
    const next = {
      ...plan,
      items: [...items.slice(0, answered), ...left],
      ...(work === "session" &&
        left.length < later.length && {
          leftOut: (plan.leftOut ?? 0) + later.length - left.length,
        }),
      ...(closesHelp && { pending: undefined }),
      ...(swaps && left.length > 0 && { screens: screenOf(plan) + 1 }),
    };
    // As after any last question: finished, also while its own help is still open.
    const ends = !row.completedAt && left.length === 0;
    const same = {
      ...where,
      completedAt: row.completedAt,
      // Only if nothing changed meanwhile: an answer or a try in another window.
      plan: { equals: row.plan as Prisma.InputJsonValue },
    };
    const none = { none: {} };
    const data = {
      plan: JSON.parse(JSON.stringify(next)) as Prisma.InputJsonValue,
      ...(ends && { completedAt: now }),
    };
    const changed = await db
      .$transaction(async (tx) => {
        if (work === "session") {
          if (ends && answered === 0)
            return (await tx.practiceSession.deleteMany({ where: { ...same, attempts: none } }))
              .count;
          const r = await tx.practiceSession.updateMany({ where: same, data });
          if (
            r.count &&
            (await tx.attempt.count({ where: { practiceSessionId: id } })) !== answered
          )
            throw new Changed();
          return r.count;
        }
        if (ends && answered === 0)
          return (await tx.practiceTest.deleteMany({ where: { ...same, answers: none } })).count;
        const r = await tx.practiceTest.updateMany({ where: same, data });
        if (
          r.count &&
          (await tx.practiceTestAnswer.count({ where: { practiceTestId: id } })) !== answered
        )
          throw new Changed();
        return r.count;
      })
      .catch((e: unknown) => {
        if (e instanceof Changed) return 0;
        throw e;
      });
    if (changed) return ends ? "ended" : "shortened";
  }
  return "nothing";
}
class Changed extends Error {}

/** How often the question on the screen was taken out of this test: 0 for nearly every test. */
export const screenOf = (plan: unknown): number => (plan as Plan | null)?.screens ?? 0;
