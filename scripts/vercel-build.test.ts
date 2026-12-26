import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Founder, 12 December 2026: a failed content import must never wipe or reset a database.
describe("the Vercel build script", () => {
  const source = readFileSync("scripts/vercel-build.ts", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

  it("never resets, wipes or force-pushes a database", () => {
    expect(source).not.toMatch(/migrate\s+reset/);
    expect(source).not.toMatch(/force-reset|--accept-data-loss/);
    expect(source).not.toMatch(/drop\s+(schema|table|database)/i);
  });

  it("stops the build when the seed fails (execSync throws)", () => {
    expect(source).toMatch(/run\("tsx scripts\/db\/seed\.ts"\)/);
    expect(source).toMatch(/execSync\(cmd, \{ stdio: "inherit" \}\)/);
  });

  it("changes the database only when the branch is allowed to", () => {
    expect(source).toMatch(/databaseWritesAllowed\(process\.env\)/);
    const guard = source.indexOf("!writes.allowed");
    expect(guard).toBeGreaterThan(-1);
    expect(source.indexOf('run("prisma migrate deploy")')).toBeGreaterThan(guard);
  });

  it("changes the database only after the approval gate passed", () => {
    const gate = source.indexOf("approvalDecision(readApproval(), mode, version)");
    const stop = source.indexOf("if (!gate.approved)");
    expect(gate).toBeGreaterThan(-1);
    expect(stop).toBeGreaterThan(gate);
    expect(source.slice(stop, stop + 300)).toMatch(/process\.exit\(1\)/);
    expect(source.indexOf('run("prisma migrate deploy")')).toBeGreaterThan(stop);
    expect(source.indexOf('run("tsx scripts/db/seed.ts")')).toBeGreaterThan(stop);
  });
});
