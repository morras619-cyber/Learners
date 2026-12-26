/**
 * Shared preview protection (founder decision, 13 December 2026: option A, Vercel's
 * "protection bypass for automation" key). The key belongs only to Vercel and to the tester's
 * phone (typed in at run time, kept in the phone's secure storage). It must never be in GitHub,
 * in logs or in the app bundle, and the server never needs it: Vercel checks it before a request
 * reaches the app, and the app's own child sign-in and family checks still apply after.
 */
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const tracked = execSync("git ls-files", { encoding: "utf8" })
  .split("\n")
  .filter((f) => f && !/\.(png|jpe?g|webp|gif|ico|woff2?|ttf|pdf|lock)$/.test(f));
const read = (f: string) => {
  try {
    return readFileSync(f, "utf8");
  } catch {
    return ""; // deleted in the working tree
  }
};

describe("the preview bypass key stays out of the code", () => {
  it("server code and build scripts never read Vercel's bypass secret", () => {
    for (const f of tracked.filter(
      (f) => /^(src|scripts)\//.test(f) && f !== "scripts/preview-secret.test.ts",
    ))
      expect(read(f), f).not.toMatch(/VERCEL_AUTOMATION_BYPASS_SECRET|x-vercel-protection-bypass/i);
  });

  it("no committed file gives the bypass header or a bypass variable a value", () => {
    const assigned =
      /(x-vercel-protection-bypass|VERCEL_AUTOMATION_BYPASS_SECRET|PROTECTION_BYPASS)["']?\s*[:=]\s*["'`]?[A-Za-z0-9]{16,}/i;
    for (const f of tracked) expect(read(f), f).not.toMatch(assigned);
  });

  it("the key is never a public (bundled) Expo variable", () => {
    for (const f of tracked)
      expect(read(f), f).not.toMatch(/EXPO_PUBLIC_[A-Z_]*(BYPASS|PROTECTION)/);
  });

  it("environment files with real values are never committed", () => {
    expect(tracked.filter((f) => /(^|\/)\.env/.test(f) && !f.endsWith(".env.example"))).toEqual([]);
  });
});
