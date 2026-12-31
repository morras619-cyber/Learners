/**
 * #39, WP08: the decisions on the prerequisite links, and the rules that keep unapproved ones out.
 * K-numbers: the package's witnesses. All situations here are made up.
 */
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { asFile, buildReview, DIR, OUT } from "../../scripts/curriculum/build-prerequisite-review";
import {
  edgesOf,
  graphProblems,
  refusals,
  routesOf,
  type Approval,
  type Disposition,
  type Edge,
  type Goal,
  type Situation,
} from "./prerequisite-review";

const review = buildReview();
const rows = review.rows;
const row = (id: string) => rows.find((r) => r.id === id)!;
const map = JSON.parse(readFileSync("data/curriculum/skill-map/maths-skill-map.json", "utf8")) as {
  mapVersion: string;
  objectives: Goal[];
  skills: { code: string }[];
};
/** The fraction skills are the Grade 6 pack's own; it is taught in Term 2. */
const goals = new Map<string, Goal>([
  ...map.objectives.map((o) => [o.code, o] as const),
  ...map.skills.map((s) => [s.code, { code: s.code, grade: 6, term: 2 }] as const),
]);
const count = (set: Disposition["set"]) => {
  const of = rows.filter((r) => r.set === set);
  const n = (s: Disposition["status"]) => of.filter((r) => r.status === s).length;
  return [of.length, n("genuine-dependency"), n("curriculum-order-only"), n("uncertain")];
};
const original = <T>(name: string) =>
  JSON.parse(readFileSync(`${DIR}/originals/${name}`, "utf8")) as T;
/** The hash git gives a file: the checkers' files are exactly the ones they handed in. */
const blob = (file: string) => {
  const b = readFileSync(file);
  return createHash("sha1").update(`blob ${b.length}\0`).update(b).digest("hex");
};

