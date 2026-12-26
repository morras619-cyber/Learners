/**
 * The preview TEST FAMILY step (src/db/test-family.ts): created through the real sign-up,
 * email confirmation and add-child code; repeat runs change nothing; production refuses;
 * settings are validated without ever showing their values.
 */
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { resetDb, testDb } from "./test-helpers";
import { ensureTestFamily, testFamilySettings, type TestFamily } from "./test-family";
import { getConfig } from "@/lib/config";
import { hasCurrentConsent } from "@/lib/consent";
import { createAuth } from "@/lib/auth";
import { memoryOutbox } from "@/lib/mail";
import { verifyPin } from "@/lib/pin";

const db = testDb();
const cfg = { ...getConfig(), appUrl: "http://localhost:3000" };
const FAMILY: TestFamily = {
  email: "founder.test@example.com",
  password: "a-made-up-long-password",
  pin: "4826",
  nickname: "Tester",
};

beforeEach(async () => {
  await resetDb(db);
  memoryOutbox.length = 0;
});
afterAll(async () => {
  await db.$disconnect();
});

describe("ensureTestFamily", () => {
  it("creates a confirmed parent with account consent and one Grade 6 child with child consent", async () => {
    expect(await ensureTestFamily(db, cfg, FAMILY)).toBe("parent and child created");
    const parent = await db.user.findUniqueOrThrow({ where: { email: FAMILY.email } });
    expect(parent.emailVerified).toBe(true);
    expect(parent.role).toBe("parent");
    expect(parent.name).toBe("");
    expect(await hasCurrentConsent(db, parent.id)).toBe(true);

    const children = await db.learnerProfile.findMany({
      where: { guardianLinks: { some: { userId: parent.id } } },
    });
    expect(children).toHaveLength(1);
    expect(children[0]).toMatchObject({ nickname: "Tester", gradeNumber: 6, language: "en" });
    expect(await verifyPin(children[0].pinHash, FAMILY.pin)).toBe(true);
    const childConsent = await db.consentRecord.findMany({
      where: { learnerProfileId: children[0].id, type: "child_data_processing" },
    });
    expect(childConsent).toHaveLength(1);

    const actions = (await db.auditLog.findMany()).map((a) => a.action);
    expect(actions).toEqual(
      expect.arrayContaining([
        "auth.signup",
        "auth.email_verified",
        "learner.created",
        "test_family.created",
      ]),
    );
    const marker = await db.auditLog.findFirstOrThrow({ where: { action: "test_family.created" } });
    expect(marker.actorType).toBe("system");
  });

  it("the parent can then sign in with the chosen password through the real sign-in", async () => {
    await ensureTestFamily(db, cfg, FAMILY);
    const auth = createAuth(db, cfg);
    const res = await auth.handler(
      new Request(`${cfg.appUrl}/api/auth/sign-in/email`, {
        method: "POST",
        headers: { "content-type": "application/json", origin: cfg.appUrl },
        body: JSON.stringify({ email: FAMILY.email, password: FAMILY.password }),
      }),
    );
    expect(res.status).toBe(200);
  });

  it("running again changes nothing: no second family, password, PIN and child record untouched", async () => {
    await ensureTestFamily(db, cfg, FAMILY);
    const parent = await db.user.findUniqueOrThrow({ where: { email: FAMILY.email } });
    const child = await db.learnerProfile.findFirstOrThrow({
      where: { guardianLinks: { some: { userId: parent.id } } },
    });
    await db.learnerProfile.update({ where: { id: child.id }, data: { pinFailedAttempts: 2 } });
    const accountBefore = await db.account.findMany({ where: { userId: parent.id } });

    const changed = {
      ...FAMILY,
      password: "another-long-password",
      pin: "1111",
      nickname: "Other",
    };
    expect(await ensureTestFamily(db, cfg, changed)).toBe("already present: nothing changed");

    expect(await db.user.count({ where: { email: FAMILY.email } })).toBe(1);
    expect(await db.learnerProfile.count()).toBe(1);
    const after = await db.learnerProfile.findUniqueOrThrow({ where: { id: child.id } });
    expect(after.pinFailedAttempts).toBe(2);
    expect(after.nickname).toBe("Tester");
    expect(await verifyPin(after.pinHash, FAMILY.pin)).toBe(true);
    expect(await db.account.findMany({ where: { userId: parent.id } })).toEqual(accountBefore);
  });

  it("an existing parent without a child gets one only if the configured password signs in", async () => {
    await ensureTestFamily(db, cfg, FAMILY);
    const parent = await db.user.findUniqueOrThrow({ where: { email: FAMILY.email } });
    await db.learnerProfile.deleteMany(); // the parent removed their child
    await db.consentRecord.deleteMany({ where: { learnerProfileId: { not: null } } });

    await expect(
      ensureTestFamily(db, cfg, { ...FAMILY, password: "not-their-password-at-all" }),
    ).rejects.toThrow(/does not sign in/);
    expect(await db.learnerProfile.count()).toBe(0);
    expect(
      await db.consentRecord.count({
        where: { userId: parent.id, learnerProfileId: { not: null } },
      }),
    ).toBe(0);

    expect(await ensureTestFamily(db, cfg, FAMILY)).toBe("child added to the existing test parent");
    expect(await db.learnerProfile.count()).toBe(1);
  });

  it("refuses in production before touching the database", async () => {
    await expect(ensureTestFamily(db, { ...cfg, isProduction: true }, FAMILY)).rejects.toThrow(
      /production/,
    );
    expect(await db.user.count()).toBe(0);
  });

  it("refuses unless email stays in memory", async () => {
    await expect(ensureTestFamily(db, { ...cfg, mailTransport: "smtp" }, FAMILY)).rejects.toThrow(
      /MAIL_TRANSPORT=memory/,
    );
    expect(await db.user.count()).toBe(0);
  });
});

describe("testFamilySettings", () => {
  const ok = {
    TEST_FAMILY_PARENT_EMAIL: "Founder.Test@Example.com ",
    TEST_FAMILY_PARENT_PASSWORD: "a-made-up-long-password",
    TEST_FAMILY_CHILD_PIN: "4826",
  };

  it("is off when nothing is set", () => {
    expect(testFamilySettings({})).toBeNull();
  });

  it("reads complete settings; nickname defaults to Tester", () => {
    expect(testFamilySettings(ok)).toEqual({
      email: "founder.test@example.com",
      password: ok.TEST_FAMILY_PARENT_PASSWORD,
      pin: "4826",
      nickname: "Tester",
    });
  });

  it("refuses a real-looking email domain, a short password or a bad PIN, without showing values", () => {
    const bad = {
      TEST_FAMILY_PARENT_EMAIL: "someone@gmail.com",
      TEST_FAMILY_PARENT_PASSWORD: "short",
      TEST_FAMILY_CHILD_PIN: "12a4",
    };
    let message = "";
    try {
      testFamilySettings(bad);
    } catch (e) {
      message = (e as Error).message;
    }
    expect(message).toContain("TEST_FAMILY_PARENT_EMAIL");
    expect(message).toContain("TEST_FAMILY_PARENT_PASSWORD");
    expect(message).toContain("TEST_FAMILY_CHILD_PIN");
    for (const v of Object.values(bad)) expect(message).not.toContain(v);
  });

  it("refuses partial settings", () => {
    expect(() => testFamilySettings({ TEST_FAMILY_CHILD_PIN: "4826" })).toThrow(
      /TEST_FAMILY_PARENT_EMAIL/,
    );
  });
});
