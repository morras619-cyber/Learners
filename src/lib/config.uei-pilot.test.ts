/**
 * UEI_PILOT (UEI2, issue #6, FD-0124): off by default everywhere, and only with made-up
 * children: refused in production, and with a database that is not on this machine.
 */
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
  });

  const hosted = "postgresql://u:p@db.example.com:5432/db";
  const sentOn = `${base.DATABASE_URL}?host=db.example.com`;
  it.each([
    ["local", dev, true],
    ["test", test, true],
    ["preview with a database on this machine", preview, true],
    ["preview with a hosted database", { ...preview, DATABASE_URL: hosted }, false],
    ["local with a hosted database", { ...dev, DATABASE_URL: hosted }, false],
    ["local, sent on to another host", { ...dev, DATABASE_URL: sentOn }, false],
    ["preview, sent on to another host", { ...preview, DATABASE_URL: sentOn }, false],
    ["local, with a schema", { ...dev, DATABASE_URL: `${base.DATABASE_URL}?schema=app` }, true],
    ["production", prod, false],
    ["production with a hosted database", { ...prod, DATABASE_URL: hosted }, false],
  ] as const)("switched on: %s", (_, env, starts) => {
    const on = () => parseConfig({ ...env, UEI_PILOT: "true" });
    if (starts) expect(on().ueiPilot).toBe(true);
    else {
      expect(on).toThrow(ConfigError);
      expect(on).toThrow(/UEI_PILOT/);
      // The message never shows the address.
      expect(on).not.toThrow(/example\.com|u:p@/);
      // The same place starts without it.
      expect(parseConfig({ ...env }).ueiPilot).toBe(false);
    }
  });
});
