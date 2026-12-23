/**
 * RETEACH_V44 (engine v4.4, founder decisions 268-270) and TEACHING_V45 (engine v4.5). FD-0069
 * (22 December 2026): both are OFF by default everywhere, so engine v4.3 is the stable default,
 * until the issue #51 safeguards pass and the founder approves. Controlled synthetic testing only,
 * never real children: they can be switched on on the preview, in development and in tests, and
 * production refuses to start with either true. Neither is tied to draft content: which content
 * a child sees is decided by approval status.
 */
import { describe, expect, it } from "vitest";
import { parseConfig } from "./config";

const REAL_SECRET = "a-real-random-secret-that-is-definitely-long-enough-123";
const base = {
  DATABASE_URL: "postgresql://u:p@localhost:5432/db",
  APP_URL: "http://localhost:3000",
  AUTH_SECRET: REAL_SECRET,
};
const prod = { ...base, APP_ENV: "production", APP_URL: "https://learners.example" };
const preview = { ...base, APP_ENV: "preview", APP_URL: "https://learners-git-branch.vercel.app" };
const dev = { ...base, APP_ENV: "development" };
const test = { ...base, APP_ENV: "test" };

describe.each([
  ["RETEACH_V44", "reteachV44"],
  ["TEACHING_V45", "teachingV45"],
] as const)("parseConfig: %s (FD-0069)", (name, key) => {
  it("is off by default everywhere, production included", () => {
    for (const env of [dev, test, preview, prod]) expect(parseConfig(env)[key]).toBe(false);
    expect(parseConfig({ ...prod, ALLOW_DRAFT_CONTENT: "false" })[key]).toBe(false);
  });

  it("can be switched on for synthetic testing on the preview, in development and in tests", () => {
    for (const env of [dev, test, preview]) {
      expect(parseConfig({ ...env, [name]: "true" })[key]).toBe(true);
      expect(parseConfig({ ...env, [name]: "true", ALLOW_DRAFT_CONTENT: "false" })[key]).toBe(true);
    }
  });

  it("production refuses to start with it true, never with it false", () => {
    expect(() => parseConfig({ ...prod, [name]: "true" })).toThrow(new RegExp(name));
    expect(parseConfig({ ...prod, [name]: "false" })[key]).toBe(false);
  });
});

describe("parseConfig: the engines and the test environment", () => {
  it("the private release candidate and a hosted preview get the same answer (drafts off)", () => {
    const rc = {
      ...base,
      APP_ENV: "preview",
      APP_URL: "https://localhost:3000",
      TEST_ENVIRONMENT: "temporary",
      ALLOW_DRAFT_CONTENT: "false",
    };
    const { TEST_ENVIRONMENT: _t, ...hosted } = rc;
    void _t;
    for (const env of [rc, hosted]) {
      expect(parseConfig(env)).toMatchObject({
        reteachV44: false,
        teachingV45: false,
        allowDraftContent: false,
      });
      expect(parseConfig({ ...env, RETEACH_V44: "true" }).reteachV44).toBe(true);
    }
  });

  it("production still refuses the test environment and drafts", () => {
    expect(() => parseConfig({ ...prod, TEST_ENVIRONMENT: "temporary" })).toThrow(
      /TEST_ENVIRONMENT/,
    );
    expect(() => parseConfig({ ...prod, ALLOW_DRAFT_CONTENT: "true" })).toThrow(
      /ALLOW_DRAFT_CONTENT/,
    );
  });
});
