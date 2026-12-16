import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CURRICULUM_VERSION_REGISTRY, REFERENCE_SOURCES } from "./version-registry-data";
import {
  GATE_NAMES,
  QA_AREAS,
  qaEvidenceGaps,
  activationBlockers,
  activeVersionFor,
  changedFrozenFields,
  firstLearnerDay,
  frozenPart,
  isBeforeFirstSchoolDay,
  isGrandfathered,
  isUsable,
  parentLabel,
  planRollback,
  resolveForLearner,
  validateRegistry,
  type CurriculumVersionRecord,
  type FrozenPart,
} from "./version-registry";

const ROOT = process.cwd();
const REGISTRY = CURRICULUM_VERSION_REGISTRY;
const LEGACY_ID = "legacy-2026-atp-db";
const BASELINE_PATH = join(ROOT, "src/curriculum/version-registry.baseline.json");

const NOTHING_PASSED = {
  sourcesVerified: false,
  contentAudited: false,
  educationalQualityAssured: false,
  founderApproved: false,
};
const ALL_PASSED = {
  sourcesVerified: true,
  contentAudited: true,
  educationalQualityAssured: true,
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
    qualityEvidence: completeQa(),
    educatorFeedback: [],
    ...overrides,
  };
}

/** Every quality area complete, with evidence and no open issues. For rule tests only. */
function completeQa(): CurriculumVersionRecord["qualityEvidence"] {
  const out = {} as CurriculumVersionRecord["qualityEvidence"];
  for (const area of QA_AREAS) {
    out[area] = { status: "complete", evidence: [`evidence for ${area}`], openIssues: [] };
  }
  return out;
}

/** The same record, but with its gates and status left as they are in the registry. */
function draftButActive(overrides: Partial<CurriculumVersionRecord> = {}): CurriculumVersionRecord {
  return fullyApproved({ status: "draft", gates: { ...NOTHING_PASSED }, ...overrides });
}

const legacy = () => REGISTRY.find((r) => r.id === LEGACY_ID)!;

