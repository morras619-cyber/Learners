/** SKILL_STEP (issue #6, FD-0127): off by default everywhere, and refused in production. */
import { describe, expect, it } from "vitest";
import { ConfigError, parseConfig } from "./config";

const base = {
  DATABASE_URL: "postgresql://u:p@localhost:5432/db",
  APP_URL: "http://localhost:3000",
  AUTH_SECRET: "a-real-random-secret-that-is-definitely-long-enough-123",
};
const prod = { ...base, APP_ENV: "production", APP_URL: "https://learners.example" };
const preview = { ...base, APP_ENV: "preview", APP_URL: "https://learners-git-branch.vercel.app" };
const dev = { ...base, APP_ENV: "development" };

describe("parseConfig: SKILL_STEP", () => {
  it("is off unless it is switched on, in every environment", () => {
    for (const env of [dev, { ...base, APP_ENV: "test" }, preview, prod])
      for (const off of [{}, { SKILL_STEP: "" }, { SKILL_STEP: "false" }])
        expect(parseConfig({ ...env, ...off }).skillStep).toBe(false);
    // No other switch brings it along.
    expect(parseConfig({ ...dev, INTELLIGENT_HOME: "true", UEI_PILOT: "true" }).skillStep).toBe(
      false,
    );
  });

  it("can be on locally and on the preview, and never in production", () => {
    for (const env of [dev, preview])
      expect(parseConfig({ ...env, SKILL_STEP: "true" }).skillStep).toBe(true);
    const on = () => parseConfig({ ...prod, SKILL_STEP: "true" });
    expect(on).toThrow(ConfigError);
    expect(on).toThrow(/SKILL_STEP is true in production/);
  });
});
