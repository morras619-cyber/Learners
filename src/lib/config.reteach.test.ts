/**
 * RETEACH_V44 (founder decisions 268-270, 22 December 2026): engine v4.4 for new teaching
 * journeys is not yet approved for real learners. Off unless switched on, only where draft
 * content is allowed or in the private release candidate (TEST_ENVIRONMENT=temporary, founder
 * decision 22 December 2026, D1-D3), and refused in production.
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

describe("parseConfig: RETEACH_V44", () => {
  it("is off unless switched on, needs draft content, and is never on in production", () => {
    const dev = { ...base, APP_ENV: "development" };
    expect(parseConfig(dev).reteachV44).toBe(false);
    expect(parseConfig({ ...dev, RETEACH_V44: "true" }).reteachV44).toBe(true);
    expect(
      parseConfig({ ...dev, RETEACH_V44: "true", ALLOW_DRAFT_CONTENT: "false" }).reteachV44,
    ).toBe(false);
    expect(() => parseConfig({ ...prod, RETEACH_V44: "true" })).toThrow(/RETEACH_V44/);
    expect(parseConfig(prod).reteachV44).toBe(false);
  });

  it("the private release candidate (temporary test environment, drafts off) may use v4.4", () => {
    const rc = {
      ...base,
      APP_ENV: "preview",
      APP_URL: "https://localhost:3000",
      TEST_ENVIRONMENT: "temporary",
      ALLOW_DRAFT_CONTENT: "false",
      TEACHING_ENGINE: "true",
    };
    expect(parseConfig(rc).reteachV44).toBe(false);
    const on = parseConfig({ ...rc, RETEACH_V44: "true" });
    expect(on.reteachV44).toBe(true);
    expect(on.allowDraftContent).toBe(false);
    // The same settings without the temporary test environment (a hosted preview): still off.
    const { TEST_ENVIRONMENT: _t, ...hosted } = rc;
    void _t;
    expect(parseConfig({ ...hosted, RETEACH_V44: "true" }).reteachV44).toBe(false);
  });

  it("the drafts preview is unchanged: drafts on and RETEACH_V44 on give v4.4", () => {
    const drafts = {
      ...base,
      APP_ENV: "preview",
      APP_URL: "https://localhost:3000",
      TEST_ENVIRONMENT: "temporary",
      ALLOW_DRAFT_CONTENT: "true",
      RETEACH_V44: "true",
    };
    expect(parseConfig(drafts)).toMatchObject({ reteachV44: true, allowDraftContent: true });
  });

  it("production still refuses RETEACH_V44, also with TEST_ENVIRONMENT set", () => {
    expect(() => parseConfig({ ...prod, RETEACH_V44: "true" })).toThrow(/RETEACH_V44/);
    expect(() =>
      parseConfig({ ...prod, RETEACH_V44: "true", TEST_ENVIRONMENT: "temporary" }),
    ).toThrow(/RETEACH_V44/);
    expect(() => parseConfig({ ...prod, TEST_ENVIRONMENT: "temporary" })).toThrow(
      /TEST_ENVIRONMENT/,
    );
  });
});

describe("parseConfig: TEACHING_V45", () => {
  it("is off unless switched on, needs draft content, and is never on in production", () => {
    const dev = { ...base, APP_ENV: "development" };
    expect(parseConfig(dev).teachingV45).toBe(false);
    expect(parseConfig({ ...dev, TEACHING_V45: "true" }).teachingV45).toBe(true);
    expect(
      parseConfig({ ...dev, TEACHING_V45: "true", ALLOW_DRAFT_CONTENT: "false" }).teachingV45,
    ).toBe(false);
    expect(() => parseConfig({ ...prod, TEACHING_V45: "true" })).toThrow(/TEACHING_V45/);
    expect(parseConfig(prod).teachingV45).toBe(false);
  });
});
