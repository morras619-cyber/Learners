import { describe, expect, it } from "vitest";
import { buildDatabaseMode, expectedMigrations, readinessDecision } from "./database-readiness";

const A = "0".repeat(64);
const B = "1".repeat(64);
const done = (name: string) => ({ name, finished: true, rolledBack: false });

describe("who changes the database (A2 preparation)", () => {
  it("keeps today's behaviour when the setting is absent or 'build'", () => {
    expect(buildDatabaseMode({})).toEqual({ mode: "build", problem: null });
    expect(buildDatabaseMode({ BUILD_DATABASE_CHANGES: "build" }).mode).toBe("build");
    expect(buildDatabaseMode({ BUILD_DATABASE_CHANGES: " Workflow " }).mode).toBe("workflow");
  });

  it("never falls back to the build changing the database on a typo", () => {
    const r = buildDatabaseMode({ BUILD_DATABASE_CHANGES: "workflw" });
    expect(r.mode).toBe("workflow");
    expect(r.problem).toContain("workflw");
  });
});

describe("is the database ready for this commit", () => {
  const expected = ["m1", "m2", "m3"];

  it("is ready when every migration is applied and the content matches", () => {
    const r = readinessDecision({
      expected,
      applied: expected.map(done),
      storedContent: A,
      expectedContent: A,
    });
    expect(r).toEqual({ ready: true, problems: [] });
  });

  it("stops when a migration is missing (new code on an old database)", () => {
    const r = readinessDecision({
      expected,
      applied: [done("m1"), done("m2")],
      storedContent: A,
      expectedContent: A,
    });
    expect(r.ready).toBe(false);
    expect(r.problems.join()).toContain("1 migration(s) not applied yet (first: m3");
  });

  it("stops when the database is ahead of this code", () => {
    const r = readinessDecision({
      expected: ["m1"],
      applied: [done("m1"), done("m2")],
      storedContent: A,
      expectedContent: A,
    });
    expect(r.problems.join()).toContain("this code is older than the database");
  });

  it("does not count unfinished or rolled-back migrations as applied", () => {
    const r = readinessDecision({
      expected,
      applied: [
        done("m1"),
        { name: "m2", finished: false, rolledBack: false },
        { name: "m3", finished: true, rolledBack: true },
      ],
      storedContent: A,
      expectedContent: A,
    });
    expect(r.problems.join()).toContain("did not finish: m2");
    expect(r.problems.join()).toContain("2 migration(s) not applied yet");
  });

  it("stops when the content was not imported for this commit", () => {
    for (const stored of [B, null]) {
      const r = readinessDecision({
        expected,
        applied: expected.map(done),
        storedContent: stored,
        expectedContent: A,
      });
      expect(r.ready).toBe(false);
      expect(r.problems.join()).toContain("content version");
    }
  });

  it("lists the repository's migrations in order", () => {
    const list = expectedMigrations();
    expect(list.length).toBeGreaterThanOrEqual(35);
    expect([...list].sort()).toEqual(list);
    expect(list).toContain("20270601090100_curriculum_activation_guard");
  });
});
