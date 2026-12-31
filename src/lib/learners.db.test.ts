/**
 * Child profiles, family devices and children's PIN log-in, against the test database.
 * Includes attempts by one family to see or change another family's children.
 */
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { resetDb, testDb } from "@/db/test-helpers";
import { PRIVACY_NOTICE_VERSION } from "@/legal/versions";
import { giveAccountConsent, withdrawAccountConsent } from "./consent";
import {
  childForDevice,
  childLogin,
  childrenForDevice,
  createFamilyDevice,
  endLearnerSession,
  findLearnerSession,
  listDevices,
  PIN_WAITS,
  revokeDevice,
} from "./family-device";
import {
  ChildNotFoundError,
  createChild,
  getChild,
  listChildren,
  NicknameSchema,
  resetChildPin,
  updateChild,
} from "./learners";

/** Holds a log-in still between its PIN check and what follows, to test what happens meanwhile. */
const hold = vi.hoisted(() => ({
  pins: new Map<string, { checked: () => void; go: Promise<void> }>(),
}));
vi.mock("./pin", async (original) => {
  const real = await original<typeof import("./pin")>();
  return {
    ...real,
    verifyPin: async (hash: string, pin: string) => {
      const right = await real.verifyPin(hash, pin);
      const h = hold.pins.get(pin);
      hold.pins.delete(pin);
      h?.checked();
      await h?.go;
      return right;
    },
  };
});
/** The next check of this PIN stops when done: `checked` tells when, `resume` lets it go on. */
function holdNext(pin: string) {
  let checked!: () => void;
  let resume!: () => void;
  const done = new Promise<void>((r) => (checked = r));
  hold.pins.set(pin, { checked, go: new Promise<void>((r) => (resume = r)) });
  return { checked: done, resume };
}

const db = testDb();

async function makeParent(email: string) {
  const user = await db.user.create({ data: { email, emailVerified: true } });
  await giveAccountConsent(db, user.id);
  return user;
}

const lindi = {
  nickname: "Lindi",
  gradeNumber: 4,
  avatarKey: "lion" as const,
  pin: "1234",
  consent: true as const,
};
const sipho = {
  nickname: "Sipho",
  gradeNumber: 6,
  avatarKey: "zebra" as const,
  pin: "9876",
  consent: true as const,
};

async function twoFamilies() {
  const a = await makeParent("a@example.com");
  const b = await makeParent("b@example.com");
  const childA = await createChild(db, a.id, lindi);
  const childB = await createChild(db, b.id, sipho);
  return { a, b, childA, childB };
}

beforeEach(() => resetDb(db));
afterAll(() => db.$disconnect());

