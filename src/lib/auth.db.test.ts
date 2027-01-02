/**
 * Parent sign-up, email confirmation, log in/out and consent, tested through the real auth
 * library against the test database. Requests go through the same handler the website uses.
 */
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { resetDb, testDb } from "@/db/test-helpers";
import { createAuth } from "./auth";
import { createFamilyDevice } from "./family-device";
import { createChild } from "./learners";
import { getConfig } from "./config";
import { knownBrowser, signInKey } from "./sign-in-limit";
import { giveAccountConsent, hasCurrentConsent, withdrawAccountConsent } from "./consent";
import { memoryOutbox } from "./mail";
import { PRIVACY_NOTICE_VERSION, TERMS_VERSION } from "@/legal/versions";
import { createOTP } from "@better-auth/utils/otp";
import {
  DEMO_ADMIN_BACKUP_CODES,
  DEMO_ADMIN_EMAIL,
  DEMO_ADMIN_TOTP_SECRET,
  DEMO_PARENT_EMAIL,
  DEMO_PARENT_PASSWORD,
  seedDemoAdmin,
  seedDemoFamily,
} from "@/db/seed";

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
    expect(memoryOutbox[0].subject).toBe("Confirm your email for Wraggies");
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
      "Someone tried to create a Wraggies account with your email",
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

