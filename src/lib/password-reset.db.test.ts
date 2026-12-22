/**
 * Forgotten password, through the real login library against the test database: the emailed
 * link works once and only for an hour, only for the account it was sent to, the reply never
 * reveals whether an email has an account, and a reset logs the parent out everywhere.
 */
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { resetDb, testDb } from "@/db/test-helpers";
import { removeFamilyData } from "./account-deletion";
import { createAuth } from "./auth";
import { getConfig } from "./config";
import { memoryOutbox } from "./mail";

const db = testDb();
const cfg = { ...getConfig(), appUrl: "http://localhost:3000" };
const auth = createAuth(db, cfg);
const APP = cfg.appUrl;
const PASSWORD = "a-good-long-password";
const NEW_PASSWORD = "a-brand-new-long-password";

let ip = 0;
let clientIp = "";
const nextIp = () => (++ip, `198.51.${Math.floor(ip / 250)}.${(ip % 250) + 1}`);

function request(path: string, body: unknown, cookie?: string) {
  return auth.handler(
    new Request(`${APP}/api/auth${path}`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        origin: APP,
        "x-forwarded-for": clientIp,
        ...(cookie ? { cookie } : {}),
      },
      body: JSON.stringify(body),
    }),
  );
}

const cookieOf = (res: Response) =>
  res.headers
    .getSetCookie()
    .map((c) => c.split(";")[0])
    .join("; ");

/** A parent whose email is confirmed, logged in; returns their session cookie. */
async function confirmedParent(email: string) {
  await request("/sign-up/email", {
    email,
    password: PASSWORD,
    name: "",
    acceptTerms: true,
    acceptPrivacy: true,
  });
  await db.user.update({ where: { email }, data: { emailVerified: true } });
  const res = await request("/sign-in/email", { email, password: PASSWORD });
  expect(res.status).toBe(200);
  memoryOutbox.length = 0;
  return cookieOf(res);
}

const requestReset = (email: string) =>
  request("/request-password-reset", { email, redirectTo: "/reset-password" });

/** The token from the newest reset email to this address. */
function tokenFromEmail(email: string) {
  const mail = memoryOutbox.findLast((m) => m.to === email && m.subject.startsWith("Reset"));
  expect(mail, "a reset email was sent").toBeTruthy();
  const url = new URL(mail!.text.match(/http\S+/)![0]);
  expect(url.origin + url.pathname).toBe(`${APP}/reset-password`);
  expect(mail!.html).toContain(url.href.replace(/&/g, "&amp;"));
  return url.searchParams.get("token")!;
}

const reset = (token: string, newPassword = NEW_PASSWORD) =>
  request("/reset-password", { token, newPassword });

/** Each log-in check comes from a fresh visitor, so the log-in rate limit stays out of the way. */
function signIn(email: string, password: string) {
  clientIp = nextIp();
  return request("/sign-in/email", { email, password });
}

const actions = async () =>
  (await db.auditLog.findMany({ orderBy: { createdAt: "asc" } })).map((a) => a.action);

beforeEach(async () => {
  await resetDb(db);
  memoryOutbox.length = 0;
  clientIp = nextIp();
});
afterAll(() => db.$disconnect());

describe("asking for a reset link", () => {
  it("gives exactly the same reply whether or not the email has an account", async () => {
    await confirmedParent("known@example.com");
    const known = await requestReset("known@example.com");
    clientIp = nextIp();
    const unknown = await requestReset("nobody@example.com");
    expect(unknown.status).toBe(known.status);
    expect(await unknown.json()).toEqual(await known.json());
    expect(memoryOutbox.map((m) => m.to)).toEqual(["known@example.com"]);
  });

  it("stores the token only as a hash, and records the request in the audit log", async () => {
    await confirmedParent("p@example.com");
    await requestReset("p@example.com");
    const token = tokenFromEmail("p@example.com");
    const rows = await db.verification.findMany({ where: { identifier: { contains: token } } });
    expect(rows).toHaveLength(0);
    const user = await db.user.findUniqueOrThrow({ where: { email: "p@example.com" } });
    const entry = await db.auditLog.findFirstOrThrow({
      where: { action: "auth.password_reset_requested" },
    });
    expect(entry.targetId).toBe(user.id);
    expect(JSON.stringify(entry)).not.toContain("p@example.com");
  });

  it("sends at most 3 reset emails an hour to one account, with the same reply", async () => {
    await confirmedParent("p@example.com");
    for (let i = 0; i < 5; i++) {
      clientIp = nextIp(); // even from different visitors
      const res = await requestReset("p@example.com");
      expect(res.status).toBe(200);
    }
    expect(memoryOutbox.filter((m) => m.subject.startsWith("Reset"))).toHaveLength(3);
  });

  it("limits how often one visitor can ask", async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 5; i++) statuses.push((await requestReset(`x${i}@example.com`)).status);
    expect(statuses).toContain(429);
  });

  it("refuses a malformed request", async () => {
    const res = await request("/request-password-reset", { email: "not-an-email" });
    expect(res.status).toBe(400);
    const extra = await request("/request-password-reset", {
      email: "p@example.com",
      role: "admin",
    });
    expect(extra.status).toBe(400);
  });
});