describe("the decisions", () => {
  it("K01: keeps the first two checks unchanged and joins every row once", () => {
    expect(blob(`${DIR}/originals/first-check.json`)).toBe(
      "a07abbc2b120ff998a69fbf556a7de55e5bbe637",
    );
    expect(blob(`${DIR}/originals/second-check.json`)).toBe(
      "e6c2d5ed472ba90e41b18643336c12df1ad4beae",
    );
    expect(new Set(rows.map((r) => r.id)).size).toBe(rows.length);
    const keys = rows.flatMap((r) => (r.key ? [r.key] : []));
    expect(keys).toHaveLength(715);
    expect(new Set(keys).size).toBe(715);
    expect(review.mapVersion).toBe(map.mapVersion);
    const seen = original<{ items: { id: string }[] }>("second-check.json").items;
    expect(seen).toHaveLength(175);
    expect(seen.filter((x) => !row(x.id))).toEqual([]);
  });

  it("is exactly what the builder makes", () => {
    expect(readFileSync(OUT, "utf8")).toBe(asFile(review));
  });

  it("K02, K03: the totals come from the rows, with the three sets counted apart", () => {
    // [all, needed, order only, uncertain]
    expect(count("L")).toEqual([715, 318, 139, 258]);
    expect(count("P")).toEqual([28, 26, 0, 2]);
    expect(count("X")).toEqual([4, 0, 0, 4]);
    // December's reported result, before the 229 and before L297 was put back to "uncertain".
    const before = rows.filter((r) => r.set === "L" && r.checks.first !== "not-yet-checked");
    expect(before).toHaveLength(715);
    const later = new Set(original<{ id: string }[]>("remaining-229-first.json").map((x) => x.id));
    const dec = rows.filter((r) => r.set === "L" && !later.has(r.id));
    const n = (s: string) => dec.filter((r) => r.status === s).length;
    expect([
      dec.length,
      n("genuine-dependency"),
      n("curriculum-order-only"),
      n("uncertain"),
    ]).toEqual([486, 253 - 1, 78, 155 + 1]);
    // Every row that ended elsewhere than the first check says why.
    expect(rows.filter((r) => r.set === "L" && r.status !== r.checks.first && !r.changed)).toEqual(
      [],
    );
  });

  it("K03: a link of the last 229 is decided only where both checks agree", () => {
    const later = original<{ id: string }[]>("remaining-229-first.json").map((x) => row(x.id));
    expect(later).toHaveLength(229);
    for (const r of later)
      if (r.checks.first !== r.checks.second) expect(r.status, r.id).toBe("uncertain");
      else expect(r.status, r.id).toBe(r.checks.first);
    expect(later.filter((r) => r.status === "genuine-dependency")).toHaveLength(66);
  });

  it("no row has a teacher's approval", () => {
    expect(rows.filter((r) => r.teacher !== null)).toEqual([]);
  });

  it("K04: a week of a Grade 1-3 plan is never read as every goal in it", () => {
    const weeks = rows.filter((r) => r.kind === "atp-previous-knowledge");
    expect(weeks).toHaveLength(350);
    for (const r of weeks) expect(r.to, r.id).not.toContain(r.placedAt);
    for (const r of rows.filter((x) => x.status === "genuine-dependency")) {
      expect(r.to.length, r.id).toBeGreaterThan(0);
      expect(r.step, r.id).toBeTruthy();
      // Two links of the fraction pack ("learn after") rest on mathematics only: no document says it.
      if (r.kind === "diagnostic-learn-after") expect(r.source, r.id).toBeNull();
      else expect(r.source?.document, r.id).toBeTruthy();
    }
  });

  it("K05-K08: the corrected rows", () => {
    for (const id of ["P02", "P04"]) {
      expect(row(id).from).toBe("G3-T4-08-05");
      expect(row(id).onlyWhen).toContain("taking groups away");
    }
    // The first check's own words stay as they were.
    const p = original<{ proposedMissingLinks: { id: string; from: string }[] }>(
      "first-check.json",
    ).proposedMissingLinks;
    expect(p.find((x) => x.id === "P02")!.from).toBe("G3-T3-08-05");
    expect(p.find((x) => x.id === "P04")!.from).toBe("G4-T1-03-01");
    expect(row("L033").onlyWhen).toBe("the digits used are 2, 3, 4, 5 or 10");
    expect(row("L288").to).toEqual(["G7-T1-03-09"]);
    expect(row("P21").onlyWhen).toContain("lowest common denominator");
    for (const id of ["L045", "L297", "P11", "P16"]) expect(row(id).status, id).toBe("uncertain");
  });

  it("the teacher sheets name only real links, with their goals as decided", () => {
    const files = readdirSync(DIR).filter((f) => f.startsWith("teacher-sheet"));
    const text = files.map((f) => readFileSync(path.join(DIR, f), "utf8"));
    expect(files).toHaveLength(2);
    expect(text.join("\n").match(/^Goals: /gm)).toHaveLength(30 + 61);
    expect(text.join("\n")).not.toMatch(/\[[xX✓]\]/);
    // Part 1: "(L033)" stands above its goals. Part 2: the IDs stand behind them.
    const pairs = [
      ...text[1].matchAll(/\(([LPX]\d+)\) {2}\n.*\nGoals: (\S+) → ([^.]+)\./g),
      ...text[0].matchAll(/\(([LPX]\d+)\) {2}\n.*\nGoals: (\S+) → ([^.]+)\./g),
      ...[...text[0].matchAll(/^Goals: (\S+) → (.+?) \((L[^)]+)\)\./gm)].flatMap((m) =>
        m[3].split(", ").map((id) => [m[0], id, m[1], m[2]]),
      ),
    ];
    expect(pairs).toHaveLength(30 + 66);
    for (const [, id, from, to] of pairs) {
      expect(row(id).from, id).toBe(from);
      expect(row(id).to.join(", "), id).toBe(to);
    }
  });
});

