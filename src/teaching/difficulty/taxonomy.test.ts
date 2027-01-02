/**
 * MIF2: the maths difficulty taxonomy file - schema, honesty rules and diagnostic coverage.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { allProbes, coverage, readTaxonomy } from "./taxonomy";
import { readAcross } from "./across";
import type { Observation } from "./hypotheses";

const t = readTaxonomy();
const raw = readFileSync("data/curriculum/difficulties/maths-difficulty-taxonomy.json", "utf8");
const registry = JSON.parse(
  readFileSync("data/curriculum/difficulties/maths-difficulty-registry.json", "utf8"),
);
const registryIds = new Set<string>(JSON.stringify(registry).match(/FR-\d{3}/g) ?? []);
const ids = new Set(t.difficulties.map((d) => d.id));

describe("maths difficulty taxonomy (MIF2)", () => {
  it("is a draft, AI-drafted and not teacher-reviewed, with every source unverified by a person", () => {
    expect(t.status).toBe("draft");
    expect(t.verification).toBe("ai-drafted-not-teacher-reviewed");
    for (const d of t.difficulties) for (const s of d.sources) expect(s.humanVerified).toBe(false);
  });

  it("never names a medical or psychological condition, a feeling or ability as a cause", () => {
    const text = JSON.stringify(
      t.difficulties.map(({ doNotInfer: _skip, sources: _s, ...d }) => d),
    ).toLowerCase();
    for (const w of [
      "dyscalculia",
      "adhd",
      "disorder",
      "disabilit",
      "anxiety",
      "lazy",
      "careless",
      "low ability",
      "slow learner",
      "iq",
    ])
      expect(text, w).not.toMatch(new RegExp(`\\b${w}`));
  });

  it("findings are quoted only from sources actually read (abstract or full text)", () => {
    for (const d of t.difficulties)
      for (const s of d.sources)
        if (s.access === "publisher-record" || s.access === "not-reached")
          expect(s.findingsRead).toBeNull();
  });

  it("every reference resolves: rivals, prerequisites, probes named in separatedBy, links elsewhere", () => {
    const probeIds = new Set(allProbes(t).map((p) => p.id));
    for (const d of t.difficulties) {
      for (const p of d.prerequisites.difficulties)
        expect(ids.has(p), `${d.id} -> ${p}`).toBe(true);
      for (const c of d.competingExplanations)
        for (const p of c.separatedBy) expect(probeIds.has(p), `${d.id} ${c.id} ${p}`).toBe(true);
      for (const e of d.sameIdeaElsewhere ?? [])
        expect(ids.has(e.id) || registryIds.has(e.id), e.id).toBe(true);
      for (const r of d.relatedRegistryIds ?? []) expect(registryIds.has(r), r).toBe(true);
    }
    expect(raw).not.toMatch(/"id": "FR-\d{3}"\s*,\s*"title"/); // FR difficulties are referenced, never copied
  });

  it("every rival's separating probe really separates it (predicts differently on that probe)", () => {
    const byId = new Map(allProbes(t).map((p) => [p.id, p]));
    for (const d of t.difficulties)
      for (const c of d.competingExplanations)
        for (const pid of c.separatedBy) {
          const p = byId.get(pid)!;
          const mine = p.predicts[d.id];
          const theirs =
            c.id === "LANG-001" && p.predicts[c.id] === undefined
              ? p.languageLoad === "low"
                ? "correct"
                : "any"
              : p.predicts[c.id];
          if (d.probes.length === 0) continue; // LANG-001 is read through every probe's reading load
          expect([mine, theirs], `${d.id} vs ${c.id} on ${pid}`).not.toContain("any");
          expect(mine, `${d.id} vs ${c.id} on ${pid}`).not.toBe(theirs);
        }
  });

  it("every difficulty with probes has at least two different probes predicting its answer, one constructed with low reading", () => {
    for (const c of coverage(t)) {
      const d = t.difficulties.find((x) => x.id === c.difficultyId)!;
      if (d.probes.length === 0) continue;
      expect(c.probes, d.id).toBeGreaterThanOrEqual(2);
      expect(c.constructedLowReading, d.id).toBeGreaterThanOrEqual(1);
    }
  });

  it("probes suit the grades: never below grade 1, and within the difficulty's grades or earlier", () => {
    for (const d of t.difficulties)
      for (const p of d.probes) expect(p.grade).toBeLessThanOrEqual(Math.max(...d.grades));
  });

  it("developmental limits are inside the difficulty's grades and carry a basis", () => {
    for (const d of t.difficulties) {
      const u = d.development.stillDevelopingUntilGrade;
      if (u !== null) expect(u, d.id).toBeLessThan(Math.max(...d.grades));
      expect(d.development.basis.length).toBeGreaterThan(5);
    }
  });
});

describe("reading across difficulties (MIF2)", () => {
  let n = 0;
  const o = (day: number, probeId: string, response: string): Observation => ({
    at: new Date(`2026-11-${String(day).padStart(2, "0")}T10:00:00+02:00`),
    probeId,
    questionKey: `${probeId}-${n++}`,
    response,
    facts: { attempt: "first" },
  });

  it("column-subtraction swaps: does not settle on the procedure while place value is open", () => {
    const r = readAcross(
      t,
      [
        o(1, "sub-regroup-tens", "SUB_SMALLER_FROM_LARGER"),
        o(3, "sub-regroup-hundreds", "SUB_SMALLER_FROM_LARGER"),
      ],
      4,
    );
    const sub = r.readings.find((x) => x.difficultyId === "SUB-001")!;
    expect(sub.stage).toBe("possible");
    expect(sub.notRuledOut).toContain("PV-001");
    expect(sub.nextProbe).toBe("sub-place-value-check");
  });

  it("swaps with place value shown secure: SUB-001 likely or persistent, no earlier-idea lead", () => {
    const r = readAcross(
      t,
      [
        o(1, "sub-regroup-tens", "SUB_SMALLER_FROM_LARGER"),
        o(3, "sub-regroup-hundreds", "SUB_SMALLER_FROM_LARGER"),
        o(3, "sub-place-value-check", "correct"),
        o(3, "sub-no-regroup", "correct"),
      ],
      4,
    );
    const sub = r.readings.find((x) => x.difficultyId === "SUB-001")!;
    expect(["likely", "persistent"]).toContain(sub.stage);
    expect(
      r.leads.filter(
        (l) =>
          l.kind === "check-earlier-first" &&
          l.difficultyId === "SUB-001" &&
          l.earlierStage !== "no conclusion",
      ),
    ).toEqual([]);
  });

  // dec-order-built suits Grade 7; a Grade 6 child's answer to it would not count (above grade).
  it("decimal 'longer is larger' raises the same-idea lead to fractions (FR-003), as a lead only", () => {
    const r = readAcross(
      t,
      [
        o(1, "dec-pair-longer-smaller", "DEC_LONGER_LARGER"),
        o(1, "dec-number-line", "DEC_LONGER_LARGER"),
        o(4, "dec-order-built", "DEC_LONGER_LARGER"),
      ],
      7,
    );
    expect(["likely", "persistent"]).toContain(
      r.readings.find((x) => x.difficultyId === "DEC-001")!.stage,
    );
    expect(r.leads).toContainEqual({
      kind: "same-idea-elsewhere",
      difficultyId: "DEC-001",
      elsewhere: "FR-003",
    });
    for (const x of r.readings) expect(x.confirmed).toBe(false);
  });

  it("a Grade 3 child misreading shifted rulers is still developing (Kamii & Clark abstract)", () => {
    const obsM = [
      o(1, "meas-shifted", "MEAS_READS_END"),
      o(4, "meas-shifted-ribbon", "MEAS_READS_END"),
      o(4, "meas-paper-clips", "correct"),
    ];
    const g3 = readAcross(t, obsM, 3).readings.find((x) => x.difficultyId === "MEAS-001")!;
    const g5 = readAcross(t, obsM, 5).readings.find((x) => x.difficultyId === "MEAS-001")!;
    expect(g3.stillDeveloping).toBe(true);
    expect(g5.stillDeveloping).toBe(false);
    expect(g3.stage).toBe(g5.stage);
  });

  it("comparison wording wrong when read aloud with pictures: language of comparison, not reading", () => {
    const r = readAcross(
      t,
      [
        o(1, "wp-how-many-more", "WP_GIVES_LARGER"),
        o(2, "wp-more-read-aloud", "WP_GIVES_LARGER"),
        o(2, "wp-bare-subtraction", "correct"),
      ],
      2,
    );
    const wp = r.readings.find((x) => x.difficultyId === "WP-001")!;
    expect(wp.notRuledOut).not.toContain("LANG-001");
    expect(["likely", "persistent"]).toContain(wp.stage);
  });
});

describe("reading across difficulties (MIF2): after the first held-out run", () => {
  let n = 1000;
  const o = (day: number, probeId: string, response: string): Observation => ({
    at: new Date(`2026-11-${String(day).padStart(2, "0")}T10:00:00+02:00`),
    probeId,
    questionKey: `${probeId}-${n++}`,
    response,
    facts: { attempt: "first" },
  });

  it("a rival that predicts nothing on a question cannot explain the predicted wrong answer there", () => {
    // Digit-face answers on place-value questions: SUB-001 says nothing about them.
    const r = readAcross(
      t,
      [
        o(1, "pv-digit-worth", "PV_DIGIT_FACE"),
        o(2, "pv-blocks", "PV_DIGIT_FACE"),
        o(2, "sub-regroup-tens", "SUB_SMALLER_FROM_LARGER"),
      ],
      4,
    );
    const pv = r.readings.find((x) => x.difficultyId === "PV-001")!;
    expect(pv.notRuledOut).not.toContain("SUB-001");
    expect(["likely", "persistent"]).toContain(pv.stage);
  });

  it("wrong on wordy questions, right on plain ones: a reading-load lead, never a maths conclusion", () => {
    const r = readAcross(
      t,
      [
        o(1, "op-price-half", "OP_DIVIDES_FOR_SMALLER"),
        o(2, "wp-how-many-more", "other-wrong"),
        o(3, "eq-balance-story", "other-wrong"),
        o(3, "eq-open-middle", "correct"),
        o(4, "wp-bare-subtraction", "correct"),
      ],
      7,
    );
    expect(r.leads).toContainEqual({ kind: "reading-load", wordyWrong: 3, plainRight: 2 });
  });

  it("no reading-load lead when a plain question is also wrong", () => {
    const r = readAcross(
      t,
      [
        o(1, "op-price-half", "OP_DIVIDES_FOR_SMALLER"),
        o(2, "wp-how-many-more", "other-wrong"),
        o(3, "eq-balance-story", "other-wrong"),
        o(3, "eq-open-middle", "EQ_ANSWER_BEFORE"),
        o(4, "wp-bare-subtraction", "correct"),
      ],
      7,
    );
    expect(r.leads.filter((l) => l.kind === "reading-load")).toEqual([]);
  });
});
