import { describe, expect, it } from "vitest";
import { ConfigError, DRAFT_OVERRIDE_VAR, PLACEHOLDER_AUTH_SECRET, parseConfig } from "./config";

const REAL_SECRET = "a-real-random-secret-that-is-definitely-long-enough-123";

const base = {
  DATABASE_URL: "postgresql://u:p@localhost:5432/db",
  APP_URL: "http://localhost:3000",
  AUTH_SECRET: REAL_SECRET,
};
const prod = { ...base, APP_ENV: "production", APP_URL: "https://learners.example" };

describe("parseConfig: ALLOW_DRAFT_CONTENT", () => {
  it("defaults to true in development", () => {
    expect(parseConfig({ ...base, APP_ENV: "development" }).allowDraftContent).toBe(true);
  });

  it("defaults to false in production", () => {
    expect(parseConfig(prod).allowDraftContent).toBe(false);
  });

  it("treats an empty value as not set (so production stays false)", () => {
    expect(parseConfig({ ...prod, ALLOW_DRAFT_CONTENT: "" }).allowDraftContent).toBe(false);
  });

  it("refuses to start in production when set to true", () => {
    expect(() => parseConfig({ ...prod, ALLOW_DRAFT_CONTENT: "true" })).toThrow(ConfigError);
    expect(() => parseConfig({ ...prod, ALLOW_DRAFT_CONTENT: "TRUE" })).toThrow(
      /nobody has approved/,
    );
  });

  it("allows true in production only with the explicit override", () => {
    expect(() =>
      parseConfig({ ...prod, ALLOW_DRAFT_CONTENT: "true", [DRAFT_OVERRIDE_VAR]: "1" }),
    ).toThrow(ConfigError);
    const cfg = parseConfig({ ...prod, ALLOW_DRAFT_CONTENT: "true", [DRAFT_OVERRIDE_VAR]: "yes" });
    expect(cfg.allowDraftContent).toBe(true);
  });

  it("rejects values other than true/false instead of guessing", () => {
    expect(() => parseConfig({ ...base, ALLOW_DRAFT_CONTENT: "yes" })).toThrow(ConfigError);
    expect(() => parseConfig({ ...base, ALLOW_DRAFT_CONTENT: "1" })).toThrow(ConfigError);
  });

  it("can be switched off in development", () => {
    expect(parseConfig({ ...base, ALLOW_DRAFT_CONTENT: "false" }).allowDraftContent).toBe(false);
  });
});

describe("parseConfig: which environment are we in", () => {
  it("treats a missing APP_ENV with NODE_ENV=production as production (fails safe)", () => {
    const cfg = parseConfig({ ...base, APP_URL: "https://x.example", NODE_ENV: "production" });
    expect(cfg.isProduction).toBe(true);
    expect(cfg.allowDraftContent).toBe(false);
  });

  it("lets APP_ENV=development win over NODE_ENV=production (local `next start`)", () => {
    const cfg = parseConfig({ ...base, APP_ENV: "development", NODE_ENV: "production" });
    expect(cfg.isProduction).toBe(false);
  });
});

describe("parseConfig: other production checks", () => {
  it("rejects the example AUTH_SECRET in production", () => {
    expect(() => parseConfig({ ...prod, AUTH_SECRET: PLACEHOLDER_AUTH_SECRET })).toThrow(
      /AUTH_SECRET/,
    );
  });

  it("requires https APP_URL in production", () => {
    expect(() => parseConfig({ ...prod, APP_URL: "http://learners.example" })).toThrow(/https/);
  });
});

describe("parseConfig: required values", () => {
  it("reports missing DATABASE_URL and short AUTH_SECRET", () => {
    let message = "";
    try {
      parseConfig({ APP_URL: "http://localhost:3000", AUTH_SECRET: "short" });
    } catch (e) {
      message = (e as Error).message;
    }
    expect(message).toMatch(/DATABASE_URL/);
    expect(message).toMatch(/AUTH_SECRET/);
  });

  it("rejects a non-postgres DATABASE_URL", () => {
    expect(() => parseConfig({ ...base, DATABASE_URL: "mysql://x@y/z" })).toThrow(/DATABASE_URL/);
  });

  it("parses SMTP settings with defaults and strips trailing slash from APP_URL", () => {
    const cfg = parseConfig({ ...base, APP_URL: "http://localhost:3000/", SMTP_PORT: "2525" });
    expect(cfg.smtp.port).toBe(2525);
    expect(cfg.smtp.host).toBe("localhost");
    expect(cfg.appUrl).toBe("http://localhost:3000");
  });
});