describe("the graph", () => {
  const e = (id: string, from: string, to: string, onlyWhen: string | null = null): Edge => ({
    id,
    from,
    to,
    onlyWhen,
  });

  it("K10: December's own subset comes out again: 335 lines, 270 pairs, 48 named twice, 65 extra", () => {
    const f = original<{
      links: { id: string; from: string; status: string; toSkills: { code: string }[] }[];
      proposedMissingLinks: { id: string; from: string; to: string }[];
    }>("first-check.json");
    const needed = f.links.filter((l) => l.status === "genuine-dependency");
    const edges = [
      ...needed.flatMap((l) => l.toSkills.map((t) => e(l.id, l.from, t.code))),
      ...f.proposedMissingLinks.map((p) => e(p.id, p.from, p.to)),
    ];
    const routes = routesOf(edges);
    expect(needed.filter((l) => l.toSkills.length === 0)).toHaveLength(9);
    expect([
      edges.length,
      routes.length,
      routes.filter((r) => r.ids.length > 1).length,
      edges.length - routes.length,
    ]).toEqual([335, 270, 48, 65]);
    expect(graphProblems(edges, goals)).toEqual([]);
  });

  it("the full set has no missing goal, circle, backward link or contradiction", () => {
    const edges = edgesOf(rows);
    expect([edges.length, routesOf(edges).length]).toEqual([403, 333]);
    expect(graphProblems(edges, goals, rows)).toEqual([]);
  });

  it("K11: a link named twice is one route with both sources; another condition is another route", () => {
    const routes = routesOf([
      e("A", "G3-T1-01-01", "G4-T1-01-01"),
      e("B", "G3-T1-01-01", "G4-T1-01-01"),
      e("C", "G3-T1-01-01", "G4-T1-01-01", "the digits are 2 or 5"),
    ]);
    expect(routes.map((r) => r.ids)).toEqual([["A", "B"], ["C"]]);
  });

  it("K12: finds what is wrong, and nothing in a right link", () => {
    const kinds = (edges: Edge[], more: Disposition[] = []) =>
      graphProblems(edges, goals, more).map((p) => p.kind);
    const [a, b, c] = ["G4-T1-01-01", "G4-T1-01-02", "G4-T1-01-03"];
    expect(kinds([e("ok", "G3-T4-08-05", "G4-T2-02-02")])).toEqual([]);
    expect(kinds([e("x", "G3-T9-99-99", a)])).toEqual(["no-such-goal"]);
    expect(kinds([e("x", a, a)])).toEqual(["itself"]);
    expect(kinds([e("x", "G4-T2-02-02", "G3-T4-08-05")])).toEqual(["later-goal-taught-first"]);
    expect(graphProblems([e("1", a, b), e("2", b, c), e("3", c, a)], goals)).toEqual([
      { kind: "circle", ids: ["1", "2", "3"], about: [a, b, c].join(", ") },
    ]);
    const no = { ...row("L045"), id: "no", from: a, to: [b] };
    expect(kinds([e("1", a, b)], [no])).toEqual(["checks-contradict"]);
  });
});

