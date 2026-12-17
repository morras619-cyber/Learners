/**
 * Seed data: grades 1-7, the Grade 4 topic map, and a made-up DEMO family.
 * Safe to run more than once. Refuses to add the demo family in production.
 */
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { symmetricEncrypt } from "better-auth/crypto";
import type { Db } from "@/db/client";
import type { Prisma } from "@/generated/prisma/client";
import { importTopicMap } from "@/curriculum/import";
import { importNames, readNamesFile } from "@/curriculum/names";
import { readTopicMap } from "@/curriculum/topic-map";
import { CURRICULUM_VERSION_REGISTRY } from "@/curriculum/version-registry-data";
import { versionRecordHash } from "@/curriculum/version-record-hash";
import { importQuestionTemplates, readTemplateFile } from "@/practice/import-templates";
import { importDiagnostics, readDiagnosticFile } from "@/diagnosis/import";
import { importQuestionFile, readQuestionFile } from "@/questions/import";
import { importWrittenFile, readWrittenFile, writtenFiles } from "@/questions/import-written";
import { hashPin } from "@/lib/pin";
import { hashPassword } from "@/lib/password";
import { PRIVACY_NOTICE_VERSION, TERMS_VERSION } from "@/legal/versions";

/** Grade, part and term of each Grade 1-3 language plan the DBE publishes (0 = whole year). */
const FOUNDATION_LANGUAGE_PLANS: [number, string, number][] = [
  ...[1, 2, 3, 4].map((t): [number, string, number] => [1, "english_hl", t]),
  ...[1, 2, 3, 4].map((t): [number, string, number] => [1, "english_fal", t]),
  [1, "afrikaans_hl", 0],
  ...[1, 2, 3].map((t): [number, string, number] => [1, "afrikaans_fal", t]), // Term 4: CAPS book
  ...[1, 2, 4].map((t): [number, string, number] => [2, "english_hl", t]), // Term 3: CAPS book
  ...[1, 2, 3, 4].map((t): [number, string, number] => [2, "english_fal", t]),
  [2, "afrikaans_hl", 0],
  ...[1, 2, 3, 4].map((t): [number, string, number] => [2, "afrikaans_fal", t]),
  // Grade 3 Afrikaans Huistaal: no plan on the DBE website, so the KABV book is used (see
  // FOUNDATION_LANGUAGE_CAPS_PLANS). Grade 3 English FAL: one PDF for Terms 1-4 on the DBE
  // 'Recovery plan' page, loaded as one spreadsheet per term.
  ...[1, 2, 3, 4].map((t): [number, string, number] => [3, "english_hl", t]),
  ...[1, 2, 3, 4].map((t): [number, string, number] => [3, "english_fal", t]),
  ...[1, 2, 3, 4].map((t): [number, string, number] => [3, "afrikaans_fal", t]),
];

/**
 * Grade 1-3 language plans missing from the DBE website (or whose link gives another plan),
 * filled from the official CAPS / KABV books (2011), as the founder decided on 11 December 2026.
 * Grade, part and term as above (0 = whole year).
 */
const FOUNDATION_LANGUAGE_CAPS_PLANS: [number, string, number][] = [
  [1, "afrikaans_fal", 4],
  [2, "english_hl", 3],
  [3, "afrikaans_hl", 0],
];

