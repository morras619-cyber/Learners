/** UEI_PILOT (UEI2, issue #6, FD-0124): off by default everywhere, and refused in production. */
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
const test = { ...base, APP_ENV: "test" };

describe("parseConfig: UEI_PILOT", () => {
  it("is off unless it is switched on, in every environment", () => {
    for (const env of [dev, test, preview, prod]) {
      expect(parseConfig(env).ueiPilot).toBe(false);
      expect(parseConfig({ ...env, UEI_PILOT: "" }).ueiPilot).toBe(false);
      expect(parseConfig({ ...env, UEI_PILOT: "false" }).ueiPilot).toBe(false);
      // No other switch brings it along.
      if (env !== prod)
        expect(parseConfig({ ...env, INTELLIGENT_HOME: "true" }).ueiPilot).toBe(false);
    }
    expect(parseConfig({ ...dev, UEI_PILOT: "true" }).ueiPilot).toBe(true);
  });

  it("production refuses to start with it", () => {
    expect(() => parseConfig({ ...prod, UEI_PILOT: "true" })).toThrow(ConfigError);
    expect(() => parseConfig({ ...prod, UEI_PILOT: "true" })).toThrow(/UEI_PILOT/);
  });
});
