import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { EVIDENCE_PATH_PATTERN } from "./evidence-path";
import { NUMERIC_SKILLS, REVIEWER_ROLES } from "./numeric-registry";

/**
 * Guards for the CRA5E.1B and CRA5E.2 proposal files. The SQL is documentation and test input: nothing here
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

  it("pages must be positive and the evidence must be a complete repository file path", () => {
    expect(sql).toMatch(/"sourcePage" > 0/);
    expect(sql).toContain(`"evidence" ~ '${EVIDENCE_PATH_PATTERN.source.replaceAll("\\/", "/")}'`);
  });

  it("has no TRUNCATE trigger (privileges stop TRUNCATE; the test reset keeps working)", () => {
    expect(sql).not.toMatch(/BEFORE TRUNCATE/i);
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

  it("a skill is approved only by a curriculum reviewer role, with evidence (decision 3)", () => {
    expect(inList(sql, "approvedBy")).toEqual(["cra6-reviewer", "founder"]);
    expect(sql).toContain("learning_skills_approved_check");
    expect(sql).toContain(`'proposed'`);
  });

  it("an approved skill's meaning is frozen and duplicate titles are refused (decision 3)", () => {
    expect(sql).toContain("the meaning of an approved learning skill is frozen");
    expect(sql).toContain("learning_skills_title_key");
  });

  it("links cannot cross subjects and need an approved skill when verified", () => {
    expect(sql).toContain("a learning skill link cannot cross subjects");
    expect(sql).toContain("only an approved learning skill can receive a verified link");
  });

  it("documents the direction of every relation (decision 4)", () => {
    const raw = read("proposed-skill-identity.sql");
    expect(raw).toContain(`COMMENT ON TYPE "curriculum"."EquivalenceRelation"`);
    for (const phrase of [
      "IS <relation>",
      "never automatic mastery transfer",
      "partial evidence",
    ]) {
      expect(raw, phrase).toContain(phrase);
    }
  });

  it("has no TRUNCATE trigger", () => expect(sql).not.toMatch(/BEFORE TRUNCATE/i));
});

describe("CRA5E.2 activation guard and database roles", () => {
  it("activation is refused unless approved with a date, or grandfathered", () => {
    const sql = code(read("proposed-activation-guard.sql"));
    expect(sql).toContain("cannot be activated: it is not approved");
    expect(sql).toContain("'legacy-2026-atp-db'");
    expect(sql).not.toMatch(/^\s*(UPDATE|DELETE|TRUNCATE)\b/im);
  });

  it("schema rollback refuses while the activation guard exists", () => {
    expect(read("rollback-schema.sql")).toContain("Run rollback-activation-guard.sql first");
  });

  it("the everyday app role cannot write versions, scopes, skills or links", () => {
    const sql = code(read("proposed-roles.sql"));
    expect(sql).toContain("NOLOGIN");
    expect(sql).not.toMatch(/PASSWORD/i);
    for (const line of sql.split("\n").filter((l) => l.startsWith("CREATE ROLE"))) {
      expect(line).toContain("NOSUPERUSER");
      expect(line).toContain("NOBYPASSRLS");
    }
    const appGrants = sql
      .split("\n")
      .filter((l) => /GRANT .* TO learners_app/.test(l) || /learners_app;$/.test(l));
    for (const line of appGrants) {
      expect(line).not.toMatch(/curriculum_versions|objective_numeric_scopes|learning_skill/);
    }
    expect(sql).toMatch(/GRANT UPDATE \("status", "reviewedById", "reviewedAt", "updatedAt"\)/);
  });

  it("the reviewer role gets no DELETE or TRUNCATE", () => {
    const sql = code(read("proposed-roles.sql"));
    for (const line of sql.split("\n").filter((l) => l.includes("learners_reviewer"))) {
      expect(line).not.toMatch(/\b(DELETE|TRUNCATE|ALL PRIVILEGES)\b/);
    }
  });
});
