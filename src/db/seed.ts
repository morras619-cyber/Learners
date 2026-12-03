/**
 * Seed data: grades 1-7, the Grade 4 topic map, and a made-up DEMO family.
 * Safe to run more than once. Refuses to add the demo family in production.
 */
import type { Db } from "@/db/client";
import { importTopicMap } from "@/curriculum/import";
import { readTopicMap } from "@/curriculum/topic-map";
import { hashPin } from "@/lib/pin";

export const TOPIC_MAPS = ["data/curriculum/grade4_maths_2026_atp_topic_map.xlsx"];
export const ACTIVE_VERSION = "2026 ATP";

export const DEMO_PARENT_EMAIL = "demo.parent@example.com"; // example.com never delivers mail
export const DEMO_CHILDREN = [
  { nickname: "Lindi", gradeNumber: 4, avatarKey: "lion", pin: "1234" },
  { nickname: "Kabelo", gradeNumber: 2, avatarKey: "giraffe", pin: "2468" },
] as const;
export const DEMO_DOCUMENT_VERSION = "demo-placeholder-not-a-real-notice";

export async function seedCurriculum(db: Db) {
  for (let n = 1; n <= 7; n++) {
    await db.grade.upsert({
      where: { number: n },
      update: {},
      create: { number: n, name: `Grade ${n}` },
    });
  }
  for (const file of TOPIC_MAPS) {
    await importTopicMap(db, await readTopicMap(file));
  }
  const anyActive = await db.curriculumVersion.findFirst({ where: { isActive: true } });
  if (!anyActive) {
    await db.curriculumVersion.update({
      where: { name: ACTIVE_VERSION },
      data: { isActive: true },
    });
  }
}

export async function seedDemoFamily(db: Db, { isProduction }: { isProduction: boolean }) {
  if (isProduction) throw new Error("Refusing to create the demo family in production.");
  const existing = await db.user.findUnique({ where: { email: DEMO_PARENT_EMAIL } });
  if (existing) return existing;

  return db.$transaction(async (tx) => {
    const parent = await tx.user.create({
      data: { email: DEMO_PARENT_EMAIL, emailVerifiedAt: new Date(), role: "parent" },
    });
    for (const type of ["terms_of_service", "privacy_notice"] as const) {
      await tx.consentRecord.create({
        data: { userId: parent.id, type, documentVersion: DEMO_DOCUMENT_VERSION },
      });
    }
    for (const c of DEMO_CHILDREN) {
      const child = await tx.learnerProfile.create({
        data: {
          nickname: c.nickname,
          gradeNumber: c.gradeNumber,
          avatarKey: c.avatarKey,
          pinHash: await hashPin(c.pin),
        },
      });
      await tx.guardianLink.create({
        data: { userId: parent.id, learnerProfileId: child.id, relationship: "primary" },
      });
      await tx.consentRecord.create({
        data: {
          userId: parent.id,
          learnerProfileId: child.id,
          type: "child_data_processing",
          documentVersion: DEMO_DOCUMENT_VERSION,
        },
      });
    }
    await tx.auditLog.create({
      data: {
        actorType: "system",
        action: "seed.demo_family",
        targetType: "user",
        targetId: parent.id,
      },
    });
    return parent;
  });
}
