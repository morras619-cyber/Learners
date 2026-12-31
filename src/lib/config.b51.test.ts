/**
 * B51_SLICE1 (A-B51-3, the first Grade 6 fractions slice of issue #51; FD-0076, FD-0078): OFF by
 * default in every environment, production included; production refuses to start with it true;
 * and it is refused together with RETEACH_V44=true (the slice builds on v4.3, not v4.4).
 */
import { describe, expect, it } from "vitest";
import { ConfigError, parseConfig } from "./config";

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

describe("parseConfig: B51_SLICE1 (A-B51-3)", () => {
  it("is off by default everywhere, production included, with drafts on or off", () => {
    for (const env of [dev, test, preview, prod]) {
      expect(parseConfig(env).b51Slice1).toBe(false);
      expect(parseConfig({ ...env, ALLOW_DRAFT_CONTENT: "false" }).b51Slice1).toBe(false);
      expect(parseConfig({ ...env, B51_SLICE1: "" }).b51Slice1).toBe(false);
    }
  });

  it("can be switched on for synthetic testing on the preview, in development and in tests", () => {
    for (const env of [dev, test, preview]) {
      expect(parseConfig({ ...env, B51_SLICE1: "true" }).b51Slice1).toBe(true);
      expect(parseConfig({ ...env, B51_SLICE1: " TRUE " }).b51Slice1).toBe(true);
      expect(parseConfig({ ...env, B51_SLICE1: "false" }).b51Slice1).toBe(false);
    }
  });

  it("does not switch the newer engines on, and they do not switch it on", () => {
    expect(parseConfig({ ...dev, B51_SLICE1: "true" })).toMatchObject({
      reteachV44: false,
      teachingV45: false,
    });
    expect(parseConfig({ ...dev, RETEACH_V44: "true" }).b51Slice1).toBe(false);
  });

  it("production refuses to start with it true, never with it false", () => {
    expect(() => parseConfig({ ...prod, B51_SLICE1: "true" })).toThrow(ConfigError);
    expect(() => parseConfig({ ...prod, B51_SLICE1: "true" })).toThrow(/B51_SLICE1/);
    expect(parseConfig({ ...prod, B51_SLICE1: "false" }).b51Slice1).toBe(false);
  });

  it("is refused together with RETEACH_V44=true in every environment", () => {
    for (const env of [dev, test, preview]) {
      expect(() => parseConfig({ ...env, B51_SLICE1: "true", RETEACH_V44: "true" })).toThrow(
        /B51_SLICE1 and RETEACH_V44/,
      );
      // Either one alone is allowed.
      expect(parseConfig({ ...env, B51_SLICE1: "true", RETEACH_V44: "false" }).b51Slice1).toBe(
        true,
      );
      expect(parseConfig({ ...env, B51_SLICE1: "false", RETEACH_V44: "true" }).reteachV44).toBe(
        true,
      );
    }
  });

  it("accepts only true or false", () => {
    expect(() => parseConfig({ ...dev, B51_SLICE1: "yes" })).toThrow(/B51_SLICE1/);
  });
});

describe("parseConfig: B51_TRANSFER (question 357, FD-0086)", () => {
  const both = { B51_SLICE1: "true", B51_TRANSFER: "true" };
  it("is off by default everywhere, also when the slice is on", () => {
    for (const env of [dev, test, preview, prod]) expect(parseConfig(env).b51Transfer).toBe(false);
    expect(parseConfig({ ...dev, B51_SLICE1: "true" }).b51Transfer).toBe(false);
    expect(parseConfig({ ...preview, ...both })).toMatchObject({
      b51Slice1: true,
      b51Transfer: true,
    });
  });
  it("is refused in production, and anywhere without the slice", () => {
    expect(() => parseConfig({ ...prod, ...both })).toThrow(/B51_TRANSFER is true in production/);
    for (const env of [dev, test, preview])
      expect(() => parseConfig({ ...env, B51_TRANSFER: "true" })).toThrow(/without B51_SLICE1/);
  });
});

describe("parseConfig: B51_REPEATED_KIND (question 452, proposed)", () => {
  const both = { B51_SLICE1: "true", B51_REPEATED_KIND: "true" };
  it("is off by default everywhere, also when the slice is on", () => {
    for (const env of [dev, test, preview, prod])
      expect(parseConfig(env).b51RepeatedKind).toBe(false);
    expect(parseConfig({ ...dev, B51_SLICE1: "true" }).b51RepeatedKind).toBe(false);
    for (const env of [dev, test, preview])
      expect(parseConfig({ ...env, ...both }).b51RepeatedKind).toBe(true);
  });
  it("is refused in production, without the slice, and together with the transfer check", () => {
    expect(() => parseConfig({ ...prod, ...both })).toThrow(
      /B51_REPEATED_KIND is true in production/,
    );
    for (const env of [dev, test, preview]) {
      expect(() => parseConfig({ ...env, B51_REPEATED_KIND: "true" })).toThrow(
        /B51_REPEATED_KIND needs B51_SLICE1/,
      );
      expect(() => parseConfig({ ...env, ...both, B51_TRANSFER: "true" })).toThrow(
        /not tested together/,
      );
    }
  });
});

describe("parseConfig: B51_JOINED (WP05, the consolidated line)", () => {
  const both = { B51_SLICE1: "true", B51_JOINED: "true" };
  it("is off by default everywhere, also when the slice or a single step is on", () => {
    for (const env of [dev, test, preview, prod]) expect(parseConfig(env).b51Joined).toBe(false);
    for (const step of ["B51_TRANSFER", "B51_REPEATED_KIND"])
      expect(parseConfig({ ...preview, B51_SLICE1: "true", [step]: "true" }).b51Joined).toBe(false);
    for (const env of [dev, test, preview])
      expect(parseConfig({ ...env, ...both })).toMatchObject({
        b51Joined: true,
        b51Transfer: false,
        b51RepeatedKind: false,
        reteachV44: false,
      });
  });
  it("is refused in production, without the slice, with a single step and with v4.4", () => {
    expect(() => parseConfig({ ...prod, ...both })).toThrow(/B51_JOINED is true in production/);
    expect(() => parseConfig({ ...prod, B51_JOINED: "true" })).toThrow(/B51_JOINED is true/);
    for (const env of [dev, test, preview]) {
      expect(() => parseConfig({ ...env, B51_JOINED: "true" })).toThrow(/needs B51_SLICE1/);
      for (const step of ["B51_TRANSFER", "B51_REPEATED_KIND"])
        expect(() => parseConfig({ ...env, ...both, [step]: "true" })).toThrow(
          /already has both steps/,
        );
      expect(() => parseConfig({ ...env, ...both, RETEACH_V44: "true" })).toThrow(
        /B51_SLICE1 and RETEACH_V44/,
      );
    }
  });
});
