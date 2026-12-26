/**
 * The audit log: a permanent record of sensitive events. IDs only - never names, emails,
 * passwords, PINs or answers.
 */
import type { Db } from "@/db/client";
import type { Prisma } from "@/generated/prisma/client";

export type AuditAction =
  | "auth.signup"
  | "auth.email_verified"
  | "auth.login"
  | "auth.login_failed"
  | "auth.logout"
  | "auth.password_reset_requested"
  | "auth.password_reset_completed"
  | "account.deleted"
  | "account.delete_failed"
  | "auth.password_check_failed"
  | "consent.given"
  | "consent.withdrawn"
  | "learner.created"
  | "learner.updated"
  | "learner.pin_reset"
  /** The January grade question (A-CAL-2): the parent answered for this school year. */
  | "learner.grade_year_answered"
  /** The January grade question: the parent chose "ask me later". */
  | "learner.grade_year_later"
  | "learner.login"
  | "learner.login_failed"
  | "learner.locked"
  | "learner.logout"
  | "learner.data_exported"
  | "learner.deleted"
  /** Temporary test environment only: "pretend a day has passed" for a made-up child. */
  | "learner.preview_day_passed"
  | "device.created"
  | "device.revoked"
  | "device.link_code_created"
  | "device.linked_with_code"
  | "notifications.on"
  | "notifications.off"
  | "admin.granted"
  | "admin.revoked"
  | "admin.content_status_changed"
  /** One summary row for the founder's batch approval (each item also has its own row). */
  | "admin.content_founder_approved"
  | "admin.teacher_approval_recorded"
  | "content.question_superseded";

export async function audit(
  db: Pick<Db, "auditLog">, // the main client or a transaction
  entry: {
    action: AuditAction;
    actorType: "parent" | "admin" | "learner" | "system" | "anonymous";
    actorUserId?: string | null;
    targetType?: string;
    targetId?: string | null;
    metadata?: Prisma.InputJsonValue;
  },
) {
  await db.auditLog.create({
    data: {
      action: entry.action,
      actorType: entry.actorType,
      actorUserId: entry.actorUserId ?? null,
      targetType: entry.targetType,
      targetId: entry.targetId ?? null,
      metadata: entry.metadata,
    },
  });
}
