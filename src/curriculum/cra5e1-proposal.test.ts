import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { NUMERIC_SKILLS, REVIEWER_ROLES } from "./numeric-registry";

/**
 * Guards for the CRA5E.1B proposal files. The SQL is documentation and test input: nothing here
 * runs it against a database. The isolated database checks are in
 * docs/specs/cra5e1/tests/run-isolated.sh, run by hand.
 */
const dir = join(process.cwd(), "docs", "specs", "cra5e1");
const read = (name: string) => readFileSync(join(dir, name), "utf8");
const code = (sql: string) =>
  sql
    .split("\n")
    .filter((line) => !line.trim().startsWith("--"))
    .join("\n");

/** The list inside `col IN ('a', 'b')`, as plain strings. */
const inList = (sql: string, column: string) => {
  const match = sql.match(new RegExp(`"${column}" IN \\(([^)]*)\\)`));
  expect(match, column).not.toBeNull();
  return [...match![1].matchAll(/'([^']*)'/g)].map((m) => m[1]);
};

describe("CRA5E.1B proposed migration is additive and never activates anything", () => {
  const sql = code(read("proposed-migration.sql"));

  it("contains no destructive or rewriting statement", () => {
    for (const forbidden of [
      /\bDROP\b/i,
      /^\s*(DELETE|UPDATE)\b/im, // statements only: "ON UPDATE CASCADE" and trigger events are allowed
      /^\s*TRUNCATE\b/im, // a statement; "BEFORE TRUNCATE" in the guard trigger is allowed
      /\bRENAME\b/i,
      /ALTER COLUMN/i,
      /\bSET DATA TYPE\b/i,
    ]) {
      expect(sql, forbidden.source).not.toMatch(forbidden);
    }
  });

  it("never changes isActive or name on existing rows, and adds no activation CHECK", () => {
    expect(sql).not.toMatch(/"isActive"\s*=/);
    expect(sql).not.toMatch(/"name"\s*=/);
    expect(sql).not.toMatch(/CHECK\s*\([^)]*"isActive"/);
  });

  it("the skill list matches the numeric registry exactly", () => {
    expect(inList(sql, "numericSkill")).toEqual([...NUMERIC_SKILLS]);
  });

  it("the reviewer roles match the registry constant (roles, never names)", () => {
    expect(inList(sql, "verifiedBy")).toEqual([...REVIEWER_ROLES]);
  });

  it("pages must be positive and the evidence must be a repository path", () => {
    expect(sql).toMatch(/"sourcePage" > 0/);
    expect(sql).toMatch(/"evidence" ~ '\^\(docs\|data\)\/\\S'/);
  });

  it("a rejected row is kept and only a live row is unique (item 1)", () => {
    expect(sql).toMatch(/WHERE "verification" <> 'rejected'/);
  });

  it("keeps the proposal out of the migrations folder", () => {
    expect(dir).not.toContain("prisma");
  });
});

describe("CRA5E.1B backfill and rollbacks touch only the legacy row", () => {
  it("backfill matches one legacy row, is guarded, and is idempotent", () => {
    const backfill = code(read("proposed-backfill.sql"));
    expect(backfill).toContain(`WHERE "name" = '2026 ATP'`);
    expect(backfill).toContain(`"registryId" IS NULL`);
    expect(backfill).toContain("FOR UPDATE");
    expect(backfill).not.toMatch(/"isActive"\s*=/);
  });

  it("data rollback reverts only the legacy row's new columns", () => {
    const rollback = code(read("rollback-data.sql"));
    expect(rollback).toContain(`WHERE "registryId" = 'legacy-2026-atp-db'`);
    expect(rollback).not.toMatch(/"isActive"\s*=/);
  });

  it("schema rollback refuses while numeric scope rows exist (item 4)", () => {
    const rollback = read("rollback-schema.sql");
    expect(rollback).toContain("numeric scope rows exist");
    expect(rollback).toContain("Run rollback-data.sql first");
  });

  it("skill identity rollback refuses while links or skills exist", () => {
    const rollback = code(read("rollback-skill-identity.sql"));
    expect(rollback).toContain("EXISTS (SELECT 1 FROM");
  });
});

describe("CRA5E.1B skill identity is curriculum-independent", () => {
  const sql = code(read("proposed-skill-identity.sql"));

  it("skill keys use letters and underscores only, so a grade can never be part of the key", () => {
    expect(sql).toContain(`'^[a-z]+(\\.[a-z][a-z_]*)+$'`);
    expect(sql).not.toMatch(/"skillKey" ~ '[^']*0-9/);
  });

  it("reviewer roles match the registry constant", () => {
    expect(inList(sql, "verifiedBy")).toEqual([...REVIEWER_ROLES]);
  });
});
