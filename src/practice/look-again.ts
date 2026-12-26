/**
 * The end of a round (founder directive, 26 December 2026, gap 4): one thing the child managed
 * alone, and one kind of question that a lesson may help with next. No count of mistakes, no list,
 * and nothing about what the child is or is not. The lesson is the first question of a short new
 * round (lesson-first.ts), so it is recorded as help the way it always is. It is not offered for
 * what the child stopped today or what rests.
 */
import { z } from "zod";
import type { Db } from "@/db/client";
import type { Learner } from "@/diagnosis/checkup";
import { kindNameFor } from "@/i18n/kind-names";
import { lessonFirstOffer, startWithLesson } from "./lesson-first";
import { SHORT_SESSION_LENGTH, type Variant } from "./session";
import { wordKindOf } from "./words/open";

type Opts = {
  allowDraftContent: boolean;
  heldObjectives?: ReadonlySet<string>;
  resting?: ReadonlySet<string>;
};
type Kind = { name: string; right: number; wrong: number; last: Question };
type Question = { id: string; objectiveId: string; objective: { topicId: string } };
type PlanItem = { questionId: string; templateKey?: string | null } & Pick<Variant, "tap" | "mark">;

/** What went well and what went wrong in this child's own finished round, by kind of question. */
async function kindsOf(db: Db, learner: Learner, sessionId: string): Promise<Kind[]> {
  if (!z.uuid().safeParse(sessionId).success) return [];
  const s = await db.practiceSession.findFirst({
    where: {
      id: sessionId,
      learnerProfileId: learner.id,
      kind: "practice",
      completedAt: { not: null },
    },
    select: {
      plan: true,
      attempts: {
        orderBy: { questionIndex: "asc" },
        select: {
          questionIndex: true,
          isCorrect: true,
          hintShown: true,
          exampleShown: true,
          question: {
            select: {
              id: true,
              objectiveId: true,
              objective: {
                select: {
                  topicId: true,
                  topic: { select: { subject: { select: { code: true } } } },
                },
              },
            },
          },
        },
      },
    },
  });
  const items = (s?.plan as { items?: PlanItem[] } | undefined)?.items ?? [];
  const kinds = new Map<string, Kind>();
  for (const a of s?.attempts ?? []) {
    const item = items[a.questionIndex];
    if (!item || !a.question) continue;
    const subject = a.question.objective.topic.subject.code;
    const key = item.templateKey ?? wordKindOf(item, subject, learner.gradeNumber);
    const name = key && kindNameFor(key, learner.language ?? "en");
    if (!name) continue;
    const k = kinds.get(name) ?? { name, right: 0, wrong: 0, last: a.question };
    // Only the child's own answers are "by yourself": never one after a hint or a lesson.
    if (a.isCorrect && !a.hintShown && !a.exampleShown) k.right++;
    if (!a.isCorrect) {
      k.wrong++;
      k.last = a.question;
    }
    kinds.set(name, k);
  }
  return [...kinds.values()];
}

export type RoundWords = {
  /** The kind the child did alone, with nothing of that kind wrong. */
  managed: string | null;
  /** The kind that went wrong most, where a lesson exists and nothing rests. */
  again: string | null;
};

const mostFirst = (list: Kind[], by: "right" | "wrong") =>
  list.filter((k) => k[by] > 0).sort((a, b) => b[by] - a[by]);

async function wrongKind(db: Db, learner: Learner, kinds: Kind[], opts: Opts) {
  for (const k of mostFirst(kinds, "wrong")) {
    const { id, objectiveId, objective } = k.last;
    if (opts.heldObjectives?.has(objectiveId) || opts.resting?.has(objective.topicId)) continue;
    const at = { topicId: objective.topicId, like: id };
    if (await lessonFirstOffer(db, learner, at.topicId, { ...opts, like: id }))
      return { ...k, ...at };
  }
  return null;
}

export async function roundWords(
  db: Db,
  learner: Learner,
  sessionId: string,
  opts: Opts,
): Promise<RoundWords> {
  const kinds = await kindsOf(db, learner, sessionId);
  const alone = mostFirst(
    kinds.filter((k) => k.wrong === 0),
    "right",
  );
  const again = await wrongKind(db, learner, kinds, opts);
  return {
    // With one kind of question the score has said it already.
    managed: (kinds.length > 1 && alone[0]?.name) || null,
    again: again?.name ?? null,
  };
}

/** "Look again": a short round that opens with the lesson about that kind. Null: not offered. */
export async function startLookAgain(
  db: Db,
  learner: Learner,
  sessionId: string,
  opts: Opts,
): Promise<string | null> {
  const found = await wrongKind(db, learner, await kindsOf(db, learner, sessionId), opts);
  if (!found) return null;
  return startWithLesson(db, learner, found.topicId, {
    ...opts,
    like: found.like,
    size: SHORT_SESSION_LENGTH,
  });
}
