import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CURRICULUM_VERSION_REGISTRY } from "./version-registry-data";
import {
  activationBlockers,
  activeVersionFor,
  changedFrozenFields,
  firstLearnerDay,
  isBeforeFirstSchoolDay,
  parentLabel,
  revisionOnlyOn,
  validateRegistry,
  type CurriculumVersionRecord,
} from "./version-registry";

const ROOT = process.cwd();
const REGISTRY = CURRICULUM_VERSION_REGISTRY;

const NOTHING_PASSED = {
  sourcesVerified: false,
  contentAudited: false,
  educatorReviewed: false,
  founderApproved: false,
};
const ALL_PASSED = {
  sourcesVerified: true,
  contentAudited: true,
  educatorReviewed: true,
  founderApproved: true,
};

/** A record that would pass every gate: used only to test the rules, never stored. */
function fullyApproved(overrides: Partial<CurriculumVersionRecord> = {}): CurriculumVersionRecord {
  const base = REGISTRY.find((r) => r.id === "caps-2027-g6-maths")!;
  return {
    ...base,
    id: "test-2027-g6-maths",
    status: "approved",
    isActive: true,
    gates: { ...ALL_PASSED },
    missingSources: [],
    ...overrides,
  };
}

describe("registry data", () => {
  it("is valid against the schema and the structural rules", () => {
    expect(validateRegistry(REGISTRY)).toEqual([]);
  });

  it("has the frozen set of record ids (no silent renames or removals)", () => {
    expect(REGISTRY.map((r) => r.id)).toEqual([
      "legacy-2026-atp-db",
      "caps-2027-g4-ss",
      "caps-2027-g5-ss",
      "caps-2027-g6-ss",
      "caps-2027-g7-ss",
      "caps-2027-g6-maths",
      "caps-2027-g7-maths",
      "caps-2027-g4-maths-provisional",
    ]);
  });

  it("records every source with a checksum that matches the file in the repository", () => {
    for (const r of REGISTRY) {
      for (const s of r.sources) {
        const file = join(ROOT, s.path);
        expect(existsSync(file), `${r.id}: missing ${s.path}`).toBe(true);
        const hash = createHash("sha256").update(readFileSync(file)).digest("hex");
        expect(hash, `${r.id}: checksum changed for ${s.path}`).toBe(s.sha256);
      }
    }
  });

  it("keeps the legacy database version live under its existing name, and not renamed", () => {
    const legacy = REGISTRY.find((r) => r.id === "legacy-2026-atp-db")!;
    expect(legacy.dbName).toBe("2026 ATP");
    expect(legacy.isActive).toBe(true);
    expect(legacy.legacyLive).toBe(true);
    expect(parentLabel(legacy)).toBeNull();
  });

  it("sets no 2027 record active, approved or gated beyond source verification", () => {
    for (const r of REGISTRY.filter((x) => x.academicYear === 2027)) {
      expect(r.isActive).toBe(false);
      expect(r.status).toBe("draft");
      expect(r.gates.contentAudited).toBe(false);
      expect(r.gates.educatorReviewed).toBe(false);
      expect(r.gates.founderApproved).toBe(false);
    }
  });

  it("says why no 2027 record can be activated", () => {
    for (const r of REGISTRY.filter((x) => x.academicYear === 2027)) {
      expect(activationBlockers(r).length).toBeGreaterThan(0);
    }
    const g7 = REGISTRY.find((r) => r.id === "caps-2027-g7-ss")!;
    expect(activationBlockers(g7).join(" ")).toMatch(/missing sources/);
  });

  it("does not claim educator approval anywhere", () => {
    for (const r of REGISTRY) expect(r.gates.educatorReviewed).toBe(false);
  });
});

describe("which version learners see", () => {
  it("gives the legacy 2026 version to 2026 grade 4 Social Sciences, and nothing for 2030", () => {
    expect(activeVersionFor(REGISTRY, { grade: 4, subject: "SSH", academicYear: 2026 })?.id).toBe(
      "legacy-2026-atp-db",
    );
    expect(activeVersionFor(REGISTRY, { grade: 4, subject: "SSH", academicYear: 2030 })).toBeNull();
  });

  it("never gives a 2027 draft to learners, so 2027 content is not active", () => {
    for (const grade of [4, 5, 6, 7]) {
      for (const subject of ["SSH", "SSG", "MATH"]) {
        expect(activeVersionFor(REGISTRY, { grade, subject, academicYear: 2027 })).toBeNull();
      }
    }
  });

  it("does not fall back to another year", () => {
    // 2027 has no active version, so 2026 content must not be shown for 2027.
    expect(
      activeVersionFor(REGISTRY, { grade: 6, subject: "MATH", academicYear: 2027 }),
    ).toBeNull();
  });

  it("refuses a registry with two active versions for the same grade, subject and year", () => {
    const two = [fullyApproved({ id: "a-2027-x" }), fullyApproved({ id: "b-2027-x" })];
    expect(() => activeVersionFor(two, { grade: 6, subject: "MATH", academicYear: 2027 })).toThrow(
      /More than one active version/,
    );
  });
});

