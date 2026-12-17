/**
 * One made-up TEST FAMILY on the shared preview database (founder, 12 December 2026): one parent
 * and one Grade 6 child, so the founder can use Learners as a customer would, with the real
 * curriculum. Run by scripts/vercel-build.ts only AFTER the database approval gate has passed,
 * and only on a branch that may change the database.
 *
 * How it stays safe:
 * - Production refuses: the step stops with an error if the build is a production build.
 * - Uses the existing code paths: the parent is created through the real sign-up endpoint
 *   (consent to Terms and Privacy Notice recorded, password hashed by the auth library), the
 *   email is confirmed through the real confirmation link (kept in memory because previews have
 *   no email service), and the child is added with createChild (child-data consent, PIN hash,
 *   audit log), exactly as the parent screens do.
 * - Idempotent: if the parent already exists nothing about them changes (password, consent,
 *   PIN, learning progress); a child is added only when the parent has no child at all.
 * - Synthetic only: the email must use a reserved example domain (example.com/.org/.net or
 *   .test), so no real person's address can be used.
 * - Nothing secret is printed: the log says only what happened, never the email, password or PIN.
 *
 * Settings (Vercel -> Settings -> Environment Variables, PREVIEW only, set by the founder):
 *   TEST_FAMILY_PARENT_EMAIL, TEST_FAMILY_PARENT_PASSWORD, TEST_FAMILY_CHILD_PIN,
 *   TEST_FAMILY_CHILD_NICKNAME (optional). Without them this step does nothing. They are
 * build-only values for this one step, so they are read here and not through the app's config.
 * Delete them once the family exists (docs/deployment-safety.md, section 11).
 */
import { z } from "zod";
import type { Db } from "@/db/client";
import { createAuth, PASSWORD_MAX, PASSWORD_MIN } from "@/lib/auth";
import type { AppConfig } from "@/lib/config";
import { createChild, listChildren, NicknameSchema } from "@/lib/learners";
import { memoryOutbox } from "@/lib/mail";
import { PinSchema } from "@/lib/pin";

export const TEST_FAMILY_GRADE = 6;

const SyntheticEmail = z
  .email()
  .refine((e) => /@([a-z0-9-]+\.)*(example\.(com|org|net)|[a-z0-9-]+\.test)$/.test(e), {
    error: "must use a made-up example domain (example.com, example.org, example.net or .test)",
  });

const TestFamilySettings = z.object({
  TEST_FAMILY_PARENT_EMAIL: SyntheticEmail,
  TEST_FAMILY_PARENT_PASSWORD: z.string().min(PASSWORD_MIN).max(PASSWORD_MAX),
  TEST_FAMILY_CHILD_PIN: PinSchema,
  TEST_FAMILY_CHILD_NICKNAME: NicknameSchema.optional(),
});

export type TestFamily = {
  email: string;
  password: string;
  pin: string;
  nickname: string;
};

/**
 * The test family settings, or null when none are set. Some but not all set, or a wrong value,
 * is an error that names only the setting (never its value).
 */
export function testFamilySettings(env: Record<string, string | undefined>): TestFamily | null {
  const keys = [
    "TEST_FAMILY_PARENT_EMAIL",
    "TEST_FAMILY_PARENT_PASSWORD",
    "TEST_FAMILY_CHILD_PIN",
  ] as const;
  const given = keys.filter((k) => (env[k] ?? "").trim() !== "");
  if (given.length === 0 && !(env.TEST_FAMILY_CHILD_NICKNAME ?? "").trim()) return null;
  const parsed = TestFamilySettings.safeParse({
    TEST_FAMILY_PARENT_EMAIL: env.TEST_FAMILY_PARENT_EMAIL?.trim().toLowerCase(),
    TEST_FAMILY_PARENT_PASSWORD: env.TEST_FAMILY_PARENT_PASSWORD,
    TEST_FAMILY_CHILD_PIN: env.TEST_FAMILY_CHILD_PIN?.trim(),
    TEST_FAMILY_CHILD_NICKNAME: env.TEST_FAMILY_CHILD_NICKNAME?.trim() || undefined,
  });
  if (!parsed.success) {
    const names = [...new Set(parsed.error.issues.map((i) => String(i.path[0])))];
    throw new Error(
      `Test family settings are incomplete or invalid: ${names.join(", ")}. Values are not shown.`,
    );
  }
  const s = parsed.data;
  return {
    email: s.TEST_FAMILY_PARENT_EMAIL,
    password: s.TEST_FAMILY_PARENT_PASSWORD,
    pin: s.TEST_FAMILY_CHILD_PIN,
    nickname: s.TEST_FAMILY_CHILD_NICKNAME ?? "Tester",
  };
}

