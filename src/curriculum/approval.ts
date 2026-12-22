/**
 * Founder approval of the existing content (founder decision, 22 December 2026).
 *
 * "I approve the existing curriculum content and question bank for integration into Wraggies and
 * preparation for release across Grades 1-7. ... Founder approval, AI review and teacher review
 * remain distinct. Where a specific item has a known mathematical error, unresolved curriculum
 * authorisation or another material educational defect, isolate and correct that item rather
 * than withholding the entire question bank."
 *
 * One batch moves every draft or in-review item of the active curriculum version to "approved"
 * through the same allowed steps as a single change (draft -> in_review -> approved), except the
 * items on the hold list (data/approval/hold-list.json) and everything under them. Each approved
 * item gets a ContentApproval record with basis "founder"; a teacher review is recorded later as
 * a separate "teacher" record (recordTeacherApproval), never by this batch. Every item change is
 * in the audit log, plus one summary row.
 *
 * Entry points: the admin page /admin/founder-approval (admin with two-step login, typed
 * confirmation) and scripts/content/founder-approve.ts (local databases only). The temporary
 * test environment applies it to its own throwaway database (founderApproveTestEnvironment).
 */
import { z } from "zod";
import type { Db } from "@/db/client";
import type { ApprovableContent, ContentStatus, Prisma } from "@/generated/prisma/client";
import { audit } from "@/lib/audit";
import holdFile from "../../data/approval/hold-list.json";
import { assertContentAdmin } from "./status";

export const FOUNDER_PHRASE = "I APPROVE AS FOUNDER";
export const FOUNDER_DECISION = "Founder decision, 22 December 2026";

const HoldSchema = z.object({
  kind: z.enum([
    "topic",
    "objective",
    "question",
    "template",
    "diagnostic_skill",
    "diagnostic_item",
    "skill_lesson",
  ]),
  /**
   * topic/objective: the code; question: the authored id; template: the template key;
   * diagnostic_skill: the skill code; diagnostic_item: "SKILL/generator";
   * skill_lesson: "SKILL/explanation" (both languages).
   */
  key: z.string().min(1),
  reason: z.string().min(10),
  source: z.string().min(5),
  /**
   * "fixed-awaiting-recheck": the defect has been corrected, but the item stays held until an
   * independent reviewer re-checks the correction (founder, 22 December 2026). Absent = open.
   */
  status: z.literal("fixed-awaiting-recheck").optional(),
  /** Question holds: the new id of a corrected question (the old id is superseded). It is
   * held under the same entry, so a correction is never approved before it is re-checked. */
  replacedBy: z.string().min(1).optional(),
  /** What the correction changed, in plain words. */
  change: z.string().min(10).optional(),
});
export type Hold = z.infer<typeof HoldSchema>;

export const HoldListSchema = z.object({
  note: z.string(),
  decision: z.string(),
  holds: z.array(HoldSchema),
  fixCandidates: z.array(z.object({ key: z.string(), fix: z.string(), source: z.string() })),
  notInDatabase: z.array(z.object({ item: z.string(), status: z.string(), source: z.string() })),
});
export type HoldList = z.infer<typeof HoldListSchema>;

export function holdList(): HoldList {
  return HoldListSchema.parse(holdFile);
}

export type PlanItem = {
  type: ApprovableContent;
  id: string;
  status: ContentStatus;
  /** For reports: grade and subject (null for content that belongs to no single grade). */
  grade: number | null;
  subject: string;
  /** For the audit log: a code or key that identifies the item (no personal data). */
  code: string;
  /** The hold that keeps this item (or the topic, objective or skill above it) back. */
  hold?: Hold;
};

export type CountRow = {
  grade: number | null;
  subject: string;
  approved: number;
  toApprove: number;
  held: number;
  other: number;
};

export type ApprovalPlan = {
  items: PlanItem[];
  toApprove: PlanItem[];
  held: { hold: Hold; items: number }[];
  /** Hold entries that match nothing in this database (a typo, or content not imported). */
  unmatched: Hold[];
  counts: CountRow[];
};

const APPROVABLE: ContentStatus[] = ["draft", "in_review"];