describe("the parent-facing label", () => {
  it("shows '2027 CAPS/KABV' only for an active, fully approved version", () => {
    expect(parentLabel(fullyApproved())).toBe("2027 CAPS/KABV");
  });

  it("shows no official label while any gate is open or the record is not active", () => {
    expect(parentLabel(fullyApproved({ isActive: false }))).toBeNull();
    expect(parentLabel(fullyApproved({ status: "in_review" }))).toBeNull();
    expect(
      parentLabel(fullyApproved({ gates: { ...ALL_PASSED, educatorReviewed: false } })),
    ).toBeNull();
    expect(
      parentLabel(fullyApproved({ gates: { ...ALL_PASSED, founderApproved: false } })),
    ).toBeNull();
  });

  it("never shows a label for the legacy record", () => {
    const legacy = REGISTRY.find((r) => r.legacyLive)!;
    expect(parentLabel({ ...legacy, status: "approved", gates: { ...ALL_PASSED } })).toBeNull();
  });
});

describe("validation catches bad records", () => {
  const good = REGISTRY.find((r) => r.id === "caps-2027-g6-maths")!;

  it("rejects a duplicate id", () => {
    expect(validateRegistry([good, good]).join(" ")).toMatch(/duplicate id/);
  });

  it("rejects an id that does not carry its academic year", () => {
    expect(validateRegistry([{ ...good, id: "caps-g6-maths" }]).join(" ")).toMatch(/academic year/);
  });

  it("rejects an active record that has not passed its gates", () => {
    expect(validateRegistry([{ ...good, isActive: true }]).join(" ")).toMatch(
      /cannot be activated/,
    );
  });

  it("rejects a checksum that is not a SHA-256", () => {
    const bad = { ...good, sources: [{ ...good.sources[0]!, sha256: "not-a-hash" }] };
    expect(validateRegistry([bad]).join(" ")).toMatch(/sha256/);
  });

  it("rejects a source path outside the repository folders", () => {
    const bad = { ...good, sources: [{ ...good.sources[0]!, path: "../secrets.pdf" }] };
    expect(validateRegistry([bad]).join(" ")).toMatch(/path/);
  });

  it("rejects two records with the same database name", () => {
    const legacy = REGISTRY.find((r) => r.legacyLive)!;
    expect(validateRegistry([legacy, { ...legacy, id: "legacy-2026-copy" }]).join(" ")).toMatch(
      /duplicate database name/,
    );
  });
});

describe("historical records are never overwritten", () => {
  it("reports a change to any frozen field", () => {
    const before = REGISTRY.find((r) => r.id === "caps-2027-g6-maths")!;
    expect(changedFrozenFields(before, { ...before, grades: [6, 7] })).toEqual(["grades"]);
    expect(changedFrozenFields(before, { ...before, subjects: ["SSH"] })).toEqual(["subjects"]);
    expect(changedFrozenFields(before, { ...before, academicYear: 2028 })).toEqual([
      "academicYear",
    ]);
    expect(
      changedFrozenFields(before, {
        ...before,
        sources: [{ ...before.sources[0]!, sha256: "0".repeat(64) }, ...before.sources.slice(1)],
      }),
    ).toEqual(["sources"]);
  });

  it("does not count status, gates or notes as frozen", () => {
    const before = REGISTRY.find((r) => r.id === "caps-2027-g6-maths")!;
    expect(
      changedFrozenFields(before, {
        ...before,
        status: "approved",
        isActive: true,
        gates: { ...ALL_PASSED },
        notes: ["new note"],
        missingSources: [],
      }),
    ).toEqual([]);
  });
});

describe("the 2026–2027 transition and optional revision", () => {
  it("gives the first learner day of each known year", () => {
    expect(firstLearnerDay(2026)).toBe("2026-01-14");
    expect(firstLearnerDay(2027)).toBe("2027-01-13");
    expect(firstLearnerDay(2028)).toBeNull();
  });

  it("treats early January before the first school day as before it, in that year only", () => {
    expect(isBeforeFirstSchoolDay(2027, "2027-01-05")).toBe(true);
    expect(isBeforeFirstSchoolDay(2027, "2027-01-12")).toBe(true); // administrative days
    expect(isBeforeFirstSchoolDay(2027, "2027-01-13")).toBe(false);
    expect(isBeforeFirstSchoolDay(2027, "2026-12-31")).toBe(false); // previous year
    expect(isBeforeFirstSchoolDay(2028, "2027-01-05")).toBe(false);
  });

  it("offers revision-only before the 2027 first school day while 2027 is not active", () => {
    expect(
      revisionOnlyOn(REGISTRY, { grade: 4, subject: "SSH", academicYear: 2027, day: "2027-01-05" }),
    ).toBe(true);
    expect(
      revisionOnlyOn(REGISTRY, { grade: 4, subject: "SSH", academicYear: 2027, day: "2027-02-01" }),
    ).toBe(false);
  });

  it("does not offer 2027 revision in years with no data", () => {
    expect(
      revisionOnlyOn(REGISTRY, { grade: 4, subject: "SSH", academicYear: 2030, day: "2030-01-05" }),
    ).toBe(false);
  });

  it("keeps 2026 usable through the transition", () => {
    expect(
      revisionOnlyOn(REGISTRY, { grade: 4, subject: "SSH", academicYear: 2026, day: "2026-01-05" }),
    ).toBe(false); // the legacy 2026 version is active, so learners keep their normal app
  });
});
