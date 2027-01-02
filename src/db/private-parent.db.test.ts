/** The founder's private test parent (#113): the old demo family, same IDs, new login. */
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createAuth } from "@/lib/auth";
import { getConfig } from "@/lib/config";
import { createFamilyDevice } from "@/lib/family-device";
import { ensurePrivateParent, PRIVATE_PARENT_EMAIL, privateParentPassword } from "./private-parent";
import { DEMO_PARENT_EMAIL, DEMO_PARENT_PASSWORD, seedDemoFamily } from "./seed";
import { resetDb, testDb } from "./test-helpers";

const db = testDb();
const cfg = { ...getConfig(), appUrl: "http://localhost:3000", appEnv: "preview" as const };
const PASSWORD = "only-the-founder-knows-1";
const run = (password = PASSWORD) => ensurePrivateParent(db, { isProduction: false, password });

const signIn = (email: string, password: string) =>
  createAuth(db, cfg)
    .handler(
      new Request(`${cfg.appUrl}/api/auth/sign-in/email`, {
        method: "POST",
        headers: { "content-type": "application/json", origin: cfg.appUrl },
        body: JSON.stringify({ email, password }),
      }),
    )
    .then((r) => r.status);

const family = async (userId: string) => ({
  children: await db.learnerProfile.findMany({
    where: { guardianLinks: { some: { userId } } },
    orderBy: { id: "asc" },
  }),
  links: await db.guardianLink.findMany({
    where: { userId },
    orderBy: { learnerProfileId: "asc" },
  }),
  consents: await db.consentRecord.findMany({ where: { userId }, orderBy: { id: "asc" } }),
});

beforeEach(() => resetDb(db));
afterAll(() => db.$disconnect());

describe("ensurePrivateParent", () => {
  it("keeps the family whole and swaps the login on the preview", async () => {
    const parent = await seedDemoFamily(db, { isProduction: false });
    const before = await family(parent.id);
    await db.session.create({
      data: { userId: parent.id, token: "old", expiresAt: new Date(Date.now() + 9e6) },
    });
    const { device } = await createFamilyDevice(db, parent.id);

    expect(await run()).toEqual({ outcome: "demo family handed over", learners: 4 });

    const now = await db.user.findUniqueOrThrow({ where: { email: PRIVATE_PARENT_EMAIL } });
    expect(now.id).toBe(parent.id);
    expect(await family(parent.id)).toEqual(before);
    expect(await db.session.count()).toBe(0);
    const d = await db.familyDevice.findUniqueOrThrow({ where: { id: device.id } });
    expect(d.revokedAt).not.toBeNull();
    expect(await signIn(PRIVATE_PARENT_EMAIL, PASSWORD)).toBe(200);
    expect(await signIn(PRIVATE_PARENT_EMAIL, DEMO_PARENT_PASSWORD)).toBe(401);
    expect(await signIn(DEMO_PARENT_EMAIL, DEMO_PARENT_PASSWORD)).toBe(403);
    expect(JSON.stringify(await db.auditLog.findMany())).not.toContain(PASSWORD);
  });

  it("running again changes nothing, also after the seed made a new demo family", async () => {
    const parent = await seedDemoFamily(db, { isProduction: false });
    await run();
    const login = await db.account.findFirstOrThrow({ where: { userId: parent.id } });
    const before = await family(parent.id);
    const demo = await seedDemoFamily(db, { isProduction: false });
    expect(demo.id).not.toBe(parent.id);
    expect((await run()).outcome).toBe("already present: nothing changed");
    expect(await db.account.findFirstOrThrow({ where: { userId: parent.id } })).toEqual(login);
    expect(await family(parent.id)).toEqual(before);
    expect(await signIn(DEMO_PARENT_EMAIL, DEMO_PARENT_PASSWORD)).toBe(403);
  });

  it("a different password later replaces the old one and keeps the children's devices", async () => {
    const parent = await seedDemoFamily(db, { isProduction: false });
    await run();
    await createFamilyDevice(db, parent.id);
    expect((await run("a-second-long-password")).outcome).toBe("new password set");
    expect(await signIn(PRIVATE_PARENT_EMAIL, "a-second-long-password")).toBe(200);
    expect(await signIn(PRIVATE_PARENT_EMAIL, PASSWORD)).toBe(401);
    expect(await db.familyDevice.count({ where: { revokedAt: null } })).toBe(1);
  });

  it("refuses production, a missing family and an account that is not a test parent", async () => {
    await expect(run()).rejects.toThrow(/no demo family/);
    const parent = await seedDemoFamily(db, { isProduction: false });
    await expect(
      ensurePrivateParent(db, { isProduction: true, password: PASSWORD }),
    ).rejects.toThrow(/production/);
    await db.user.update({ where: { id: parent.id }, data: { role: "admin" } });
    await expect(run()).rejects.toThrow(/not an ordinary test parent/);
    expect(await db.user.count({ where: { email: PRIVATE_PARENT_EMAIL } })).toBe(0);
  });

  it("never shows a refused password, and does nothing without one", () => {
    expect(privateParentPassword({})).toBeNull();
    for (const bad of ["short-pw", DEMO_PARENT_PASSWORD]) {
      let message = "";
      try {
        privateParentPassword({ PRIVATE_PARENT_PASSWORD: bad });
      } catch (e) {
        message = String(e);
      }
      expect(message).toMatch(/must be 10 to 128/);
      expect(message).not.toContain(bad);
    }
  });
});
