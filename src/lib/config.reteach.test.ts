/**
 * RETEACH_V44 (founder decisions 268-270): engine v4.4 for new teaching journeys. Founder
 * directive, 22 December 2026 (one application): on by default in every environment, production
 * included; RETEACH_V44=false is an operational kill switch. It is not tied to draft content or
 * to the temporary test environment: which content a child sees is decided by approval status.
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
  it("is on by default everywhere, production included, and can be switched off", () => {
    const dev = { ...base, APP_ENV: "development" };
    expect(parseConfig(dev).reteachV44).toBe(true);
    expect(parseConfig({ ...dev, ALLOW_DRAFT_CONTENT: "false" }).reteachV44).toBe(true);
    expect(parseConfig(prod).reteachV44).toBe(true);
    expect(parseConfig({ ...prod, RETEACH_V44: "true" }).reteachV44).toBe(true);
    expect(parseConfig({ ...dev, RETEACH_V44: "false" }).reteachV44).toBe(false);
    expect(parseConfig({ ...prod, RETEACH_V44: "false" }).reteachV44).toBe(false);
  });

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
    expect(parseConfig(rc)).toMatchObject({ reteachV44: true, allowDraftContent: false });
    expect(parseConfig(hosted)).toMatchObject({ reteachV44: true, allowDraftContent: false });
  });

  it("production still refuses the test environment and drafts, whatever RETEACH_V44 says", () => {
    expect(() =>
      parseConfig({ ...prod, RETEACH_V44: "true", TEST_ENVIRONMENT: "temporary" }),
    ).toThrow(/TEST_ENVIRONMENT/);
    expect(() =>
      parseConfig({ ...prod, RETEACH_V44: "true", ALLOW_DRAFT_CONTENT: "true" }),
    ).toThrow(/ALLOW_DRAFT_CONTENT/);
  });
});

describe("parseConfig: TEACHING_V45", () => {
  // FD-0067 (22 December 2026): off by default until issue #51 is resolved; not complete or
  // commercially ready. Switchable on for controlled synthetic testing on the preview.
  it("is off by default everywhere, production included, and can be switched on", () => {
    const dev = { ...base, APP_ENV: "development" };
    expect(parseConfig(dev).teachingV45).toBe(false);
    expect(parseConfig(prod).teachingV45).toBe(false);
    expect(parseConfig({ ...dev, TEACHING_V45: "true" }).teachingV45).toBe(true);
    expect(
      parseConfig({ ...dev, TEACHING_V45: "true", ALLOW_DRAFT_CONTENT: "false" }).teachingV45,
    ).toBe(true);
    expect(parseConfig({ ...prod, TEACHING_V45: "true" }).teachingV45).toBe(true);
    expect(parseConfig({ ...prod, TEACHING_V45: "false" }).teachingV45).toBe(false);
  });
});
