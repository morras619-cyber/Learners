/**
 * Builds docs/review/le-trace.md: one row for each of the 250 approved requirements, with its
 * states kept apart (LE9.03, LE9.04, LE9.36, LE9.37). Nothing is judged here: built and verified
 * come from docs/review/le-register.md, what waits from docs/review/le-outstanding.md, and the
 * CAR1 links from docs/reconciliation/car1/register.json (LE3.22, LE9.02).
 *   npx tsx --tsconfig tsconfig.json scripts/review/le-trace.ts
 * `le-trace.test.ts` fails when the page is out of date or a requirement is missing.
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { format, resolveConfig } from "prettier";

const SPECS = "docs/specs/learner-experience";
export const TRACE = "docs/review/le-trace.md";
const read = (f: string) => readFileSync(f, "utf8");

/** Table rows whose first cell is a requirement id, as cells. */
export const rows = (file: string) =>
  read(file)
    .split("\n")
    .filter((l) => /^\| LE\d\.\d\d /.test(l))
    .map((l) =>
      l
        .slice(1, l.lastIndexOf("|"))
        .split(/(?<!\\)\|/)
        .map((c) => c.replace(/\s+/g, " ").trim()),
    );

/** The register keeps the code it was read against in one sentence near the top. */
export const auditedCommit = () =>
  read("docs/review/le-register.md").match(/`([0-9a-f]{7,40})`/)![1];

export function trace() {
  const waits = new Map(rows("docs/review/le-outstanding.md").map((r) => [r[0], r]));
  const car1 = JSON.parse(read("docs/reconciliation/car1/register.json")) as {
    id: string;
    le_reconciliation?: unknown;
  }[];
  const criteria = readdirSync(SPECS)
    .filter((f) => /^LE\d/.test(f))
    .map((f) => ({ le: f.slice(0, 3), n: new Set(read(`${SPECS}/${f}`).match(/LE\d-AC\d\d/g)) }));
  return rows("docs/review/le-register.md").map(([id, name, state, evidence]) => {
    const letter = state[0];
    const wait = waits.get(id);
    const own = [...(criteria.find((c) => c.le === id.slice(0, 3))?.n ?? [])];
    return {
      id,
      name,
      built: { V: "Yes", I: "Yes", P: "Partly", M: "No", A: "See what waits" }[letter] ?? "No",
      verified: letter === "V" ? "Yes, by a named test" : letter === "P" ? "The built part" : "No",
      kind: letter === "V" || letter === "P" ? "Software, invented children" : "None",
      switches: [...new Set(`${state} ${evidence}`.match(/B51_SLICE1|B51_TRANSFER/g) ?? [])].concat(
        /\(switch/.test(state) ? ["INTELLIGENT_HOME"] : [],
      ),
      waits: wait ? wait[2] : "-",
      who: wait && !/^(-|Nothing)$/.test(wait[4]) ? wait[4] : "-",
      car1: car1.filter((c) => JSON.stringify(c).includes(id)).map((c) => c.id),
      checks: own.length,
    };
  });
}

export async function page() {
  const t = trace();
  const linked = t.filter((r) => r.car1.length).length;
  const body = `# LE1–LE9: one row for each approved requirement

Made by \`scripts/review/le-trace.ts\` from three records; do not edit by hand. The evidence itself (test names) is in \`le-register.md\`. What waits, and why, is in \`le-outstanding.md\`.

**What each state means (LE9.04). They are never mixed:**

- **Approved:** all ${t.length} requirements are approved product direction. That is not approval of the finished software.
- **Built** and **Verified:** as the register says, read against commit \`${auditedCommit()}\` and later updates named there. "Verified" is about software and invented children only. It never means that real children learn more.
- **Integrated:** a row counts only when its code is on the \`integration\` branch. The LE1–LE9 work is on \`night-2-candidate\` and later branches, so **no row is integrated through this work yet**.
- **Released:** **none.** Nothing is released to families.

**CAR1 link:** the CAR1 items that name the requirement. ${linked} of ${t.length} are named by at least one item. "None named" means that CAR1, which is older than most of this work, does not name it; it does not mean that CAR1 found nothing near it.

**Owner:** Claude builds every row. "Waits for" names whose approval is still needed.

| Id | Requirement | Built | Verified | Kind of evidence | Needs switch | Group | Waits for | CAR1 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
${t
  .map(
    (r) =>
      `| ${r.id} | ${r.name} | ${r.built} | ${r.verified} | ${r.kind} | ${r.switches.map((s) => `\`${s}\``).join(", ") || "-"} | ${r.waits} | ${r.who} | ${r.car1.join(", ") || "None named"} |`,
  )
  .join("\n")}
`;
  return format(body, { ...(await resolveConfig(path.resolve(TRACE))), parser: "markdown" });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href)
  page().then((p) => writeFileSync(TRACE, p));
