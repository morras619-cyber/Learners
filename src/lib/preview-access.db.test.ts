/**
 * The hosted preview is for made-up families only (#113): asked directly at the app's own address,
 * as an outsider would, not through the page. Made-up addresses only.
 */
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import {
  DEMO_ADMIN_EMAIL,
  DEMO_PARENT_EMAIL,
  DEMO_PARENT_PASSWORD,
  seedDemoFamily,
  seedCurriculum,
} from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { createAuth } from "./auth";
import { getConfig, type AppConfig } from "./config";
import { noIndexHeaders } from "./no-index";
import { loginRefused, madeUpEmail, signUpRefused } from "./preview-access";

const db = testDb();
const APP = "http://localhost:3000";
const env = (over: Partial<AppConfig>): AppConfig => ({ ...getConfig(), appUrl: APP, ...over });
const PREVIEW = env({ appEnv: "preview", previewDayShift: false });
const PASSWORD = "a-good-long-password";

let ip = 0;
const post = (cfg: AppConfig, path: string, body: object) =>
  createAuth(db, cfg).handler(
    new Request(`${APP}/api/auth${path}`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        origin: APP,
        "x-forwarded-for": `203.0.113.${ip}`,
      },
      body: JSON.stringify(body),
    }),
  );
const signUp = (cfg: AppConfig, email: unknown) =>
  post(cfg, "/sign-up/email", {
    email,
    password: PASSWORD,
    name: "",
    acceptTerms: true,
    acceptPrivacy: true,
  });
const signIn = (cfg: AppConfig, email: string, password = PASSWORD) =>
  post(cfg, "/sign-in/email", { email, password });

beforeEach(async () => {
  ip++;
  await resetDb(db);
});
afterAll(() => db.$disconnect());

describe("signing up on the preview", () => {
  // .invalid can never be a real address either, but it stands in for one here.
  it.each(["parent@family.invalid", "x@example.com.family.invalid", "x@notexample.com", 7, null])(
    "%s is refused and nothing is stored",
    async (email) => {
      const res = await signUp(PREVIEW, email);
      expect(res.status).toBe(403);
      expect((await res.json()).code).toBe("MADE_UP_ONLY");
      expect(await db.user.count()).toBe(0);
      expect(await db.consentRecord.count()).toBe(0);
      expect(await db.auditLog.count()).toBe(0);
    },
  );

  it("a made-up address works on the preview; any address works elsewhere", async () => {
    expect((await signUp(PREVIEW, "Made.Up@Example.com")).status).toBe(200);
    for (const appEnv of ["test", "production"] as const)
      expect(signUpRefused(env({ appEnv }), "parent@family.invalid")).toBe(false);
    expect((await signUp(env({}), "parent@family.invalid")).status).toBe(200);
    expect(await db.user.count()).toBe(2);
  });
});

describe("the published demo logins on the preview", () => {
  it("are refused with the right password, and still work locally", async () => {
    await seedCurriculum(db);
    await seedDemoFamily(db, { isProduction: false });
    for (const email of [DEMO_PARENT_EMAIL, DEMO_ADMIN_EMAIL, " Demo.Parent@Example.com "]) {
      const res = await signIn(PREVIEW, email, DEMO_PARENT_PASSWORD);
      expect(res.status, email).toBe(403);
      expect(res.headers.getSetCookie()).toEqual([]);
    }
    expect(await db.session.count()).toBe(0);
    expect((await signIn(env({}), DEMO_PARENT_EMAIL, DEMO_PARENT_PASSWORD)).status).toBe(200);
    // The temporary test environment has its own gate and throwaway database.
    expect(loginRefused({ appEnv: "preview", previewDayShift: true }, DEMO_PARENT_EMAIL)).toBe(
      false,
    );
  }, 600_000);

  it("the test family's own login is not touched", async () => {
    expect((await signUp(PREVIEW, "family@example.test")).status).toBe(200);
    await db.user.updateMany({ data: { emailVerified: true } });
    expect((await signIn(PREVIEW, "family@example.test")).status).toBe(200);
  });
});

it("only reserved example domains count as made up", () => {
  for (const e of ["a@example.com", "a@b.example.org", "a@family.test"])
    expect(madeUpEmail(e), e).toBe(true);
  for (const e of ["a@example.co.za", "a@myexample.com", "a@test", "example.com"])
    expect(madeUpEmail(e), e).toBe(false);
});

it("search engines are asked to stay away from the preview only", () => {
  const told = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];
  expect(noIndexHeaders({ VERCEL_ENV: "preview" })).toEqual(told);
  expect(noIndexHeaders({ APP_ENV: "preview" })).toEqual(told);
  expect(noIndexHeaders({ VERCEL_ENV: "production" })).toEqual([]);
  expect(noIndexHeaders({ APP_ENV: " ", VERCEL_ENV: "preview" })).toEqual(told);
  // Told apart by the hosting itself, whatever our own setting says.
  expect(noIndexHeaders({ APP_ENV: "production", VERCEL_ENV: "preview" })).toEqual(told);
  expect(noIndexHeaders({})).toEqual([]);
});
