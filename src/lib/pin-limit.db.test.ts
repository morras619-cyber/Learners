/**
 * #127 (FD-0101): the waits after wrong PINs grow, are the same on every device and route, never
 * last for good, and the child's own parent can always open the profile at once.
 */
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ db: undefined as unknown, parentId: "", device: "" }));
vi.mock("@/db/client", async (original) => ({
  ...(await original<typeof import("@/db/client")>()),
  getDb: () => state.db,
}));
vi.mock("@/db/learner-db", () => ({ getLearnerDb: () => state.db }));
vi.mock("@/lib/session", () => ({ requireParent: async () => ({ userId: state.parentId }) }));
vi.mock("@/lib/child-session", () => ({
  getDeviceToken: async () => state.device,
  setChildCookie: vi.fn(),
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

import { openProfileAction, resetPinAction } from "@/app/account/children/actions";
import { pinLoginAction } from "@/app/kids/actions";
import { resetDb, testDb } from "@/db/test-helpers";
import { removeFamilyData } from "./account-deletion";
import { deleteChild } from "./child-data";
import { giveAccountConsent } from "./consent";
import {
  childForDevice,
  childLogin,
  createFamilyDevice,
  locksThisWeek,
  minutesLeft,
  openProfile,
  PIN_CALM_HOURS,
  PIN_WAITS,
} from "./family-device";
import { ChildNotFoundError, createChild, resetChildPin } from "./learners";
import { mobileChildLogin } from "./mobile-device-api";

const db = testDb();
state.db = db;
beforeEach(() => resetDb(db));
afterAll(() => db.$disconnect());

const T0 = new Date("2026-12-03T08:00:00Z");
const at = (minutes: number) => new Date(T0.getTime() + minutes * 60_000);
type Result = Awaited<ReturnType<typeof childLogin>>;
/** "ok", "4 left", "closed 15" or "device_busy". */
const said = (r: Result) =>
  r.ok
    ? "ok"
    : r.reason === "wrong_pin"
      ? `${r.triesLeft} left`
      : r.reason === "locked"
        ? `closed ${r.minutes}`
        : r.reason;
const FIVE = (minutes: number) => ["4 left", "3 left", "2 left", "1 left", `closed ${minutes}`];

/** Two children (PIN 1234 and 5678) and two devices of one parent. */
async function family(email = "pins@example.com") {
  const parent = await db.user.create({ data: { email, emailVerified: true } });
  await giveAccountConsent(db, parent.id);
  const make = (nickname: string, pin: string) =>
    createChild(db, parent.id, {
      nickname,
      gradeNumber: 2,
      avatarKey: "lion",
      language: "en",
      homeLanguage: "en",
      artForms: [],
      pin,
      consent: true,
    });
  const [lindi, neo] = [await make("Lindi", "1234"), await make("Neo", "5678")];
  const [tablet, phone] = [
    await createFamilyDevice(db, parent.id),
    await createFamilyDevice(db, parent.id),
  ];
  const wrong = async (minutes: number, token = tablet.token, child = lindi) => {
    const out: string[] = [];
    for (let i = 0; i < 5; i++)
      out.push(said(await childLogin(db, token, child.id, "9999", at(minutes))));
    return out;
  };
  const row = () => db.learnerProfile.findUniqueOrThrow({ where: { id: lindi.id } });
  const right = async (minutes: number, token = tablet.token) =>
    said(await childLogin(db, token, lindi.id, "1234", at(minutes)));
  return { parent, lindi, neo, tablet, phone, wrong, right, row };
}

describe("the table of tries and waits", () => {
  it("is 15 minutes, then 1 hour, and 1 hour again: it never closes for good", async () => {
    expect(PIN_WAITS).toEqual([15, 60]);
    const f = await family();
    expect(await f.wrong(0)).toEqual(FIVE(15));
    expect(await f.right(14)).toBe("closed 1");
    expect(await f.wrong(16)).toEqual(FIVE(60));
    expect(await f.right(75)).toBe("closed 1");
    expect(await f.wrong(77)).toEqual(FIVE(60));
    expect(await f.wrong(138)).toEqual(FIVE(60));
    // However often it closed, the right PIN works after at most an hour.
    expect(await f.right(199)).toBe("ok");
    expect(await f.row()).toMatchObject({ pinFailedAttempts: 0, pinLockedUntil: null });
  });

  it("a day of guessing gets far fewer tries than with one fixed wait", async () => {
    const f = await family();
    let checked = 0;
    for (let minute = 0; minute < 24 * 60; minute += 5)
      for (let i = 0; i < 5; i++) {
        const r = await childLogin(db, f.tablet.token, f.lindi.id, "9999", at(minute));
        if (r.ok || r.reason === "device_busy") throw new Error("not expected");
        const before = checked;
        checked = await db.auditLog.count({ where: { action: "learner.login_failed" } });
        if (checked === before) break; // closed: nothing was checked
      }
    // 5 at the start, 5 after 15 minutes, then 5 an hour. It was 480.
    expect(checked).toBeGreaterThanOrEqual(110);
    expect(checked).toBeLessThanOrEqual(125);
  }, 120_000);
});

describe("ordinary mistakes stay small", () => {
  it("a right PIN starts again from the first wait", async () => {
    const f = await family();
    await f.wrong(0);
    expect(await f.right(16)).toBe("ok");
    expect(await f.wrong(17)).toEqual(FIVE(15));
  });

  it("a few mistakes never close it, however often, with the right PIN in between", async () => {
    const f = await family();
    for (let day = 0; day < 4; day++) {
      for (let i = 0; i < 4; i++)
        await childLogin(db, f.tablet.token, f.lindi.id, "9999", at(day * 1440));
      expect(await f.right(day * 1440)).toBe("ok");
    }
    expect(await locksThisWeek(db, f.parent.id, f.lindi.id)).toBe(0);
  });

  it("after a quiet night the next mistakes begin with 15 minutes, not before", async () => {
    const f = await family();
    await f.wrong(0); // closed until minute 15
    const quiet = 15 + PIN_CALM_HOURS * 60;
    expect(await f.wrong(quiet)).toEqual(FIVE(15));
    // Control: one minute less than the quiet time after the lock still counts on.
    expect(await f.wrong(quiet + 15 + PIN_CALM_HOURS * 60 - 1)).toEqual(FIVE(60));
    // Waiting for the quiet time costs a guesser more than the longest wait.
    expect(PIN_CALM_HOURS * 60).toBeGreaterThan(Math.max(...PIN_WAITS));
  });
});

describe("the quiet hours, when a few mistakes came after a wait (security review)", () => {
  const few = async (f: Awaited<ReturnType<typeof family>>, n: number, minutes: number) => {
    const out: string[] = [];
    for (let i = 0; i < n; i++)
      out.push(said(await childLogin(db, f.tablet.token, f.lindi.id, "9999", at(minutes))));
    return out;
  };
  const MONTH = 30 * 1440;

  it("one typo a month later is a first mistake, not an hour's wait", async () => {
    const f = await family();
    expect(await f.wrong(0)).toEqual(FIVE(15));
    expect(await few(f, 4, 16)).toEqual(["4 left", "3 left", "2 left", "1 left"]);
    expect(await few(f, 1, MONTH)).toEqual(["4 left"]);
    expect(await f.row()).toMatchObject({ pinFailedAttempts: 1, pinLockedUntil: null });
    expect(await few(f, 4, MONTH)).toEqual(["3 left", "2 left", "1 left", "closed 15"]);
  });

  it("control: before the quiet hours are over the fifth mistake still closes for an hour", async () => {
    const f = await family();
    await f.wrong(0);
    await few(f, 4, 16);
    expect(await few(f, 1, 15 + PIN_CALM_HOURS * 60 - 1)).toEqual(["closed 60"]);
  });
});

describe("no way around it", () => {
  it("20 guesses at the same moment: 5 are checked, also for the second wait", async () => {
    const f = await family();
    for (const [minute, wait] of [
      [0, 15],
      [16, 60],
    ]) {
      const before = await db.auditLog.count({ where: { action: "learner.login_failed" } });
      const all = (
        await Promise.all(
          Array.from({ length: 20 }, () =>
            childLogin(db, f.tablet.token, f.lindi.id, "9999", at(minute)),
          ),
        )
      ).map(said);
      expect(all.filter((s) => s.endsWith("left"))).toHaveLength(4);
      expect(all.filter((s) => s === `closed ${wait}`)).toHaveLength(16);
      expect(await db.auditLog.count({ where: { action: "learner.login_failed" } })).toBe(
        before + 5,
      );
      expect((await f.row()).pinLockedUntil).toEqual(at(minute + wait));
    }
  });

  it("several devices share the child's tries and waits", async () => {
    const f = await family();
    const tokens = [f.tablet.token, f.phone.token];
    const out: string[] = [];
    for (let i = 0; i < 5; i++)
      out.push(said(await childLogin(db, tokens[i % 2], f.lindi.id, "9999", at(0))));
    expect(out).toEqual(FIVE(15));
    expect(await f.right(1, f.phone.token)).toBe("closed 14");
    // A device linked later starts nothing new either.
    const late = await createFamilyDevice(db, f.parent.id);
    expect(await f.right(1, late.token)).toBe("closed 14");
    expect(await f.wrong(16, late.token)).toEqual(FIVE(60));
  });

  it("the website and the phone app share them, and the phone's clock is never asked", async () => {
    const f = await family();
    state.device = f.tablet.token;
    const web = (pin: string) => {
      const form = new FormData();
      form.set("pin", pin);
      return pinLoginAction(f.lindi.id, undefined, form);
    };
    const phone = async (pin: string, extra: object = {}, headers: object = {}) => {
      const r = await mobileChildLogin(
        new Request("https://x.test/api/mobile/v1/session/login", {
          method: "POST",
          headers: {
            authorization: `Bearer ${f.phone.token}`,
            "content-type": "application/json",
            ...headers,
          },
          body: JSON.stringify({ childId: f.lindi.id, pin, ...extra }),
        }),
      );
      return { status: r.status, body: await r.json() };
    };
    expect(await web("9999")).toEqual({ message: "pinWrong" });
    expect((await phone("9999")).body).toEqual({ error: "wrong_pin", triesLeft: 3 });
    await phone("9999");
    expect(await web("9999")).toEqual({ message: "lastTry" });
    const closed = await phone("9999");
    expect(closed.status).toBe(429);
    expect(closed.body).toEqual({
      error: "locked",
      until: expect.any(String),
      waitMinutes: 15,
    });
    // The right PIN, with a clock set a day ahead: still closed, and no time is taken from a phone.
    const ahead = new Date(Date.now() + 86_400_000);
    expect((await phone("1234", {}, { date: ahead.toUTCString() })).body.error).toBe("locked");
    expect((await phone("1234", { now: ahead.toISOString() })).status).toBe(400);
    // The website's page itself says for how long.
    expect(await web("1234")).toEqual({});
    const page = await childForDevice(db, f.tablet.token, f.lindi.id);
    expect(minutesLeft(page!.pinLockedUntil)).toBe(15);
  });
});

describe("a brother or sister who shuts a child out", () => {
  it("cannot shut themselves or the others out, and it is over in 15 minutes", async () => {
    const f = await family();
    expect(await f.wrong(0)).toEqual(FIVE(15));
    expect(said(await childLogin(db, f.tablet.token, f.neo.id, "5678", at(0)))).toBe("ok");
    expect(await f.right(15)).toBe("ok");
  });

  it("who keeps typing at a closed profile does not close the device for the others", async () => {
    const f = await family();
    const onDevice = async () =>
      (await db.rateLimit.findUniqueOrThrow({ where: { key: `app:pin:${f.tablet.device.id}` } }))
        .count;
    await f.wrong(0);
    for (let i = 0; i < 25; i++) expect(await f.right(1)).toBe("closed 14");
    // And 15 at the same moment.
    const all = await Promise.all(Array.from({ length: 15 }, () => f.right(1)));
    expect(new Set(all)).toEqual(new Set(["closed 14"]));
    expect(await onDevice()).toBe(5); // the five that were checked
    expect(said(await childLogin(db, f.tablet.token, f.neo.id, "5678", at(1)))).toBe("ok");
    // No PIN was looked at, so nothing is written down as a wrong one.
    expect(await db.auditLog.count({ where: { action: "learner.login_failed" } })).toBe(5);
  });

  it("control: PINs that were checked still count for the device, 20 in 15 minutes", async () => {
    const f = await family();
    for (let i = 0; i < 4; i++) {
      expect(await f.wrong(0)).toEqual(FIVE(15));
      await db.learnerProfile.updateMany({ data: { pinFailedAttempts: 0, pinLockedUntil: null } });
    }
    expect(said(await childLogin(db, f.tablet.token, f.neo.id, "5678", at(1)))).toBe("device_busy");
  });

  it("the parent opens it at once with the same PIN, on every device", async () => {
    const f = await family();
    await f.wrong(0);
    await f.wrong(16);
    expect(await f.right(17)).toBe("closed 59");
    state.parentId = f.parent.id;
    expect(await openProfileAction(f.lindi.id)).toEqual({ done: true });
    expect(await f.right(17)).toBe("ok");
    expect(await f.right(17, f.phone.token)).toBe("ok");
    // Written down for the parent's security record: which field, never the PIN.
    const line = await db.auditLog.findFirstOrThrow({
      where: { action: "learner.updated", targetId: f.lindi.id },
    });
    expect(line).toMatchObject({ actorType: "parent", actorUserId: f.parent.id });
    expect(line.metadata).toEqual({ fields: ["pinLock"] });
    // And the next mistakes begin with the first wait.
    expect(await f.wrong(18)).toEqual(FIVE(15));
  });

  it("guess five and open again: only three times a day, and a new PIN always works", async () => {
    const f = await family();
    let minute = 0;
    for (let i = 0; i < 3; i++) {
      expect(await f.wrong(minute)).toEqual(FIVE(15));
      expect(await openProfile(db, f.parent.id, f.lindi.id, at(minute++))).toBe(true);
    }
    expect(await f.wrong(minute)).toEqual(FIVE(15));
    expect(await openProfile(db, f.parent.id, f.lindi.id, at(minute))).toBe(false);
    // Nothing changed: still closed, and no "opened" in the security record.
    expect(await f.right(minute + 1)).toBe("closed 14");
    expect(await db.auditLog.count({ where: { action: "learner.updated" } })).toBe(3);
    // Another child of the family is not touched by it.
    expect(await openProfile(db, f.parent.id, f.neo.id, at(minute))).toBe(true);
    // A new PIN works at once, also a second time.
    for (const pin of ["2468", "8642"]) {
      await resetChildPin(db, f.parent.id, f.lindi.id, pin);
      expect(said(await childLogin(db, f.phone.token, f.lindi.id, pin, at(minute + 1)))).toBe("ok");
    }
    // The next day it can be opened again.
    expect(await openProfile(db, f.parent.id, f.lindi.id, at(24 * 60))).toBe(true);
  });

  it("20 taps on 'Open it now' at the same moment open it three times at most", async () => {
    const f = await family();
    await f.wrong(0);
    const all = await Promise.all(
      Array.from({ length: 20 }, () => openProfile(db, f.parent.id, f.lindi.id, at(1))),
    );
    expect(all.filter(Boolean)).toHaveLength(3);
  });

  it("the page's own button says so, and another family's taps are not counted here", async () => {
    const f = await family();
    const other = await family("other@example.com");
    for (let i = 0; i < 5; i++)
      await expect(openProfile(db, other.parent.id, f.lindi.id)).rejects.toThrow(
        ChildNotFoundError,
      );
    state.parentId = f.parent.id;
    for (let i = 0; i < 3; i++) expect(await openProfileAction(f.lindi.id)).toEqual({ done: true });
    expect(await openProfileAction(f.lindi.id)).toEqual({ tooOften: true });
  });

  it("opening it, or a new PIN, also ends the phone's own 'lots of tries'", async () => {
    for (const how of ["open", "new PIN"]) {
      await resetDb(db);
      const f = await family();
      state.parentId = f.parent.id;
      await db.rateLimit.create({
        data: { key: `app:pin:${f.tablet.device.id}`, count: 40, lastRequest: +T0 },
      });
      expect(await f.right(1)).toBe("device_busy");
      if (how === "open") await openProfileAction(f.lindi.id);
      else {
        const form = new FormData();
        form.set("pin", "1234");
        form.set("pinConfirm", "1234");
        expect(await resetPinAction(f.lindi.id, undefined, form)).toEqual({ done: true });
      }
      expect(await f.right(1), how).toBe("ok");
    }
  });

  it("a new PIN opens it from the second wait too, and the old one is over", async () => {
    const f = await family();
    await f.wrong(0);
    await f.wrong(16);
    await resetChildPin(db, f.parent.id, f.lindi.id, "2468");
    expect(await f.right(17)).toBe("4 left");
    expect(said(await childLogin(db, f.tablet.token, f.lindi.id, "2468", at(17)))).toBe("ok");
  });
});

describe("one family never touches another", () => {
  it("another parent cannot open, count or see it, and their devices are left alone", async () => {
    const f = await family();
    const other = await family("other@example.com");
    await f.wrong(0);
    await expect(openProfile(db, other.parent.id, f.lindi.id)).rejects.toThrow(ChildNotFoundError);
    await expect(locksThisWeek(db, other.parent.id, f.lindi.id)).rejects.toThrow(
      ChildNotFoundError,
    );
    state.parentId = other.parent.id;
    await expect(openProfileAction(f.lindi.id)).rejects.toThrow(ChildNotFoundError);
    expect(await f.right(1)).toBe("closed 14");
    expect(await childForDevice(db, other.tablet.token, f.lindi.id)).toBeNull();
    expect(said(await childLogin(db, other.tablet.token, f.lindi.id, "9999", at(20)))).toBe(
      "not_found",
    );
    expect((await f.row()).pinFailedAttempts).toBe(5);
    // Opening their own child does not give this family's tablet its tries back.
    const key = `app:pin:${f.tablet.device.id}`;
    const count = (await db.rateLimit.findUniqueOrThrow({ where: { key } })).count;
    await openProfile(db, other.parent.id, other.lindi.id);
    expect((await db.rateLimit.findUniqueOrThrow({ where: { key } })).count).toBe(count);
  });
});

it("the security record has the waits and never a PIN; the parent sees how often", async () => {
  const f = await family();
  await f.wrong(0);
  await f.wrong(16);
  const rows = await db.auditLog.findMany({ where: { targetId: f.lindi.id } });
  const locks = rows.filter((r) => r.action === "learner.locked").map((r) => r.metadata);
  const device = f.tablet.device.id;
  expect(locks).toHaveLength(2);
  expect(locks).toEqual(
    expect.arrayContaining([
      { minutes: 15, device },
      { minutes: 60, device },
    ]),
  );
  for (const r of rows.filter((r) => r.action === "learner.login_failed"))
    expect(r.metadata).toEqual({ device }); // which device, and nothing that was typed
  const typed = rows.flatMap((r) => Object.values((r.metadata ?? {}) as object)).map(String);
  expect(typed.filter((v) => ["9999", "1234", "5678"].includes(v))).toEqual([]);
  expect(await locksThisWeek(db, f.parent.id, f.lindi.id)).toBe(2);
  expect(await locksThisWeek(db, f.parent.id, f.neo.id)).toBe(0);
  expect(await locksThisWeek(db, f.parent.id, f.lindi.id, new Date(Date.now() + 8 * 864e5))).toBe(
    0,
  );
});

describe("the security review of 31 December 2026", () => {
  /** Wrong PINs that were really checked (the audit log can only grow, so count from here). */
  const checkedSoFar = () => db.auditLog.count({ where: { action: "learner.login_failed" } });

  it("guesses at the same moment from two devices: 5 are checked in all", async () => {
    const f = await family();
    const all = await Promise.all(
      Array.from({ length: 18 }, (_, i) =>
        childLogin(db, i % 2 ? f.tablet.token : f.phone.token, f.lindi.id, "9999", at(0)),
      ),
    );
    expect(all.filter((r) => !r.ok && r.reason === "wrong_pin")).toHaveLength(4);
    expect(await db.auditLog.count({ where: { action: "learner.login_failed" } })).toBe(5);
    expect(await db.auditLog.count({ where: { action: "learner.locked" } })).toBe(1);
  });

  it("at the end of the quiet hours at most 4 and then 5 tries follow each other", async () => {
    const f = await family();
    await f.wrong(0); // closed until minute 15
    const calm = 15 + PIN_CALM_HOURS * 60;
    for (let i = 0; i < 4; i++)
      await childLogin(db, f.tablet.token, f.lindi.id, "9999", at(calm - 1));
    expect(await f.wrong(calm, f.phone.token)).toEqual(FIVE(15));
    // And at the same moment: the count starts again once, not once for every guess.
    const before = await checkedSoFar();
    const later = at(calm + 15 + PIN_CALM_HOURS * 60);
    await Promise.all(
      Array.from({ length: 15 }, () => childLogin(db, f.tablet.token, f.lindi.id, "9999", later)),
    );
    expect((await checkedSoFar()) - before).toBe(5);
  });

  it("while closed, the right PIN and a wrong one get exactly the same answer", async () => {
    const f = await family();
    await f.wrong(0);
    const right = await childLogin(db, f.tablet.token, f.lindi.id, "1234", at(5));
    const wrong = await childLogin(db, f.tablet.token, f.lindi.id, "9999", at(5));
    expect(right).toEqual(wrong);
    expect(right).toMatchObject({ ok: false, reason: "locked" });
  });

  it("opening at the same moment as guesses never leaves more than five new tries", async () => {
    const f = await family();
    await f.wrong(0);
    const before = await checkedSoFar();
    await Promise.all([
      openProfile(db, f.parent.id, f.lindi.id, at(1)),
      ...Array.from({ length: 12 }, () =>
        childLogin(db, f.tablet.token, f.lindi.id, "9999", at(1)),
      ),
    ]);
    expect((await checkedSoFar()) - before).toBeLessThanOrEqual(5);
  });

  it("the log says on which device it was, and never the PIN", async () => {
    const f = await family();
    await f.wrong(0, f.phone.token);
    const lines = await db.auditLog.findMany({
      where: { action: { in: ["learner.login_failed", "learner.locked"] } },
    });
    expect(lines).toHaveLength(6);
    for (const l of lines) expect(l.metadata).toMatchObject({ device: f.phone.device.id });
    for (const l of lines)
      expect(Object.keys(l.metadata as object).sort()).toEqual(
        l.action === "learner.locked" ? ["device", "minutes"] : ["device"],
      );
  });

  it("deleting the child, or the account, leaves no limit key with the child's ID", async () => {
    const f = await family();
    const keys = () => db.rateLimit.count({ where: { key: { contains: "pin-open:" } } });
    await openProfile(db, f.parent.id, f.lindi.id, at(0));
    await openProfile(db, f.parent.id, f.neo.id, at(0));
    expect(await keys()).toBe(2);
    await deleteChild(db, f.parent.id, f.lindi.id, "Lindi");
    expect(await keys()).toBe(1);
    await removeFamilyData(db, f.parent.id);
    expect(await keys()).toBe(0);
  });
});