describe("choosing a new password", () => {
  it("changes the password, logs out every session, emails a notice and audits it", async () => {
    const cookie = await confirmedParent("p@example.com");
    await requestReset("p@example.com");
    const res = await reset(tokenFromEmail("p@example.com"));
    expect(res.status).toBe(200);

    expect((await signIn("p@example.com", PASSWORD)).status).toBe(401);
    expect((await signIn("p@example.com", NEW_PASSWORD)).status).toBe(200);

    const old = await auth.api.getSession({ headers: new Headers({ cookie }) });
    expect(old).toBeNull();
    expect(memoryOutbox.map((m) => m.subject)).toContain("Your Wraggies password was changed");
    expect(await actions()).toEqual(
      expect.arrayContaining(["auth.password_reset_requested", "auth.password_reset_completed"]),
    );
  });

  it("works only once", async () => {
    await confirmedParent("p@example.com");
    await requestReset("p@example.com");
    const token = tokenFromEmail("p@example.com");
    expect((await reset(token)).status).toBe(200);
    const again = await reset(token, "yet-another-long-password");
    expect(again.status).toBe(400);
    expect((await signIn("p@example.com", NEW_PASSWORD)).status).toBe(200);
  });

  it("does not work after the link has expired", async () => {
    await confirmedParent("p@example.com");
    await requestReset("p@example.com");
    const token = tokenFromEmail("p@example.com");
    await db.verification.updateMany({
      where: { identifier: { not: "" } },
      data: { expiresAt: new Date(Date.now() - 1000) },
    });
    expect((await reset(token)).status).toBe(400);
    expect((await signIn("p@example.com", PASSWORD)).status).toBe(200);
  });

  it("a link changes only the account it was sent to, never another family's", async () => {
    await confirmedParent("a@example.com");
    await confirmedParent("b@example.com");
    await requestReset("a@example.com");
    const tokenA = tokenFromEmail("a@example.com");
    // Someone in family B holds family A's link: it still only ever changes A's password.
    const cookieB = await confirmedParent("b2@example.com");
    const res = await request(
      "/reset-password",
      { token: tokenA, newPassword: NEW_PASSWORD },
      cookieB,
    );
    expect(res.status).toBe(200);
    expect((await signIn("b@example.com", PASSWORD)).status).toBe(200);
    expect((await signIn("b2@example.com", PASSWORD)).status).toBe(200);
    expect((await signIn("b2@example.com", NEW_PASSWORD)).status).toBe(401);
    expect((await signIn("a@example.com", NEW_PASSWORD)).status).toBe(200);
  });

  it("refuses a made-up token, a too-short password, and a token in the address", async () => {
    await confirmedParent("p@example.com");
    expect((await reset("madeUpTokenMadeUpToken12")).status).toBe(400);
    await requestReset("p@example.com");
    const token = tokenFromEmail("p@example.com");
    const short = await reset(token, "short");
    expect(short.status).toBe(400);
    expect((await short.json()).code).toBe("PASSWORD_LENGTH");
    const inQuery = await request(`/reset-password?token=${token}`, { newPassword: NEW_PASSWORD });
    expect(inQuery.status).toBe(400);
    // None of these used up the link.
    expect((await reset(token)).status).toBe(200);
  });

  it("is removed when the account is deleted", async () => {
    await confirmedParent("p@example.com");
    await requestReset("p@example.com");
    const user = await db.user.findUniqueOrThrow({ where: { email: "p@example.com" } });
    expect(await db.verification.count({ where: { value: user.id } })).toBe(1);
    await removeFamilyData(db, user.id);
    expect(await db.verification.count({ where: { value: user.id } })).toBe(0);
  });
});