describe("may a link be used?", () => {
  const link = row("P02");
  const route = { from: link.from, to: link.to[0], onlyWhen: link.onlyWhen, ids: ["P02"] };
  const yes: Approval = {
    from: route.from,
    to: route.to,
    onlyWhen: route.onlyWhen,
    mapVersion: review.mapVersion,
    curriculumVersion: review.curriculumVersion,
    decision: "yes",
    reviewer: "teacher",
  };
  const material = {
    goal: route.from,
    approved: true,
    held: false,
    languages: ["en", "af"] as const,
  };
  /** Everything in order: made up, only to show that the rules can say yes. */
  const all: Situation = {
    mapVersion: review.mapVersion,
    curriculumVersion: review.curriculumVersion,
    goals,
    retired: new Set(),
    approvals: [yes],
    runtimeAllowed: true,
    child: { grade: 4, language: "af" },
    knownTrue: new Set([route.onlyWhen!]),
    lesson: material,
    check: { ...material, newToChild: true },
  };
  const ask = (change: Partial<Situation>) => refusals(route, rows, [], { ...all, ...change });

  it("says yes only when nothing is missing", () => {
    expect(ask({})).toEqual([]);
  });

  it("K13: today every one of the links is refused: no teacher has approved any", () => {
    const now = { ...all, approvals: [], runtimeAllowed: false, lesson: null, check: null };
    const routes = routesOf(edgesOf(rows));
    expect(routes).toHaveLength(333);
    for (const r of routes)
      expect(refusals(r, rows, [], now)).toEqual(
        expect.arrayContaining(["no-teacher-approval", "not-switched-on"]),
      );
  });

  it.each(["ai", "founder", "unknown"] as const)(
    "K13: a yes from %s is no approval",
    (reviewer) => {
      expect(ask({ approvals: [{ ...yes, reviewer }] })).toEqual(["no-teacher-approval"]);
    },
  );

  it("K13: uncertain and order-only rows are refused, also with a teacher's yes", () => {
    for (const id of ["L045", "L297", "L000"]) {
      const r = row(id);
      const x = { from: r.from, to: r.to[0], onlyWhen: r.onlyWhen, ids: [id] };
      const approvals = [{ ...yes, from: x.from, to: x.to, onlyWhen: x.onlyWhen }];
      expect(refusals(x, rows, [], { ...all, approvals }), id).toContain("not-found-needed");
    }
    // An ID that does not exist, or one that belongs to another link.
    expect(refusals({ ...route, ids: ["P99"] }, rows, [], all)).toContain("not-found-needed");
    expect(refusals({ ...route, ids: ["P02", "L033"] }, rows, [], all)).toContain(
      "not-found-needed",
    );
    expect(refusals({ ...route, ids: [] }, rows, [], all)).toContain("not-found-needed");
  });

  it("K12, K22: a link with a graph problem is refused", () => {
    const circle = { kind: "circle" as const, ids: ["P02"], about: "" };
    expect(refusals(route, rows, [circle], all)).toEqual(["graph-problem"]);
  });

  it("K14: old, wrong or held material is refused, never replaced by something else", () => {
    expect(ask({ retired: new Set([route.from]) })).toEqual(["goal-missing-or-retired"]);
    expect(ask({ child: { grade: 5, language: "en" } })).toEqual(["not-for-this-grade"]);
    const enOnly = { ...material, languages: ["en"] as const };
    expect(ask({ lesson: enOnly })).toEqual(["no-usable-lesson"]);
    for (const bad of [
      null,
      { ...material, held: true },
      { ...material, approved: false },
      { ...material, goal: "G3-T3-08-05" },
    ]) {
      expect(ask({ lesson: bad })).toEqual(["no-usable-lesson"]);
      expect(ask({ check: bad && { ...bad, newToChild: true } })).toEqual(["no-usable-check"]);
    }
    expect(ask({ check: { ...material, newToChild: false } })).toEqual(["no-usable-check"]);
  });

  it("K15: a teacher's answer counts for that one link and that version only", () => {
    expect(ask({ approvals: [{ ...yes, to: "G4-T2-02-01" }] })).toEqual(["no-teacher-approval"]);
    expect(ask({ approvals: [{ ...yes, onlyWhen: null }] })).toEqual(["no-teacher-approval"]);
    for (const old of [{ mapVersion: "older" }, { curriculumVersion: "2027 ATP" }])
      expect(ask({ approvals: [{ ...yes, ...old }] })).toEqual(["approved-for-another-version"]);
    for (const decision of ["no", "change"] as const) {
      expect(ask({ approvals: [{ ...yes, decision }] })).toEqual(["teacher-said-no"]);
      // Two teachers who differ: not decided.
      expect(ask({ approvals: [yes, { ...yes, decision }] })).toEqual(["teacher-said-no"]);
    }
  });

  it("K06, K09: a link that holds for one way of working needs to know that way was used", () => {
    expect(ask({ knownTrue: new Set() })).toEqual(["condition-not-known"]);
    expect(ask({ knownTrue: new Set(["the child divides by building up"]) })).toEqual([
      "condition-not-known",
    ]);
  });

  it("stays out while the founder has not switched it on", () => {
    expect(ask({ runtimeAllowed: false })).toEqual(["not-switched-on"]);
  });

  it("nothing in the app reads the decisions or these rules", () => {
    const files = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((f) =>
        f.isDirectory()
          ? f.name === "generated"
            ? []
            : files(path.join(dir, f.name))
          : [path.join(dir, f.name)],
      );
    const users = files("src")
      .filter((f) => /\.tsx?$/.test(f) && !f.includes("prerequisite-review"))
      .filter((f) => /prerequisite-review|review\/prerequisites/.test(readFileSync(f, "utf8")));
    expect(users).toEqual([]);
  });
});
