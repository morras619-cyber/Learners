/**
 * Parent sign-up, email confirmation, log in/out and consent, tested through the real auth
 * library against the test database. Requests go through the same handler the website uses.
 */
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { resetDb, testDb } from "@/db/test-helpers";
import { createAuth } from "./auth";
import { getConfig } from "./config";
import { giveAccountConsent, hasCurrentConsent, withdrawAccountConsent } from "./consent";
import { memoryOutbox } from "./mail";
import { PRIVACY_NOTICE_VERSION, TERMS_VERSION } from "@/legal/versions";
import { DEMO_PARENT_EMAIL, DEMO_PARENT_PASSWORD, seedDemoFamily } from "@/db/seed";

const db = testDb();
const cfg = { ...getConfig(), appUrl: "http://localhost:3000" };
const auth = createAuth(db, cfg);
const APP = cfg.appUrl;
const PASSWORD = "a-good-long-password";

let ip = 0;
let clientIp = "";

function request(
  path: string,
  opts: { body?: unknown; cookie?: string; origin?: string; method?: string } = {},
) {
  const method = opts.method ?? (opts.body === undefined ? "GET" : "POST");
  return auth.handler(
    new Request(`${APP}/api/auth${path}`, {
      method,
      headers: {
        "content-type": "application/json",
        origin: opts.origin ?? APP,
        "x-forwarded-for": clientIp,
        ...(opts.cookie ? { cookie: opts.cookie } : {}),
      },
      body: method === "POST" ? JSON.stringify(opts.body ?? {}) : undefined,
    }),
  );
}

const signUp = (email: string, extra: Record<string, unknown> = {}) =>
  request("/sign-up/email", {
    body: { email, password: PASSWORD, name: "", acceptTerms: true, acceptPrivacy: true, ...extra },
  });

const signIn = (email: string, password = PASSWORD) =>
  request("/sign-in/email", { body: { email, password } });

/** Follow the link in the latest confirmation email; returns the session cookie it sets. */
async function confirmEmail(email: string) {
  const mail = memoryOutbox.findLast((m) => m.to === email && m.subject.startsWith("Confirm"));
  expect(mail, "a confirmation email was sent").toBeTruthy();
  const url = new URL(mail!.text.match(/http\S+/)![0]);
  const res = await request(`/verify-email${url.search}`);
  return { res, cookie: cookieHeader(res) };
}

function cookieHeader(res: Response) {
  return res.headers
    .getSetCookie()
    .map((c) => c.split(";")[0])
    .join("; ");
}

async function signedUpAndConfirmed(email = "parent@example.com") {
  await signUp(email);
  const { cookie } = await confirmEmail(email);
  const user = await db.user.findUniqueOrThrow({ where: { email } });
  return { user, cookie };
}

const actions = async () =>
  (await db.auditLog.findMany({ orderBy: { createdAt: "asc" } })).map((a) => a.action);

beforeEach(async () => {
  await resetDb(db);
  memoryOutbox.length = 0;
  clientIp = `203.0.113.${++ip}`; // fresh "visitor" so rate limits don't leak between tests
});
afterAll(() => db.$disconnect());

describe("sign up", () => {
  it("refuses sign-up without agreeing to the Terms and Privacy Notice", async () => {
    const res = await request("/sign-up/email", {
      body: { email: "p@example.com", password: PASSWORD, name: "", acceptTerms: true },
    });
    expect(res.status).toBe(400);
    expect((await res.json()).code).toBe("CONSENT_REQUIRED");
    expect(await db.user.count()).toBe(0);
  });

  it("creates a parent, records both consents with versions, and sends a confirmation email", async () => {
    const res = await signUp("New.Parent@Example.com");
    expect(res.status).toBe(200);

    const user = await db.user.findUniqueOrThrow({ where: { email: "new.parent@example.com" } });
    expect(user.role).toBe("parent");
    expect(user.emailVerified).toBe(false);
    expect(user.name).toBe("");

    const consents = await db.consentRecord.findMany({ where: { userId: user.id } });
    expect(consents.map((c) => [c.type, c.documentVersion]).sort()).toEqual([
      ["privacy_notice", PRIVACY_NOTICE_VERSION],
      ["terms_of_service", TERMS_VERSION],
    ]);
    expect(await actions()).toEqual(["auth.signup", "consent.given", "consent.given"]);
    expect(memoryOutbox).toHaveLength(1);
    expect(memoryOutbox[0].subject).toBe("Confirm your email for Learners");
  });

  it("never lets anyone sign up as an admin", async () => {
    await signUp("sneaky@example.com", { role: "admin" });
    expect(await db.user.count({ where: { role: "admin" } })).toBe(0);
  });

  it("does not collect a parent's name", async () => {
    const res = await signUp("named@example.com", { name: "Thandi Mokoena" });
    expect(res.status).toBe(400);
    expect(await db.user.count()).toBe(0);
  });

  it("rejects passwords shorter than 10 characters", async () => {
    const res = await request("/sign-up/email", {
      body: {
        email: "p@example.com",
        password: "short",
        name: "",
        acceptTerms: true,
        acceptPrivacy: true,
      },
    });
    expect(res.status).toBe(400);
    expect(await db.user.count()).toBe(0);
  });

  it("does not reveal that an email is already registered, and tells the real owner", async () => {
    const first = await signUp("taken@example.com");
    const second = await signUp("taken@example.com");
    expect(second.status).toBe(first.status);
    expect(await db.user.count()).toBe(1);
    expect(memoryOutbox.map((m) => m.subject)).toContain(
      "Someone tried to create a Learners account with your email",
    );
  });

  it("stores the password only as an argon2 hash", async () => {
    await signUp("p@example.com");
    const account = await db.account.findFirstOrThrow();
    expect(account.password).toMatch(/^\$argon2id\$/);
    expect(account.password).not.toContain(PASSWORD);
  });
});