describe("adding and editing children", () => {
  it("stores only nickname, grade, picture and a hashed PIN, with consent and audit", async () => {
    const parent = await makeParent("p@example.com");
    const child = await createChild(db, parent.id, lindi);

    const row = await db.learnerProfile.findUniqueOrThrow({ where: { id: child.id } });
    expect(row.nickname).toBe("Lindi");
    expect(row.pinHash).toMatch(/^\$argon2id\$/);
    expect(row.pinHash).not.toContain("1234");

    const consent = await db.consentRecord.findFirstOrThrow({
      where: { learnerProfileId: child.id },
    });
    expect(consent).toMatchObject({
      userId: parent.id,
      type: "child_data_processing",
      documentVersion: PRIVACY_NOTICE_VERSION,
      withdrawnAt: null,
    });
    const actions = (await db.auditLog.findMany({ where: { actorUserId: parent.id } })).map(
      (a) => a.action,
    );
    expect(actions).toEqual(expect.arrayContaining(["learner.created", "consent.given"]));
  });

  it("refuses nicknames that look like emails, phone numbers or ID numbers", () => {
    for (const bad of [
      "",
      "   ",
      "lindi@example.com",
      "0821234567",
      "Lindi 2",
      "A".repeat(31),
      "<b>x</b>",
    ]) {
      expect(NicknameSchema.safeParse(bad).success, bad).toBe(false);
    }
    for (const ok of ["Lindi", "Thabo-Junior", "Zoë", "N'wa", "Mpho K"]) {
      expect(NicknameSchema.safeParse(ok).success, ok).toBe(true);
    }
  });

  it("refuses unknown pictures, grades outside 1-7 and PINs that are not 4 digits", async () => {
    const parent = await makeParent("p@example.com");
    await expect(
      createChild(db, parent.id, { ...lindi, avatarKey: "dragon" as never }),
    ).rejects.toThrow();
    await expect(createChild(db, parent.id, { ...lindi, gradeNumber: 8 })).rejects.toThrow();
    await expect(createChild(db, parent.id, { ...lindi, pin: "12a4" })).rejects.toThrow();
    await expect(createChild(db, parent.id, { ...lindi, pin: "12345" })).rejects.toThrow();
    expect(await db.learnerProfile.count()).toBe(0);
  });

  it("updates details and records which fields changed (not their values)", async () => {
    const parent = await makeParent("p@example.com");
    const child = await createChild(db, parent.id, lindi);
    await updateChild(db, parent.id, child.id, {
      nickname: "Lindiwe",
      gradeNumber: 5,
      avatarKey: "lion",
    });
    expect(await getChild(db, parent.id, child.id)).toMatchObject({
      nickname: "Lindiwe",
      gradeNumber: 5,
    });
    const log = await db.auditLog.findFirstOrThrow({ where: { action: "learner.updated" } });
    expect(log.metadata).toEqual({ fields: ["nickname", "gradeNumber"] });
    expect(JSON.stringify(log)).not.toContain("Lindiwe");
  });

  it("stores each child's learning language: English unless chosen, only en or af", async () => {
    const parent = await makeParent("p@example.com");
    const child = await createChild(db, parent.id, lindi);
    expect((await getChild(db, parent.id, child.id)).language).toBe("en");

    const anri = await createChild(db, parent.id, { ...sipho, nickname: "Anri", language: "af" });
    expect((await getChild(db, parent.id, anri.id)).language).toBe("af");

    // Leaving the language out of an edit keeps it.
    await updateChild(db, parent.id, anri.id, {
      nickname: "Anri",
      gradeNumber: 4,
      avatarKey: "lion",
    });
    expect((await getChild(db, parent.id, anri.id)).language).toBe("af");

    await updateChild(db, parent.id, child.id, { ...lindi, language: "af" });
    expect((await getChild(db, parent.id, child.id)).language).toBe("af");
    const log = await db.auditLog.findFirstOrThrow({
      where: { action: "learner.updated", targetId: child.id },
    });
    expect(log.metadata).toEqual({ fields: ["language"] });

    await expect(
      updateChild(db, parent.id, child.id, { ...lindi, language: "zu" as "af" }),
    ).rejects.toThrow();
    // The database itself refuses other values too.
    await expect(
      db.learnerProfile.update({ where: { id: child.id }, data: { language: "xx" } }),
    ).rejects.toThrow();
  });

  it("stores each child's Home Language subject: the learning language unless chosen", async () => {
    const parent = await makeParent("p@example.com");
    const child = await createChild(db, parent.id, lindi);
    expect((await getChild(db, parent.id, child.id)).homeLanguage).toBe("en");
    const anri = await createChild(db, parent.id, { ...sipho, nickname: "Anri", language: "af" });
    expect((await getChild(db, parent.id, anri.id)).homeLanguage).toBe("af");
    // An English-speaking child who takes Afrikaans as Home Language at school.
    const pieter = await createChild(db, parent.id, {
      ...sipho,
      nickname: "Pieter",
      homeLanguage: "af",
    });
    expect(await getChild(db, parent.id, pieter.id)).toMatchObject({
      language: "en",
      homeLanguage: "af",
    });

    // Leaving it out of an edit keeps it, even when the learning language changes.
    await updateChild(db, parent.id, pieter.id, { ...sipho, nickname: "Pieter", language: "af" });
    expect((await getChild(db, parent.id, pieter.id)).homeLanguage).toBe("af");

    await updateChild(db, parent.id, child.id, { ...lindi, homeLanguage: "af" });
    expect((await getChild(db, parent.id, child.id)).homeLanguage).toBe("af");
    const log = await db.auditLog.findFirstOrThrow({
      where: { action: "learner.updated", targetId: child.id },
    });
    expect(log.metadata).toEqual({ fields: ["homeLanguage"] });

    await expect(
      updateChild(db, parent.id, child.id, { ...lindi, homeLanguage: "zu" as "af" }),
    ).rejects.toThrow();
    await expect(
      db.learnerProfile.update({ where: { id: child.id }, data: { homeLanguage: "xx" } }),
    ).rejects.toThrow();
  });

  it("stores two Creative Arts forms for a Grade 7 child only", async () => {
    const parent = await makeParent("p@example.com");
    const grade7 = { ...lindi, nickname: "Lerato", gradeNumber: 7 };
    // Not given: none stored (the child sees all four until the parent chooses).
    const lerato = await createChild(db, parent.id, grade7);
    expect((await getChild(db, parent.id, lerato.id)).artForms).toEqual([]);

    await updateChild(db, parent.id, lerato.id, { ...grade7, artForms: ["CAVISUAL", "CADANCE"] });
    expect((await getChild(db, parent.id, lerato.id)).artForms).toEqual(["CADANCE", "CAVISUAL"]);
    const log = await db.auditLog.findFirstOrThrow({
      where: { action: "learner.updated", targetId: lerato.id },
    });
    expect(log.metadata).toEqual({ fields: ["artForms"] });

    // Leaving it out of an edit keeps it; saving the same choice changes nothing.
    await updateChild(db, parent.id, lerato.id, grade7);
    await updateChild(db, parent.id, lerato.id, { ...grade7, artForms: ["CADANCE", "CAVISUAL"] });
    expect(
      await db.auditLog.count({ where: { targetId: lerato.id, action: "learner.updated" } }),
    ).toBe(1);
    expect((await getChild(db, parent.id, lerato.id)).artForms).toEqual(["CADANCE", "CAVISUAL"]);

    // Exactly two different art forms
    for (const artForms of [
      [],
      ["CADANCE"],
      ["CADANCE", "CADANCE"],
      ["CADANCE", "CADRAMA", "CAMUSIC"],
    ]) {
      await expect(
        updateChild(db, parent.id, lerato.id, { ...grade7, artForms: artForms as ["CADANCE"] }),
      ).rejects.toThrow("Please choose two art forms.");
    }
    await expect(
      updateChild(db, parent.id, lerato.id, {
        ...grade7,
        artForms: ["CADANCE", "LS" as "CADANCE"],
      }),
    ).rejects.toThrow();

    // Another grade stores none, and moving out of Grade 7 clears the choice.
    const sipho6 = await createChild(db, parent.id, { ...sipho, artForms: ["CADANCE", "CAMUSIC"] });
    expect((await getChild(db, parent.id, sipho6.id)).artForms).toEqual([]);
    await updateChild(db, parent.id, lerato.id, { ...grade7, gradeNumber: 6 });
    expect((await getChild(db, parent.id, lerato.id)).artForms).toEqual([]);

    // The database itself refuses bad values.
    for (const data of [
      { artForms: ["CADANCE", "CAMUSIC"] }, // Grade 6
      { gradeNumber: 7, artForms: ["CADANCE"] },
      { gradeNumber: 7, artForms: ["CADANCE", "CADANCE"] },
      { gradeNumber: 7, artForms: ["CADANCE", "ENGHL"] },
    ]) {
      await expect(db.learnerProfile.update({ where: { id: lerato.id }, data })).rejects.toThrow();
    }
  });
});

