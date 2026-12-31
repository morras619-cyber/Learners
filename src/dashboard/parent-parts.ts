/**
 * The parts of a topic for a parent (WP10 follow-up): src/evidence/parts.ts decides, this file reads
 * what kind of question each answer was and gives each part its name. Read-only, and only this
 * child's own answers; call after getChild (family scope).
 */
import type { Db } from "@/db/client";
import type { EvidenceAnswer, EvidenceProgress } from "@/evidence/child";
import { isOwn } from "@/evidence/classes";
import { partsOf, type Part, type PartState } from "@/evidence/parts";
import { MIX_UP_MIN } from "@/exams/help-tonight";
import { mixUpForParent } from "@/i18n/parent/mix-up-wording";
import { kindName, objectiveName } from "@/i18n/parent/part-names";
import type { ParentLanguage } from "@/learning/engine/parent-words";
import { RECENT_WINDOW, WEAK } from "@/practice/mastery";

export type NamedPart = {
  /** Null: the school plan gives it no short name. Never invented. */
  name: string | null;
  state: PartState;
  only?: "easier" | "harder";
  /** It was hard before, and the child's own later answers have ended that. */
  better?: true;
  /** The lines of the school plan it stands for. */
  objectiveIds?: string[];
  answers: EvidenceAnswer[];
};
export type ItemParts = {
  parts: NamedPart[];
  /** Parts of the topic Wraggies has questions for, and that were not practised yet. */
  untried: number;
  /** The same named mix-up in more than one round, on the child's own work, lately. */
  mixUps: string[];
};

/** Where two parts have one name and cannot be told apart, the most careful one speaks. */
const CAREFUL: PartState[] = ["needs", "learning", "well", "unknown"];

type Named = { part: Part; name: string | null; plan: string | null };
function joined(xs: readonly Named[]): NamedPart[] {
  const told = xs.map((x) => {
    const same = xs.filter((y) => y.name !== null && y.name === x.name);
    const differ = new Set(same.map((y) => y.part.state)).size > 1;
    const own = new Set(same.map((y) => y.plan));
    // The same kind of question for two parts of the school plan: the plan's words say which.
    const apart = differ && !own.has(null) && own.size === same.length && x.plan !== x.name;
    return { ...x, name: apart ? `${x.name}: ${x.plan}` : x.name };
  });
  const byName = Map.groupBy(told, (x) => x.name ?? x);
  return [...byName.values()].map((group) => {
    const state = CAREFUL.find((s) => group.some((g) => g.part.state === s))!;
    const speak = group.filter((g) => g.part.state === state).map((g) => g.part);
    const only = speak.every((p) => p.only === speak[0].only) ? speak[0].only : undefined;
    return {
      name: group[0].name,
      state,
      ...(only && { only }),
      ...(state !== "unknown" && speak.every((p) => p.overcomeOn) && { better: true as const }),
      objectiveIds: [...new Set(group.map((g) => g.part.objectiveId))],
      answers: group.flatMap((g) => g.part.answers).sort((a, b) => +a.at - +b.at),
    };
  });
}

/** `topics`: the topics told as one topic (never the ones followed skill by skill). */
export async function itemParts(
  db: Db,
  childId: string,
  evidence: readonly EvidenceAnswer[],
  topics: readonly {
    topicId: string;
    alone: boolean;
    progress: readonly EvidenceProgress[];
    practisable: number;
  }[],
  language: ParentLanguage,
): Promise<Map<string, ItemParts>> {
  if (topics.length === 0) return new Map();
  const rows = await db.attempt.findMany({
    where: {
      learnerProfileId: childId,
      practiceSession: { kind: "practice" },
      objective: { topicId: { in: topics.map((t) => t.topicId) } },
    },
    select: {
      id: true,
      misconceptionCode: true,
      questionId: true,
      question: { select: { templateKey: true } },
      objective: {
        select: {
          id: true,
          code: true,
          concept: true,
          text: true,
          names: { where: { language: "af" }, select: { concept: true, text: true } },
        },
      },
    },
  });
  const about = new Map(rows.map((r) => [r.id, r]));
  const objectives = new Map(rows.map((r) => [r.objective.id, r.objective]));
  const planName = (id: string) => {
    const o = objectives.get(id);
    if (!o) return null;
    const said = language === "af" ? o.names[0] : undefined;
    return (said && objectiveName({ ...said, code: o.code })) ?? objectiveName(o);
  };

  const repeated = new Map<string, { code: string; questionId: string | null }[]>();
  for (const { topicId } of topics) {
    const lately = evidence
      .filter((a) => a.kind === "practice" && a.topicId === topicId && a.correct !== null)
      .filter((a) => isOwn(a.how))
      .slice(-RECENT_WINDOW)
      .filter((a) => !a.correct && !a.mixUpOut && about.get(a.id)?.misconceptionCode);
    // The planner's own rule for "the same mix-up came back" (learning/planner/difficulty.ts).
    const codes = [...Map.groupBy(lately, (a) => about.get(a.id)!.misconceptionCode!)].filter(
      ([, same]) =>
        same.length >= MIX_UP_MIN && new Set(same.map((a) => a.session)).size >= WEAK.minSessions,
    );
    repeated.set(
      topicId,
      codes.map(([code, same]) => ({ code, questionId: about.get(same[0].id)!.questionId })),
    );
  }
  const asked = [...repeated.values()].flatMap((xs) =>
    xs.flatMap((x) => (x.questionId ? [x.questionId] : [])),
  );
  const contents = new Map(
    asked.length === 0
      ? []
      : (
          await db.question.findMany({
            where: { id: { in: asked } },
            select: { id: true, content: true },
          })
        ).map((q) => [q.id, q.content as { mixUpText?: Record<string, Said> } | null]),
  );

  return new Map(
    topics.map((t) => {
      const parts = partsOf(
        evidence.filter((a) => a.topicId === t.topicId),
        t.progress,
        (a) => about.get(a.id)?.question?.templateKey ?? null,
        t.alone,
      );
      const tried = new Set(parts.map((p) => p.objectiveId)).size;
      return [
        t.topicId,
        {
          parts: joined(
            parts.map((part) => {
              const plan = planName(part.objectiveId);
              return { part, plan, name: (part.kind && kindName(part.kind, language)) ?? plan };
            }),
          ),
          untried: Math.max(0, t.practisable - tried),
          mixUps: repeated.get(t.topicId)!.flatMap(({ code, questionId }) => {
            const said = questionId && contents.get(questionId)?.mixUpText?.[code]?.[language];
            return said ? [mixUpForParent(said)] : [];
          }),
        },
      ];
    }),
  );
}
type Said = { en: string; af: string };
