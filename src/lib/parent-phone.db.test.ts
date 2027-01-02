/**
 * #83: a parent signs in to the phone's parent area through the website's own sign-in. Asked at the
 * real routes, the real server action and the real login library. Made-up families only.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ db: undefined as unknown, headers: new Headers() }));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  headers: async () => state.headers,
  cookies: async () => ({ get: () => undefined, set: () => undefined }),
}));
vi.mock("next/cache", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/cache")>()),
  refresh: () => undefined,
}));
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  redirect: (to: string) => {
    throw new Error(`to:${to}`);
  },
}));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});

import * as homeRoute from "@/app/api/mobile/v1/parent/home/route";
import * as weekRoute from "@/app/api/mobile/v1/parent/children/[childId]/week/route";
import * as startRoute from "@/app/api/mobile/v1/parent/sign-in/start/route";
import * as finishRoute from "@/app/api/mobile/v1/parent/sign-in/finish/route";
import * as endRoute from "@/app/api/mobile/v1/parent/sign-in/end/route";
import { GET as childProfile } from "@/app/api/mobile/v1/profile/route";
import { closeParentPhonesAction, showPhoneCodeAction } from "@/app/account/phone-sign-in/actions";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { makeFamily } from "@/learning/engine/__fixtures__/journeys";
import { getAuth } from "./auth";
import { getConfig, resetConfigForTests } from "./config";
import { withdrawAccountConsent, giveAccountConsent } from "./consent";
import { childLogin, createFamilyDevice } from "./family-device";
import { hashPassword } from "./password";
import {
  approveParentPhone,
  finishParentPhone,
  PARENT_PHONE,
  startParentPhone,
} from "./parent-phone";

const db = testDb();
state.db = db;
const PASSWORD = "a-good-long-password";
const MIN = 60_000;

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(() => {
  for (const k of ["MOBILE_PARENT_AREA", "INTELLIGENT_HOME", "ALLOW_DRAFT_CONTENT"])
    vi.stubEnv(k, "true");
  resetConfigForTests();
});
afterEach(async () => {
  vi.unstubAllEnvs();
  resetConfigForTests();
  state.headers = new Headers();
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
  await db.verification.deleteMany();
  await db.rateLimit.deleteMany();
});
afterAll(() => db.$disconnect());

let n = 0;
const auth = (path: string, body: object, cookie = "") =>
  getAuth().handler(
    new Request(`${getConfig().appUrl}/api/auth${path}`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        origin: getConfig().appUrl,
        "x-forwarded-for": `203.0.113.${n}`,
        ...(cookie && { cookie }),
      },
      body: JSON.stringify(body),
    }),
  );

/** A family whose parent has just logged in on the website, in the phone's own browser. */
async function family() {
  const email = `p${++n}@example.test`;
  const f = await makeFamily(db, email);
  await db.user.update({ where: { id: f.parentId }, data: { emailVerified: true } });
  await db.account.deleteMany({ where: { userId: f.parentId } });
  await db.account.create({
    data: {
      userId: f.parentId,
      accountId: f.parentId,
      providerId: "credential",
      password: await hashPassword(PASSWORD),
    },
  });
  if (!(await db.consentRecord.count({ where: { userId: f.parentId, learnerProfileId: null } })))
    await giveAccountConsent(db, f.parentId);
  const logIn = async () => {
    const res = await auth("/sign-in/email", { email, password: PASSWORD });
    expect(res.status).toBe(200);
    const cookie = res.headers
      .getSetCookie()
      .map((c) => c.split(";")[0])
      .join("; ");
    state.headers = new Headers({ cookie, "x-forwarded-for": `203.0.113.${n}` });
    return cookie;
  };
  const cookie = await logIn();
  return { ...f, email, cookie, logIn };
}
type Family = Awaited<ReturnType<typeof family>>;