/** Work out what the batch would do. Reads only. */
export async function planFounderApproval(
  db: Db,
  list: HoldList = holdList(),
): Promise<ApprovalPlan> {
  const active = { curriculumVersion: { isActive: true } };
  const [topics, objectives, questions, topicNames, objectiveNames, prior, skills, misconceptions] =
    await Promise.all([
      db.topic.findMany({
        where: active,
        select: {
          id: true,
          code: true,
          status: true,
          grade: { select: { number: true } },
          subject: { select: { code: true } },
        },
      }),
      db.objective.findMany({
        where: { topic: active },
        select: { id: true, code: true, status: true, topicId: true },
      }),
      db.question.findMany({
        where: { objective: { topic: active } },
        select: { id: true, status: true, objectiveId: true, authoredKey: true, templateKey: true },
      }),
      db.topicTranslation.findMany({
        where: { topic: active },
        select: { id: true, status: true, topicId: true, language: true },
      }),
      db.objectiveTranslation.findMany({
        where: { objective: { topic: active } },
        select: { id: true, status: true, objectiveId: true, language: true },
      }),
      db.priorKnowledge.findMany({
        where: { topic: active },
        select: { id: true, status: true, topicId: true, sortOrder: true },
      }),
      db.diagnosticSkill.findMany({
        where: active,
        select: {
          id: true,
          code: true,
          status: true,
          topicId: true,
          items: { select: { id: true, status: true, objectiveId: true, generatorKey: true } },
          lessons: { select: { id: true, status: true, explanation: true, language: true } },
        },
      }),
      db.misconception.findMany({ select: { id: true, code: true, status: true } }),
    ]);

  const holdFor = (kind: Hold["kind"], key: string) =>
    list.holds.find((h) => h.kind === kind && (h.key === key || h.replacedBy === key));

  const items: PlanItem[] = [];
  const topicInfo = new Map<string, { grade: number; subject: string; hold?: Hold }>();
  for (const t of topics) {
    const info = { grade: t.grade.number, subject: t.subject.code, hold: holdFor("topic", t.code) };
    topicInfo.set(t.id, info);
    items.push({ type: "topic", id: t.id, status: t.status, code: t.code, ...info });
  }
  const objectiveInfo = new Map<string, { grade: number; subject: string; hold?: Hold }>();
  for (const o of objectives) {
    const t = topicInfo.get(o.topicId)!;
    const info = {
      grade: t.grade,
      subject: t.subject,
      hold: t.hold ?? holdFor("objective", o.code),
    };
    objectiveInfo.set(o.id, info);
    items.push({ type: "objective", id: o.id, status: o.status, code: o.code, ...info });
  }
  for (const q of questions) {
    const o = objectiveInfo.get(q.objectiveId)!;
    const hold =
      o.hold ??
      (q.authoredKey ? holdFor("question", q.authoredKey) : undefined) ??
      (q.templateKey ? holdFor("template", q.templateKey) : undefined);
    const code = q.authoredKey ?? `template:${q.templateKey ?? "?"}`;
    items.push({
      type: "question",
      id: q.id,
      status: q.status,
      code,
      grade: o.grade,
      subject: o.subject,
      hold,
    });
  }
  for (const n of topicNames) {
    const t = topicInfo.get(n.topicId)!;
    items.push({
      type: "topic_translation",
      id: n.id,
      status: n.status,
      code: `name:${n.language}`,
      ...t,
    });
  }
  for (const n of objectiveNames) {
    const o = objectiveInfo.get(n.objectiveId)!;
    items.push({
      type: "objective_translation",
      id: n.id,
      status: n.status,
      code: `name:${n.language}`,
      ...o,
    });
  }
  for (const p of prior) {
    const t = topicInfo.get(p.topicId)!;
    items.push({
      type: "prior_knowledge",
      id: p.id,
      status: p.status,
      code: `prior:${p.sortOrder}`,
      ...t,
    });
  }
  for (const s of skills) {
    const t = topicInfo.get(s.topicId);
    const where = { grade: t?.grade ?? null, subject: t?.subject ?? "MATH" };
    const skillHold = t?.hold ?? holdFor("diagnostic_skill", s.code);
    items.push({
      type: "diagnostic_skill",
      id: s.id,
      status: s.status,
      code: s.code,
      ...where,
      hold: skillHold,
    });
    for (const i of s.items) {
      const hold =
        skillHold ??
        objectiveInfo.get(i.objectiveId)?.hold ??
        holdFor("diagnostic_item", `${s.code}/${i.generatorKey}`);
      const code = `${s.code}/${i.generatorKey}`;
      items.push({ type: "diagnostic_item", id: i.id, status: i.status, code, ...where, hold });
    }
    for (const l of s.lessons) {
      const hold = skillHold ?? holdFor("skill_lesson", `${s.code}/${l.explanation}`);
      const code = `${s.code}/${l.explanation}/${l.language}`;
      items.push({ type: "skill_lesson", id: l.id, status: l.status, code, ...where, hold });
    }
  }
  for (const m of misconceptions) {
    items.push({
      type: "misconception",
      id: m.id,
      status: m.status,
      code: m.code,
      grade: null,
      subject: "MATH",
    });
  }

  const toApprove = items.filter((i) => !i.hold && APPROVABLE.includes(i.status));
  const held = list.holds.map((hold) => ({
    hold,
    items: items.filter((i) => i.hold === hold).length,
  }));
  const rows = new Map<string, CountRow>();
  for (const i of items) {
    const k = `${i.grade ?? 0}|${i.subject}`;
    const row = rows.get(k) ?? {
      grade: i.grade,
      subject: i.subject,
      approved: 0,
      toApprove: 0,
      held: 0,
      other: 0,
    };
    if (i.hold && i.status !== "approved") row.held++;
    else if (i.status === "approved") row.approved++;
    else if (APPROVABLE.includes(i.status)) row.toApprove++;
    else row.other++;
    rows.set(k, row);
  }
  const counts = [...rows.values()].sort(
    (a, b) => (a.grade ?? 0) - (b.grade ?? 0) || a.subject.localeCompare(b.subject),
  );
  return {
    items,
    toApprove,
    held,
    unmatched: held.filter((h) => !h.items).map((h) => h.hold),
    counts,
  };
}