describe("parseConfig: hosted preview links (Vercel)", () => {
  const vercelPreview = {
    DATABASE_URL: base.DATABASE_URL,
    AUTH_SECRET: REAL_SECRET,
    NODE_ENV: "production",
    VERCEL_ENV: "preview",
    VERCEL_URL: "learners-abc123.vercel.app",
    VERCEL_BRANCH_URL: "learners-git-branch.vercel.app",
  };

  it("detects a Vercel preview, allows drafts, and uses the stable branch URL", () => {
    const cfg = parseConfig(vercelPreview);
    expect(cfg.appEnv).toBe("preview");
    expect(cfg.isProduction).toBe(false);
    expect(cfg.allowDraftContent).toBe(true);
    expect(cfg.appUrl).toBe("https://learners-git-branch.vercel.app");
  });

  it("still rejects the example AUTH_SECRET on a preview link", () => {
    expect(() => parseConfig({ ...vercelPreview, AUTH_SECRET: PLACEHOLDER_AUTH_SECRET })).toThrow(
      /AUTH_SECRET/,
    );
  });

  it("treats VERCEL_ENV=production as production (drafts off by default)", () => {
    const cfg = parseConfig({ ...vercelPreview, VERCEL_ENV: "production" });
    expect(cfg.isProduction).toBe(true);
    expect(cfg.allowDraftContent).toBe(false);
  });

  it("lets an explicit APP_ENV win over VERCEL_ENV", () => {
    expect(parseConfig({ ...vercelPreview, APP_ENV: "production" }).isProduction).toBe(true);
  });
});

describe("parseConfig: NEXT_ENGINE_SHADOW (founder, 10 December 2026: on for testing outside production)", () => {
  it("is on in development, test and preview, and off in production", () => {
    expect(parseConfig({ ...base, APP_ENV: "development" }).nextEngineShadow).toBe(true);
    expect(parseConfig({ ...base, APP_ENV: "test" }).nextEngineShadow).toBe(true);
    const preview = { ...base, APP_URL: "https://learners-git-branch.vercel.app" };
    expect(parseConfig({ ...preview, VERCEL_ENV: "preview" }).nextEngineShadow).toBe(true);
    expect(parseConfig(prod).nextEngineShadow).toBe(false);
  });

  it("can be switched off outside production", () => {
    expect(
      parseConfig({ ...base, APP_ENV: "development", NEXT_ENGINE_SHADOW: "false" })
        .nextEngineShadow,
    ).toBe(false);
  });

  it("refuses to start in production with it on (no override)", () => {
    expect(() => parseConfig({ ...prod, NEXT_ENGINE_SHADOW: "true" })).toThrow(/not approved/);
    expect(() =>
      parseConfig({
        ...prod,
        NEXT_ENGINE_SHADOW: "true",
        [DRAFT_OVERRIDE_VAR]: "yes",
      }),
    ).toThrow(ConfigError);
  });
});

