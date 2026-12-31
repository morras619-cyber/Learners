/**
 * Builds docs/review/prerequisites/dispositions.json (#39, WP08): one decision on each of the 715
 * links of the maths skill map, plus the 28 links the first check proposed (P) and the second
 * check's 4 remarks (X), counted apart. Run: npx tsx scripts/curriculum/build-prerequisite-review.ts
 *
 * It only joins what the checkers wrote (the originals folder is never changed) and applies:
 *  - links looked at in December's first check: the reconciled result of 26 December;
 *  - the 229 links left then: needed, or order only, when BOTH separate checks of 31 December say
 *    so; where they differ it is "uncertain", with both answers kept;
 *  - the exact corrections listed in FIXED below, each with its reason.
 * Every check was made by AI. No teacher has approved any link.
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { Disposition, Status } from "@/curriculum/prerequisite-review";

export const DIR = "docs/review/prerequisites";
export const OUT = `${DIR}/dispositions.json`;
const MAP = "data/curriculum/skill-map/maths-skill-map.json";

type Source = { document: string; version?: string; page?: number };
type Link = {
  id: string;
  key: string;
  kind: string;
  from: string;
  to: string;
  toSkills: { code: string }[];
  status: string;
  relation: string | null;
  reason: string | null;
  source: Source;
};
type Proposed = { id: string; from: string; to: string; reason: string; source: Source };
type Joined = {
  id: string;
  first: string;
  second: string | null;
  result: string;
  relation: string | null;
  step: string | null;
  onlyWhen?: string;
  note?: string;
};
type SecondItem = { id: string; avoidingMethod?: string | null };
type Extra = { id: string; kind: string; from?: string; to?: string; step?: string };
type First229 = {
  id: string;
  to: string[];
  status: Status;
  relation: string;
  reason: string;
  onlyWhen: string | null;
  otherWay: string | null;
  probe: Disposition["probe"];
};
type Second229 = { id: string; verdict: "needs" | "same" | "no" | "unsure"; reason: string };

/** Corrections of single rows, found when both December checks were read again side by side. */
const FIXED: Record<string, Partial<Disposition> & { changed: string }> = {
  P02: {
    from: "G3-T4-08-05",
    onlyWhen: "the child divides by taking groups away",
    changed:
      "The earlier goal is subtraction up to 999 (G3-T4-08-05): 936 ÷ 4 starts with 936 − 800. The first check named a goal with smaller numbers. Building up (360 + 72 = 432) needs no subtraction, so it holds only for that method.",
  },
  P04: {
    from: "G3-T4-08-05",
    onlyWhen: "the child divides by taking groups away",
    changed:
      "A 3-digit number needs 3-digit subtraction (G3-T4-08-05), not the 4-digit goal the first check named. Building up by adding needs no subtraction, so it holds only for that method.",
  },
  L288: {
    to: ["G7-T1-03-09"],
    changed:
      "Only the story goal uses a fraction of a whole number. 2/3 × 3/5 does not, so G7-T1-03-03 is taken out.",
  },
  L297: {
    status: "uncertain",
    changed:
      "The two checks disagree and no third person has decided. 3/4 can also become a percentage through 0,75. It waits for a teacher.",
  },
  P21: {
    onlyWhen: "the question asks for the lowest common denominator",
    changed:
      "Any common denominator gives a right answer: 1/6 + 3/8 is 13/24 with 24 and with 48. The lowest one is needed only when it is asked for.",
  },
};

const STATUS: Record<Second229["verdict"], Status> = {
  needs: "genuine-dependency",
  same: "curriculum-order-only",
  no: "curriculum-order-only",
  unsure: "uncertain",
};