describe("guessing one parent's password from many places (#129)", () => {
  /** One try, each from another visitor address. */
  const from = (email: string, password: string, cookie?: string) => {
    clientIp = `198.51.100.${++ip % 250}`;
    return request("/sign-in/email", { body: { email, password }, cookie });
  };
  const guess = async (email: string, times: number, cookie?: string) => {
    const seen: number[] = [];
    for (let i = 0; i < times; i++)
      seen.push((await from(email, `guess-number-${i}`, cookie)).status);
    return seen;
  };
  const knownCookie = (res: Response) =>
    res.headers
      .getSetCookie()
      .map((c) => c.split(";")[0])
      .find((c) => c.startsWith("learners.known_browser="))!;

  it("stops after 10 wrong passwords, with the same answer for an email without an account", async () => {
    await signedUpAndConfirmed("p@example.com");
    for (const email of ["p@example.com", "nobody@example.com"]) {
      expect(await guess(email, 10)).toEqual(Array(10).fill(401));
      const refused = await from(email, PASSWORD);
      expect(refused.status).toBe(429);
      expect((await refused.json()).code).toBe("TOO_MANY_TRIES");
    }
    const reasons = await db.auditLog.findMany({ where: { action: "auth.login_failed" } });
    const blocked = reasons.filter((r) => JSON.stringify(r.metadata).includes("TOO_MANY_TRIES"));
    expect(blocked).toHaveLength(2);
    // No email address is kept, in the counts or in the log.
    expect(JSON.stringify(await db.rateLimit.findMany({ select: { key: true } }))).not.toMatch(
      /example\.com/,
    );
    expect(JSON.stringify(blocked)).not.toMatch(/example\.com/);
  });

  it("small and capital letters are the same account", async () => {
    await signedUpAndConfirmed("p@example.com");
    await guess("P@Example.com", 5);
    await guess("p@example.com", 5);
    expect((await from("p@EXAMPLE.com", PASSWORD)).status).toBe(429);
  });

  it("guesses at the same moment cannot slip past", async () => {
    await signedUpAndConfirmed("p@example.com");
    const all = await Promise.all(
      Array.from({ length: 30 }, (_, i) => from("p@example.com", `guess-number-${i}`)),
    );
    expect(all.filter((r) => r.status === 401)).toHaveLength(10);
    expect(all.filter((r) => r.status === 429)).toHaveLength(20);
  });

  it("a browser the parent used before still gets in while a stranger is guessing", async () => {
    await signedUpAndConfirmed("p@example.com");
    const cookie = knownCookie(await from("p@example.com", PASSWORD));
    await guess("p@example.com", 12);
    expect((await from("p@example.com", PASSWORD)).status).toBe(429);
    expect((await from("p@example.com", PASSWORD, cookie)).status).toBe(200);
    // It has its own limit, and is no pass: the password is still needed.
    expect((await guess("p@example.com", 11, cookie)).at(-1)).toBe(429);
  });

  it("a made-up cookie, or one of another account, does not help a guesser", async () => {
    await signedUpAndConfirmed("p@example.com");
    await signedUpAndConfirmed("other@example.com");
    const others = knownCookie(await from("other@example.com", PASSWORD));
    await guess("p@example.com", 5, others);
    await guess("p@example.com", 5, `${others.slice(0, -4)}AAA%3D`);
    expect((await from("p@example.com", PASSWORD, others)).status).toBe(429);
  });

  it("right passwords are not counted as guesses", async () => {
    await signedUpAndConfirmed("p@example.com");
    for (let i = 0; i < 12; i++)
      expect((await from("p@example.com", PASSWORD)).status, `log-in ${i}`).toBe(200);
  });

  /** Chooses a new password through the emailed link; returns what the server answered. */
  const chooseNew = async (email: string, newPassword: string, cookie?: string) => {
    clientIp = `198.51.100.${++ip % 250}`;
    await request("/request-password-reset", { body: { email } });
    const mail = memoryOutbox.findLast((m) => m.text.includes("/reset-password?token="))!;
    const token = new URL(mail.text.match(/http\S+/)![0]).searchParams.get("token")!;
    const res = await request("/reset-password", { body: { newPassword, token }, cookie });
    expect(res.status).toBe(200);
    return res;
  };

  it("a parent who mistyped too often on their own phone is back in with a new password", async () => {
    await signedUpAndConfirmed("p@example.com");
    const cookie = knownCookie(await from("p@example.com", PASSWORD));
    expect((await guess("p@example.com", 11, cookie)).at(-1)).toBe(429);
    const reset = await chooseNew("p@example.com", "another-good-password", cookie);
    const res = await from("p@example.com", "another-good-password", knownCookie(reset));
    expect(res.status).toBe(200);
  });

  it("a stranger who goes on guessing cannot keep a new phone out after a new password", async () => {
    await signedUpAndConfirmed("p@example.com");
    await guess("p@example.com", 11);
    const reset = await chooseNew("p@example.com", "another-good-password");
    await guess("p@example.com", 12);
    const res = await from("p@example.com", "another-good-password", knownCookie(reset));
    expect(res.status).toBe(200);
  });

  it("a browser is known from the confirmed email on, and forgotten with the account", async () => {
    await signUp("p@example.com");
    const { res, cookie } = await confirmEmail("p@example.com");
    await guess("p@example.com", 12);
    expect((await from("p@example.com", PASSWORD, knownCookie(res))).status).toBe(200);
    const gone = await request("/delete-user", { body: { password: PASSWORD }, cookie });
    expect(gone.status).toBe(200);
    expect(knownCookie(gone)).toBe("learners.known_browser=");
  });

  it("a cookie older than 180 days, or from the future, is no longer known", () => {
    const day = 86_400_000;
    const now = new Date();
    const key = (age: number) =>
      signInKey(
        "s",
        "p@example.com",
        knownBrowser("s", "p@example.com", new Date(+now - age)),
        now,
      );
    expect(key(179 * day)).toMatch(/^signin:known:/);
    expect(key(181 * day)).not.toMatch(/known/);
    expect(key(-day)).not.toMatch(/known/);
  });

  it("a refused reset or log-in makes no browser known", async () => {
    await signedUpAndConfirmed("p@example.com");
    const wrong = await from("p@example.com", "not-the-password");
    const reset = await request("/reset-password", {
      body: { newPassword: "another-good-password", token: "made-up" },
    });
    expect([wrong, reset].map(knownCookie)).toEqual([undefined, undefined]);
  });

  it("ends by itself after 15 minutes, and at once with a new password", async () => {
    await signedUpAndConfirmed("p@example.com");
    await guess("p@example.com", 11);
    expect((await from("p@example.com", PASSWORD)).status).toBe(429);

    await request("/request-password-reset", { body: { email: "p@example.com" } });
    const mail = memoryOutbox.findLast((m) => m.text.includes("/reset-password?token="))!;
    const token = new URL(mail.text.match(/http\S+/)![0]).searchParams.get("token")!;
    const next = "another-good-password";
    const reset = await request("/reset-password", { body: { newPassword: next, token } });
    expect(reset.status).toBe(200);
    expect((await from("p@example.com", next)).status).toBe(200);

    await guess("p@example.com", 10);
    expect((await from("p@example.com", next)).status).toBe(429);
    await db.$executeRaw`UPDATE "app"."rate_limits" SET "lastRequest" = "lastRequest" - ${15 * 60 * 1000 + 1}
      WHERE "key" LIKE 'app:signin:%'`;
    expect((await from("p@example.com", next)).status).toBe(200);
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

describe("deleting the whole account", () => {
  async function withChildren() {
    const a = await signedUpAndConfirmed("leaving@example.com");
    const own = await createChild(db, a.user.id, {
      nickname: "Lindi",
      gradeNumber: 4,
      avatarKey: "lion",
      pin: "1234",
      consent: true,
    });
    const shared = await createChild(db, a.user.id, {
      nickname: "Kabelo",
      gradeNumber: 2,
      avatarKey: "giraffe",
      pin: "2468",
      consent: true,
    });
    // Kabelo also has a second guardian
    const b = await signedUpAndConfirmed("other-guardian@example.com");
    await db.guardianLink.create({
      data: { userId: b.user.id, learnerProfileId: shared.id, relationship: "guardian" },
    });
    await createFamilyDevice(db, a.user.id);
    return { a, b, own, shared };
  }

  it("is refused without the password, or with the wrong one", async () => {
    const { a, own } = await withChildren();
    for (const body of [{}, { password: "" }, { password: "wrong-password-123" }]) {
      const res = await request("/delete-user", { body, cookie: a.cookie });
      expect(res.status).toBe(400);
    }
    expect(await db.user.count({ where: { id: a.user.id } })).toBe(1);
    expect(await db.learnerProfile.count({ where: { id: own.id } })).toBe(1);
  });

  it("deletes the account, its log-ins and devices, and children only this parent looks after", async () => {
    const { a, b, own, shared } = await withChildren();
    const res = await request("/delete-user", { body: { password: PASSWORD }, cookie: a.cookie });
    expect(res.status).toBe(200);

    expect(await db.user.count({ where: { id: a.user.id } })).toBe(0);
    expect(await db.session.count({ where: { userId: a.user.id } })).toBe(0);
    expect(await db.account.count({ where: { userId: a.user.id } })).toBe(0);
    expect(await db.familyDevice.count({ where: { userId: a.user.id } })).toBe(0);
    expect(await db.consentRecord.count({ where: { userId: a.user.id } })).toBe(0);
    expect(await db.learnerProfile.count({ where: { id: own.id } })).toBe(0);
    // The child shared with another guardian stays, for that guardian
    expect(await db.learnerProfile.count({ where: { id: shared.id } })).toBe(1);
    expect(await db.guardianLink.findMany({ where: { learnerProfileId: shared.id } })).toEqual([
      expect.objectContaining({ userId: b.user.id }),
    ]);
    // The old session cookie no longer works
    const after = await request("/get-session", { cookie: a.cookie });
    expect(await after.json()).toBeNull();
    // Recorded with IDs only
    const logs = await db.auditLog.findMany({ where: { actorUserId: a.user.id } });
    expect(logs.map((l) => l.action)).toEqual(
      expect.arrayContaining(["account.deleted", "learner.deleted"]),
    );
    expect(JSON.stringify(logs)).not.toMatch(/leaving@example\.com|Lindi/);
  });

  // Security review, 26 December 2026: the page calls the library directly, and the library's own
  // limit counts web requests only, so the password could be guessed without end.
  it("after 5 tries the right password is refused too, on the page and by web request", async () => {
    const { a, b, own } = await withChildren();
    const byPage = (password: string, cookie = a.cookie) =>
      auth.api.deleteUser({ body: { password }, headers: new Headers({ cookie, origin: APP }) });
    for (let i = 0; i < 5; i++)
      await expect(byPage("wrong-password-123")).rejects.toMatchObject({ statusCode: 400 });
    await expect(byPage(PASSWORD)).rejects.toMatchObject({ statusCode: 429 });
    const web = await request("/delete-user", { body: { password: PASSWORD }, cookie: a.cookie });
    expect(web.status).toBe(429);
    expect(await db.user.count({ where: { id: a.user.id } })).toBe(1);
    expect(await db.learnerProfile.count({ where: { id: own.id } })).toBe(1);
    const failed = await db.auditLog.findMany({
      where: { action: "account.delete_failed", actorUserId: a.user.id },
      orderBy: { createdAt: "asc" },
    });
    expect(failed.map((x) => (x.metadata as { reason: string }).reason)).toEqual([
      ...Array(5).fill("INVALID_PASSWORD"),
      ...Array(2).fill("TOO_MANY_TRIES"),
    ]);
    // Another parent is not held up; and 15 minutes later this parent may try again.
    await byPage(PASSWORD, b.cookie);
    expect(await db.user.count({ where: { id: b.user.id } })).toBe(0);
    await db.rateLimit.update({
      where: { key: `app:delete:${a.user.id}` },
      data: { lastRequest: BigInt(Date.now() - 16 * 60_000) },
    });
    await byPage(PASSWORD);
    expect(await db.user.count({ where: { id: a.user.id } })).toBe(0);
  });

  it("the other places that ask for the password again share a limit of 5 per parent", async () => {
    const { a } = await withChildren();
    const said = [];
    for (let i = 0; i < 6; i++) {
      clientIp = `203.0.114.${i}`; // another address each time does not help
      const body =
        i % 2
          ? { password: "wrong-password-123" }
          : { currentPassword: "wrong-password-123", newPassword: "another-long-password" };
      const path = i % 2 ? "/two-factor/enable" : "/change-password";
      said.push((await request(path, { body, cookie: a.cookie })).status);
    }
    expect(said).toEqual([400, 400, 400, 400, 400, 429]);
    expect(await db.auditLog.count({ where: { action: "auth.password_check_failed" } })).toBe(6);
  });

  it("another parent's session cannot delete this account", async () => {
    const { a, b } = await withChildren();
    // b's own password, with b's session: only ever deletes b
    await request("/delete-user", { body: { password: PASSWORD }, cookie: b.cookie });
    expect(await db.user.count({ where: { id: a.user.id } })).toBe(1);
    expect(await db.user.count({ where: { id: b.user.id } })).toBe(0);
  });
});

describe("two-step login for admins", () => {
  const totp = () => createOTP(DEMO_ADMIN_TOTP_SECRET).totp();

  async function adminPasswordStep() {
    await seedDemoAdmin(db, { isProduction: false, authSecret: cfg.authSecret });
    const res = await signIn(DEMO_ADMIN_EMAIL, DEMO_PARENT_PASSWORD);
    expect(res.status).toBe(200);
    return { res, cookie: cookieHeader(res) };
  }

  it("the password alone gives no session: a code is needed", async () => {
    const { res, cookie } = await adminPasswordStep();
    expect(await res.json()).toMatchObject({ twoFactorRedirect: true });
    const session = await request("/get-session", { cookie });
    expect(await session.json()).toBeNull();
  });

  it("a wrong code is refused; the right code signs in", async () => {
    const { cookie } = await adminPasswordStep();
    const wrong = await request("/two-factor/verify-totp", { body: { code: "000000" }, cookie });
    expect(wrong.status).toBe(401);
    const right = await request("/two-factor/verify-totp", {
      body: { code: await totp() },
      cookie,
    });
    expect(right.status).toBe(200);
    const session = await request("/get-session", { cookie: cookieHeader(right) });
    expect((await session.json()).user).toMatchObject({
      email: DEMO_ADMIN_EMAIL,
      twoFactorEnabled: true,
    });
  });

  it("a backup code works once", async () => {
    const code = DEMO_ADMIN_BACKUP_CODES[0];
    const first = await adminPasswordStep();
    const ok = await request("/two-factor/verify-backup-code", {
      body: { code },
      cookie: first.cookie,
    });
    expect(ok.status).toBe(200);
    const second = await adminPasswordStep();
    const again = await request("/two-factor/verify-backup-code", {
      body: { code },
      cookie: second.cookie,
    });
    expect(again.status).toBe(401);
  });

  it("the secret and backup codes are not stored in readable form", async () => {
    await adminPasswordStep();
    const row = await db.twoFactor.findFirstOrThrow();
    expect(row.secret).not.toContain(DEMO_ADMIN_TOTP_SECRET);
    for (const c of DEMO_ADMIN_BACKUP_CODES) expect(row.backupCodes).not.toContain(c);
  });

  it("parents are not asked for a code", async () => {
    await signUp("plain@example.com");
    await confirmEmail("plain@example.com");
    const res = await signIn("plain@example.com");
    const body = await res.json();
    expect(body.twoFactorRedirect).toBeUndefined();
    expect(body.user.email).toBe("plain@example.com");
  });
});
