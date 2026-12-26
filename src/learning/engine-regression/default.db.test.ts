/**
 * The engine regression standard for the DEFAULT engine (docs/standards/engine-regression-
 * standard.md). It runs in the db project, so it gates `npm run ci`: the default engine must
 * always keep every approved behaviour. The other versions run in default-excluded files of the
 * `engine-regression` project until they pass and the founder approves one as the default.
 */
import { describe, expect, it } from "vitest";
import { parseConfig } from "@/lib/config";
import { DEFAULT_ENGINE, engineStandardSuite, versionOf } from "./standard";

describe("the default engine", () => {
  it(`is ${DEFAULT_ENGINE} in development, preview and production (FD-0069)`, () => {
    const base = {
      DATABASE_URL: "postgresql://u:p@localhost:5432/db",
      APP_URL: "https://learners.example",
      AUTH_SECRET: "a-real-random-secret-that-is-definitely-long-enough-123",
    };
    for (const APP_ENV of ["development", "preview", "production"])
      expect(versionOf(parseConfig({ ...base, APP_ENV }))).toBe(DEFAULT_ENGINE);
  });
});

// Every check, in every scenario (three selection seeds, both tie orders). A known v4.3 defect (a
// mandatory #51 release blocker) runs here, in the scenarios where it fails, for every child
// except the ones it fails for; it runs unchanged, for every child, in
// default-known-defects.engine-regression.test.ts (founder, Option A, 23 December 2026; open
// question 316, 24 December 2026). Plus the gate-only v4.3 baseline checks (round 4, F3).
engineStandardSuite(DEFAULT_ENGINE, { knownDefects: "gate", baseline: true });