export function buildReview(root = ".") {
  const read = <T>(file: string) => JSON.parse(readFileSync(path.join(root, file), "utf8")) as T;
  const o = `${DIR}/originals`;
  const first = read<{
    mapVersion: string;
    links: Link[];
    proposedMissingLinks: Proposed[];
  }>(`${o}/first-check.json`);
  const second = read<{ items: SecondItem[]; additionalFindings: Extra[] }>(
    `${o}/second-check.json`,
  );
  const joined = new Map(
    read<{ links: Joined[] }>(`${DIR}/links-ai-checked.json`).links.map((x) => [x.id, x]),
  );
  const last1 = new Map(read<First229[]>(`${o}/remaining-229-first.json`).map((x) => [x.id, x]));
  const last2 = new Map(read<Second229[]>(`${o}/remaining-229-second.json`).map((x) => [x.id, x]));
  const map = read<{
    mapVersion: string;
    curriculumVersion: string;
    objectives: { code: string; practice: { kind: "questions" | "activity" | "later" } }[];
    skills: { code: string }[];
  }>(MAP);
  const practice = new Map<string, Disposition["practice"]>([
    ...map.objectives.map((x) => [x.code, x.practice.kind] as const),
    ...map.skills.map((x) => [x.code, "skill"] as const),
  ]);
  const other = new Map(second.items.map((x) => [x.id, x.avoidingMethod || null]));
  const sourceOf = (s: Source | undefined) =>
    s ? { document: s.document, version: s.version ?? null, page: s.page ?? null } : null;

  const row = (l: Link): Disposition => {
    const base = {
      id: l.id,
      set: "L" as const,
      key: l.key,
      kind: l.kind,
      from: l.from,
      placedAt: l.to,
      source: sourceOf(l.source),
      practice: practice.get(l.from) ?? null,
      teacher: null,
    };
    const a = last1.get(l.id);
    const b = last2.get(l.id);
    if (l.status === "not-yet-checked") {
      if (!a || !b) throw new Error(`${l.id} has no two checks`);
      const same = a.status === STATUS[b.verdict];
      return {
        ...base,
        to: a.to,
        status: same ? a.status : "uncertain",
        relation: a.relation,
        step: a.reason,
        onlyWhen: a.onlyWhen,
        otherWay: a.otherWay,
        probe: a.probe,
        checks: { first: a.status, second: STATUS[b.verdict] },
        changed: same ? null : `The two checks differ. Second check: ${b.reason}`,
      };
    }
    const j = joined.get(l.id);
    if (!j || a || b) throw new Error(`${l.id} is joined wrongly`);
    return {
      ...base,
      // The two diagnostic kinds link skill to skill, with no goal code of their own.
      to:
        l.toSkills.length > 0
          ? l.toSkills.map((t) => t.code)
          : l.kind.startsWith("diagnostic")
            ? [l.to]
            : [],
      status: j.result as Status,
      relation: j.relation,
      step: j.step,
      onlyWhen: j.onlyWhen ?? null,
      otherWay: other.get(l.id) ?? null,
      probe: null,
      checks: { first: j.first, second: j.second },
      changed: j.result === j.first ? null : (j.note ?? "the two checks differ"),
    };
  };
  const proposal = (p: Proposed): Disposition => {
    const j = joined.get(p.id);
    if (!j) throw new Error(`${p.id} has no second check`);
    return {
      id: p.id,
      set: "P",
      key: null,
      kind: "proposed-by-first-check",
      from: p.from,
      placedAt: p.to,
      to: [p.to],
      status: j.result === "proposed-new-link" ? "genuine-dependency" : "uncertain",
      relation: null,
      step: j.step,
      onlyWhen: j.onlyWhen ?? null,
      otherWay: other.get(p.id) ?? null,
      probe: null,
      checks: { first: j.first, second: j.second },
      changed: j.result === "uncertain" ? (j.note ?? null) : null,
      source: sourceOf(p.source),
      practice: practice.get(p.from) ?? null,
      teacher: null,
    };
  };
  // Seen by one check only: never "needed" yet. X3 and X4 are remarks, not links.
  const extra = (x: Extra): Disposition => ({
    id: x.id,
    set: "X",
    key: null,
    kind: x.kind,
    from: x.from ?? "",
    placedAt: x.to ?? "",
    to: x.to?.split(", ") ?? [],
    status: "uncertain",
    relation: null,
    step: x.step ?? null,
    onlyWhen: null,
    otherWay: null,
    probe: null,
    checks: { first: x.from ? "possible-missing-link" : "remark-no-link", second: null },
    changed: null,
    source: null,
    practice: x.from ? (practice.get(x.from) ?? null) : null,
    teacher: null,
  });

  const rows = [
    ...first.links.map(row),
    ...first.proposedMissingLinks.map(proposal),
    ...second.additionalFindings.map(extra),
  ].map((r) => {
    const fix = FIXED[r.id];
    if (!fix) return r;
    const from = fix.from ?? r.from;
    return { ...r, ...fix, from, practice: practice.get(from) ?? null };
  });
  return {
    assignment: "#39",
    date: "2026-12-31",
    mapVersion: first.mapVersion,
    curriculumVersion: map.curriculumVersion,
    about:
      "AI-checked decisions on every link. No teacher has approved any of them, so none may be used by the app. Built by scripts/curriculum/build-prerequisite-review.ts; do not edit by hand.",
    rows,
  };
}

/** One row on one line: a change of one decision is one changed line. */
export const asFile = ({ rows, ...head }: ReturnType<typeof buildReview>) =>
  `${JSON.stringify(head, null, 2).slice(0, -2)},\n  "rows": [\n${rows
    .map((r) => `    ${JSON.stringify(r)}`)
    .join(",\n")}\n  ]\n}\n`;

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  writeFileSync(OUT, asFile(buildReview()));
  console.log(`Wrote ${OUT}`);
}