describe("one family can never reach another family's children", () => {
  it("lists only the parent's own children", async () => {
    const { a, b, childA, childB } = await twoFamilies();
    expect((await listChildren(db, a.id)).map((c) => c.id)).toEqual([childA.id]);
    expect((await listChildren(db, b.id)).map((c) => c.id)).toEqual([childB.id]);
  });

  it("cannot read, edit or reset the PIN of another family's child", async () => {
    const { a, childB } = await twoFamilies();
    await expect(getChild(db, a.id, childB.id)).rejects.toBeInstanceOf(ChildNotFoundError);
    await expect(
      updateChild(db, a.id, childB.id, { nickname: "Hacked", gradeNumber: 1, avatarKey: "owl" }),
    ).rejects.toBeInstanceOf(ChildNotFoundError);
    await expect(resetChildPin(db, a.id, childB.id, "0000")).rejects.toBeInstanceOf(
      ChildNotFoundError,
    );
    const untouched = await db.learnerProfile.findUniqueOrThrow({ where: { id: childB.id } });
    expect(untouched.nickname).toBe("Sipho");
  });

  it("a family device shows only its own family, and cannot log in another family's child", async () => {
    const { a, childA, childB } = await twoFamilies();
    const { token } = await createFamilyDevice(db, a.id);
    expect((await childrenForDevice(db, token))!.map((c) => c.id)).toEqual([childA.id]);
    expect(await childForDevice(db, token, childB.id)).toBeNull();
    // Even with the other child's correct PIN
    expect(await childLogin(db, token, childB.id, "9876")).toEqual({
      ok: false,
      reason: "not_found",
    });
  });

  it("a parent cannot remove another family's device", async () => {
    const { a, b } = await twoFamilies();
    const { device } = await createFamilyDevice(db, b.id);
    expect(await revokeDevice(db, a.id, device.id)).toBe(false);
    expect(await listDevices(db, b.id)).toHaveLength(1);
  });

  it("a child session only ever gives access to that one child", async () => {
    const { a, childA } = await twoFamilies();
    const { token } = await createFamilyDevice(db, a.id);
    const login = await childLogin(db, token, childA.id, "1234");
    if (!login.ok) throw new Error("login failed");
    const session = await findLearnerSession(db, login.sessionToken);
    expect(session!.learner).toEqual({
      id: childA.id,
      nickname: "Lindi",
      avatarKey: "lion",
      gradeNumber: 4,
      outfitHat: null,
      outfitBackground: null,
      language: "en",
      homeLanguage: "en",
      artForms: [],
    });
  });
});

