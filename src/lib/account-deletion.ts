/**
 * Deleting a parent's whole account (POPIA: the right to have your data deleted).
 *
 * The login library deletes the account itself (user, sessions, password record) and the
 * database then removes everything tied to the user: consent records, family devices and
 * guardian links. Before that, removeFamilyData deletes each child for whom this parent is
 * the ONLY guardian, with all their practice, progress, XP and log-ins. A child who also has
 * another guardian is kept for that guardian; only this parent's link goes.
 *
 * What remains afterwards: audit log entries, which hold only random IDs (no email, no names).
 */
import type { Db } from "@/db/client";
import { audit } from "./audit";
import { openKey } from "./family-device";
import { clearRateLimit } from "./rate-limit";

export async function removeFamilyData(db: Db, userId: string) {
  return db.$transaction(async (tx) => {
    const children = await tx.learnerProfile.findMany({
      where: { guardianLinks: { some: { userId } } },
      select: { id: true, _count: { select: { guardianLinks: true } } },
    });
    const onlyThisParent = children.filter((c) => c._count.guardianLinks === 1).map((c) => c.id);
    // Cascades to practice sessions, answers, progress, XP and child log-ins.
    await tx.learnerProfile.deleteMany({ where: { id: { in: onlyThisParent } } });
    // Password-reset requests and similar tokens that point at this user.
    await tx.verification.deleteMany({ where: { value: userId } });
    for (const id of onlyThisParent) {
      await clearRateLimit(tx, openKey(id));
      await audit(tx, {
        action: "learner.deleted",
        actorType: "parent",
        actorUserId: userId,
        targetType: "learner",
        targetId: id,
      });
    }
    await audit(tx, {
      action: "account.deleted",
      actorType: "parent",
      actorUserId: userId,
      targetType: "user",
      targetId: userId,
      metadata: { childrenDeleted: onlyThisParent.length },
    });
    return { childrenDeleted: onlyThisParent.length };
  });
}