describe("email confirmation and log in", () => {
  it("blocks log in until the email is confirmed, and logs the failed attempt", async () => {
    await signUp("p@example.com");
    const res = await signIn("p@example.com");
    expect(res.status).toBe(403);
    expect((await res.json()).code).toBe("EMAIL_NOT_VERIFIED");
    const failed = await db.auditLog.findFirstOrThrow({ where: { action: "auth.login_failed" } });
    expect(failed.metadata).toEqual({ reason: "EMAIL_NOT_VERIFIED" });
  });

  it("confirming the email signs the parent in, without storing IP or browser details", async () => {
    await signUp("p@example.com");
    const { res, cookie } = await confirmEmail("p@example.com");
    expect(res.status).toBe(302);
    expect(cookie).toContain("learners.session_token=");

    const user = await db.user.findUniqueOrThrow({ where: { email: "p@example.com" } });
    expect(user.emailVerified).toBe(true);
    const session = await db.session.findFirstOrThrow({ where: { userId: user.id } });
    expect(session.ipAddress).toBeNull();
    expect(session.userAgent).toBeNull();
    expect(await actions()).toEqual(expect.arrayContaining(["auth.email_verified", "auth.login"]));

    const me = await request("/get-session", { cookie });
    expect((await me.json()).user.email).toBe("p@example.com");
  });

  it("rejects a forged or used confirmation link", async () => {
    const res = await request("/verify-email?token=not-a-real-token&callbackURL=/account");
    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toContain("error=");
    expect(cookieHeader(res)).not.toContain("session_token=");
  });

  it("logs in with the right password; same answer for wrong password or unknown email", async () => {
    await signedUpAndConfirmed("p@example.com");
    const ok = await signIn("p@example.com");
    expect(ok.status).toBe(200);

    const cookie = ok.headers.getSetCookie().find((c) => c.startsWith("learners.session_token="))!;
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=Lax/i);

    const wrong = await signIn("p@example.com", "wrong-password-123");
    const unknown = await signIn("nobody@example.com", "wrong-password-123");
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect((await wrong.json()).code).toBe((await unknown.json()).code);
    expect(await db.auditLog.count({ where: { action: "auth.login_failed" } })).toBe(2);
  });

  it("the made-up demo parent can log in and has current consent", async () => {
    const parent = await seedDemoFamily(db, { isProduction: false });
    expect((await signIn(DEMO_PARENT_EMAIL, DEMO_PARENT_PASSWORD)).status).toBe(200);
    expect(await hasCurrentConsent(db, parent.id)).toBe(true);
  });

  it("log out ends the session and is recorded", async () => {
    const { user, cookie } = await signedUpAndConfirmed();
    const res = await request("/sign-out", { body: {}, cookie });
    expect(res.status).toBe(200);
    expect(await db.session.count({ where: { userId: user.id } })).toBe(0);
    const me = await request("/get-session", { cookie });
    expect(await me.json()).toBeNull();
    const logout = await db.auditLog.findFirstOrThrow({ where: { action: "auth.logout" } });
    expect(logout.actorUserId).toBe(user.id);
  });
});

describe("security protections", () => {
  it("rejects requests from another website (CSRF protection)", async () => {
    await signedUpAndConfirmed("p@example.com");
    const res = await request("/sign-in/email", {
      body: { email: "p@example.com", password: PASSWORD },
      origin: "https://evil.example",
    });
    expect(res.status).toBe(403);
  });

  it("slows down password guessing: the 6th try in a minute is refused", async () => {
    await signedUpAndConfirmed("p@example.com");
    const statuses: number[] = [];
    for (let i = 0; i < 6; i++)
      statuses.push((await signIn("p@example.com", "guess-number-" + i)).status);
    expect(statuses.slice(0, 5)).toEqual([401, 401, 401, 401, 401]);
    expect(statuses[5]).toBe(429);
  });
});

describe("consent", () => {
  it("can be withdrawn and given again; history and audit are kept", async () => {
    const { user } = await signedUpAndConfirmed();
    expect(await hasCurrentConsent(db, user.id)).toBe(true);

    await withdrawAccountConsent(db, user.id);
    expect(await hasCurrentConsent(db, user.id)).toBe(false);
    expect(await db.consentRecord.count({ where: { withdrawnAt: { not: null } } })).toBe(2);

    await giveAccountConsent(db, user.id);
    expect(await hasCurrentConsent(db, user.id)).toBe(true);
    expect(await db.consentRecord.count({ where: { userId: user.id } })).toBe(4);
    expect(await db.auditLog.count({ where: { action: "consent.withdrawn" } })).toBe(2);
  });

  it("an old notice version does not count as current consent", async () => {
    const { user } = await signedUpAndConfirmed();
    await db.consentRecord.updateMany({
      where: { userId: user.id, type: "privacy_notice" },
      data: { documentVersion: "privacy-notice-old" },
    });
    expect(await hasCurrentConsent(db, user.id)).toBe(false);
  });

  it("one parent's consent never counts for another parent", async () => {
    const a = await signedUpAndConfirmed("a@example.com");
    const b = await signedUpAndConfirmed("b@example.com");
    await withdrawAccountConsent(db, b.user.id);
    expect(await hasCurrentConsent(db, a.user.id)).toBe(true);
    expect(await hasCurrentConsent(db, b.user.id)).toBe(false);
  });
});
