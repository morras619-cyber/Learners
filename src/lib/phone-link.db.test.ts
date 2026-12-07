/**
 * Stage 41: linking a child's own phone with a one-time code, against the test database.
 * Includes attempts to use a code for another family's child, or a child not chosen for the
 * phone.
 */
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { resetDb, testDb } from "@/db/test-helpers";
import { giveAccountConsent, withdrawAccountConsent } from "./consent";
import {
  childForDevice,
  childLogin,
  childrenForDevice,
  createFamilyDevice,
  listDevices,
  revokeDevice,
} from "./family-device";
import { deleteChild } from "./child-data";
import { createChild } from "./learners";
import {
  createLinkCode,
  deleteEndedLinkCodes,
  formatLinkCode,
  LINK_CODE_ALPHABET,
  LINK_CODE_LENGTH,
  newLinkCode,
  normaliseLinkCode,
  redeemLinkCode,
} from "./phone-link";

const db = testDb();

async function family(email: string, names: string[]) {
  const parent = await db.user.create({ data: { email, emailVerified: true } });
  await giveAccountConsent(db, parent.id);
  const kids = [];
  for (const nickname of names) {
    kids.push(
      await createChild(db, parent.id, {
        nickname,
        gradeNumber: 4,
        avatarKey: "lion",
        pin: "1234",
        consent: true,
      }),
    );
  }
  return { parentId: parent.id, kids };
}

async function newCode(parentId: string, ids: string[], now?: Date) {
  const made = await createLinkCode(db, parentId, ids, now);
  if (!made.ok) throw new Error(made.reason);
  return made.code;
}

let mom: Awaited<ReturnType<typeof family>>;
let other: Awaited<ReturnType<typeof family>>;

beforeEach(async () => {
  await resetDb(db);
  mom = await family("mom@example.com", ["Thandi", "Sipho"]);
  other = await family("other@example.com", ["Zola"]);
});
afterAll(() => db.$disconnect());

describe("the code itself", () => {
  it("is 10 easy-to-read characters, written in two halves", () => {
    const code = newLinkCode();
    expect(code).toHaveLength(LINK_CODE_LENGTH);
    expect([...code].every((c) => LINK_CODE_ALPHABET.includes(c))).toBe(true);
    expect(LINK_CODE_ALPHABET).not.toMatch(/[01OIL]/);
    expect(formatLinkCode("ABCDEFGHJK")).toBe("ABCDE-FGHJK");
  });
  it("accepts lower case, spaces and dashes, and refuses anything else", () => {
    expect(normaliseLinkCode("abcde-fghjk")).toBe("ABCDEFGHJK");
    expect(normaliseLinkCode(" ABCDE FGHJK ")).toBe("ABCDEFGHJK");
    expect(normaliseLinkCode("ABCDE-FGHJ")).toBeNull(); // too short
    expect(normaliseLinkCode("ABCDE-FGHJ0")).toBeNull(); // 0 is never used
    expect(normaliseLinkCode(42)).toBeNull();
    expect(normaliseLinkCode("A".repeat(100))).toBeNull();
  });
  it("stores only a hash of the code", async () => {
    const code = await newCode(mom.parentId, [mom.kids[0].id]);
    const row = await db.deviceLinkCode.findFirstOrThrow();
    expect(JSON.stringify(row)).not.toContain(code);
  });
});

describe("linking a child's phone", () => {
  it("shows only the chosen child, who logs in with their PIN", async () => {
    const [thandi, sipho] = mom.kids;
    const code = await newCode(mom.parentId, [thandi.id]);
    const linked = await redeemLinkCode(db, formatLinkCode(code).toLowerCase());
    expect(linked.ok).toBe(true);
    if (!linked.ok) return;
    const kids = await childrenForDevice(db, linked.token);
    expect(kids!.map((k) => k.nickname)).toEqual(["Thandi"]);
    expect((await childLogin(db, linked.token, thandi.id, "1234")).ok).toBe(true);
    // The sibling who was not chosen cannot be reached on this phone, even with the right PIN.
    expect(await childForDevice(db, linked.token, sipho.id)).toBeNull();
    expect(await childLogin(db, linked.token, sipho.id, "1234")).toEqual({
      ok: false,
      reason: "not_found",
    });
  });
  it("can be for several children (a shared tablet)", async () => {
    const code = await newCode(
      mom.parentId,
      mom.kids.map((k) => k.id),
    );
    const linked = await redeemLinkCode(db, code);
    if (!linked.ok) throw new Error("not linked");
    const kids = await childrenForDevice(db, linked.token);
    expect(kids!.map((k) => k.nickname).sort()).toEqual(["Sipho", "Thandi"]);
  });
  it("works once only", async () => {
    const code = await newCode(mom.parentId, [mom.kids[0].id]);
    expect((await redeemLinkCode(db, code)).ok).toBe(true);
    expect(await redeemLinkCode(db, code)).toEqual({ ok: false, reason: "bad_code" });
  });
  it("ends after 10 minutes", async () => {
    const start = new Date("2026-12-07T10:00:00Z");
    const code = await newCode(mom.parentId, [mom.kids[0].id], start);
    const late = new Date(start.getTime() + 10 * 60_000 + 1);
    expect(await redeemLinkCode(db, code, late)).toEqual({ ok: false, reason: "bad_code" });
  });
  it("a wrong code links nothing", async () => {
    await newCode(mom.parentId, [mom.kids[0].id]);
    expect(await redeemLinkCode(db, "ABCDE-FGHJK")).toEqual({ ok: false, reason: "bad_code" });
    expect(await db.familyDevice.count()).toBe(0);
  });
  it("guessing is limited for everyone together", async () => {
    for (let i = 0; i < 120; i++) await redeemLinkCode(db, "ABCDE-FGHJK");
    const code = await newCode(mom.parentId, [mom.kids[0].id]);
    expect(await redeemLinkCode(db, code)).toEqual({ ok: false, reason: "busy" });
  });
  it("the parent sees the phone, with the chosen child, and can remove it", async () => {
    const code = await newCode(mom.parentId, [mom.kids[0].id]);
    const linked = await redeemLinkCode(db, code);
    if (!linked.ok) throw new Error("not linked");
    const [phone] = await listDevices(db, mom.parentId);
    expect(phone.onlyChosen).toBe(true);
    expect(phone.children.map((c) => c.learnerProfile.nickname)).toEqual(["Thandi"]);
    expect(await revokeDevice(db, mom.parentId, linked.deviceId)).toBe(true);
    expect(await childrenForDevice(db, linked.token)).toBeNull();
  });
  it("writes the audit log (IDs only)", async () => {
    const code = await newCode(mom.parentId, [mom.kids[0].id]);
    await redeemLinkCode(db, code);
    const log = await db.auditLog.findMany({ orderBy: { createdAt: "asc" } });
    const actions = log.map((l) => l.action);
    expect(actions).toContain("device.link_code_created");
    expect(actions).toContain("device.linked_with_code");
    expect(JSON.stringify(log)).not.toContain("Thandi");
    expect(JSON.stringify(log)).not.toContain(code);
  });
  it("a phone set up the old way still shows all the parent's children", async () => {
    const { token } = await createFamilyDevice(db, mom.parentId);
    const kids = await childrenForDevice(db, token);
    expect(kids!.map((k) => k.nickname).sort()).toEqual(["Sipho", "Thandi"]);
  });
});

