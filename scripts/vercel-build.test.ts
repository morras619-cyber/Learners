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
});
