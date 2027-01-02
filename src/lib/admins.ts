/**
 * Admin accounts. There is NO way to become an admin through the website: an existing
 * parent account with a confirmed email is promoted from the command line
 * (`npm run admin:grant -- someone@example.com`) by someone with server access.
 */
import type { Db } from "@/db/client";
import { audit } from "./audit";

export async function setAdmin(db: Db, email: string, makeAdmin: boolean) {
  const user = await db.user.findUnique({ where: { email: email.trim().toLowerCase() } });
  if (!user) throw new Error(`No account with email ${email}. They must sign up first.`);
  if (makeAdmin && !user.emailVerified) {
    throw new Error("That account has not confirmed its email yet.");
  }
  const role = makeAdmin ? "admin" : "parent";
  if (user.role === role) return user;
  const updated = await db.user.update({ where: { id: user.id }, data: { role } });
  // Sign them out everywhere so the new role applies immediately.
  await db.session.deleteMany({ where: { userId: user.id } });
  await audit(db, {
    action: makeAdmin ? "admin.granted" : "admin.revoked",
    actorType: "system",
    targetType: "user",
    targetId: user.id,
  });
  return updated;
}
