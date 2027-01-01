import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { holdList } from "@/curriculum/approval";
import { refuseUnlessLocal } from "./founder-approve";

const base = {
  DATABASE_URL: "postgresql://u:p@localhost:5432/learners",
  APP_URL: "http://localhost:3000",
  AUTH_SECRET: "a-local-made-up-secret-of-at-least-32-chars",
  APP_ENV: "development",
};

describe("founder approval script: local databases only", () => {
  it("runs against a database on this machine", () => {
    expect(refuseUnlessLocal(base)).toBe(base.DATABASE_URL);
  });
  it("refuses a hosted database, also through the direct address", () => {
    const neon = "postgresql://u:p@ep-example.eu-central-1.aws.neon.tech/neondb";
    expect(() => refuseUnlessLocal({ ...base, DATABASE_URL: neon })).toThrow(/not on this machine/);
    expect(() => refuseUnlessLocal({ ...base, DATABASE_URL_UNPOOLED: neon })).toThrow(
      /not on this machine/,
    );
  });
  it("refuses a local address that sends the driver on to another host", () => {
    const sentOn = `${base.DATABASE_URL}?host=db.example.com`;
    expect(() => refuseUnlessLocal({ ...base, DATABASE_URL: sentOn })).toThrow(
      /not on this machine/,
    );
    expect(() => refuseUnlessLocal({ ...base, DATABASE_URL_UNPOOLED: sentOn })).toThrow(
      /not on this machine/,
    );
  });
  it("refuses production settings and Vercel builds", () => {
    expect(() =>
      refuseUnlessLocal({ ...base, APP_ENV: "production", ALLOW_DRAFT_CONTENT: "false" }),
    ).toThrow(/production|https/);
    expect(() => refuseUnlessLocal({ ...base, VERCEL: "1" })).toThrow(/Vercel/);
  });
});

describe("hold list (data/approval/hold-list.json)", () => {
  const list = holdList();
  it("names each item once, with a reason and a source document that exists", () => {
    const keys = list.holds.map((h) => `${h.kind}:${h.key}`);
    expect(new Set(keys).size).toBe(keys.length);
    for (const h of [...list.holds, ...list.fixCandidates, ...list.notInDatabase]) {
      const file = h.source.split(/[,;]/)[0].trim();
      expect(existsSync(file), `${file} (${h.source})`).toBe(true);
    }
  });
  it("is specific: no whole subject, grade or topic is held", () => {
    expect(list.holds.some((h) => h.kind === "topic")).toBe(false);
    expect(list.holds.length).toBeLessThan(50);
  });
});
