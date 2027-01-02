/**
 * Parents' consent to the Terms and Privacy Notice. A parent can only use the app while they
 * have current (not withdrawn) consent to the CURRENT versions of both documents.
 */
import type { Db } from "@/db/client";
import { PRIVACY_NOTICE_VERSION, TERMS_VERSION } from "@/legal/versions";
import { audit } from "./audit";
import { revokeAllDevices } from "./family-device";
import { endAllParentPhones } from "./parent-phone-end";

const ACCOUNT_CONSENTS = [
  { type: "terms_of_service", version: TERMS_VERSION },
  { type: "privacy_notice", version: PRIVACY_NOTICE_VERSION },
] as const;

export async function hasCurrentConsent(db: Db, userId: string): Promise<boolean> {
  const rows = await db.consentRecord.findMany({
    where: { userId, learnerProfileId: null, withdrawnAt: null },
    select: { type: true, documentVersion: true },
  });
  return ACCOUNT_CONSENTS.every((c) =>
    rows.some((r) => r.type === c.type && r.documentVersion === c.version),
  );
}

export async function giveAccountConsent(db: Db, userId: string) {
  for (const c of ACCOUNT_CONSENTS) {
    const record = await db.consentRecord.create({
      data: { userId, type: c.type, documentVersion: c.version },
    });
    await audit(db, {
      action: "consent.given",
      actorType: "parent",
      actorUserId: userId,
      targetType: "consent_record",
      targetId: record.id,
      metadata: { type: c.type, documentVersion: c.version },
    });
  }
}

export async function withdrawAccountConsent(db: Db, userId: string) {
  const active = await db.consentRecord.findMany({
    where: { userId, learnerProfileId: null, withdrawnAt: null },
  });
  const now = new Date();
  for (const r of active) {
    await db.consentRecord.update({ where: { id: r.id }, data: { withdrawnAt: now } });
    await audit(db, {
      action: "consent.withdrawn",
      actorType: "parent",
      actorUserId: userId,
      targetType: "consent_record",
      targetId: r.id,
      metadata: { type: r.type, documentVersion: r.documentVersion },
    });
  }
  // Without the parent's consent, their children can no longer log in on any device.
  await revokeAllDevices(db, userId);
  // Nor does the parent's own area stay open on a phone (#83).
  await endAllParentPhones(db, userId);
}

export async function listAccountConsents(db: Db, userId: string) {
  return db.consentRecord.findMany({
    where: { userId, learnerProfileId: null },
    orderBy: { givenAt: "desc" },
    select: { id: true, type: true, documentVersion: true, givenAt: true, withdrawnAt: true },
  });
}
