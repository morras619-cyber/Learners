/**
 * Content review status: who may see what, and how status may change.
 *
 *   draft -> in_review -> approved -> retired
 *              |  ^           |
 *              v  |           v
 *            draft        in_review (re-check)      retired -> draft (bring back for review)
 *
 * Only admins can change status. Every change is written to the audit log.
 */
import { z } from "zod";
import type { Db } from "@/db/client";
import type { ContentStatus } from "@/generated/prisma/client";
import { audit } from "@/lib/audit";

export const STATUS_LABELS: Record<ContentStatus, string> = {
  draft: "Draft",
  in_review: "In review",
  approved: "Approved",
  retired: "Retired",
};

export const ALLOWED_TRANSITIONS: Record<ContentStatus, ContentStatus[]> = {
  draft: ["in_review"],
  in_review: ["approved", "draft"],
  approved: ["retired", "in_review"],
  retired: ["draft"],
};

/** Statuses learners may see. Retired content is never shown. */
export function visibleStatuses(allowDraftContent: boolean): ContentStatus[] {
  return allowDraftContent ? ["approved", "in_review", "draft"] : ["approved"];
}

export class NotAuthorizedError extends Error {
  constructor() {
    super("Only admins can change content status.");
    this.name = "NotAuthorizedError";
  }
}

export class InvalidTransitionError extends Error {
  constructor(from: ContentStatus, to: ContentStatus) {
    super(`Cannot change status from ${from} to ${to}.`);
    this.name = "InvalidTransitionError";
  }
}

export const StatusChangeSchema = z.object({
  type: z.enum(["topic", "objective", "question"]),
  id: z.uuid(),
  to: z.enum(["draft", "in_review", "approved", "retired"]),
});

export type StatusChange = z.infer<typeof StatusChangeSchema>;

/**
 * Change a topic's, objective's or question template's status. The actor's admin role is checked here, in the
 * database, as well as on the page (defence in depth).
 */
export async function changeContentStatus(db: Db, actorUserId: string, input: StatusChange) {
  const change = StatusChangeSchema.parse(input);
  const actor = await db.user.findUnique({
    where: { id: actorUserId },
    select: { role: true, twoFactorEnabled: true },
  });
  // Admins only, and only once they have two-step login set up.
  if (actor?.role !== "admin" || !actor.twoFactorEnabled) throw new NotAuthorizedError();

  const current =
    change.type === "topic"
      ? await db.topic.findUniqueOrThrow({ where: { id: change.id } })
      : change.type === "objective"
        ? await db.objective.findUniqueOrThrow({ where: { id: change.id } })
        : await db.question
            .findUniqueOrThrow({ where: { id: change.id } })
            .then((q) => ({ ...q, code: `${q.templateKey ?? "authored"}` }));
  if (!ALLOWED_TRANSITIONS[current.status].includes(change.to)) {
    throw new InvalidTransitionError(current.status, change.to);
  }

  const data = { status: change.to, reviewedById: actorUserId, reviewedAt: new Date() };
  if (change.type === "topic") {
    await db.topic.update({ where: { id: change.id }, data });
  } else if (change.type === "objective") {
    await db.objective.update({ where: { id: change.id }, data });
  } else {
    await db.question.update({ where: { id: change.id }, data });
  }
  await audit(db, {
    action: "admin.content_status_changed",
    actorType: "admin",
    actorUserId,
    targetType: change.type,
    targetId: change.id,
    metadata: { code: current.code, from: current.status, to: change.to },
  });
}