describe("children's PIN log-in", () => {
  async function familyWithDevice() {
    const parent = await makeParent("p@example.com");
    const child = await createChild(db, parent.id, lindi);
    const { token, device } = await createFamilyDevice(db, parent.id);
    return { parent, child, token, device };
  }

  it("needs a set-up family device", async () => {
    const { child } = await familyWithDevice();
    expect(await childrenForDevice(db, undefined)).toBeNull();
    expect(await childrenForDevice(db, "made-up-token")).toBeNull();
    expect(await childLogin(db, "made-up-token", child.id, "1234")).toEqual({
      ok: false,
      reason: "not_found",
    });
  });

  it("stores only a hash of the device and session tokens", async () => {
    const { child, token } = await familyWithDevice();
    const login = await childLogin(db, token, child.id, "1234");
    if (!login.ok) throw new Error("login failed");
    const device = await db.familyDevice.findFirstOrThrow();
    const session = await db.learnerSession.findFirstOrThrow();
    expect(device.tokenHash).not.toBe(token);
    expect(session.tokenHash).not.toBe(login.sessionToken);
    expect(device.tokenHash).toMatch(/^[0-9a-f]{64}$/);
  });

  it("the right PIN starts a 2-hour session that then expires", async () => {
    const { child, token } = await familyWithDevice();
    const now = new Date();
    const login = await childLogin(db, token, child.id, "1234", now);
    expect(login.ok).toBe(true);
    if (!login.ok) return;
    expect(login.expiresAt.getTime() - now.getTime()).toBe(120 * 60_000);
    expect(await findLearnerSession(db, login.sessionToken)).not.toBeNull();
    const later = new Date(now.getTime() + 121 * 60_000);
    expect(await findLearnerSession(db, login.sessionToken, later)).toBeNull();
    expect(await db.auditLog.count({ where: { action: "learner.login" } })).toBe(1);
  });

  it("the database refuses a child session longer than 12 hours", async () => {
    const { child, device } = await familyWithDevice();
    const now = new Date();
    await expect(
      db.learnerSession.create({
        data: {
          learnerProfileId: child.id,
          familyDeviceId: device.id,
          tokenHash: "x",
          createdAt: now,
          expiresAt: new Date(now.getTime() + 13 * 3600_000),
        },
      }),
    ).rejects.toThrow();
  });

  it("5 wrong PINs lock the profile for 15 minutes, even for the right PIN", async () => {
    const { child, token } = await familyWithDevice();
    const now = new Date();
    const results = [];
    for (const pin of ["0000", "1111", "2222", "3333"]) {
      results.push(await childLogin(db, token, child.id, pin, now));
    }
    expect(
      results.map((r) => (r.ok ? "ok" : r.reason === "wrong_pin" ? r.triesLeft : r.reason)),
    ).toEqual([4, 3, 2, 1]);
    const fifth = await childLogin(db, token, child.id, "4444", now);
    expect(fifth).toMatchObject({ ok: false, reason: "locked" });

    expect(await childLogin(db, token, child.id, "1234", now)).toMatchObject({
      ok: false,
      reason: "locked",
    });
    const afterLock = new Date(now.getTime() + (PIN_WAITS[0] + 1) * 60_000);
    expect((await childLogin(db, token, child.id, "1234", afterLock)).ok).toBe(true);
    expect(await db.auditLog.count({ where: { action: "learner.login_failed" } })).toBe(5);
    expect(await db.auditLog.count({ where: { action: "learner.locked" } })).toBe(1);
  });

  it("a parent's PIN reset unlocks the profile and logs the child out", async () => {
    const { parent, child, token } = await familyWithDevice();
    const login = await childLogin(db, token, child.id, "1234");
    if (!login.ok) throw new Error("login failed");
    for (let i = 0; i < 5; i++) await childLogin(db, token, child.id, "0000");
    expect((await getChild(db, parent.id, child.id)).pinLockedUntil).not.toBeNull();

    await resetChildPin(db, parent.id, child.id, "5678");
    expect((await getChild(db, parent.id, child.id)).pinLockedUntil).toBeNull();
    expect(await findLearnerSession(db, login.sessionToken)).toBeNull();
    expect((await childLogin(db, token, child.id, "1234")).ok).toBe(false);
    expect((await childLogin(db, token, child.id, "5678")).ok).toBe(true);
    expect(await db.auditLog.count({ where: { action: "learner.pin_reset" } })).toBe(1);
  });

  it("switching child ends the session", async () => {
    const { child, token } = await familyWithDevice();
    const login = await childLogin(db, token, child.id, "1234");
    if (!login.ok) throw new Error("login failed");
    await endLearnerSession(db, login.sessionToken);
    expect(await findLearnerSession(db, login.sessionToken)).toBeNull();
  });

  it("removing a device stops it working and ends sessions on it", async () => {
    const { parent, child, token, device } = await familyWithDevice();
    const login = await childLogin(db, token, child.id, "1234");
    if (!login.ok) throw new Error("login failed");
    expect(await revokeDevice(db, parent.id, device.id)).toBe(true);
    expect(await childrenForDevice(db, token)).toBeNull();
    expect(await findLearnerSession(db, login.sessionToken)).toBeNull();
  });

  it("when the parent withdraws consent, children can no longer log in", async () => {
    const { parent, child, token } = await familyWithDevice();
    const login = await childLogin(db, token, child.id, "1234");
    if (!login.ok) throw new Error("login failed");
    await withdrawAccountConsent(db, parent.id);
    expect(await findLearnerSession(db, login.sessionToken)).toBeNull();
    expect(await childrenForDevice(db, token)).toBeNull();
    expect((await childLogin(db, token, child.id, "1234")).ok).toBe(false);
  });

  it("a child whose data consent was withdrawn is not offered for log-in", async () => {
    const { child, token } = await familyWithDevice();
    await db.consentRecord.updateMany({
      where: { learnerProfileId: child.id },
      data: { withdrawnAt: new Date() },
    });
    expect(await childrenForDevice(db, token)).toEqual([]);
    expect(await childLogin(db, token, child.id, "1234")).toEqual({
      ok: false,
      reason: "not_found",
    });
  });
});

