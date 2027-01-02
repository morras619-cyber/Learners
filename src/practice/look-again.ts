/**
 * The end of a round (founder directive, 26 December 2026, gap 4): one thing the child managed
 * alone, and one kind of question that a lesson may help with next. No count of mistakes, no list,
 * and nothing about what the child is or is not. The lesson is the first question of a short new
 * round (lesson-first.ts), so it is recorded as help the way it always is. It is not offered for
 * what the child stopped today or what rests, and not for a kind
 * whose every way of explaining was followed by a wrong answer today (way-that-failed.ts).
 */
import { z } from "zod";
import type { Db } from "@/db/client";
import type { Prisma } from "@/generated/prisma/client";
import type { Learner } from "@/diagnosis/checkup";
import { ownAnswerIds } from "@/evidence/child";
import { usable } from "@/evidence/corrections";
import { restingTopics } from "@/exams/resting";
import { kindNameFor } from "@/i18n/kind-names";
import { heldObjectives } from "@/learning/planner/held-objectives";
import { lessonFirstOffer, startWithLesson } from "./lesson-first";
import { SHORT_SESSION_LENGTH, type Variant } from "./session";
import { waysThatFailed, type Way } from "./way-that-failed";
import { wordKindOf, wordLessonsFor } from "./words/open";

type Child = Learner & Parameters<typeof restingTopics>[1] & Parameters<typeof heldObjectives>[1];
type Opts = { allowDraftContent: boolean; now?: Date };
type Kind = {
  key: string;
  name: string;
  /** Right without any help, on a question that is not a guess between two. */
  right: number;
  wrong: number;
  /** A hint, the board or a lesson was used somewhere with this kind. */
  helped: boolean;
  /** The answers counted in `right`. */
  ids: string[];
  last: Question;
  item: PlanItem;
};
type Question = {
  id: string;
  objectiveId: string;
  objective: { topicId: string; topic: { subject: { code: string } } };
};
type StoredItem = { level?: number; variants?: Partial<Variant>[]; choices?: string[] | null };
type Stored = {
  items?: (PlanItem & StoredItem)[];
  exampleBefore?: number[];
  board?: Record<string, number>;
};
type PlanItem = { questionId: string; templateKey?: string | null } & Pick<Variant, "tap" | "mark">;

/** The kind of a stored question: the template, or the rule of words/kinds.ts. */
const keyOf = (item: PlanItem, subject: string, grade: number) =>
  item.templateKey ?? wordKindOf(item, subject, grade);

/** "True or false" is a way of asking, not something a child practises: never named here. */
const ASKING_ONLY = ["true-parts", "true-all", "sound-true"];

/** One of two answers can be a guess: it says nothing about doing something alone. */
function ofTwo(item: PlanItem & StoredItem): boolean {
  const own = item.variants?.[(item.level ?? 1) - 1] ?? item;
  const tap = own.tap ?? item.tap;
  if (tap)
    return tap.format === "true_false" || (tap.format === "choose_one" && tap.options.length <= 2);
  return own.choices?.length === 2;
}

