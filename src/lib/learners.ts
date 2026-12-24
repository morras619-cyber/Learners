/**
 * Child profiles, as seen by a parent. EVERY function here takes the signed-in parent's ID
 * and only touches children linked to that parent (guardian_links). A child that belongs to
 * another family is reported as "not found", exactly like a child that does not exist.
 */
import { z } from "zod";
import type { Db } from "@/db/client";
import { PRIVACY_NOTICE_VERSION } from "@/legal/versions";
import { audit } from "./audit";
import { AVATAR_KEYS } from "./avatars";
import { hashPin, PinSchema } from "./pin";
import { LANGUAGES, type Language } from "@/i18n/languages";
import { ART_FORMS, ART_FORMS_GRADE, type ArtForm } from "@/curriculum/art-forms";

export class ChildNotFoundError extends Error {
  constructor() {
    super("Child not found.");
    this.name = "ChildNotFoundError";
  }
}

/** Nickname: letters, spaces, hyphens and apostrophes only (so no emails, phone or ID numbers). */
export const NicknameSchema = z
  .string()
  .trim()
  .min(1, { error: "Please enter a nickname." })
  .max(30, { error: "Nicknames can have at most 30 letters." })
  .regex(/^[\p{L}\p{M}][\p{L}\p{M}' -]*$/u, {
    error: "Use letters only (spaces, - and ' are fine). No numbers or symbols.",
  });

export const ChildDetailsSchema = z
  .object({
    nickname: NicknameSchema,
    gradeNumber: z.coerce
      .number({ error: "Please choose a grade." })
      .int()
      .min(1, { error: "Please choose a grade." })
      .max(7, { error: "Please choose a grade." }),
    avatarKey: z.enum(AVATAR_KEYS, { error: "Please choose a picture." }),
    language: z.enum(LANGUAGES, { error: "Please choose a language." }).default("en"),
    /** Which language the child takes as Home Language subject; the other is First Additional Language. */
    homeLanguage: z.enum(LANGUAGES, { error: "Please choose the language subjects." }).optional(),
    /** Grade 7 only: the two Creative Arts subjects the child takes. Ignored for other grades. */
    artForms: z.array(z.enum(ART_FORMS, { error: "Please choose two art forms." })).optional(),
  })
  .refine(
    (v) =>
      v.gradeNumber !== ART_FORMS_GRADE ||
      v.artForms === undefined ||
      (v.artForms.length === 2 && v.artForms[0] !== v.artForms[1]),
    { error: "Please choose two art forms.", path: ["artForms"] },
  );

export const NewPinSchema = z
  .object({ pin: PinSchema, pinConfirm: z.string() })
  .refine((v) => v.pin === v.pinConfirm, {
    error: "The two PINs are different.",
    path: ["pinConfirm"],
  });

/**
 * A child's details; the language is English unless given. The Home Language subject is the
 * learning language unless given.
 */
export type ChildDetails = Omit<
  z.infer<typeof ChildDetailsSchema>,
  "language" | "homeLanguage" | "artForms"
> & {
  language?: Language;
  homeLanguage?: Language;
  artForms?: ArtForm[];
};

/**
 * The art forms to store: only for Grade 7 (other grades store none). Not given: keep what was
 * saved, or none (then the child sees all four until the parent chooses).
 */
export const artFormsToStore = (gradeNumber: number, given?: string[], saved: string[] = []) =>
  gradeNumber !== ART_FORMS_GRADE ? [] : [...(given ?? saved)].sort();

const childSelect = {
  id: true,
  nickname: true,
  gradeNumber: true,
  avatarKey: true,
  language: true,
  homeLanguage: true,
  artForms: true,
  saysEnjoys: true,
  saysHard: true,
  pinLockedUntil: true,
  createdAt: true,
} as const;

/** The parent's children, oldest profile first. */
export async function listChildren(db: Db, parentId: string) {
  return db.learnerProfile.findMany({
    where: { guardianLinks: { some: { userId: parentId } } },
    select: childSelect,
    orderBy: { createdAt: "asc" },
  });
}