describe("another family cannot use codes for children who are not theirs", () => {
  it("a parent cannot make a code for another family's child", async () => {
    expect(await createLinkCode(db, other.parentId, [mom.kids[0].id])).toEqual({
      ok: false,
      reason: "no_children",
    });
    // Not even mixed in with their own child.
    expect(await createLinkCode(db, other.parentId, [other.kids[0].id, mom.kids[0].id])).toEqual({
      ok: false,
      reason: "no_children",
    });
    expect(await db.deviceLinkCode.count()).toBe(0);
  });
  it("a phone linked by another family never shows this family's children", async () => {
    const code = await newCode(other.parentId, [other.kids[0].id]);
    const linked = await redeemLinkCode(db, code);
    if (!linked.ok) throw new Error("not linked");
    expect((await childrenForDevice(db, linked.token))!.map((k) => k.nickname)).toEqual(["Zola"]);
    expect(await childForDevice(db, linked.token, mom.kids[0].id)).toBeNull();
    expect((await childLogin(db, linked.token, mom.kids[0].id, "1234")).ok).toBe(false);
  });
  it("needs at least one child, as real IDs", async () => {
    expect((await createLinkCode(db, mom.parentId, [])).ok).toBe(false);
    expect((await createLinkCode(db, mom.parentId, ["not-an-id"])).ok).toBe(false);
  });
});

describe("consent, deleting and tidying up", () => {
  it("a code stops working when the parent withdraws consent", async () => {
    const code = await newCode(mom.parentId, [mom.kids[0].id]);
    await withdrawAccountConsent(db, mom.parentId);
    expect((await redeemLinkCode(db, code)).ok).toBe(false);
  });
  it("deleting the chosen child removes them from codes and phones; the phone shows nobody", async () => {
    const [thandi] = mom.kids;
    const unused = await newCode(mom.parentId, [thandi.id]);
    const linked = await redeemLinkCode(db, await newCode(mom.parentId, [thandi.id]));
    if (!linked.ok) throw new Error("not linked");
    await deleteChild(db, mom.parentId, thandi.id, "Thandi");
    expect(await db.familyDeviceChild.count()).toBe(0);
    expect(await db.deviceLinkCodeChild.count()).toBe(0);
    // The phone does NOT fall back to all the parent's children.
    expect(await childrenForDevice(db, linked.token)).toEqual([]);
    expect((await redeemLinkCode(db, unused)).ok).toBe(false);
  });
  it("deleting the parent removes their codes", async () => {
    await newCode(mom.parentId, [mom.kids[0].id]);
    await db.user.delete({ where: { id: mom.parentId } });
    expect(await db.deviceLinkCode.count()).toBe(0);
  });
  it("codes are deleted a day after they end", async () => {
    const start = new Date("2026-12-01T10:00:00Z");
    await newCode(mom.parentId, [mom.kids[0].id], start);
    expect(await deleteEndedLinkCodes(db, new Date("2026-12-01T12:00:00Z"))).toBe(0);
    expect(await deleteEndedLinkCodes(db, new Date("2026-12-02T10:11:00Z"))).toBe(1);
  });
  it("a parent can make at most 10 codes an hour", async () => {
    for (let i = 0; i < 10; i++) await newCode(mom.parentId, [mom.kids[0].id]);
    expect(await createLinkCode(db, mom.parentId, [mom.kids[0].id])).toEqual({
      ok: false,
      reason: "too_many",
    });
  });
  it("the database refuses a code that lasts longer than 30 minutes", async () => {
    const now = new Date();
    await expect(
      db.deviceLinkCode.create({
        data: {
          userId: mom.parentId,
          codeHash: "x",
          createdAt: now,
          expiresAt: new Date(now.getTime() + 60 * 60_000),
        },
      }),
    ).rejects.toThrow();
  });
});