/** What went well and what went wrong in this child's own finished round, by kind of question. */
async function kindsOf(db: Db, learner: Child, sessionId: string): Promise<Kind[]> {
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
          id: true,
          questionIndex: true,
          isCorrect: true,
          questionId: true,
          shown: true,
          answeredAt: true,
          hintShown: true,
          exampleShown: true,
          helpTries: { select: { help: true } },
          question: {
            select: {
              id: true,
              authoredKey: true,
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
  const plan = (s?.plan ?? {}) as unknown as Stored;
  const items = plan.items ?? [];
  const kinds = new Map<string, Kind>();
  for (const a of s?.attempts ?? []) {
    const item = items[a.questionIndex];
    if (!item || !a.question) continue;
    // The mark may not be used (#117): neither "you managed" nor "a lesson may help" rests on it.
    // The child's score stays as it was given.
    if (!usable(a, a.question).mark) continue;
    const subject = a.question.objective.topic.subject.code;
    const key = keyOf(item, subject, learner.gradeNumber);
    const name = key && !ASKING_ONLY.includes(key) && kindNameFor(key, learner.language ?? "en");
    if (!name) continue;
    const k: Kind = kinds.get(name) ?? {
      key,
      name,
      right: 0,
      wrong: 0,
      helped: false,
      ids: [],
      last: a.question,
      item,
    };
    const at = a.questionIndex;
    k.helped ||=
      a.hintShown ||
      a.exampleShown ||
      a.helpTries.length > 0 ||
      !!plan.exampleBefore?.includes(at) ||
      (plan.board?.[String(at)] ?? 0) > 0;
    if (a.isCorrect && !ofTwo(item)) {
      k.right++;
      k.ids.push(a.id);
    }
    if (!a.isCorrect) {
      k.wrong++;
      k.last = a.question;
      k.item = item;
      k.key = key;
    }
    kinds.set(name, k);
  }
  return [...kinds.values()];
}

export type RoundWords = {
  /** The kind the child did alone: nothing of that kind wrong, and no help with any of it. */
  managed: string | null;
  /** The kind that went wrong most, where a lesson exists and nothing rests. */
  again: string | null;
};

const mostFirst = (list: Kind[], by: "right" | "wrong") =>
  list.filter((k) => k[by] > 0).sort((a, b) => b[by] - a[by]);

/** The way to explain this kind that has not failed today; null when none is left (DRAFT, 566). */
async function nextWay(
  db: Db,
  learner: Child,
  k: Kind,
  subject: string,
  grade: number,
  now?: Date,
): Promise<Way | null> {
  const failed = await waysThatFailed<PlanItem>(db, learner.id, {
    same: (item, place) => keyOf(item, place.subject, place.grade) === k.key,
    now,
  });
  if (!failed.has("lesson")) return "lesson";
  // A sum's lesson always has a second way (how-to/kit.ts); a word lesson only sometimes.
  const two =
    !!k.item.templateKey || wordLessonsFor(k.item, subject, grade).some((l) => l.another?.length);
  return two && !failed.has("second_way") ? "second_way" : null;
}

async function wrongKind(db: Db, learner: Child, kinds: Kind[], opts: Opts) {
  const wrong = mostFirst(kinds, "wrong");
  if (wrong.length === 0) return null;
  const topics = [...new Set(wrong.map((k) => k.last.objective.topicId))];
  const [held, resting] = await Promise.all([
    heldObjectives(db, learner, topics, opts.now),
    restingTopics(db, learner, topics, opts),
  ]);
  const grade = learner.gradeNumber;
  for (const k of wrong) {
    const { id, objectiveId, objective } = k.last;
    if (held.has(objectiveId) || resting.has(objective.topicId)) continue;
    const way = await nextWay(db, learner, k, objective.topic.subject.code, grade, opts.now);
    if (!way) continue;
    const at = { topicId: objective.topicId, like: id };
    if (await lessonFirstOffer(db, learner, at.topicId, { ...opts, like: id }))
      return { ...k, ...at, way };
  }
  return null;
}

export async function roundWords(
  db: Db,
  learner: Child,
  sessionId: string,
  opts: Opts,
): Promise<RoundWords> {
  const kinds = await kindsOf(db, learner, sessionId);
  const clean = mostFirst(
    kinds.filter((k) => k.wrong === 0 && !k.helped),
    "right",
  );
  // "You worked this out by yourself: a question about ...": one answer makes it true, and it is the
  // same one that is right, no guess between two, and the child's own.
  // "By yourself" is said by the one reader of evidence (evidence/child.ts): not straight after a
  // lesson, not for a question met before, not where the mark cannot be used.
  const topics = [...new Set(clean.map((k) => k.last.objective.topicId))];
  const own = clean.length > 0 && (await ownAnswerIds(db, learner.id, topics));
  const alone = clean.filter((k) => own && k.ids.some((id) => own.has(id)));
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
  learner: Child,
  sessionId: string,
  opts: Opts,
): Promise<string | null> {
  const found = await wrongKind(db, learner, await kindsOf(db, learner, sessionId), opts);
  if (!found) return null;
  const id = await startWithLesson(db, learner, found.topicId, {
    ...opts,
    like: found.like,
    size: SHORT_SESSION_LENGTH,
  });
  if (!id) return null;
  const mine = { id, learnerProfileId: learner.id };
  const { plan } = await db.practiceSession.findFirstOrThrow({
    where: mine,
    select: { plan: true },
  });
  // The planner's own names for such a round (help-round.ts): a round that helps, and in which way.
  const extra = {
    lookAgainOf: sessionId,
    helpWay: found.way,
    ...(found.way === "second_way" && { secondWay: true }),
  };
  await db.practiceSession.updateMany({
    where: mine,
    data: { plan: { ...(plan as Prisma.JsonObject), ...extra } },
  });
  return id;
}
