import { describe, expect, it } from "vitest";
import { CURRICULUM_VERSION_REGISTRY } from "./version-registry-data";
import { canonicalJson, frozenPart, versionRecordHash } from "./version-record-hash";

/**
 * The value the operator passes to proposed-backfill.sql as legacy_hash (CRA5E.2). Recomputed
 * independently with Python's json.dumps(sort_keys=True, separators=(",", ":")) on 16 Dec 2026.
 * It can change only if a frozen field of the legacy record changes, which the registry's own
 * baseline test already forbids.
 */
const LEGACY_HASH = "61442939b2912aa63ba6c1aeb079891b8c1f8e36cd13242edb7f173e97f00c68";

const legacy = CURRICULUM_VERSION_REGISTRY.find((r) => r.id === "legacy-2026-atp-db")!;

describe("canonical JSON", () => {
  it("sorts keys at every level and keeps array order", () => {
    expect(canonicalJson({ b: 1, a: { d: [3, 1], c: "x" } })).toBe(
      '{"a":{"c":"x","d":[3,1]},"b":1}',
    );
  });
  it("does not depend on the order keys were written in", () => {
    expect(canonicalJson({ x: 1, y: [true, null] })).toBe(canonicalJson({ y: [true, null], x: 1 }));
  });
  it("refuses values JSON cannot represent exactly", () => {
    expect(() => canonicalJson(Number.NaN)).toThrow();
    expect(() => canonicalJson(() => 1)).toThrow();
  });
});

describe("version record hash", () => {
  it("is 64 lowercase hex characters (the database CHECK)", () => {
    for (const r of CURRICULUM_VERSION_REGISTRY)
      expect(versionRecordHash(r)).toMatch(/^[a-f0-9]{64}$/);
  });
  it("is deterministic", () => expect(versionRecordHash(legacy)).toBe(versionRecordHash(legacy)));
  it("matches the pinned legacy value", () => expect(versionRecordHash(legacy)).toBe(LEGACY_HASH));
  it("changes when a frozen field changes", () => {
    expect(versionRecordHash({ ...legacy, academicYear: 2027 })).not.toBe(LEGACY_HASH);
    expect(versionRecordHash({ ...legacy, grades: [1, 2, 3] })).not.toBe(LEGACY_HASH);
  });
  it("does not change when mutable notes change (status, gates)", () => {
    expect(versionRecordHash({ ...legacy, status: "in_review" })).toBe(LEGACY_HASH);
    expect(versionRecordHash({ ...legacy, gates: { ...legacy.gates, contentAudited: true } })).toBe(
      LEGACY_HASH,
    );
  });
  it("covers exactly the frozen fields", () =>
    expect(Object.keys(frozenPart(legacy)).sort()).toEqual(
      ["academicYear", "grades", "id", "sources", "subjects"].sort(),
    ));
  it("every registry record has a different hash", () => {
    const hashes = CURRICULUM_VERSION_REGISTRY.map(versionRecordHash);
    expect(new Set(hashes).size).toBe(hashes.length);
  });
});
