/**
 * Ends the parent area on the phones (#83, src/lib/parent-phone.ts). A file of its own, because
 * withdrawing consent (consent.ts) does it too.
 */
import type { Db } from "@/db/client";
import { audit } from "./audit";

type Tx = Pick<Db, "session" | "auditLog">;

/** All rows of ours in the login library's sessions: signed in, or waiting for the code. */
export const ofPhones = { startsWith: "phone" } as const;

export const auditPhoneOut = (db: Tx, userId: string, sessionId?: string) =>
  audit(db, {
    action: "auth.logout",
    actorType: "parent",
    actorUserId: userId,
    ...(sessionId && { targetType: "session", targetId: sessionId }),
    metadata: { door: "phone" },
  });

/** Every phone where this parent's area is open, or waiting for the code. */
export async function endAllParentPhones(db: Tx, userId: string) {
  const { count } = await db.session.deleteMany({ where: { userId, token: ofPhones } });
  if (count) await auditPhoneOut(db, userId);
  return count;
}
