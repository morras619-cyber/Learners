/**
 * A-B51-2, slice 1 (issue #51): the CI gate and its guard.
 *
 * The gate runs every slice check under the default engine (v4.3), both tie orders, drafts off,
 * founder approval applied. A known defect (SLICE_KNOWN_DEFECTS) runs here for every child
 * except the ones it fails for; it runs unchanged, for every child, in
 * b51-slice1.engine-regression.test.ts, where it is expected to fail until A-B51-3 fixes it.
 *
 * The guard makes sure the lists of known defects cannot quietly grow, shrink or lose their #51
 * reference, and that the known-defect files still run them unchanged. Simulated children only.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  B51_ROUTE_KNOWN_DEFECTS,
  SLICE_CHECK_TITLES,
  GATE_EXAMINED_TODAY,
  GATE_OBSERVES_NOTHING_TODAY,
  SLICE_MEASURED,
  PINNED_SEED,
  SLICE_KNOWN_DEFECTS,
  SLICE_SCENARIOS,
  SLICE_SEED,
  sliceSuite,
  engineRecordsOf,
  STORE_ONLY_TYPES,
} from "./b51-slice1";
import {
  B51_LINES,
  checkTitles,
  D3_SUPERSEDED,
  DEFAULT_ENGINE,
  ENGINE_VERSIONS,
  isB51Line,
  ORDERS,
  PERSONAS,
  SEEDS,
} from "./standard";

for (const order of ORDERS) sliceSuite(DEFAULT_ENGINE, order, { knownDefects: "gate" });

const here = path.dirname(new URL(import.meta.url).pathname);
const root = path.resolve(here, "../../..");
const source = (file: string) => readFileSync(path.join(here, file), "utf8");

describe("D3: the two rows replaced in the #51 lines only (founder approval, 25 December 2026)", () => {
  it("v4.3, v4.4 and v4.5 keep both rows; the #51 lines drop exactly those two", () => {
    expect(D3_SUPERSEDED).toHaveLength(2);
    expect(B51_LINES).toEqual(["v4.3-b51", "v4.3-b51-joined"]);
    const all = checkTitles("v4.3").slice(1);
    for (const { version } of ENGINE_VERSIONS)
      expect(checkTitles(version).slice(1), version).toEqual(
        isB51Line(version) ? all.filter((t) => !D3_SUPERSEDED.includes(t)) : all,
      );
    for (const t of D3_SUPERSEDED) expect(all).toContain(t);
  });

  it("the replacements run wherever the slice suite runs for a #51 line, which it does", () => {
    const read = (f: string) => readFileSync(path.join(import.meta.dirname, f), "utf8");
    expect(read("b51-slice1.ts")).toMatch(
      /if \(isB51Line\(version\)\) \{\s+for \(const c of B51_CHECKS\)\s+it\(c\.title/,
    );
    expect(read("b51-slice1.engine-regression.test.ts")).toMatch(
      /for \(const e of ENGINE_VERSIONS\)\s+if \(e\.version !== DEFAULT_ENGINE\) for \(const order of ORDERS\) sliceSuite\(e\.version, order\);/,
    );
  });
});

describe("A-B51-2 guard: the slice's checks and known defects", () => {
  it("the slice has exactly these checks, pinned for seed 20270301, every version and tie order", () => {
    // The lists are pinned for the standard's first seed; B51_SEED may pick another of its
    // seeds for a reported (unpinned) run.
    expect(PINNED_SEED).toBe(SEEDS[0]);
    expect(SEEDS).toContain(SLICE_SEED);
    expect([...SLICE_SCENARIOS]).toEqual([
      "v4.3 asc",
      "v4.3 desc",
      "v4.4 asc",
      "v4.4 desc",
      "v4.5 asc",
      "v4.5 desc",
      "v4.3-b51 asc",
      "v4.3-b51 desc",
      "v4.3-b51-joined asc",
      "v4.3-b51-joined desc",
    ]);
    expect(SLICE_CHECK_TITLES).toEqual([
      "D1/G6: a failed intervention is never delivered again for the same child and target while the difficulty is open, whatever the journey id",
      "D3: no journey that was open when a grown-up was asked for resumes teaching on that skill (a due memory check stays available)",
      "D3: extra practice never replays an intervention (no lesson or scene in it)",
      "one-day witness: no request for a grown-up on the first day a difficulty on the skill was observed",
      "B8/Q11: no request for a grown-up straight after a sitting whose answers on the main skill were all right",
      "G8 (measured, not a defect until inspected): the children with exposure-only completed sittings match the pinned measure",
      "D5/AC9: the parent page never says 'Nothing for you to do now' for a journey whose heads-up it shows",
      "parent words: the learning page never uses a banned word (standards section 5)",
      "D5/OQ327: the parent page never shows the unconditional 'Nothing for you to do now' default (no review outcome justifies it today)",
    ]);
  });

  it("the known defects are exactly these, each failing only where and for whom it was found", () => {
    expect(
      SLICE_KNOWN_DEFECTS.map((d) => ({
        title: d.title,
        fails: d.fails,
        notObservable: d.notObservable ?? [],
      })),
    ).toEqual(PINNED_SLICE_DEFECTS);
    // Every listed defect is confirmed against an approved decision; G8 is a measure, not a
    // defect (OQ329, FD-0078), pinned apart in SLICE_MEASURED.
    expect(SLICE_KNOWN_DEFECTS.map((d) => d.verdict)).toEqual(
      PINNED_SLICE_DEFECTS.map(() => "confirmed"),
    );
    expect(SLICE_MEASURED.map((m) => ({ title: m.title, children: m.children }))).toEqual([
      {
        title: SLICE_CHECK_TITLES[5],
        children: {
          "v4.3 asc": ["Lerato-B"],
          "v4.3 desc": ["Lerato-B"],
          "v4.4 asc": ["Marike", "Thando", "Lerato-B", "Naledi"],
          "v4.4 desc": ["Marike", "Thando", "Lerato-B", "Naledi"],
          "v4.5 asc": ["Lerato-B"],
          "v4.5 desc": ["Lerato-B"],
          "v4.3-b51 asc": [],
          "v4.3-b51 desc": [],
        },
      },
    ]);
    // The gate variants that observe nothing today (D1, D3, D5, D5/OQ327), pinned and named in titles.
    expect(GATE_EXAMINED_TODAY).toEqual([]);
    expect(GATE_OBSERVES_NOTHING_TODAY).toEqual([
      SLICE_CHECK_TITLES[0],
      SLICE_CHECK_TITLES[1],
      SLICE_CHECK_TITLES[6],
      SLICE_CHECK_TITLES[8],
    ]);
    const names = PERSONAS.map((p) => p.name);
    for (const d of SLICE_KNOWN_DEFECTS) {
      expect(d.issue).toBe("#51");
      expect(d.note).toContain("A-B51-2");
      expect(SLICE_CHECK_TITLES).toContain(d.title);
      for (const kids of Object.values(d.fails)) {
        for (const k of kids!) expect(names).toContain(k);
        // No exception covers every child: the others stay covered in the gate.
        expect(kids!.length).toBeLessThan(names.length);
      }
    }
  });

  it("the route tests that fail today are exactly these, in the engine-regression project", () => {
    expect(B51_ROUTE_KNOWN_DEFECTS.map((d) => d.test)).toEqual(PINNED_ROUTE_DEFECTS);
    for (const d of B51_ROUTE_KNOWN_DEFECTS) {
      expect(d.issue).toBe("#51");
      expect(d.note).toContain("A-B51-2");
      expect(existsSync(path.join(root, d.file))).toBe(true);
    }
  });

  it("the known-defect file runs the known defects unchanged, and the gate names no check to leave out", () => {
    const known = source("b51-slice1.engine-regression.test.ts");
    expect(known).toContain(
      'for (const order of ORDERS) sliceSuite(DEFAULT_ENGINE, order, { knownDefects: "known" });',
    );
    expect(known).toContain(
      "if (e.version !== DEFAULT_ENGINE) for (const order of ORDERS) sliceSuite(e.version, order);",
    );
    expect(known.match(/sliceSuite\(/g)).toHaveLength(2);
    // The gate's own code (this file up to the guard): one call, naming no check to leave out.
    const gate = source("b51-slice1.db.test.ts");
    const code = gate.slice(0, gate.indexOf("const here"));
    expect(code.match(/sliceSuite\(/g)).toHaveLength(1);
    expect(code).toContain(
      'for (const order of ORDERS) sliceSuite(DEFAULT_ENGINE, order, { knownDefects: "gate" });',
    );
    expect(code).not.toMatch(/except:|only:|\.skip|\.todo/);
  });

  it("the known-defect files are in the engine-regression project, the gate in the db project", () => {
    const config = readFileSync(path.join(root, "vitest.config.mts"), "utf8");
    const include = (name: string) => {
      const block = new RegExp(`name: "${name}",\\s*include: \\[([^\\]]*)\\]`).exec(config);
      expect(block, `no include for the ${name} project`).not.toBeNull();
      return [...block![1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
    };
    const rel = (file: string) => path.relative(root, path.join(here, file));
    const matches = (file: string, globs: string[]) => globs.some((g) => path.matchesGlob(file, g));
    for (const f of [
      rel("b51-slice1.engine-regression.test.ts"),
      ...B51_ROUTE_KNOWN_DEFECTS.map((d) => d.file),
    ]) {
      expect(matches(f, include("engine-regression")), f).toBe(true);
      expect(matches(f, include("db")), f).toBe(false);
    }
    expect(matches(rel("b51-slice1.db.test.ts"), include("db"))).toBe(true);
  });
});

describe("A-B51-3 step 10: the checker skips only the store's bookkeeping records", () => {
  const ask = (correct: boolean) => ({
    type: "ask",
    answer: { correct, notSure: false, misconception: null, form: "f1", category: "procedural" },
  });
  const review = {
    type: "review",
    point: "start",
    outcome: "a",
    chosen: null,
    excluded: [],
    limitations: [],
    reasons: [],
  };
  const closing = { type: "closing", reason: "closed_at_request" };
  const closed = { type: "closed", reason: "closed_at_request" };

  it("skips exactly the three named store-only types", () => {
    expect([...STORE_ONLY_TYPES]).toEqual(["review", "closing", "closed"]);
  });

  it("keeps every engine event, in order, and leaves out only review, closing and closed", () => {
    const visit = { type: "visit", day: 0 };
    const events = [review, visit, { type: "session" }, ask(true), closing, ask(false), closed];
    // Evidence is kept exactly: both answers, unchanged and in their stored order.
    expect(engineRecordsOf(events)).toEqual([visit, { type: "session" }, ask(true), ask(false)]);
  });

  it("never drops an unknown record silently: anything else makes it throw", () => {
    expect(() => engineRecordsOf([{ type: "visit", day: 0 }, { type: "mystery" }])).toThrow();
    expect(() => engineRecordsOf([{ type: "review", point: "nowhere" }])).toThrow();
  });
});

/** The pinned lists (changing either means changing this guard, in review). */
const all = (kids: string[]) => ({
  "v4.3 asc": kids,
  "v4.3 desc": kids,
  "v4.4 asc": kids,
  "v4.4 desc": kids,
});
const PINNED_SLICE_DEFECTS = [
  {
    title:
      "D1/G6: a failed intervention is never delivered again for the same child and target while the difficulty is open, whatever the journey id",
    fails: {
      ...all(["Marike", "Thando", "Lerato-B"]),
      "v4.5 asc": ["Lerato", "Marike", "Thando", "Naledi"],
      "v4.5 desc": ["Lerato", "Marike", "Thando", "Naledi"],
    },
    notObservable: [],
  },
  {
    title:
      "D3: no journey that was open when a grown-up was asked for resumes teaching on that skill (a due memory check stays available)",
    fails: {
      ...all(["Lerato-B"]),
      "v4.5 asc": ["Marike", "Lerato-B"],
      "v4.5 desc": ["Marike", "Lerato-B"],
    },
    notObservable: [],
  },
  {
    title:
      "B8/Q11: no request for a grown-up straight after a sitting whose answers on the main skill were all right",
    fails: {
      "v4.4 asc": ["Naledi", "Kagiso"],
      "v4.4 desc": ["Naledi", "Kagiso"],
      "v4.5 asc": ["Kagiso"],
      "v4.5 desc": ["Kagiso"],
    },
    notObservable: [],
  },
  {
    title:
      "D5/AC9: the parent page never says 'Nothing for you to do now' for a journey whose heads-up it shows",
    fails: {
      "v4.3 asc": ["Marike", "Thando", "Lerato-B"],
      "v4.3 desc": ["Marike", "Thando", "Lerato-B"],
      "v4.5 asc": ["Lerato-B"],
      "v4.5 desc": ["Lerato-B"],
    },
    notObservable: ["v4.4 asc", "v4.4 desc"],
  },
  {
    title:
      "D5/OQ327: the parent page never shows the unconditional 'Nothing for you to do now' default (no review outcome justifies it today)",
    fails: {
      "v4.3 asc": ["Sipho", "Marike", "Thando", "Lerato-B", "Naledi", "Kagiso"],
      "v4.3 desc": ["Sipho", "Marike", "Thando", "Lerato-B", "Naledi", "Kagiso"],
      "v4.4 asc": ["Sipho", "Lerato", "Ayo", "Naledi"],
      "v4.4 desc": ["Sipho", "Lerato", "Ayo", "Naledi"],
      "v4.5 asc": ["Sipho", "Lerato", "Lerato-B", "Ayo", "Naledi"],
      "v4.5 desc": ["Sipho", "Lerato", "Lerato-B", "Ayo", "Naledi"],
    },
    notObservable: [],
  },
];
const PINNED_ROUTE_DEFECTS = [
  "A-B51-2 B2 persistence: engine v4.3 (the default), ties asc, drafts off > the bad-day stop still holds after more than 40 later sittings on other skills",
  "A-B51-2 B2 persistence: engine v4.3 (the default), ties desc, drafts off > the bad-day stop still holds after more than 40 later sittings on other skills",
  "A-B51-2 routes: v4.3, ties asc, drafts off, founder approval applied > D1/G6 route offer, the check-up lesson route after the rest: it never offers an explanation that failed for this target (an offer, not a delivery)",
  "A-B51-2 routes: v4.3, ties asc, drafts off, founder approval applied > D1/G6 route offer, the check-up lesson route during the rest: it never offers an explanation that failed for this target (an offer, not a delivery)",
  "A-B51-2 routes: v4.3, ties asc, drafts off, founder approval applied > D1/G6, the journey route after the rest: with fresh evidence, it never offers or delivers a strategy that failed for this target",
  "A-B51-2 routes: v4.3, ties asc, drafts off, founder approval applied > D1/G6, the journey route during the rest: with fresh evidence of the same mix-up, it never offers or delivers a strategy that failed for this target",
  "A-B51-2 routes: v4.3, ties asc, drafts off, founder approval applied > D5/AC9, read every day: the parent page never says 'Nothing for you to do now' beside a heads-up, and uses no banned word",
  "A-B51-2 routes: v4.3, ties asc, drafts off, founder approval applied > D5/OQ327, read every day: the parent page never shows the unconditional 'Nothing for you to do now' default (no review outcome justifies it today)",
  "A-B51-2 routes: v4.3, ties asc, drafts off, founder approval applied > retries and concurrent starts: both taps return, giving one sitting and one open journey per target",
  "A-B51-2 routes: v4.3, ties desc, drafts off, founder approval applied > D1/G6 route offer, the check-up lesson route after the rest: it never offers an explanation that failed for this target (an offer, not a delivery)",
  "A-B51-2 routes: v4.3, ties desc, drafts off, founder approval applied > D1/G6 route offer, the check-up lesson route during the rest: it never offers an explanation that failed for this target (an offer, not a delivery)",
  "A-B51-2 routes: v4.3, ties desc, drafts off, founder approval applied > D1/G6, the journey route after the rest: with fresh evidence, it never offers or delivers a strategy that failed for this target",
  "A-B51-2 routes: v4.3, ties desc, drafts off, founder approval applied > D1/G6, the journey route during the rest: with fresh evidence of the same mix-up, it never offers or delivers a strategy that failed for this target",
  "A-B51-2 routes: v4.3, ties desc, drafts off, founder approval applied > D5/AC9, read every day: the parent page never says 'Nothing for you to do now' beside a heads-up, and uses no banned word",
  "A-B51-2 routes: v4.3, ties desc, drafts off, founder approval applied > D5/OQ327, read every day: the parent page never shows the unconditional 'Nothing for you to do now' default (no review outcome justifies it today)",
  "A-B51-2 routes: v4.3, ties desc, drafts off, founder approval applied > retries and concurrent starts: both taps return, giving one sitting and one open journey per target",
  "A-B51-2 routes: v4.4, ties asc, drafts off, founder approval applied > D1/G6 route offer, the check-up lesson route after the rest: it never offers an explanation that failed for this target (an offer, not a delivery)",
  "A-B51-2 routes: v4.4, ties asc, drafts off, founder approval applied > D1/G6 route offer, the check-up lesson route during the rest: it never offers an explanation that failed for this target (an offer, not a delivery)",
  "A-B51-2 routes: v4.4, ties asc, drafts off, founder approval applied > D1/G6, the journey route after the rest: with fresh evidence, it never offers or delivers a strategy that failed for this target",
  "A-B51-2 routes: v4.4, ties asc, drafts off, founder approval applied > D1/G6, the journey route during the rest: with fresh evidence of the same mix-up, it never offers or delivers a strategy that failed for this target",
  "A-B51-2 routes: v4.4, ties asc, drafts off, founder approval applied > D5/AC9, read every day: the parent page never says 'Nothing for you to do now' beside a heads-up, and uses no banned word",
  "A-B51-2 routes: v4.4, ties asc, drafts off, founder approval applied > D5/OQ327, read every day: the parent page never shows the unconditional 'Nothing for you to do now' default (no review outcome justifies it today)",
  "A-B51-2 routes: v4.4, ties asc, drafts off, founder approval applied > retries and concurrent starts: both taps return, giving one sitting and one open journey per target",
  "A-B51-2 routes: v4.4, ties desc, drafts off, founder approval applied > D1/G6 route offer, the check-up lesson route after the rest: it never offers an explanation that failed for this target (an offer, not a delivery)",
  "A-B51-2 routes: v4.4, ties desc, drafts off, founder approval applied > D1/G6 route offer, the check-up lesson route during the rest: it never offers an explanation that failed for this target (an offer, not a delivery)",
  "A-B51-2 routes: v4.4, ties desc, drafts off, founder approval applied > D1/G6, the journey route after the rest: with fresh evidence, it never offers or delivers a strategy that failed for this target",
  "A-B51-2 routes: v4.4, ties desc, drafts off, founder approval applied > D1/G6, the journey route during the rest: with fresh evidence of the same mix-up, it never offers or delivers a strategy that failed for this target",
  "A-B51-2 routes: v4.4, ties desc, drafts off, founder approval applied > D5/AC9, read every day: the parent page never says 'Nothing for you to do now' beside a heads-up, and uses no banned word",
  "A-B51-2 routes: v4.4, ties desc, drafts off, founder approval applied > D5/OQ327, read every day: the parent page never shows the unconditional 'Nothing for you to do now' default (no review outcome justifies it today)",
  "A-B51-2 routes: v4.4, ties desc, drafts off, founder approval applied > retries and concurrent starts: both taps return, giving one sitting and one open journey per target",
  "A-B51-2 routes: v4.5, ties asc, drafts off, founder approval applied > D1/G6 route offer, the check-up lesson route after the rest: it never offers an explanation that failed for this target (an offer, not a delivery)",
  "A-B51-2 routes: v4.5, ties asc, drafts off, founder approval applied > D1/G6 route offer, the check-up lesson route during the rest: it never offers an explanation that failed for this target (an offer, not a delivery)",
  "A-B51-2 routes: v4.5, ties asc, drafts off, founder approval applied > D1/G6, the journey route after the rest: with fresh evidence, it never offers or delivers a strategy that failed for this target",
  "A-B51-2 routes: v4.5, ties asc, drafts off, founder approval applied > D1/G6, the journey route during the rest: with fresh evidence of the same mix-up, it never offers or delivers a strategy that failed for this target",
  "A-B51-2 routes: v4.5, ties asc, drafts off, founder approval applied > D5/AC9, read every day: the parent page never says 'Nothing for you to do now' beside a heads-up, and uses no banned word",
  "A-B51-2 routes: v4.5, ties asc, drafts off, founder approval applied > D5/OQ327, read every day: the parent page never shows the unconditional 'Nothing for you to do now' default (no review outcome justifies it today)",
  "A-B51-2 routes: v4.5, ties desc, drafts off, founder approval applied > D1/G6 route offer, the check-up lesson route after the rest: it never offers an explanation that failed for this target (an offer, not a delivery)",
  "A-B51-2 routes: v4.5, ties desc, drafts off, founder approval applied > D1/G6 route offer, the check-up lesson route during the rest: it never offers an explanation that failed for this target (an offer, not a delivery)",
  "A-B51-2 routes: v4.5, ties desc, drafts off, founder approval applied > D1/G6, the journey route after the rest: with fresh evidence, it never offers or delivers a strategy that failed for this target",
  "A-B51-2 routes: v4.5, ties desc, drafts off, founder approval applied > D1/G6, the journey route during the rest: with fresh evidence of the same mix-up, it never offers or delivers a strategy that failed for this target",
  "A-B51-2 routes: v4.5, ties desc, drafts off, founder approval applied > D5/AC9, read every day: the parent page never says 'Nothing for you to do now' beside a heads-up, and uses no banned word",
  "A-B51-2 routes: v4.5, ties desc, drafts off, founder approval applied > D5/OQ327, read every day: the parent page never shows the unconditional 'Nothing for you to do now' default (no review outcome justifies it today)",
];