/** The confirmation was not typed exactly. */
export class ConfirmationError extends Error {
  constructor() {
    super(`Type "${FOUNDER_PHRASE}" exactly to approve.`);
    this.name = "ConfirmationError";
  }
}

/** A table with a status column, narrowed to the two calls the batch makes. */
type StatusTable = {
  findMany(args: {
    where: { id: { in: string[] }; status: { in: ContentStatus[] } };
    select: { id: true; status: true };
  }): Promise<{ id: string; status: ContentStatus }[]>;
  updateMany(args: {
    where: { id: { in: string[] }; status: ContentStatus };
    data: { status: ContentStatus; reviewedById?: string | null; reviewedAt?: Date };
  }): Promise<{ count: number }>;
};

function table(tx: Prisma.TransactionClient, type: ApprovableContent): StatusTable {
  const tables = {
    topic: tx.topic,
    objective: tx.objective,
    question: tx.question,
    topic_translation: tx.topicTranslation,
    objective_translation: tx.objectiveTranslation,
    prior_knowledge: tx.priorKnowledge,
    diagnostic_skill: tx.diagnosticSkill,
    diagnostic_item: tx.diagnosticItem,
    misconception: tx.misconception,
    skill_lesson: tx.skillLesson,
  };
  return tables[type] as unknown as StatusTable;
}

/** Only these tables record who reviewed them on the row itself. */
const HAS_REVIEWER = new Set<ApprovableContent>(["topic", "objective", "question"]);

export type ApprovalResult = {
  approved: number;
  held: number;
  byType: Partial<Record<ApprovableContent, number>>;
};

type Actor = { actorType: "admin"; actorUserId: string } | { actorType: "system"; note: string };

const CHUNK = 1000;

async function runFounderApproval(db: Db, actor: Actor): Promise<ApprovalResult> {
  const plan = await planFounderApproval(db);
  const actorUserId = actor.actorType === "admin" ? actor.actorUserId : null;
  const byType: Partial<Record<ApprovableContent, number>> = {};
  const types = [...new Set(plan.toApprove.map((i) => i.type))];
  for (const type of types) {
    const all = plan.toApprove.filter((i) => i.type === type);
    for (let start = 0; start < all.length; start += CHUNK) {
      const chunk = all.slice(start, start + CHUNK);
      const done = await db.$transaction(
        async (tx) => {
          const t = table(tx, type);
          // Read the statuses again inside the transaction: only what is still draft or in
          // review moves, by the same allowed steps as a single change.
          const now = await t.findMany({
            where: { id: { in: chunk.map((i) => i.id) }, status: { in: APPROVABLE } },
            select: { id: true, status: true },
          });
          const ids = now.map((r) => r.id);
          if (!ids.length) return 0;
          const at = new Date();
          await t.updateMany({
            where: { id: { in: ids }, status: "draft" },
            data: { status: "in_review" },
          });
          await t.updateMany({
            where: { id: { in: ids }, status: "in_review" },
            data: {
              status: "approved",
              ...(HAS_REVIEWER.has(type) ? { reviewedById: actorUserId, reviewedAt: at } : {}),
            },
          });
          await tx.contentApproval.createMany({
            data: ids.map((contentId) => ({
              contentType: type,
              contentId,
              basis: "founder" as const,
              approvedById: actorUserId,
              approvedAt: at,
              decision: FOUNDER_DECISION,
            })),
            skipDuplicates: true,
          });
          const code = new Map(chunk.map((i) => [i.id, i.code]));
          await tx.auditLog.createMany({
            data: now.map((r) => ({
              action: "admin.content_status_changed",
              actorType: actor.actorType,
              actorUserId,
              targetType: type,
              targetId: r.id,
              metadata: {
                code: code.get(r.id) ?? null,
                from: r.status,
                ...(r.status === "draft" ? { via: "in_review" } : {}),
                to: "approved",
                basis: "founder",
                batch: true,
              },
            })),
          });
          return ids.length;
        },
        { timeout: 120_000 },
      );
      byType[type] = (byType[type] ?? 0) + done;
    }
  }
  const approved = Object.values(byType).reduce((a, b) => a + (b ?? 0), 0);
  const held = plan.items.filter((i) => i.hold && i.status !== "approved").length;
  await audit(db, {
    action: "admin.content_founder_approved",
    actorType: actor.actorType,
    actorUserId,
    metadata: {
      decision: FOUNDER_DECISION,
      approved,
      held,
      holds: plan.held.map((h) => h.hold.key),
      byType,
      ...(actor.actorType === "system" ? { note: actor.note } : {}),
    },
  });
  return { approved, held, byType };
}

