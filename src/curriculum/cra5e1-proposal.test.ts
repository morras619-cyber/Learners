import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { NUMERIC_SKILLS } from "./numeric-registry";

/** Guards for the CRA5E.1 proposal files. The proposal is documentation: nothing here runs it. */
const dir = join(process.cwd(), "docs", "specs", "cra5e1");
const read = (name: string) => readFileSync(join(dir, name), "utf8");
const code = (sql: string) =>
  sql
    .split("\n")
    .filter((line) => !line.trim().startsWith("--"))
    .join("\n");

describe("CRA5E.1 proposed migration is additive only", () => {
  const sql = code(read("proposed-migration.sql"));

  it("contains no destructive or rewriting statement", () => {
    for (const forbidden of [
      /\bDROP\b/i,
      /^\s*(DELETE|UPDATE)\b/im, // statements only: "ON UPDATE CASCADE" is allowed
      /\bTRUNCATE\b/i,
      /\bRENAME\b/i,
      /ALTER COLUMN/i,
      /\bSET DATA TYPE\b/i,
    ]) {
      expect(sql, forbidden.source).not.toMatch(forbidden);
    }
  });

  it("never changes isActive or name on existing rows", () => {
    expect(sql).not.toMatch(/"isActive"\s*=/);
    expect(sql).not.toMatch(/"name"\s*=/);
  });

  it("the skill check list matches the numeric registry exactly", () => {
    const match = sql.match(/"numericSkill" IN \(([^)]*)\)/);
    expect(match).not.toBeNull();
    const listed = [...match![1].matchAll(/'([a-z_]+)'/g)].map((m) => m[1]);
    expect(listed).toEqual([...NUMERIC_SKILLS]);
  });

  it("keeps the proposal out of the migrations folder", () => {
    expect(dir).not.toContain("prisma");
  });
});

describe("CRA5E.1 backfill and rollback are safe to rerun and touch only the legacy row", () => {
  it("backfill matches one legacy row and is idempotent", () => {
    const backfill = code(read("proposed-backfill.sql"));
    expect(backfill).toContain(`WHERE "name" = '2026 ATP'`);
    expect(backfill).toContain(`"registryId" IS NULL`);
    expect(backfill).not.toMatch(/"isActive"\s*=/);
  });

  it("rollback data stage restores only the legacy row's new columns", () => {
    const rollback = code(read("rollback.sql"));
    expect(rollback).toContain(`WHERE "registryId" = 'legacy-2026-atp-db'`);
    expect(rollback).not.toMatch(/"isActive"\s*=/);
  });
});