export const TOPIC_MAPS = [
  // No 2026 plan published for Grades 1-3: the 2023/24 ATP, labelled as such on every topic.
  "data/curriculum/grade1_maths_2023-24_atp_topic_map.xlsx",
  "data/curriculum/grade2_maths_2023-24_atp_topic_map.xlsx",
  "data/curriculum/grade3_maths_2023-24_atp_topic_map.xlsx",
  "data/curriculum/grade4_maths_2026_atp_topic_map.xlsx",
  "data/curriculum/grade5_maths_2026_atp_topic_map.xlsx",
  // No 2026 plan published for these grades: the 2023/24 ATP, labelled as such on every topic.
  "data/curriculum/grade6_maths_2023-24_atp_topic_map.xlsx",
  "data/curriculum/grade7_maths_2023-24_atp_topic_map.xlsx",
  // Natural Sciences and Technology (Grades 4-6) and Natural Sciences (Grade 7), 2026 ATP.
  "data/curriculum/grade4_nst_2026_atp_topic_map.xlsx",
  "data/curriculum/grade5_nst_2026_atp_topic_map.xlsx",
  "data/curriculum/grade6_nst_2026_atp_topic_map.xlsx",
  "data/curriculum/grade7_ns_2026_atp_topic_map.xlsx",
  // Social Sciences: no 2026 plan published, so the 2023/24 ATP (labelled on every topic).
  // Geography and History are loaded as two subjects.
  ...[4, 5, 6, 7].flatMap((g) =>
    ["geography", "history"].map(
      (part) => `data/curriculum/grade${g}_ss_${part}_2023-24_atp_topic_map.xlsx`,
    ),
  ),
  // Life Skills Grades 4-6: no 2026 plan published, so the 2023/24 ATP (labelled on every topic).
  // One subject with both parts (Personal and Social Wellbeing and PE, and Creative Arts).
  ...[4, 5, 6].map((g) => `data/curriculum/grade${g}_ls_2023-24_atp_topic_map.xlsx`),
  // Life Skills Grades 1-3 from the CAPS (2011), as the founder chose (open question 30).
  ...[1, 2, 3].map((g) => `data/curriculum/grade${g}_ls_caps_2011_topic_map.xlsx`),
  // English and Afrikaans Grades 4-7: no 2026 plan published, so the 2023/24 ATP (labelled on
  // every topic). Home Language and First Additional Language are separate subjects.
  ...[4, 5, 6, 7].flatMap((g) =>
    ["english_hl", "english_fal", "afrikaans_hl", "afrikaans_fal"].map(
      (part) => `data/curriculum/grade${g}_${part}_2023-24_atp_topic_map.xlsx`,
    ),
  ),
  // English and Afrikaans Grades 1-3: the 2021 revised ATP is the newest on the DBE website
  // (labelled on every topic). One file per term, as the DBE publishes them; Afrikaans
  // Huistaal is one file per year. Plans missing from the DBE website (Grade 3 Afrikaans
  // Huistaal, Grade 1 Afrikaans FAL Term 4, Grade 2 English HL Term 3) come from the CAPS / KABV
  // book instead (founder, 11 December 2026), labelled on every topic.
  ...FOUNDATION_LANGUAGE_PLANS.map(
    ([grade, part, term]) =>
      `data/curriculum/grade${grade}_${part}_2021_atp${term ? `_term${term}` : ""}_topic_map.xlsx`,
  ),
  ...FOUNDATION_LANGUAGE_CAPS_PLANS.map(
    ([grade, part, term]) =>
      `data/curriculum/grade${grade}_${part}_caps_2011${term ? `_term${term}` : ""}_topic_map.xlsx`,
  ),
  // Grade 7 Economic and Management Sciences, Life Orientation, Technology and Creative Arts
  // (one plan per art form): no 2026 plan published, so the 2023/24 ATP (labelled on every topic).
  ...["ems", "lo", "technology", "ca_dance", "ca_drama", "ca_music", "ca_visual_arts"].map(
    (part) => `data/curriculum/grade7_${part}_2023-24_atp_topic_map.xlsx`,
  ),
];
/** Official names in other languages (loaded after the topic maps they belong to). */
export const NAME_FILES = [
  "data/curriculum/grade4_maths_afrikaans_names.xlsx",
  // Stage 27a: official Afrikaans (KABV) names for the other non-language subjects.
  ...[
    "grade1-3_ls",
    "grade1-3_maths",
    "grade4-6_nst",
    "grade4-6_ssg",
    "grade4-6_ssh",
    "grade5_maths",
    "grade6_maths",
    "grade7_cadance",
    "grade7_cadrama",
    "grade7_camusic",
    "grade7_cavisual",
    "grade7_ems",
    "grade7_lo",
    "grade7_maths",
    "grade7_ns",
    "grade7_ssg",
    "grade7_ssh",
    "grade7_tech",
  ].map((key) => `data/curriculum/${key}_afrikaans_names.xlsx`),
];
/** Maths question links for every grade (which question kinds practise which objective). */
const QUESTION_TEMPLATE_FILES = [
  ...[1, 2, 3, 4, 5, 6, 7].map((g) => `data/curriculum/grade${g}_maths_question_templates.json`),
  // Stage 38d: Grade 7 EMS money sums (profit, net worth, budget, trading, costs).
  "data/curriculum/grade7_ems_question_templates.json",
];
/** Check-up content: skills, misconceptions, question kinds and lessons (all draft). */
export const DIAGNOSTIC_FILES = ["data/diagnostics/grade6_fractions.json"];
/** Hand-written tap questions, one file per subject and grade (Stage 25; all draft). */
export const QUESTION_DIR = "data/questions";
export function questionFiles(dir = QUESTION_DIR) {
  return readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .flatMap((d) =>
      readdirSync(join(dir, d.name))
        .filter((f) => /^grade[1-7]\.json$/.test(f))
        .map((f) => join(dir, d.name, f)),
    )
    .sort();
}
export const ACTIVE_VERSION = "2026 ATP";