describe("parseConfig: approved features are on everywhere (founder directive, 22 December 2026; engines v4.4/v4.5 excepted, FD-0069)", () => {
  const preview = {
    ...base,
    APP_URL: "https://learners-git-branch.vercel.app",
    APP_ENV: "preview",
  };
  const flags = [
    ["TEACHING_ENGINE", "teachingEngine"],
    ["EARLY_HELP", "earlyHelp"],
    ["PIZZA_SHOP", "pizzaShop"],
  ] as const;

  it.each(flags)("%s is on by default in development, test, preview and production", (_, key) => {
    expect(parseConfig({ ...base, APP_ENV: "development" })[key]).toBe(true);
    expect(parseConfig({ ...base, APP_ENV: "test" })[key]).toBe(true);
    expect(parseConfig(preview)[key]).toBe(true);
    expect(parseConfig(prod)[key]).toBe(true);
  });

  it.each(flags)("%s=true is accepted in production (no refusal)", (name, key) => {
    expect(parseConfig({ ...prod, [name]: "true" })[key]).toBe(true);
  });

  it.each(flags)("%s=false is a kill switch in every environment", (name, key) => {
    expect(parseConfig({ ...base, [name]: "false" })[key]).toBe(false);
    expect(parseConfig({ ...prod, [name]: "false" })[key]).toBe(false);
  });

  it("INTELLIGENT_HOME is off everywhere by default and refused in production (A-PLN-2)", () => {
    for (const env of [
      { ...base, APP_ENV: "development" },
      { ...base, APP_ENV: "test" },
      preview,
      prod,
    ])
      expect(parseConfig(env).intelligentHome).toBe(false);
    expect(parseConfig({ ...preview, INTELLIGENT_HOME: "true" }).intelligentHome).toBe(true);
    expect(() => parseConfig({ ...prod, INTELLIGENT_HOME: "true" })).toThrow(/INTELLIGENT_HOME/);
  });

  it("PARENT_DASHBOARD is off by default, needs INTELLIGENT_HOME and is refused in production", () => {
    for (const env of [base, preview, prod]) expect(parseConfig(env).parentDashboard).toBe(false);
    const on = { PARENT_DASHBOARD: "true", INTELLIGENT_HOME: "true" };
    expect(parseConfig({ ...preview, ...on }).parentDashboard).toBe(true);
    expect(() => parseConfig({ ...preview, PARENT_DASHBOARD: "true" })).toThrow(/INTELLIGENT_HOME/);
    expect(() => parseConfig({ ...prod, ...on })).toThrow(/PARENT_DASHBOARD/);
  });

  it("MOBILE_PARENT_AREA is off everywhere by default and refused in production (D2 is open)", () => {
    for (const env of [
      { ...base, APP_ENV: "development" },
      { ...base, APP_ENV: "test" },
      preview,
      prod,
    ])
      expect(parseConfig(env).mobileParentArea).toBe(false);
    expect(parseConfig({ ...preview, MOBILE_PARENT_AREA: "true" }).mobileParentArea).toBe(true);
    expect(() => parseConfig({ ...prod, MOBILE_PARENT_AREA: "true" })).toThrow(
      /MOBILE_PARENT_AREA/,
    );
  });

  // FD-0069: engines v4.4 and v4.5 are off by default (v4.3 is the stable default) and refused
  // in production; config.reteach.test.ts holds their full checks.
  it.each([
    ["RETEACH_V44", "reteachV44"],
    ["TEACHING_V45", "teachingV45"],
  ] as const)("%s is off everywhere by default and refused in production", (name, key) => {
    for (const env of [
      { ...base, APP_ENV: "development" },
      { ...base, APP_ENV: "test" },
      preview,
      prod,
    ])
      expect(parseConfig(env)[key]).toBe(false);
    expect(parseConfig({ ...preview, [name]: "true" })[key]).toBe(true);
    expect(() => parseConfig({ ...prod, [name]: "true" })).toThrow(new RegExp(name));
  });

  it("turning features on in production never lets drafts or the shadow engine in", () => {
    const allOn = { ...prod, TEACHING_ENGINE: "true", EARLY_HELP: "true", PIZZA_SHOP: "true" };
    expect(parseConfig(allOn).allowDraftContent).toBe(false);
    expect(parseConfig(allOn).nextEngineShadow).toBe(false);
    expect(() => parseConfig({ ...allOn, ALLOW_DRAFT_CONTENT: "true" })).toThrow(
      /nobody has approved/,
    );
    expect(() => parseConfig({ ...allOn, NEXT_ENGINE_SHADOW: "true" })).toThrow(/not approved/);
  });
});

describe("parseConfig: test-environment utilities stay out of production", () => {
  it("refuses TEST_ENVIRONMENT in production and on Vercel", () => {
    expect(() => parseConfig({ ...prod, TEST_ENVIRONMENT: "temporary" })).toThrow(/temporary/);
    expect(() =>
      parseConfig({ ...base, TEST_ENVIRONMENT: "temporary", VERCEL_ENV: "preview" }),
    ).toThrow(/Vercel/);
  });

  it("offers the day shift only in the temporary test environment on a local database", () => {
    expect(parseConfig({ ...base, TEST_ENVIRONMENT: "temporary" }).previewDayShift).toBe(true);
    expect(parseConfig(base).previewDayShift).toBe(false);
    expect(
      parseConfig({
        ...base,
        TEST_ENVIRONMENT: "temporary",
        DATABASE_URL: "postgresql://u:p@db.example.com:5432/db",
      }).previewDayShift,
    ).toBe(false);
  });

  it("refuses in-memory email in production", () => {
    expect(() => parseConfig({ ...prod, MAIL_TRANSPORT: "memory" })).toThrow(/MAIL_TRANSPORT/);
  });
});
