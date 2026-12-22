/**
 * RETEACH_V44 (founder decisions 268-270, 22 December 2026): engine v4.4 for new teaching
 * journeys is not yet approved for real learners. Off unless switched on, only where draft
 * content is allowed, and refused in production.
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
