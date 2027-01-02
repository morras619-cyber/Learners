/**
 * "Pretend a day has passed" (preview only): on only in the temporary test environment, and the
 * app refuses to start with TEST_ENVIRONMENT=temporary in production or on Vercel.
 */
import { describe, expect, it } from "vitest";
import { parseConfig } from "./config";

const base = {
  DATABASE_URL: "postgresql://u:p@localhost:5432/db",
  APP_URL: "http://localhost:3000",
  AUTH_SECRET: "a-real-random-secret-that-is-definitely-long-enough-123",
};

describe("parseConfig: previewDayShift", () => {
  it("is on only with TEST_ENVIRONMENT=temporary", () => {
    expect(parseConfig(base).previewDayShift).toBe(false);
    expect(parseConfig({ ...base, TEST_ENVIRONMENT: "temporary" }).previewDayShift).toBe(true);
    // The test environment runs `next start` (NODE_ENV=production) with APP_ENV=preview.
    const preview = {
      ...base,
      APP_ENV: "preview",
      NODE_ENV: "production",
      APP_URL: "https://x.trycloudflare.com",
    };
    expect(parseConfig({ ...preview, TEST_ENVIRONMENT: "temporary" }).previewDayShift).toBe(true);
    expect(() => parseConfig({ ...base, TEST_ENVIRONMENT: "yes" })).toThrow(/TEST_ENVIRONMENT/);
  });

  it("is off unless the database is on this machine (review N1)", () => {
    const t = { ...base, TEST_ENVIRONMENT: "temporary" };
    for (const host of ["localhost", "127.0.0.1", "[::1]"])
      expect(
        parseConfig({ ...t, DATABASE_URL: `postgresql://u:p@${host}:5432/db` }).previewDayShift,
      ).toBe(true);
    for (const host of ["db.example.co.za", "10.0.0.5", "localhost.example.com", "postgres"])
      expect(
        parseConfig({ ...t, DATABASE_URL: `postgresql://u:p@${host}:5432/db` }).previewDayShift,
      ).toBe(false);
  });

  it("is off where the driver would be sent on to another host", () => {
    const at = (query: string) =>
      parseConfig({
        ...base,
        TEST_ENVIRONMENT: "temporary",
        DATABASE_URL: `${base.DATABASE_URL}?${query}`,
      }).previewDayShift;
    expect(at("host=db.example.com")).toBe(false);
    expect(at("schema=app")).toBe(true);
  });

  it("refuses to start in production or on Vercel", () => {
    const prod = { ...base, APP_ENV: "production", APP_URL: "https://learners.example" };
    expect(() => parseConfig({ ...prod, TEST_ENVIRONMENT: "temporary" })).toThrow(
      /TEST_ENVIRONMENT/,
    );
    // No APP_ENV: `next start` alone means production.
    expect(() =>
      parseConfig({ ...base, NODE_ENV: "production", TEST_ENVIRONMENT: "temporary" }),
    ).toThrow(/TEST_ENVIRONMENT/);
    for (const v of [{ VERCEL: "1" }, { VERCEL_ENV: "preview" }])
      expect(() => parseConfig({ ...base, ...v, TEST_ENVIRONMENT: "temporary" })).toThrow(/Vercel/);
    expect(parseConfig(prod).previewDayShift).toBe(false);
  });
});
