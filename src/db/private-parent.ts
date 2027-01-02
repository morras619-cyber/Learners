/**
 * Hands the shared preview's old demo family to one PRIVATE test parent (founder, 31 December 2026,
 * #113). The founder's own test learners lived under the published demo login, which the preview now
 * refuses. This gives that same parent account a new made-up address and a password only the founder
 * knows; the account keeps its ID, so every learner, answer and report stays where it is.
 *
 * - Run by the preview build only, after the database approval gate, and only while the founder has
 *   set PRIVATE_PARENT_PASSWORD in Vercel (Preview). Without it nothing happens. Production refuses.
 * - All or nothing: one transaction. Nothing about a learner is read or written.
 * - Everything opened with the published password ends: sessions, linked devices, unused codes.
 * - Running again changes nothing. With a different password it sets that one: the preview sends no
 *   email, so this is also the way back after a forgotten password.
 * - The password is never printed, and is stored only as the login library's one-way hash.
 *
 * The next build's seed makes a new, separate demo family with the published login. The preview
 * refuses that login (src/lib/preview-access.ts), and it never touches this family.
 */
import type { Db } from "@/db/client";
import { Prisma } from "@/generated/prisma/client";
import { PASSWORD_MAX, PASSWORD_MIN } from "@/lib/auth-schemas";
import { revokeAllDevices } from "@/lib/family-device";
import { hashPassword, verifyPassword } from "@/lib/password";
import { DEMO_PARENT_EMAIL, DEMO_PARENT_PASSWORD } from "./seed";

/** Made up: example.com never delivers mail. Not a secret; the password is. */
export const PRIVATE_PARENT_EMAIL = "wraggies.founder@example.com";

/** The chosen password, or null when none is set. An unsuitable one stops the build, unnamed. */
export function privateParentPassword(env: Record<string, string | undefined>): string | null {
  const password = env.PRIVATE_PARENT_PASSWORD?.trim();
  if (!password) return null;
  if (
    password.length < PASSWORD_MIN ||
    password.length > PASSWORD_MAX ||
    password === DEMO_PARENT_PASSWORD
  ) {
    throw new Error(
      `PRIVATE_PARENT_PASSWORD must be ${PASSWORD_MIN} to ${PASSWORD_MAX} characters and not the published demo password. Its value is not shown; nothing was changed.`,
    );
  }
  return password;
}

export type PrivateParentOutcome =
  "demo family handed over" | "new password set" | "already present: nothing changed";

export async function ensurePrivateParent(
  db: Db,
  { isProduction, password }: { isProduction: boolean; password: string },
): Promise<{ outcome: PrivateParentOutcome; learners: number }> {
  if (isProduction) throw new Error("Refusing to hand over a test family in production.");

  const existing = await db.user.findUnique({ where: { email: PRIVATE_PARENT_EMAIL } });
  const parent = existing ?? (await db.user.findUnique({ where: { email: DEMO_PARENT_EMAIL } }));
  if (!parent) throw new Error("There is no demo family to hand over. Nothing was changed.");
  if (parent.role !== "parent" || parent.twoFactorEnabled || !parent.emailVerified)
    throw new Error("The account is not an ordinary test parent. Nothing was changed.");
  const logins = await db.account.findMany({ where: { userId: parent.id } });
  if (logins.length !== 1 || logins[0].providerId !== "credential" || !logins[0].password)
    throw new Error("The account does not have exactly one password. Nothing was changed.");
  const learners = await db.guardianLink.count({ where: { userId: parent.id } });
  if (existing && (await verifyPassword({ hash: logins[0].password, password })))
    return { outcome: "already present: nothing changed", learners };

  const hash = await hashPassword(password);
  await db.$transaction(async (tx: Prisma.TransactionClient) => {
    // Named by ID and address together, so two builds at once cannot both do it.
    const { count } = await tx.user.updateMany({
      where: { id: parent.id, email: parent.email },
      data: { email: PRIVATE_PARENT_EMAIL },
    });
    if (count !== 1) throw new Error("The account changed meanwhile. Nothing was changed.");
    await tx.account.update({ where: { id: logins[0].id }, data: { password: hash } });
    await tx.session.deleteMany({ where: { userId: parent.id } });
    await tx.verification.deleteMany({ where: { value: parent.id } }); // unused reset links
    if (!existing) {
      await tx.deviceLinkCode.deleteMany({ where: { userId: parent.id, usedAt: null } });
      await revokeAllDevices(tx, parent.id);
    }
    await tx.auditLog.create({
      data: {
        actorType: "system",
        action: existing ? "test_family.password_set" : "test_family.handed_over",
        targetType: "user",
        targetId: parent.id,
      },
    });
  });
  return { outcome: existing ? "new password set" : "demo family handed over", learners };
}