export const DEMO_PARENT_EMAIL = "demo.parent@example.com"; // example.com never delivers mail
/** Made-up demo login, local and preview links only (never created in production). */
export const DEMO_PARENT_PASSWORD = "demo-password-123";
/** Made-up demo admin (same password), local and preview links only. */
export const DEMO_ADMIN_EMAIL = "demo.admin@example.com";
export const DEMO_CHILDREN = [
  { nickname: "Lindi", gradeNumber: 4, avatarKey: "lion", pin: "1234", language: "en" },
  { nickname: "Kabelo", gradeNumber: 2, avatarKey: "giraffe", pin: "2468", language: "en" },
  // Learns in Afrikaans, to try the Afrikaans screens.
  { nickname: "Anri", gradeNumber: 4, avatarKey: "zebra", pin: "1357", language: "af" },
  // Grade 6, whose demo check-up report has enough evidence to show.
  { nickname: "Thabo", gradeNumber: 6, avatarKey: "rhino", pin: "3579", language: "en" },
] as const;
export const DEMO_DOCUMENT_VERSION = "demo-placeholder-not-a-real-notice";

/**
 * Loads all curriculum content. `updateDrafts` (development and preview databases only, never
 * production) lets changed draft maths settings and check-up content update in place; the
 * returned list names every row that changed, so the build log shows it.
 */
export async function seedCurriculum(
  db: Db,
  opts: {
    updateDrafts?: boolean;
    /**
     * Runs after the topic maps, templates and diagnostics, before the FIRST question file is
     * written (the build's question preflight). If it throws, no question changes.
     */
    beforeQuestions?: () => Promise<void>;
  } = {},
) {
  const updated: string[] = [];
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
  for (const file of NAME_FILES) {
    await importNames(db, await readNamesFile(file));
  }
  for (const file of QUESTION_TEMPLATE_FILES) {
    updated.push(...(await importQuestionTemplates(db, readTemplateFile(file), opts)).updated);
  }
  for (const file of DIAGNOSTIC_FILES) {
    updated.push(...(await importDiagnostics(db, readDiagnosticFile(file), opts)).updated);
  }
  await opts.beforeQuestions?.();
  for (const file of questionFiles()) {
    await importQuestionFile(db, readQuestionFile(file));
  }
  // Written answers for practice tests (Stage 46).
  for (const file of writtenFiles()) {
    await importWrittenFile(db, readWrittenFile(file));
  }
  const anyActive = await db.curriculumVersion.findFirst({ where: { isActive: true } });
  if (!anyActive) {
    await db.curriculumVersion.update({
      where: { name: ACTIVE_VERSION },
      data: { isActive: true, ...legacyActivationFacts(ACTIVE_VERSION) },
    });
  }
  return { updated };
}

/** The registry record of the legacy "2026 ATP" database row (CRA5B/CRA5E). */
export const LEGACY_REGISTRY_ID = "legacy-2026-atp-db";

/**
 * A curriculum version may only become active if it is approved or is the grandfathered legacy
 * record (activation guard, prisma/migrations/20270601090100_curriculum_activation_guard). On a
 * brand-new database the seed activates "2026 ATP" with the same facts the backfill gives the
 * existing hosted row (docs/specs/cra5e1/proposed-backfill.sql), so both end up identical.
 * The seed only does this when NO version is active, i.e. on a fresh database; it never changes
 * an existing active row. Any other version name is refused here: it must be approved first.
 */
export function legacyActivationFacts(dbName: string) {
  const record = CURRICULUM_VERSION_REGISTRY.find((r) => r.dbName === dbName);
  if (!record || record.id !== LEGACY_REGISTRY_ID) {
    throw new Error(
      `Refusing to activate curriculum version "${dbName}": only an approved version or the legacy 2026 record can be activated.`,
    );
  }
  return {
    registryId: record.id,
    academicYear: record.academicYear,
    lifecycleStatus: record.status,
    isGrandfathered: true,
    recordHash: versionRecordHash(record),
  };
}