const url = "https://learners.test/api/mobile/v1/parent";
const send = (body: object) =>
  new Request(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
const as = (authorization: string) => new Request(url, { headers: { authorization } });
const begin = async () =>
  (await (await startRoute.POST()).json()) as { request: string; secret: string; path: string };
const form = (password: string, stay = false) => {
  const f = new FormData();
  f.set("password", password);
  if (stay) f.set("stay", "on");
  return f;
};
const finish = async (body: object) => {
  const res = await finishRoute.POST(send(body));
  return {
    status: res.status,
    ...((await res.json()) as { parentToken?: string; error?: string }),
  };
};
const other = (code: string) => String((Number(code) + 1) % 1_000_000).padStart(6, "0");

/** The whole way, as a parent goes it. */
async function signIn(stay = false) {
  const started = await begin();
  const shown = await showPhoneCodeAction(started.request, undefined, form(PASSWORD, stay));
  if (!shown?.code) throw new Error(`no code: ${shown?.problem}`);
  const done = await finish({ ...started, code: shown.code });
  expect(done.status).toBe(200);
  return { ...started, code: shown.code, loggedOut: shown.loggedOut, token: done.parentToken! };
}
const home = async (token: string) => (await homeRoute.GET(as(`Parent ${token}`))).status;

describe("the whole way", () => {
  it("opens the parent's own family, once, for 30 minutes, and logs the shared browser out", async () => {
    const a = await family();
    const b = await makeFamily(db, "other@example.test");
    const started = await begin();
    expect(started.path).toBe(`/account/phone-sign-in?request=${started.request}`);
    expect(started.path).not.toContain(started.secret);
    const shown = await showPhoneCodeAction(started.request, undefined, form(PASSWORD));
    if (!shown?.code) throw new Error("no code");
    expect(shown.loggedOut).toBe(true);
    // The browser a child may pick up is logged out: its cookie is worth nothing now.
    expect(
      await getAuth().api.getSession({ headers: new Headers({ cookie: a.cookie }) }),
    ).toBeNull();

    const wrong = await finish({ ...started, code: other(shown.code) });
    expect(wrong).toMatchObject({ status: 400, error: "bad_code" });
    const done = await finish({ ...started, code: shown.code });
    expect(done.status).toBe(200);
    const token = done.parentToken!;

    const res = await homeRoute.GET(as(`Parent ${token}`));
    expect(res.status).toBe(200);
    expect(JSON.stringify(await res.json())).toContain(a.childId);
    const week = (childId: string) =>
      weekRoute.GET(as(`Parent ${token}`), { params: Promise.resolve({ childId }) });
    expect((await week(a.childId)).status).toBe(200);
    expect((await week(b.childId)).status).toBe(404);

    // Used once: not again, and nothing readable is stored.
    expect(await finish({ ...started, code: shown.code })).toMatchObject({ status: 404 });
    const rows = JSON.stringify(await db.session.findMany());
    for (const secret of [token, started.secret, shown.code]) expect(rows).not.toContain(secret);
    expect(
      await db.auditLog.count({
        where: {
          action: "auth.login",
          actorUserId: a.parentId,
          metadata: { equals: { door: "phone" } },
        },
      }),
    ).toBe(1);

    await db.session.updateMany({ data: { expiresAt: new Date(Date.now() - 1) } });
    expect(await home(token)).toBe(401);
  });

  it("signing out on the phone, and closing all phones from the website", async () => {
    const a = await family();
    const one = await signIn(true);
    const two = await signIn(true);
    expect(one.loggedOut).toBe(false);
    expect((await endRoute.POST(as(`Parent ${one.token}`))).status).toBe(200);
    expect([await home(one.token), await home(two.token)]).toEqual([401, 200]);
    await closeParentPhonesAction();
    expect(await home(two.token)).toBe(401);
    // The website's own log-in stays.
    expect(
      await getAuth().api.getSession({ headers: new Headers({ cookie: a.cookie }) }),
    ).not.toBeNull();
  });
});

describe("who and what is refused", () => {
  it("without the password no code; without a log-in no page work at all", async () => {
    await family();
    const started = await begin();
    for (const p of ["", "wrong-password-here", "x".repeat(200)])
      expect(await showPhoneCodeAction(started.request, undefined, form(p))).toEqual({
        problem: "wrong",
      });
    expect(await db.session.count({ where: { token: { startsWith: "phone" } } })).toBe(0);
    state.headers = new Headers();
    await expect(showPhoneCodeAction(started.request, undefined, form(PASSWORD))).rejects.toThrow(
      "to:/login",
    );
  });

  it("guessing the password here is limited as everywhere else", async () => {
    await family();
    const started = await begin();
    const problems = [];
    for (let i = 0; i < 6; i++)
      problems.push(
        (await showPhoneCodeAction(started.request, undefined, form("wrong-password-here")))
          ?.problem,
      );
    expect(problems.slice(0, 5)).toEqual(Array(5).fill("wrong"));
    expect(problems[5]).toBe("tooMany");
    expect(await showPhoneCodeAction(started.request, undefined, form(PASSWORD))).toEqual({
      problem: "tooMany",
    });
  });

  it("five wrong codes end it, also for the right one", async () => {
    await family();
    const started = await begin();
    const shown = await showPhoneCodeAction(started.request, undefined, form(PASSWORD));
    const code = shown!.code!;
    for (let i = 0; i < 5; i++)
      expect(await finish({ ...started, code: other(code) })).toMatchObject({ status: 400 });
    expect(await finish({ ...started, code })).toMatchObject({ status: 404 });
    expect(await db.session.count({ where: { token: { startsWith: "phone" } } })).toBe(0);
  });

  it("the code without the app's own secret is worth nothing, and does not use up tries", async () => {
    await family();
    const started = await begin();
    const thief = await begin();
    const code = (await showPhoneCodeAction(started.request, undefined, form(PASSWORD)))!.code!;
    for (let i = 0; i < 8; i++)
      expect(await finish({ request: started.request, secret: thief.secret, code })).toMatchObject({
        status: 404,
      });
    // The other way round: somebody else's request was never approved.
    expect(await finish({ ...thief, code })).toMatchObject({ status: 404 });
    expect((await finish({ ...started, code })).status).toBe(200);
  });

  it("two finishes at the same moment give one token; two approvals one code", async () => {
    const a = await family();
    const started = (await startParentPhone(db))!;
    const codes = await Promise.all(
      [1, 2, 3].map(() => approveParentPhone(db, getConfig(), a.parentId, started.request)),
    );
    const got = codes.filter(Boolean);
    expect(got).toHaveLength(1);
    const done = await Promise.all(
      [1, 2, 3].map(() => finishParentPhone(db, getConfig(), { ...started, code: got[0]! })),
    );
    expect(done.filter((d) => d.ok)).toHaveLength(1);
    expect(await db.session.count({ where: { token: { startsWith: "phone" } } })).toBe(1);
  });

  it("too late: the request, the code", async () => {
    const a = await family();
    const at = new Date();
    const late = new Date(at.getTime() + PARENT_PHONE.waitMinutes * MIN + 1);
    const one = (await startParentPhone(db, at))!;
    expect(await approveParentPhone(db, getConfig(), a.parentId, one.request, late)).toBeNull();
    const code = (await approveParentPhone(db, getConfig(), a.parentId, one.request, at))!;
    expect(await finishParentPhone(db, getConfig(), { ...one, code }, late)).toMatchObject({
      ok: false,
    });
    // Starting tidies what has run out.
    await startParentPhone(db, late);
    expect(await db.session.count({ where: { token: { startsWith: "phone" } } })).toBe(0);
  });

  it("no other token opens the parent area, and a cookie never helps a wrong one", async () => {
    const a = await family();
    const { token } = await signIn(true);
    const { token: device } = await createFamilyDevice(db, a.parentId);
    const child = await childLogin(db, device, a.childId, "1234");
    const pending = await begin();
    await showPhoneCodeAction(pending.request, undefined, form(PASSWORD, true));
    const stored = (await db.session.findMany({ where: { token: { startsWith: "phone" } } })).map(
      (r) => r.token,
    );
    const tries = [
      `Bearer ${token}`,
      `Bearer ${device}`,
      `Parent ${device}`,
      `Parent ${pending.secret}`,
      ...stored.map((t) => `Parent ${t}`),
      "Parent ",
      "",
      ...(child.ok ? [`Bearer ${child.sessionToken}`, `Parent ${child.sessionToken}`] : []),
    ];
    expect(child.ok).toBe(true);
    // state.headers still holds the website's good cookie: it must not be used instead.
    for (const t of tries) expect((await homeRoute.GET(as(t))).status, t.slice(0, 10)).toBe(401);
    // Nor does the parent's token open the child's side.
    expect((await childProfile(as(`Bearer ${token}`))).status).toBe(401);
    // Nor any website page: as a cookie it is not signed by the server.
    const name = a.cookie.split("=")[0];
    for (const t of [token, ...stored])
      expect(
        await getAuth().api.getSession({ headers: new Headers({ cookie: `${name}=${t}` }) }),
      ).toBeNull();
    expect(await home(token)).toBe(200);
  });

  it("every door is shut unless both switches are on", async () => {
    await family();
    const { token, ...rest } = await signIn(true);
    for (const off of ["MOBILE_PARENT_AREA", "INTELLIGENT_HOME"]) {
      vi.stubEnv(off, "false");
      resetConfigForTests();
      expect((await startRoute.POST()).status).toBe(404);
      expect((await finish(rest)).status).toBe(404);
      expect((await endRoute.POST(as(`Parent ${token}`))).status).toBe(404);
      expect(await home(token)).toBe(404);
      expect(await showPhoneCodeAction(rest.request, undefined, form(PASSWORD))).toEqual({
        problem: "gone",
      });
      vi.stubEnv(off, "true");
    }
  });
});

describe("what ends it, signed in or still waiting for the code", () => {
  const ENDS: Record<string, (a: Family) => Promise<unknown>> = {
    "a password reset": async (a) => {
      const { sendMail: _s, memoryOutbox } = await import("./mail");
      void _s;
      memoryOutbox.length = 0;
      await auth("/request-password-reset", { email: a.email });
      const token = new URL(memoryOutbox.at(-1)!.text.match(/http\S+/)![0]).searchParams.get(
        "token",
      );
      const res = await auth("/reset-password", { token, newPassword: "another-long-password" });
      expect(res.status).toBe(200);
    },
    "a deleted account": async (a) => {
      const res = await auth("/delete-user", { password: PASSWORD }, a.cookie);
      expect(res.status).toBe(200);
    },
    "a withdrawn consent, also when it is given again": async (a) => {
      await withdrawAccountConsent(db, a.parentId);
      await giveAccountConsent(db, a.parentId);
    },
    "becoming an admin": (a) =>
      db.user.update({ where: { id: a.parentId }, data: { role: "admin" } }),
  };
  it.each(Object.keys(ENDS))("%s", async (name) => {
    const a = await family();
    const { token } = await signIn(true);
    const waiting = await begin();
    const code = (await showPhoneCodeAction(waiting.request, undefined, form(PASSWORD, true)))!
      .code!;
    expect(await home(token)).toBe(200);
    await ENDS[name](a);
    expect(await home(token)).toBe(401);
    expect(await finish({ ...waiting, code })).toMatchObject({ status: 404 });
  });
});