/**
 * The founder's batch approval from the admin page or the local script: an admin with two-step
 * login who has typed the confirmation phrase exactly.
 */
export async function applyFounderApproval(
  db: Db,
  actorUserId: string,
  input: { confirm: string },
): Promise<ApprovalResult> {
  await assertContentAdmin(db, actorUserId);
  if (input.confirm.trim() !== FOUNDER_PHRASE) throw new ConfirmationError();
  return runFounderApproval(db, { actorType: "admin", actorUserId });
}

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);

/** Whether a database address is on this machine. */
export function isLocalDatabase(url: string | undefined): boolean {
  try {
    return LOCAL_HOSTS.has(new URL(url ?? "").hostname);
  } catch {
    return false;
  }
}

/**
 * The temporary test environment's own throwaway database (docs/test-environment.md): the
 * founder's written decision applied without an admin account (its demo admin is locked).
 * Refused unless TEST_ENVIRONMENT=temporary, outside Vercel, against a database on this machine.
 */
export async function founderApproveTestEnvironment(
  db: Db,
  env: Record<string, string | undefined>,
): Promise<ApprovalResult> {
  if (env.TEST_ENVIRONMENT !== "temporary")
    throw new Error("Refusing: TEST_ENVIRONMENT=temporary is not set.");
  if (env.VERCEL || env.VERCEL_ENV) throw new Error("Refusing: this is a Vercel build.");
  if (!isLocalDatabase(env.DATABASE_URL))
    throw new Error("Refusing: the database is not on this machine.");
  return runFounderApproval(db, {
    actorType: "system",
    note: "temporary test environment, own throwaway database",
  });
}

/**
 * Record that a teacher reviewed and approved an item (a separate, later record: it never
 * replaces the founder's). The item must already be approved; an admin with two-step login
 * records it, naming the review it rests on (no teacher's personal details).
 */
export async function recordTeacherApproval(
  db: Db,
  actorUserId: string,
  input: { type: "topic" | "objective" | "question"; id: string; decision: string },
) {
  const change = z
    .object({
      type: z.enum(["topic", "objective", "question"]),
      id: z.uuid(),
      decision: z.string().trim().min(5).max(200),
    })
    .parse(input);
  await assertContentAdmin(db, actorUserId);
  const row =
    change.type === "topic"
      ? await db.topic.findUniqueOrThrow({ where: { id: change.id }, select: { status: true } })
      : change.type === "objective"
        ? await db.objective.findUniqueOrThrow({
            where: { id: change.id },
            select: { status: true },
          })
        : await db.question.findUniqueOrThrow({
            where: { id: change.id },
            select: { status: true },
          });
  if (row.status !== "approved")
    throw new Error("A teacher approval is recorded on approved content only.");
  await db.contentApproval.upsert({
    where: {
      contentType_contentId_basis: {
        contentType: change.type,
        contentId: change.id,
        basis: "teacher",
      },
    },
    create: {
      contentType: change.type,
      contentId: change.id,
      basis: "teacher",
      approvedById: actorUserId,
      decision: change.decision,
    },
    update: { approvedById: actorUserId, approvedAt: new Date(), decision: change.decision },
  });
  await audit(db, {
    action: "admin.teacher_approval_recorded",
    actorType: "admin",
    actorUserId,
    targetType: change.type,
    targetId: change.id,
    metadata: { basis: "teacher", decision: change.decision },
  });
}

/** The approval bases recorded for one item, e.g. ["founder"] or ["founder", "teacher"]. */
export async function approvalBases(db: Db, type: ApprovableContent, id: string) {
  const rows = await db.contentApproval.findMany({
    where: { contentType: type, contentId: id },
    select: { basis: true },
    orderBy: { basis: "asc" },
  });
  return rows.map((r) => r.basis);
}