export async function seedDemoFamily(db: Db, { isProduction }: { isProduction: boolean }) {
  if (isProduction) throw new Error("Refusing to create the demo family in production.");
  const existing = await db.user.findUnique({ where: { email: DEMO_PARENT_EMAIL } });
  if (existing) {
    // Older local databases created the demo parent before email confirmation existed.
    if (!existing.emailVerified) {
      await db.user.update({ where: { id: existing.id }, data: { emailVerified: true } });
    }
    await ensureDemoPassword(db, existing.id);
    // Demo children added in later versions (for example Anri, who learns in Afrikaans).
    const have = await db.learnerProfile.findMany({
      where: { guardianLinks: { some: { userId: existing.id } } },
      select: { nickname: true },
    });
    for (const c of DEMO_CHILDREN) {
      if (have.some((h) => h.nickname === c.nickname)) continue;
      await db.$transaction((tx) => addDemoChild(tx, existing.id, c));
    }
    return existing;
  }

  const parent = await db.$transaction(async (tx) => {
    const parent = await tx.user.create({
      data: { email: DEMO_PARENT_EMAIL, emailVerified: true, role: "parent" },
    });
    const accountConsents = [
      { type: "terms_of_service", documentVersion: TERMS_VERSION },
      { type: "privacy_notice", documentVersion: PRIVACY_NOTICE_VERSION },
    ] as const;
    for (const c of accountConsents) {
      await tx.consentRecord.create({ data: { userId: parent.id, ...c } });
    }
    for (const c of DEMO_CHILDREN) await addDemoChild(tx, parent.id, c);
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
  await ensureDemoPassword(db, parent.id);
  return parent;
}

/** One made-up demo child, linked to the demo parent with a (demo) consent record. */
async function addDemoChild(
  tx: Prisma.TransactionClient,
  parentId: string,
  c: (typeof DEMO_CHILDREN)[number],
) {
  const child = await tx.learnerProfile.create({
    data: {
      nickname: c.nickname,
      gradeNumber: c.gradeNumber,
      avatarKey: c.avatarKey,
      language: c.language,
      homeLanguage: c.language,
      pinHash: await hashPin(c.pin),
    },
  });
  await tx.guardianLink.create({
    data: { userId: parentId, learnerProfileId: child.id, relationship: "primary" },
  });
  await tx.consentRecord.create({
    data: {
      userId: parentId,
      learnerProfileId: child.id,
      type: "child_data_processing",
      documentVersion: DEMO_DOCUMENT_VERSION,
    },
  });
}

/** Give the made-up demo parent a password login (stored the same way as real ones). */
async function ensureDemoPassword(db: Db, userId: string) {
  const has = await db.account.findFirst({ where: { userId, providerId: "credential" } });
  if (has) return;
  await db.account.create({
    data: {
      userId,
      accountId: userId,
      providerId: "credential",
      password: await hashPassword(DEMO_PARENT_PASSWORD),
    },
  });
}

/** A made-up admin for trying the admin area. Never created in production. */
/**
 * The demo admin's made-up two-step login (local and preview links only). Add the key to an
 * authenticator app to try the admin area: DEMO_ADMIN_TOTP_SECRET as "Learners demo admin".
 */
export const DEMO_ADMIN_TOTP_SECRET = "learnersdemoadminmadeupsecret001";
export const DEMO_ADMIN_BACKUP_CODES = ["demo1-backup", "demo2-backup", "demo3-backup"];

export async function seedDemoAdmin(
  db: Db,
  { isProduction, authSecret }: { isProduction: boolean; authSecret: string },
) {
  if (isProduction) throw new Error("Refusing to create the demo admin in production.");
  let admin = await db.user.findUnique({ where: { email: DEMO_ADMIN_EMAIL } });
  if (!admin) {
    admin = await db.user.create({
      data: { email: DEMO_ADMIN_EMAIL, emailVerified: true, role: "admin" },
    });
    for (const c of [
      { type: "terms_of_service", documentVersion: TERMS_VERSION },
      { type: "privacy_notice", documentVersion: PRIVACY_NOTICE_VERSION },
    ] as const) {
      await db.consentRecord.create({ data: { userId: admin.id, ...c } });
    }
    await db.auditLog.create({
      data: {
        actorType: "system",
        action: "seed.demo_admin",
        targetType: "user",
        targetId: admin.id,
      },
    });
  }
  await ensureDemoPassword(db, admin.id);
  await ensureDemoTwoFactor(db, admin.id, authSecret);
  return db.user.findUniqueOrThrow({ where: { id: admin.id } });
}

/** Two-step login for the demo admin, stored exactly as the login library stores it. */
async function ensureDemoTwoFactor(db: Db, userId: string, authSecret: string) {
  if (await db.twoFactor.count({ where: { userId } })) return;
  await db.twoFactor.create({
    data: {
      userId,
      secret: await symmetricEncrypt({ key: authSecret, data: DEMO_ADMIN_TOTP_SECRET }),
      backupCodes: await symmetricEncrypt({
        key: authSecret,
        data: JSON.stringify(DEMO_ADMIN_BACKUP_CODES),
      }),
      verified: true,
    },
  });
  await db.user.update({ where: { id: userId }, data: { twoFactorEnabled: true } });
}