describe("PIN tries per device", () => {
  it("a device can try at most 20 PINs in 15 minutes, across all children", async () => {
    const parent = await makeParent("busy@example.com");
    const kids = [];
    for (const [i, name] of ["Ayanda", "Bongi", "Chloe", "Dineo", "Elam"].entries()) {
      kids.push(await createChild(db, parent.id, { ...lindi, nickname: name, pin: `${1000 + i}` }));
    }
    const { token } = await createFamilyDevice(db, parent.id);
    const t0 = new Date("2026-12-03T08:00:00Z");
    const reasons: string[] = [];
    // 4 wrong tries on each of 5 children = 20 tries, none of them locks a child
    for (const k of kids) {
      for (let i = 0; i < 4; i++) {
        const r = await childLogin(db, token, k.id, "9999", t0);
        reasons.push(r.ok ? "ok" : r.reason);
      }
    }
    expect(reasons.every((r) => r === "wrong_pin")).toBe(true);
    // The 21st try is refused, even with the right PIN
    const blocked = await childLogin(db, token, kids[0].id, "1000", t0);
    expect(blocked).toEqual({ ok: false, reason: "device_busy" });
    // 15 minutes later it works again
    const later = await childLogin(
      db,
      token,
      kids[0].id,
      "1000",
      new Date(t0.getTime() + 16 * 60_000),
    );
    expect(later.ok).toBe(true);
  });

  // Night review, 26 December 2026: brothers and sisters who change places often were locked out,
  // because a correct PIN also used up one of the 20 tries.
  describe("a correct PIN does not use up a try", () => {
    const t0 = new Date("2026-12-03T08:00:00Z");
    async function family(n: number) {
      const parent = await makeParent("siblings@example.com");
      const kids = [];
      for (let i = 0; i < n; i++)
        kids.push(
          await createChild(db, parent.id, {
            ...lindi,
            nickname: `Kid ${"ABCDEF"[i]}`,
            pin: `${1000 + i}`,
          }),
        );
      const { token, device } = await createFamilyDevice(db, parent.id);
      const count = async () =>
        (await db.rateLimit.findUnique({ where: { key: `app:pin:${device.id}` } }))?.count ?? 0;
      return { kids, token, count };
    }
    const reason = (r: Awaited<ReturnType<typeof childLogin>>) => (r.ok ? "ok" : r.reason);

    it("30 correct log-ins in a row all work", async () => {
      const { kids, token, count } = await family(2);
      for (let i = 0; i < 30; i++) {
        const r = await childLogin(db, token, kids[i % 2].id, `${1000 + (i % 2)}`, t0);
        expect(reason(r)).toBe("ok");
      }
      expect(await count()).toBe(0);
    });

    it("wrong tries keep counting, with correct ones in between: the 21st is still refused", async () => {
      const { kids, token, count } = await family(6);
      let wrong = 0;
      // Child 5's PIN is known; it is used again and again to try to win back tries.
      for (let round = 0; round < 4; round++)
        for (const k of kids.slice(0, 5)) {
          expect(reason(await childLogin(db, token, k.id, "9999", t0))).toBe("wrong_pin");
          wrong++;
          // At 20 the allowance is gone, also for the known PIN.
          const known = reason(await childLogin(db, token, kids[5].id, "1005", t0));
          expect(known).toBe(wrong < 20 ? "ok" : "device_busy");
          if (wrong < 20) expect(await count()).toBe(wrong);
        }
      expect(reason(await childLogin(db, token, kids[0].id, "1000", t0))).toBe("device_busy");
      // A refused try is never given back.
      expect(await count()).toBeGreaterThan(20);
    });

    it("a correct PIN does not shorten or move the 15 minutes", async () => {
      const { kids, token } = await family(6);
      const at = (minutes: number) => new Date(t0.getTime() + minutes * 60_000);
      for (const k of kids.slice(0, 5))
        for (let i = 0; i < 4; i++) await childLogin(db, token, k.id, "9999", at(0));
      expect(reason(await childLogin(db, token, kids[5].id, "1005", at(14)))).toBe("device_busy");
      expect(reason(await childLogin(db, token, kids[5].id, "1005", at(16)))).toBe("ok");
    });

    it("the lock on one child is unchanged: a sibling's correct PIN does not open it", async () => {
      const { kids, token, count } = await family(2);
      const said = [];
      for (let i = 0; i < 5; i++) {
        said.push(reason(await childLogin(db, token, kids[0].id, "9999", t0)));
        await childLogin(db, token, kids[1].id, "1001", t0);
      }
      expect(said).toEqual(["wrong_pin", "wrong_pin", "wrong_pin", "wrong_pin", "locked"]);
      // Even the right PIN is refused while locked. No PIN is looked at, so that try does not count
      // for the device (security review of #127, 26 December 2026).
      expect(reason(await childLogin(db, token, kids[0].id, "1000", t0))).toBe("locked");
      expect(await count()).toBe(5);
    });

    it("tries at the same moment are each counted once", async () => {
      const { kids, token, count } = await family(4);
      await Promise.all(
        kids.flatMap((k, i) => [
          childLogin(db, token, k.id, `${1000 + i}`, t0),
          childLogin(db, token, k.id, "9999", t0),
        ]),
      );
      expect(await count()).toBe(4);
    });
  });

  // Security review, 26 December 2026: the lock was read before the slow PIN check, so guesses
  // sent at the same moment all got through.
  describe("many tries at the same moment", () => {
    const t0 = new Date("2026-12-03T08:00:00Z");
    async function oneChild() {
      const parent = await makeParent("race@example.com");
      const child = await createChild(db, parent.id, lindi);
      const { token, device } = await createFamilyDevice(db, parent.id);
      const login = (pin: string, minutes = 0) =>
        childLogin(db, token, child.id, pin, new Date(t0.getTime() + minutes * 60_000));
      const failed = () => db.auditLog.count({ where: { action: "learner.login_failed" } });
      const row = () => db.learnerProfile.findUniqueOrThrow({ where: { id: child.id } });
      return { parent, child, device, login, failed, row };
    }
    const reason = (r: Awaited<ReturnType<typeof childLogin>>) => (r.ok ? "ok" : r.reason);

    it("20 wrong PINs at once: 5 are checked, and the child is locked", async () => {
      const f = await oneChild();
      const said = await Promise.all(Array.from({ length: 20 }, () => f.login("9999")));
      expect(said.map(reason).filter((r) => r === "wrong_pin")).toHaveLength(4);
      expect(said.map(reason).filter((r) => r === "locked")).toHaveLength(16);
      expect(await f.failed()).toBe(5);
      expect(await db.auditLog.count({ where: { action: "learner.locked" } })).toBe(1);
      expect((await f.row()).pinLockedUntil).toEqual(new Date(t0.getTime() + 15 * 60_000));
    });

    it("the right PIN among later guesses does not get in or take off the lock", async () => {
      const f = await oneChild();
      for (let i = 0; i < 4; i++) await f.login("9999");
      // The fifth guess is claimed first; then the right PIN comes with ten more wrong ones.
      const fifth = f.login("9999");
      await expect.poll(async () => (await f.row()).pinLockedUntil).not.toBeNull();
      const rest = await Promise.all([
        f.login("1234"),
        ...Array.from({ length: 10 }, () => f.login("9999")),
      ]);
      expect(reason(await fifth)).toBe("locked");
      expect(rest.map(reason)).toEqual(Array(11).fill("locked"));
      expect(await f.failed()).toBe(5);
      expect(await db.learnerSession.count()).toBe(0);
      expect((await f.row()).pinLockedUntil).not.toBeNull();
    });

    it("the right PIN on the fifth try gets in, and the tries start again", async () => {
      const f = await oneChild();
      for (let i = 0; i < 4; i++) await f.login("9999");
      expect(reason(await f.login("1234"))).toBe("ok");
      expect(await f.row()).toMatchObject({ pinFailedAttempts: 0, pinLockedUntil: null });
      expect(await db.auditLog.count({ where: { action: "learner.locked" } })).toBe(0);
    });

    it("after the lock there are five new tries, not one", async () => {
      const f = await oneChild();
      for (let i = 0; i < 5; i++) await f.login("9999");
      expect(reason(await f.login("1234", 14))).toBe("locked");
      const said = [];
      for (let i = 0; i < 5; i++) said.push(await f.login("9999", 16));
      expect(said.slice(0, 4).map((r) => !r.ok && "triesLeft" in r && r.triesLeft)).toEqual([
        4, 3, 2, 1,
      ]);
      expect(reason(said[4])).toBe("locked");
    });

    const locks = () => db.auditLog.count({ where: { action: "learner.locked" } });

    it("the old PIN never signs in after a parent changed it while it was being checked", async () => {
      const f = await oneChild();
      const h = holdNext("1234");
      const old = f.login("1234");
      await h.checked;
      await resetChildPin(db, f.parent.id, f.child.id, "5678");
      h.resume();
      expect(reason(await old)).toBe("wrong_pin");
      expect(await db.learnerSession.count()).toBe(0);
      expect(reason(await f.login("5678"))).toBe("ok");
    });

    it("a fifth wrong try is not called a lock when the parent changed the PIN meanwhile", async () => {
      const f = await oneChild();
      for (let i = 0; i < 4; i++) await f.login("9999");
      const h = holdNext("9999");
      const fifth = f.login("9999");
      await h.checked;
      await resetChildPin(db, f.parent.id, f.child.id, "5678");
      h.resume();
      expect(await fifth).toEqual({ ok: false, reason: "wrong_pin", triesLeft: 5 });
      expect(await locks()).toBe(0);
      expect(await f.failed()).toBe(5);
    });

    it("nor when a right PIN of the same moment took the lock off", async () => {
      const f = await oneChild();
      const right = holdNext("1234");
      const signsIn = f.login("1234");
      await right.checked;
      for (let i = 0; i < 3; i++) await f.login("9999");
      const wrong = holdNext("9999");
      const fifth = f.login("9999");
      await wrong.checked;
      expect((await f.row()).pinLockedUntil).not.toBeNull();
      right.resume();
      expect(reason(await signsIn)).toBe("ok");
      wrong.resume();
      expect(reason(await fifth)).toBe("wrong_pin");
      expect(await locks()).toBe(0);
      expect((await f.row()).pinLockedUntil).toBeNull();
    });

    it("correct log-ins have a generous limit of their own: 120 in 15 minutes", async () => {
      const f = await oneChild();
      expect(reason(await f.login("1234"))).toBe("ok");
      const key = `app:login:${f.device.id}`;
      expect(await db.rateLimit.findUniqueOrThrow({ where: { key } })).toMatchObject({ count: 1 });
      // Wrong tries are not counted here.
      await f.login("9999");
      await db.rateLimit.update({ where: { key }, data: { count: 119 } });
      expect(reason(await f.login("1234"))).toBe("ok");
      const sessions = await db.learnerSession.count();
      expect(reason(await f.login("1234"))).toBe("device_busy");
      expect(await db.learnerSession.count()).toBe(sessions);
      // A right PIN is never held against the child.
      expect(await f.row()).toMatchObject({ pinFailedAttempts: 0, pinLockedUntil: null });
      expect(reason(await f.login("1234", 16))).toBe("ok");
    });
  });
});
