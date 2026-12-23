/**
 * Guard for the known v4.3 defects (founder, Option A, 23 December 2026). The CI gate runs every
 * check of the engine regression standard under v4.3 EXCEPT these; this test makes sure the list
 * cannot quietly grow, shrink or lose its #51 release-blocker status, and that the excluded checks
 * still run, unchanged, in the known-defect file. It lives in the db project so CI runs it.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  checkTitles,
  DEFAULT_ENGINE,
  selectedChecks,
  V43_KNOWN_DEFECT_NAMES,
  V43_KNOWN_DEFECTS,
} from "./standard";

const here = path.dirname(new URL(import.meta.url).pathname);
const source = (file: string) => readFileSync(path.join(here, file), "utf8");

describe("the known v4.3 defects (mandatory #51 release blockers)", () => {
  it("are exactly these four checks", () => {
    expect(DEFAULT_ENGINE).toBe("v4.3");
    expect(V43_KNOWN_DEFECTS.map((d) => d.name)).toEqual([
      "no grown-up is called in before the earlier idea is taught, checked, and the original skill reassessed (FD-0067 3a)",
      "the bad-day stop holds: never practice again straight after one with nothing right; one practice a day",
      "no automatic restart of the same unsuccessful cycle after the rest",
      "the parent's heads-up comes before, and separately from, every request for a grown-up",
    ]);
  });

  it("each carries its #51 reference and the words 'mandatory #51 release blocker'", () => {
    for (const d of V43_KNOWN_DEFECTS) {
      expect(d.issue).toBe("#51");
      expect(d.note).toContain("mandatory #51 release blocker");
    }
  });

  it("each is a real check of the standard, and the gate runs every other check", () => {
    const all = checkTitles(DEFAULT_ENGINE);
    for (const name of V43_KNOWN_DEFECT_NAMES) expect(all).toContain(name);
    const gate = selectedChecks(DEFAULT_ENGINE, { except: V43_KNOWN_DEFECT_NAMES });
    const known = selectedChecks(DEFAULT_ENGINE, { only: V43_KNOWN_DEFECT_NAMES });
    expect(known).toEqual(V43_KNOWN_DEFECT_NAMES);
    expect(gate).toHaveLength(all.length - V43_KNOWN_DEFECT_NAMES.length);
    expect([...gate, ...known].sort()).toEqual([...all].sort());
  });

  it("the known-defect file runs every listed check, and the gate excludes only them", () => {
    const knownFile = source("default-known-defects.engine-regression.test.ts");
    expect(knownFile).toContain(
      "engineStandardSuite(DEFAULT_ENGINE, { only: V43_KNOWN_DEFECT_NAMES });",
    );
    const gateFile = source("default.db.test.ts");
    expect(gateFile).toContain(
      "engineStandardSuite(DEFAULT_ENGINE, { except: V43_KNOWN_DEFECT_NAMES });",
    );
    // No other way into the suite in either file (no second call with a different selection).
    expect(knownFile.match(/engineStandardSuite\(/g)).toHaveLength(1);
    expect(gateFile.match(/engineStandardSuite\(/g)).toHaveLength(1);
  });
});