export type TestFamilyOutcome =
  | "parent and child created"
  | "child added to the existing test parent"
  | "already present: nothing changed";

/** Create the test family if it is missing. Never changes an existing parent or child. */
export async function ensureTestFamily(
  db: Db,
  cfg: AppConfig,
  family: TestFamily,
): Promise<TestFamilyOutcome> {
  if (cfg.isProduction) throw new Error("Refusing to create a test family in production.");
  if (cfg.mailTransport !== "memory")
    throw new Error("The test family step must run with MAIL_TRANSPORT=memory (no email is sent).");

  let parent = await db.user.findUnique({ where: { email: family.email } });
  let created = false;
  if (!parent) {
    await signUpAndConfirm(db, cfg, family);
    parent = await db.user.findUniqueOrThrow({ where: { email: family.email } });
    created = true;
  } else if (!parent.emailVerified) {
    throw new Error(
      "A parent with the test email exists but never confirmed it. Nothing was changed; see docs/deployment-safety.md, section 11.",
    );
  }
  if (parent.role !== "parent")
    throw new Error("The test email belongs to a non-parent account. Nothing was changed.");

  const children = await listChildren(db, parent.id);
  if (children.length > 0) {
    if (created) throw new Error("Unexpected: a brand-new parent already has a child.");
    return "already present: nothing changed";
  }
  // A parent this run did not create gets a child (and a consent in their name) only if the
  // configured password really is theirs, proved by a real sign-in.
  if (!created && !(await canSignIn(db, cfg, family)))
    throw new Error(
      "A parent with the test email exists, but the configured password does not sign in. Nothing was changed.",
    );
  const child = await createChild(db, parent.id, {
    nickname: family.nickname,
    gradeNumber: TEST_FAMILY_GRADE,
    avatarKey: "lion",
    language: "en",
    pin: family.pin,
    consent: true,
  });
  // Mark in the audit log that the build, not a person, made this test family.
  // (Written like the seed's own "seed.demo_family" entry.)
  await db.auditLog.create({
    data: {
      actorType: "system",
      action: "test_family.created",
      targetType: "learner",
      targetId: child.id,
      metadata: { parentCreated: created },
    },
  });
  return created ? "parent and child created" : "child added to the existing test parent";
}

function authCall(db: Db, cfg: AppConfig) {
  const auth = createAuth(db, cfg);
  return (path: string, body?: unknown) =>
    auth.handler(
      new Request(`${cfg.appUrl}/api/auth${path}`, {
        method: body === undefined ? "GET" : "POST",
        headers: { "content-type": "application/json", origin: cfg.appUrl },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
    );
}

/** A real sign-in with the configured password (the session it opens is signed out again). */
async function canSignIn(db: Db, cfg: AppConfig, family: TestFamily): Promise<boolean> {
  const call = authCall(db, cfg);
  const res = await call("/sign-in/email", { email: family.email, password: family.password });
  if (res.status !== 200) return false;
  const cookie = res.headers
    .getSetCookie()
    .map((c) => c.split(";")[0])
    .join("; ");
  await createAuth(db, cfg).handler(
    new Request(`${cfg.appUrl}/api/auth/sign-out`, {
      method: "POST",
      headers: { "content-type": "application/json", origin: cfg.appUrl, cookie },
      body: "{}",
    }),
  );
  return true;
}

/** The real sign-up request, then the real email-confirmation link (from the in-memory outbox). */
async function signUpAndConfirm(db: Db, cfg: AppConfig, family: TestFamily) {
  const call = authCall(db, cfg);
  const signUp = await call("/sign-up/email", {
    email: family.email,
    password: family.password,
    name: "",
    acceptTerms: true,
    acceptPrivacy: true,
  });
  if (!signUp.ok) throw new Error(`Sign-up was refused (HTTP ${signUp.status}).`);
  const mail = memoryOutbox.findLast(
    (m) => m.to === family.email && m.subject.startsWith("Confirm"),
  );
  const link = mail?.text.match(/https?:\/\/\S+/)?.[0];
  if (!link) throw new Error("Sign-up did not produce a confirmation link.");
  const confirm = await call(`/verify-email${new URL(link).search}`);
  if (confirm.status >= 400) throw new Error(`Email confirmation failed (HTTP ${confirm.status}).`);
  const user = await db.user.findUnique({ where: { email: family.email } });
  if (!user?.emailVerified) throw new Error("Email confirmation did not take effect.");
}
