import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { resetDb, testDb } from "@/db/test-helpers";
import { chooseOutfit, LockedItemError } from "./choose-outfit";
import { newlyUnlocked, nextUnlock } from "./outfits";

const db = testDb();

async function childWithXp(xp: number) {
  const child = await db.learnerProfile.create({
    data: { nickname: "Lindi", gradeNumber: 4, avatarKey: "lion", pinHash: "x" },
  });
  if (xp > 0) {
    await db.xpLedger.create({
      data: { learnerProfileId: child.id, amount: xp, reason: "session_completed" },
    });
  }
  return child;
}

beforeEach(() => resetDb(db));
afterAll(() => db.$disconnect());

describe("dress-up", () => {
  it("unlocked items can be chosen", async () => {
    const child = await childWithXp(45);
    await chooseOutfit(db, child.id, { hat: "bow", background: "grass" });
    expect(await db.learnerProfile.findUniqueOrThrow({ where: { id: child.id } })).toMatchObject({
      outfitHat: "bow",
      outfitBackground: "grass",
    });
    await chooseOutfit(db, child.id, { hat: "none", background: "sky" });
    expect(await db.learnerProfile.findUniqueOrThrow({ where: { id: child.id } })).toMatchObject({
      outfitHat: null,
      outfitBackground: "sky",
    });
  });

  it("locked items are refused on the server", async () => {
    const child = await childWithXp(10);
    await expect(chooseOutfit(db, child.id, { hat: "crown", background: "sky" })).rejects.toThrow(
      LockedItemError,
    );
    await expect(
      chooseOutfit(db, child.id, { hat: "none", background: "rainbow" }),
    ).rejects.toThrow(LockedItemError);
    const p = await db.learnerProfile.findUniqueOrThrow({ where: { id: child.id } });
    expect(p.outfitHat).toBeNull();
  });

  it("only our own items are accepted, never free text", async () => {
    const child = await childWithXp(1000);
    await expect(
      chooseOutfit(db, child.id, { hat: "my name is Lindi", background: "sky" }),
    ).rejects.toThrow();
  });

  it("says what was just unlocked and what comes next", () => {
    expect(newlyUnlocked(15, 25).map((i) => i.key)).toEqual(["cap"]);
    expect(newlyUnlocked(25, 35).map((i) => i.key)).toEqual(["grass"]);
    expect(nextUnlock(0)!.key).toBe("cap");
    expect(nextUnlock(10_000)).toBeUndefined();
  });
});