describe("registry data", () => {
  it("is valid against the schema and the structural rules", () => {
    expect(validateRegistry(REGISTRY)).toEqual([]);
  });

  it("has the frozen set of record ids (no silent renames or removals)", () => {
    expect(REGISTRY.map((r) => r.id)).toEqual([
      LEGACY_ID,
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
    const l = legacy();
    expect(l.dbName).toBe("2026 ATP");
    expect(l.isActive).toBe(true);
    expect(isGrandfathered(l)).toBe(true);
    expect(parentLabel(l)).toBeNull();
  });

  it("sets no 2027 record active, approved or gated beyond source verification", () => {
    for (const r of REGISTRY.filter((x) => x.academicYear === 2027)) {
      expect(r.isActive).toBe(false);
      expect(r.status).toBe("draft");
      expect(r.gates.contentAudited).toBe(false);
      expect(r.gates.educationalQualityAssured).toBe(false);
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

  it("does not claim quality assurance for any record (no backfill from the policy decision)", () => {
    for (const r of REGISTRY) {
      expect(r.gates.educationalQualityAssured, r.id).toBe(false);
      expect(qaEvidenceGaps(r).length, r.id).toBeGreaterThan(0);
    }
  });

  it("classifies the Grade 4 Maths topic map as internal, never as an official ATP", () => {
    const provisional = REGISTRY.find((r) => r.id === "caps-2027-g4-maths-provisional")!;
    const topicMap = provisional.sources.find((s) => s.path.endsWith(".xlsx"))!;
    expect(topicMap.role).toBe("internal_topic_map");
    expect(provisional.sources.some((s) => s.role === "official_atp")).toBe(false);
    expect(activationBlockers(provisional).join(" ")).toMatch(/no official curriculum document/);
  });
});

describe("which version learners see", () => {
  it("gives the legacy 2026 version to 2026 grade 4 Social Sciences, and nothing for 2030", () => {
    expect(activeVersionFor(REGISTRY, { grade: 4, subject: "SSH", academicYear: 2026 })?.id).toBe(
      LEGACY_ID,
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
    expect(
      activeVersionFor(REGISTRY, { grade: 6, subject: "MATH", academicYear: 2027 }),
    ).toBeNull();
  });

  it("refuses a registry with two usable versions for the same grade, subject and year", () => {
    const two = [fullyApproved({ id: "a-2027-x" }), fullyApproved({ id: "b-2027-x" })];
    expect(() => activeVersionFor(two, { grade: 6, subject: "MATH", academicYear: 2027 })).toThrow(
      /More than one active version/,
    );
  });
});

describe("activation safeguards (CRA5B.1): selection enforces every gate", () => {
  const q = { grade: 6, subject: "MATH", academicYear: 2027 };

  it("positive control: a fully approved, active, sourced record is selected", () => {
    expect(activeVersionFor([fullyApproved()], q)?.id).toBe("test-2027-g6-maths");
    expect(isUsable(fullyApproved())).toBe(true);
  });

  it("never selects a new record just because isActive is true", () => {
    expect(activeVersionFor([draftButActive()], q)).toBeNull();
    expect(isUsable(draftButActive())).toBe(false);
  });

  it("never selects an approved record while any single gate is still open", () => {
    for (const gate of GATE_NAMES) {
      const rec = fullyApproved({ gates: { ...ALL_PASSED, [gate]: false } });
      expect(activeVersionFor([rec], q), `gate ${gate}`).toBeNull();
    }
  });

  it("never selects an approved, gated record that has no official source", () => {
    const internalOnly = fullyApproved({
      sources: fullyApproved().sources.map((s) => ({ ...s, role: "internal_topic_map" as const })),
    });
    expect(activeVersionFor([internalOnly], q)).toBeNull();
    expect(activationBlockers(internalOnly).join(" ")).toMatch(/no official curriculum document/);
  });

  it("never selects a record with missing sources, even if everything else passes", () => {
    const missing = fullyApproved({ missingSources: ["a source the founder has not registered"] });
    expect(activeVersionFor([missing], q)).toBeNull();
  });

  it("never selects a retired record, even if it is still marked active", () => {
    expect(activeVersionFor([fullyApproved({ status: "retired" })], q)).toBeNull();
    expect(validateRegistry([fullyApproved({ status: "retired" })]).join(" ")).toMatch(
      /retired version cannot be active/,
    );
  });

  it("does not let a legacyLive flag bypass the gates (schema rejects it, selection ignores it)", () => {
    const bypass = { ...draftButActive(), legacyLive: true } as unknown as CurriculumVersionRecord;
    expect(validateRegistry([bypass]).join(" ")).toMatch(/legacyLive/);
    expect(activeVersionFor([bypass], q)).toBeNull();
    expect(isGrandfathered(bypass)).toBe(false);
  });

  it("does not grandfather a copy of the legacy record under a new id or database name", () => {
    const copy = { ...legacy(), id: "legacy-2026-copy", dbName: "2026 ATP copy" };
    expect(isUsable(copy)).toBe(false);
    expect(activeVersionFor([copy], { grade: 4, subject: "SSH", academicYear: 2026 })).toBeNull();
    expect(validateRegistry([copy]).join(" ")).toMatch(/cannot be activated/);
  });

  it("reserves the legacy id: the same id with another database name is rejected", () => {
    expect(validateRegistry([{ ...legacy(), dbName: "2026 ATP copy" }]).join(" ")).toMatch(
      /reserved for the grandfathered/,
    );
  });

  it("grandfathers only the exact legacy record, not a record of the same year", () => {
    const sameYear = draftButActive({
      id: "other-2026-ss",
      academicYear: 2026,
      grades: [4],
      subjects: ["SSH"],
      dbName: "2026 ATP other",
    });
    expect(
      activeVersionFor([sameYear], { grade: 4, subject: "SSH", academicYear: 2026 }),
    ).toBeNull();
  });

  it("a registry that makes an unusable record active fails validation", () => {
    expect(validateRegistry([draftButActive({ isActive: true })]).join(" ")).toMatch(
      /cannot be activated/,
    );
  });

  it("gives the official label only to a usable version", () => {
    expect(parentLabel(fullyApproved())).toBe("2027 CAPS/KABV");
    expect(parentLabel(draftButActive())).toBeNull();
    expect(parentLabel(fullyApproved({ isActive: false }))).toBeNull();
    expect(parentLabel(fullyApproved({ status: "in_review" }))).toBeNull();
    expect(
      parentLabel(fullyApproved({ gates: { ...ALL_PASSED, educationalQualityAssured: false } })),
    ).toBeNull();
    expect(
      parentLabel(fullyApproved({ gates: { ...ALL_PASSED, founderApproved: false } })),
    ).toBeNull();
  });

  it("never shows a label for the legacy record", () => {
    expect(parentLabel({ ...legacy(), status: "approved", gates: { ...ALL_PASSED } })).toBeNull();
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

  it("rejects a source role that is not one of the known roles", () => {
    const bad = { ...good, sources: [{ ...good.sources[0]!, role: "atp" }] };
    expect(validateRegistry([bad]).join(" ")).toMatch(/role/);
  });

  it("rejects two records with the same database name", () => {
    expect(validateRegistry([legacy(), { ...legacy(), id: "legacy-2026-copy" }]).join(" ")).toMatch(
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

  it("reports a source role change as a frozen change", () => {
    const before = REGISTRY.find((r) => r.id === "caps-2027-g6-maths")!;
    const reclassified = {
      ...before,
      sources: before.sources.map((s, i) =>
        i === 0 ? { ...s, role: "internal_topic_map" as const } : s,
      ),
    };
    expect(changedFrozenFields(before, reclassified)).toEqual(["sources"]);
  });

  it("does not count status, gates or notes as frozen", () => {
    const before = REGISTRY.find((r) => r.id === "caps-2027-g6-maths")!;
    const after: CurriculumVersionRecord = {
      ...before,
      status: "approved",
      isActive: true,
      gates: { ...ALL_PASSED },
      notes: ["new note"],
      missingSources: [],
    };
    expect(changedFrozenFields(before, after)).toEqual([]);
  });

  it("matches every committed baseline entry: no record is changed or removed", () => {
    const baseline = JSON.parse(readFileSync(BASELINE_PATH, "utf8")) as FrozenPart[];
    expect(baseline.length).toBeGreaterThan(0);
    for (const entry of baseline) {
      const current = REGISTRY.find((r) => r.id === entry.id);
      expect(current, `baseline record ${entry.id} was removed`).toBeDefined();
      expect(changedFrozenFields(entry, frozenPart(current!)), `${entry.id} changed`).toEqual([]);
    }
  });

  it("has a baseline entry for every record in the registry as it stands at CRA5B.1", () => {
    const baseline = JSON.parse(readFileSync(BASELINE_PATH, "utf8")) as FrozenPart[];
    expect(baseline.map((b) => b.id).sort()).toEqual(REGISTRY.map((r) => r.id).sort());
  });
});

describe("resolving what a learner sees, and rollback", () => {
  const twentySevenActive = (): CurriculumVersionRecord[] => [
    ...REGISTRY,
    fullyApproved({ id: "caps-2027-g6-maths-approved" }),
  ];
  const q27 = { grade: 6, subject: "MATH", academicYear: 2027 };

  it("returns the active version for the same year", () => {
    const out = resolveForLearner(twentySevenActive(), { ...q27, day: "2027-02-01" });
    expect(out).toMatchObject({
      outcome: "active",
      version: { id: "caps-2027-g6-maths-approved" },
    });
  });

  it("offers revision only before the first school day when no 2027 version is usable", () => {
    expect(resolveForLearner(REGISTRY, { ...q27, day: "2027-01-05" })).toEqual({
      outcome: "revision_only",
      reason: "before_first_school_day",
    });
  });

  it("says nothing is available once school has started and no 2027 version is usable", () => {
    expect(resolveForLearner(REGISTRY, { ...q27, day: "2027-02-01" })).toEqual({
      outcome: "not_available",
      reason: "no_usable_version",
    });
  });

  it("rollback switches the version off and nothing else changes", () => {
    const before = twentySevenActive();
    const after = planRollback(before, "caps-2027-g6-maths-approved");
    const rolled = after.find((r) => r.id === "caps-2027-g6-maths-approved")!;
    expect(rolled.isActive).toBe(false);
    expect(
      changedFrozenFields(
        before.find((r) => r.id === rolled.id)!,
        rolled,
      ),
    ).toEqual([]);
    expect(after.filter((r) => r.isActive).map((r) => r.id)).toEqual(
      before.filter((r) => r.isActive && r.id !== rolled.id).map((r) => r.id),
    );
    expect(before.find((r) => r.id === "caps-2027-g6-maths-approved")!.isActive).toBe(true);
  });

  it("after rollback, 2027 is never replaced by the 2026 version", () => {
    const after = planRollback(twentySevenActive(), "caps-2027-g6-maths-approved");
    const out = resolveForLearner(after, {
      grade: 4,
      subject: "SSH",
      academicYear: 2027,
      day: "2027-02-01",
    });
    expect(out.outcome).toBe("not_available");
    const sixth = resolveForLearner(after, { ...q27, day: "2027-02-01" });
    expect(sixth.outcome).toBe("not_available");
  });

  it("rollback refuses a version that is not active, or that does not exist", () => {
    expect(() => planRollback(REGISTRY, "caps-2027-g6-maths")).toThrow(/not active/);
    expect(() => planRollback(REGISTRY, "no-such-version")).toThrow(/No version/);
  });

  it("rollback keeps the legacy 2026 record's history: its id and name stay the same", () => {
    const after = planRollback(
      [...REGISTRY, fullyApproved({ id: "caps-2027-g6-maths-approved" })],
      "caps-2027-g6-maths-approved",
    );
    expect(after.find((r) => r.id === LEGACY_ID)).toEqual(legacy());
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

  it("does not offer 2027 revision in years with no data", () => {
    expect(
      resolveForLearner(REGISTRY, {
        grade: 4,
        subject: "SSH",
        academicYear: 2030,
        day: "2030-01-05",
      }).outcome,
    ).toBe("not_available");
  });

  it("keeps 2026 usable through the transition", () => {
    expect(
      resolveForLearner(REGISTRY, {
        grade: 4,
        subject: "SSH",
        academicYear: 2026,
        day: "2026-01-05",
      }).outcome,
    ).toBe("active");
  });
});

describe("calendar-only sources do not approve curriculum (CRA5B.1)", () => {
  it("a record whose only official source is the gazette calendar cannot be activated", () => {
    const calendarOnly = fullyApproved({
      sources: fullyApproved().sources.filter((s) => s.role === "official_calendar"),
    });
    expect(calendarOnly.sources.length).toBeGreaterThan(0);
    expect(
      activeVersionFor([calendarOnly], { grade: 6, subject: "MATH", academicYear: 2027 }),
    ).toBeNull();
  });
});

describe("educational quality assurance (policy of 16 December 2026)", () => {
  const q = { grade: 6, subject: "MATH", academicYear: 2027 };

  it("uses the evidence-backed gate, and no educator gate, in the schema", () => {
    expect(GATE_NAMES).toContain("educationalQualityAssured");
    expect(GATE_NAMES).not.toContain("educatorReviewed" as never);
    expect(GATE_NAMES).toContain("founderApproved");
    expect(GATE_NAMES).toContain("sourcesVerified");
    expect(GATE_NAMES).toContain("contentAudited");
  });

  it("names the evidence areas the policy requires", () => {
    expect([...QA_AREAS].sort()).toEqual(
      [
        "ageAppropriateWording",
        "bilingualVerification",
        "contentAudit",
        "learnerUsability",
        "mathematicalAccuracy",
        "simulatedLearnerReasoning",
        "sourceAlignment",
        "technicalValidation",
      ].sort(),
    );
  });

  it("refuses the old educatorReviewed gate key on any record", () => {
    const old = { ...fullyApproved(), gates: { ...ALL_PASSED, educatorReviewed: true } };
    expect(validateRegistry([old]).join(" ")).toMatch(/educatorReviewed|Unrecognized/);
  });

  it("refuses an activation claim that has no quality evidence", () => {
    const claim = fullyApproved({
      qualityEvidence: {
        ...completeQa(),
        mathematicalAccuracy: { status: "not_started", evidence: [], openIssues: [] },
      },
    });
    expect(activeVersionFor([claim], q)).toBeNull();
    expect(validateRegistry([claim]).join(" ")).toMatch(
      /claims quality assurance without complete evidence/,
    );
  });

  it("blocks selection while any single evidence area is not complete", () => {
    for (const area of QA_AREAS) {
      const rec = fullyApproved({
        qualityEvidence: {
          ...completeQa(),
          [area]: { status: "partial", evidence: ["x"], openIssues: [] },
        },
      });
      expect(activeVersionFor([rec], q), `area ${area}`).toBeNull();
    }
  });

  it("blocks a complete area that has no evidence recorded", () => {
    const rec = fullyApproved({
      qualityEvidence: {
        ...completeQa(),
        bilingualVerification: { status: "complete", evidence: [], openIssues: [] },
      },
    });
    expect(activeVersionFor([rec], q)).toBeNull();
    expect(qaEvidenceGaps(rec).join(" ")).toMatch(/bilingualVerification has no evidence/);
  });

  it("blocks any area with an open issue, even when its status says complete", () => {
    const rec = fullyApproved({
      qualityEvidence: {
        ...completeQa(),
        sourceAlignment: { status: "complete", evidence: ["x"], openIssues: ["U-07 unresolved"] },
      },
    });
    expect(activeVersionFor([rec], q)).toBeNull();
    expect(qaEvidenceGaps(rec).join(" ")).toMatch(/sourceAlignment has 1 open issue/);
  });

  it("passes with complete evidence and every other gate, and selects the version", () => {
    expect(activeVersionFor([fullyApproved()], q)?.id).toBe("test-2027-g6-maths");
    expect(validateRegistry([fullyApproved()]).filter((e) => e.includes("quality"))).toEqual([]);
  });

  it("keeps founder approval required even when all quality evidence is complete", () => {
    const rec = fullyApproved({ gates: { ...ALL_PASSED, founderApproved: false } });
    expect(activeVersionFor([rec], q)).toBeNull();
    expect(activationBlockers(rec).join(" ")).toMatch(/gate "founderApproved" not passed/);
  });

  it("keeps the other gates required (sources, content audit) when quality evidence is complete", () => {
    expect(
      activeVersionFor([fullyApproved({ gates: { ...ALL_PASSED, contentAudited: false } })], q),
    ).toBeNull();
    expect(
      activeVersionFor([fullyApproved({ gates: { ...ALL_PASSED, sourcesVerified: false } })], q),
    ).toBeNull();
  });

  it("records optional educator feedback without it counting as a gate", () => {
    const withFeedback = fullyApproved({
      gates: { ...ALL_PASSED, educationalQualityAssured: false },
      educatorFeedback: [
        {
          role: "Grade 6 teacher",
          scope: "Gr 6 Maths percentages wording",
          receivedOn: "2027-02-01",
        },
      ],
    });
    expect(activeVersionFor([withFeedback], q)).toBeNull();
    expect(validateRegistry([withFeedback]).filter((e) => e.includes("quality"))).toEqual([]);
  });

  it("does not require educator feedback: complete evidence with none recorded is enough", () => {
    expect(activeVersionFor([fullyApproved({ educatorFeedback: [] })], q)?.id).toBe(
      "test-2027-g6-maths",
    );
  });

  it("rejects feedback without a valid date or scope", () => {
    const badDate = fullyApproved({
      educatorFeedback: [{ role: "teacher", scope: "x", receivedOn: "yesterday" }],
    });
    expect(validateRegistry([badDate]).join(" ")).toMatch(/receivedOn/);
    const noScope = fullyApproved({
      educatorFeedback: [{ role: "teacher", scope: "", receivedOn: "2027-02-01" }],
    });
    expect(validateRegistry([noScope]).join(" ")).toMatch(/scope/);
  });

  it("rejects an evidence area with an unknown key", () => {
    const bad = {
      ...fullyApproved(),
      qualityEvidence: {
        ...completeQa(),
        extraArea: { status: "complete", evidence: ["x"], openIssues: [] },
      },
    };
    expect(validateRegistry([bad]).join(" ")).toMatch(/Unrecognized/);
  });

  it("gives no record a completed quality gate or complete evidence in the committed registry", () => {
    for (const r of REGISTRY) {
      expect(r.gates.educationalQualityAssured).toBe(false);
      for (const area of QA_AREAS) expect(r.qualityEvidence[area].status).not.toBe("complete");
    }
  });

  it("reassesses U-07 against S19 of 2026: no 2027 record still cites the old open issue", () => {
    for (const r of REGISTRY.filter((x) => x.academicYear === 2027)) {
      expect(r.qualityEvidence.sourceAlignment.openIssues.join(" "), r.id).not.toMatch(/U-07/);
    }
  });

  it("keeps an open line-by-line check against S19 of 2026 on every 2027 record", () => {
    for (const r of REGISTRY.filter((x) => x.academicYear === 2027)) {
      expect(r.qualityEvidence.sourceAlignment.openIssues.join(" "), r.id).toMatch(/S19 of 2026/);
      expect(r.qualityEvidence.sourceAlignment.status, r.id).toBe("partial");
    }
  });

  it("checks every reference source's checksum against the file in the repository", () => {
    for (const s of REFERENCE_SOURCES) {
      const file = join(ROOT, s.path);
      expect(existsSync(file), `missing ${s.path}`).toBe(true);
      const hash = createHash("sha256").update(readFileSync(file)).digest("hex");
      expect(hash, `checksum changed for ${s.path}`).toBe(s.sha256);
    }
  });

  it("gives every record a QA evidence record, with reused audit paths that exist in the repository", () => {
    for (const r of REGISTRY) {
      for (const area of QA_AREAS) {
        for (const ev of r.qualityEvidence[area].evidence) {
          if (ev.startsWith("docs/") || ev.startsWith("src/")) {
            expect(existsSync(join(ROOT, ev)), `${r.id} ${area}: ${ev}`).toBe(true);
          }
        }
      }
    }
  });
});