/** One of the parent's children, or ChildNotFoundError. */
export async function getChild(db: Db, parentId: string, childId: string) {
  if (!z.uuid().safeParse(childId).success) throw new ChildNotFoundError();
  const child = await db.learnerProfile.findFirst({
    where: { id: childId, guardianLinks: { some: { userId: parentId } } },
    select: childSelect,
  });
  if (!child) throw new ChildNotFoundError();
  return child;
}

/**
 * Add a child. The parent must consent to us processing this child's data; the consent is
 * recorded against the current Privacy Notice version.
 */
export async function createChild(
  db: Db,
  parentId: string,
  input: ChildDetails & { pin: string; consent: true },
) {
  const parsed = ChildDetailsSchema.parse(input);
  const details = {
    ...parsed,
    homeLanguage: parsed.homeLanguage ?? parsed.language,
    artForms: artFormsToStore(parsed.gradeNumber, parsed.artForms),
  };
  const pinHash = await hashPin(input.pin);
  if (input.consent !== true) throw new Error("Consent is required to add a child.");

  return db.$transaction(async (tx) => {
    const child = await tx.learnerProfile.create({ data: { ...details, pinHash } });
    await tx.guardianLink.create({
      data: { userId: parentId, learnerProfileId: child.id, relationship: "primary" },
    });
    const consent = await tx.consentRecord.create({
      data: {
        userId: parentId,
        learnerProfileId: child.id,
        type: "child_data_processing",
        documentVersion: PRIVACY_NOTICE_VERSION,
      },
    });
    await audit(tx, {
      action: "learner.created",
      actorType: "parent",
      actorUserId: parentId,
      targetType: "learner",
      targetId: child.id,
    });
    await audit(tx, {
      action: "consent.given",
      actorType: "parent",
      actorUserId: parentId,
      targetType: "consent_record",
      targetId: consent.id,
      metadata: { type: "child_data_processing", documentVersion: PRIVACY_NOTICE_VERSION },
    });
    return child;
  });
}

/** Change a child's nickname, grade, picture, language, language subjects or art forms. */
export async function updateChild(db: Db, parentId: string, childId: string, input: ChildDetails) {
  const before = await getChild(db, parentId, childId);
  // Not given: keep the child's language and language subjects as they are.
  const parsed = ChildDetailsSchema.parse({ language: before.language, ...input });
  const details = {
    ...parsed,
    homeLanguage: parsed.homeLanguage ?? before.homeLanguage,
    artForms: artFormsToStore(parsed.gradeNumber, parsed.artForms, before.artForms),
  };
  const changed = (Object.keys(details) as (keyof typeof details)[]).filter(
    (k) => JSON.stringify(details[k]) !== JSON.stringify(before[k]),
  );
  if (changed.length === 0) return before;
  await db.learnerProfile.update({ where: { id: before.id }, data: details });
  await audit(db, {
    action: "learner.updated",
    actorType: "parent",
    actorUserId: parentId,
    targetType: "learner",
    targetId: before.id,
    metadata: { fields: changed }, // which fields changed, never their values
  });
  return getChild(db, parentId, childId);
}

/** Set a new PIN. Also unlocks the profile and logs the child out everywhere. */
export async function resetChildPin(db: Db, parentId: string, childId: string, pin: string) {
  const child = await getChild(db, parentId, childId);
  const pinHash = await hashPin(pin);
  await db.$transaction([
    db.learnerProfile.update({
      where: { id: child.id },
      data: { pinHash, pinFailedAttempts: 0, pinLockedUntil: null },
    }),
    db.learnerSession.updateMany({
      where: { learnerProfileId: child.id, revokedAt: null },
      data: { revokedAt: new Date() },
    }),
  ]);
  await audit(db, {
    action: "learner.pin_reset",
    actorType: "parent",
    actorUserId: parentId,
    targetType: "learner",
    targetId: child.id,
  });
}
