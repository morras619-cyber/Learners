/**
 * Builds docs/review/le-trace.md: one row for each of the 250 approved requirements, with its
 * states kept apart (LE9.03, LE9.04, LE9.36, LE9.37). Nothing is judged here: built and verified
 * come from docs/review/le-register.md, what waits from docs/review/le-outstanding.md, and the
 * CAR1 links (LE3.22, LE9.02) from docs/reconciliation/car1/register.json and, for requirements it
 * does not name, the hand-made docs/review/le-car1-links.json. The acceptance checks, founder
 * decisions and GitHub issues of each row (LE9.02, LE9.36) come from docs/review/le-row-links.json.
 *   npx tsx --tsconfig tsconfig.json scripts/review/le-trace.ts
 * That also reads git (full history needed) and stores the last change of every test file named as
 * evidence in docs/review/le-evidence.json. The page is made from that stored file, so the test
 * needs no git history: GitHub checks out one commit only.
 * `le-trace.test.ts` fails when the page is out of date or a requirement is missing.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { format, resolveConfig } from "prettier";

const SPECS = "docs/specs/learner-experience";
export const TRACE = "docs/review/le-trace.md";
export const EVIDENCE = "docs/review/le-evidence.json";
const LINKS = "docs/review/le-car1-links.json";
const ROW_LINKS = "docs/review/le-row-links.json";
const DECISIONS = "docs/decisions/register.md";
const read = (f: string) => readFileSync(f, "utf8");

/**
 * The last finished full run on GitHub, typed from its page: "Required full CI", success. Change it
 * only when a newer full run has finished with success. PR #72 merged exactly these files.
 */
export const GREEN = { commit: "600cc64", run: "51843196592", date: "25 December 2026" };
/** The newest commit of the integration branch, typed: the merge of PR #74. */
export const INTEGRATION = "a89da9c";

/** Tests that a full run does not run, and why. */
const outsideRun = (f: string) =>
  f.startsWith("mobile/")
    ? "phone tests have their own check"
    : f.includes(".engine-regression.")
      ? "run by hand"
      : f === "e2e/full-journey.spec.ts"
        ? "run by hand, on its own server"
        : null;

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

const TEST_FILE = /\.(test|spec)\.(tsx?|c?js)$/;
let known: string[] | undefined;
const testFiles = () =>
  (known ??= ["src", "e2e", "scripts", "mobile/tests"].flatMap((d) =>
    readdirSync(d, { recursive: true, encoding: "utf8" })
      .map((f) => `${d}/${f}`)
      .filter((f) => TEST_FILE.test(f)),
  ));

/**
 * The test files a register row names as evidence, as full paths. A short name must fit exactly one
 * file. "Browser test" is e2e/intelligent-home.spec.ts, as the register says.
 */
export function namedTests(evidence: string, all = testFiles()): string[] {
  const names: string[] = evidence.match(/[\w./\-[\]]+\.(?:test|spec)\.(?:tsx?|c?js)\b/g) ?? [];
  if (/browser test/i.test(evidence)) names.push("e2e/intelligent-home.spec.ts");
  const folders = [...evidence.matchAll(/`([\w./-]+\/)\*`/g)].flatMap(([, dir]) => {
    const inside = all.filter((f) => f.startsWith(dir));
    if (!inside.length) throw new Error(`The register names ${dir}*, which has no test file.`);
    return inside;
  });
  const found = names.map((n) => {
    const fits = all.filter((f) => f === n || f.endsWith(`/${n}`));
    if (fits.length !== 1)
      throw new Error(`The register names ${n}, which fits ${fits.length} files (1 needed).`);
    return fits[0];
  });
  return [...new Set([...found, ...folders])].sort();
}

type Facts = {
  commit: string;
  date: string;
  /** Compared with the last full run, and with the integration branch. */
  green: "same" | "changed" | "new";
  integration: "same" | "changed" | "new";
};
export type Evidence = { asOf: string; asOfDate: string; files: Record<string, Facts> };

/** Reads git. Refuses to guess: a missing commit or an unsaved change stops it. */
export function evidenceFromGit(): Evidence {
  const git = (...a: string[]) =>
    execFileSync("git", a, { encoding: "utf8", env: { ...process.env, TZ: "UTC" } }).trim();
  const files = [
    ...new Set(rows("docs/review/le-register.md").flatMap((r) => namedTests(r[3]))),
  ].sort();
  if (git("rev-parse", "--is-shallow-repository") === "true")
    throw new Error("This copy has no full git history, so dates cannot be read.");
  if (git("status", "--porcelain", "--", ...files))
    throw new Error("Commit the changed test files first.");
  const at = (commit: string, f: string) =>
    git("ls-tree", commit, "--", `:(literal)${f}`).split(/\s/)[2];
  const versus = (commit: string, f: string) => {
    const then = at(commit, f);
    return !then ? "new" : then === at("HEAD", f) ? "same" : "changed";
  };
  git("cat-file", "-e", `${GREEN.commit}^{commit}`);
  git("cat-file", "-e", `${INTEGRATION}^{commit}`);
  const last = (...f: string[]) => {
    const line = git("log", "-1", "--format=%h %cd", "--date=format-local:%Y-%m-%d", ...f);
    const [commit, date] = line.split(" ");
    return { commit, date };
  };
  const head = last();
  return {
    asOf: head.commit,
    asOfDate: head.date,
    files: Object.fromEntries(
      files.map((f) => [
        f,
        {
          ...last("--", `:(literal)${f}`),
          green: versus(GREEN.commit, f),
          integration: versus(INTEGRATION, f),
        },
      ]),
    ),
  };
}

type Links = {
  relations: Record<string, string>;
  links: Record<string, { relation: string; car1: string[]; note: string }>;
  conflicts: { le: string[]; car1: string[]; files: string[]; finding: string; ask: string }[];
};
export const links = () => JSON.parse(read(LINKS)) as Links;

/** What is wrong with the hand-made CAR1 links: an unknown id, a missing row or a missing file. */
export function linkProblems(l: Links, ids: string[], car1: { id: string }[]): string[] {
  const text = JSON.stringify(car1);
  const items = new Set(car1.map((c) => c.id));
  const unknown = (where: string, cars: string[]) =>
    cars.filter((c) => !items.has(c)).map((c) => `${where}: no CAR1 item ${c}`);
  return [
    ...ids
      .filter((id) => !text.includes(id) && !l.links[id])
      .map((id) => `${id}: named by no CAR1 item, and not in ${LINKS}`),
    ...Object.entries(l.links).flatMap(([id, v]) => [
      ...(ids.includes(id) ? [] : [`${id}: no such requirement`]),
      ...(l.relations[v.relation] ? [] : [`${id}: no such relation ${v.relation}`]),
      ...((v.relation === "none") === (v.car1.length === 0) ? [] : [`${id}: items and relation`]),
      ...(v.note ? [] : [`${id}: no note`]),
      ...unknown(id, v.car1),
    ]),
    ...l.conflicts.flatMap((c) => [
      ...c.le.filter((id) => !ids.includes(id)).map((id) => `conflict: no requirement ${id}`),
      ...c.files.filter((f) => !existsSync(f)).map((f) => `conflict: no file ${f}`),
      ...unknown("conflict", c.car1),
    ]),
  ];
}

type RowLinks = {
  issues: Record<string, { title: string; state: string }>;
  rows: Record<string, { checks: string[]; decisions: string[]; issues: number[] }>;
};
export const rowLinks = () => JSON.parse(read(ROW_LINKS)) as RowLinks;

/**
 * Every acceptance check that exists: the numbered ones, read from the first cell of a table row,
 * and the points of LE1, which has no numbers (LE1-1 is its first point).
 */
export function acceptanceChecks(): string[] {
  return readdirSync(SPECS)
    .filter((f) => /^LE\d/.test(f))
    .sort()
    .flatMap((f) => {
      const text = read(`${SPECS}/${f}`);
      if (!f.startsWith("LE1-")) return [...text.matchAll(/^\| (LE\d-AC\d\d) /gm)].map((m) => m[1]);
      const part = text.split(/^## /m).find((p) => p.startsWith("Proposed acceptance checks"))!;
      return part.match(/^- /gm)!.map((_, i) => `LE1-${i + 1}`);
    });
}

/** Every founder decision in the register, and whether a later one replaced it completely. */
export const decisions = () =>
  new Map(
    read(DECISIONS)
      .split(/^### (?=FD-\d{4} )/m)
      .slice(1)
      .map((d) => [d.slice(0, 7), { superseded: /Status:\s+Superseded/.test(d) }]),
  );

/** What is wrong with the hand-made row links: a missing row, or a link to something not there. */
export function rowLinkProblems(l: RowLinks, ids: string[]): string[] {
  const checks = new Set(acceptanceChecks());
  const known = decisions();
  const used = new Set(Object.values(l.rows).flatMap((r) => r.issues.map(String)));
  return [
    ...ids.filter((id) => !l.rows[id]).map((id) => `${id}: not in ${ROW_LINKS}`),
    ...Object.entries(l.rows).flatMap(([id, r]) => [
      ...(ids.includes(id) ? [] : [`${id}: no such requirement`]),
      ...r.checks.filter((c) => !checks.has(c)).map((c) => `${id}: no check ${c}`),
      ...r.decisions.filter((d) => !known.has(d)).map((d) => `${id}: no decision ${d}`),
      ...r.issues.filter((n) => !l.issues[n]).map((n) => `${id}: no title for issue #${n}`),
      ...[r.checks, r.decisions, r.issues]
        .filter((x) => new Set<string | number>(x).size !== x.length)
        .map(() => `${id}: a link is named twice`),
    ]),
    ...Object.keys(l.issues)
      .filter((n) => !used.has(n))
      .map((n) => `issue #${n}: no row uses it`),
  ];
}

export function trace() {
  const waits = new Map(rows("docs/review/le-outstanding.md").map((r) => [r[0], r]));
  const car1 = JSON.parse(read("docs/reconciliation/car1/register.json")) as {
    id: string;
    le_reconciliation?: unknown;
  }[];
  const register = rows("docs/review/le-register.md");
  const l = links();
  const rl = rowLinks();
  const wrong = linkProblems(
    l,
    register.map((r) => r[0]),
    car1,
  ).concat(
    rowLinkProblems(
      rl,
      register.map((r) => r[0]),
    ),
  );
  if (wrong.length) throw new Error(wrong.join("\n"));
  return register.map(([id, name, state, evidence, missing]) => {
    const letter = state[0];
    const wait = waits.get(id);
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
      link: l.links[id],
      tests: namedTests(evidence),
      limits: [state.replace(/^[A-Z]\s*/, "").replace(/^,\s*/, ""), missing]
        .filter((x) => x && !/^[–-]$/.test(x))
        .join(". "),
      ...rl.rows[id],
    };
  });
}

/** Rows ready for a compact table: Prettier would pad every row to the widest cell. */
const table = (head: string[], body: string[][]) =>
  `<!-- prettier-ignore-start -->
${[head, head.map(() => "---"), ...body].map((r) => `| ${r.join(" | ")} |`).join("\n")}
<!-- prettier-ignore-end -->`;

const ticks = (l: string[]) => l.map((x) => `\`${x}\``).join(", ");
const NONE = "none found";
const base = (f: string) => `\`${path.basename(f)}\``;

export async function page() {
  const t = trace();
  const { asOf, asOfDate, files } = JSON.parse(read(EVIDENCE)) as Evidence;
  const { relations, conflicts } = links();
  const linked = t.filter((r) => r.car1.length).length;
  const rest = t.filter((r) => !r.car1.length);
  const ran = (f: string) =>
    outsideRun(f) ? "outside" : files[f].green === "same" ? "ran" : files[f].green;
  const inRun = (tests: string[]) => {
    const some = (k: string) => tests.filter((f) => ran(f) === k);
    if (tests.every((f) => ran(f) === "ran")) return "Yes, all";
    return [
      ["ran", "Yes"],
      ["changed", "Changed since"],
      ["new", "New since"],
      ["outside", "Not part of it"],
    ]
      .filter(([k]) => some(k).length)
      .map(([k, word]) => `${word}: ${some(k).map(base).join(", ")}`)
      .join(". ");
  };
  const onIntegration = (tests: string[]) =>
    tests.every((f) => files[f].integration === "same")
      ? "Same"
      : tests.every((f) => files[f].integration === "new")
        ? "Not there yet"
        : "Newer here";
  const withTests = t.filter((r) => r.tests.length);
  const none = t.filter((r) => !r.tests.length);
  const verified = withTests.filter((r) => r.verified.startsWith("Yes"));
  const covered = verified.filter((r) => inRun(r.tests) === "Yes, all");
  const count = (word: string) => withTests.filter((r) => onIntegration(r.tests) === word).length;
  const checks = acceptanceChecks();
  const linkedChecks = new Set(t.flatMap((r) => r.checks));
  const unlinked = checks.filter((c) => !linkedChecks.has(c));
  const old = decisions();
  const { issues } = rowLinks();
  /** One line of the count: rows with a link, rows without, and the number of links. */
  const tally = (what: string, of: (r: (typeof t)[number]) => unknown[]) => [
    what,
    String(t.filter((r) => of(r).length).length),
    String(t.filter((r) => !of(r).length).length),
    String(t.flatMap(of).length),
  ];
  const body = `# LE1–LE9: one row for each approved requirement

Made by \`scripts/review/le-trace.ts\` from the records; do not edit by hand. The evidence itself (test names) is in \`le-register.md\`. What waits, and why, is in \`le-outstanding.md\`.

**What each state means (LE9.04). They are never mixed:**

- **Approved:** all ${t.length} requirements are approved product direction. That is not approval of the finished software.
- **Built** and **Verified:** as the register says, read against commit \`${auditedCommit()}\` and later updates named there. "Verified" is about software and invented children only. It never means that real children learn more.
- **Integrated:** two parts of this work are merged into \`integration\`: PR #72 (\`2ba73a2\`, 25 December 2026, 21:07 UTC) and PR #74 (\`${INTEGRATION}\`, the same day, 22:33 UTC). The work after that is on \`le-complete\` only. Table 2 says, for each row, whether its named **test files** are the same there. It does not compare the app's own code, so "Same" is a sign, not proof, that the whole row is integrated.
- **Released:** **none.** Nothing is released to families.

**Owner:** Claude builds every row. "Waits for" names whose approval is still needed.

## 1. State, and the link to CAR1

**CAR1 link:** ${linked} of ${t.length} requirements are named by at least one CAR1 item. Part of those links are CAR1's own candidate links. The other ${rest.length} were compared by hand; the words after the ids say how they relate, and section 3 says why.

${table(
  [
    "Id",
    "Requirement",
    "Built",
    "Verified",
    "Kind of evidence",
    "Needs switch",
    "Group",
    "Waits for",
    "CAR1",
  ],
  t.map((r) => [
    r.id,
    r.name,
    r.built,
    r.verified,
    r.kind,
    ticks(r.switches) || "-",
    r.waits,
    r.who,
    r.car1.length ? r.car1.join(", ") : `${r.link.car1.join(", ") || "-"} (${r.link.relation})`,
  ]),
)}

## 2. The evidence for each row: commit, date, settings and limits

**The last finished full run:** GitHub's "Required full CI" on commit \`${GREEN.commit}\`, run ${GREEN.run}, ${GREEN.date}: success. This is one figure for the whole suite, typed from that run. PR #72 merged exactly the same files. No newer full run on \`le-complete\` is claimed here.

- **Content in that run:** the files of the same commit, content version \`b8f5eab8\` (\`deploy/database-approval.json\`). Some content files changed after it.
- **Settings in that run:** made-up families, a throwaway database, drafts allowed. "Settings" below names a switch that the row needs, as the register marks it; section 3 lists rows where that mark is missing. All switches named are off by default and refused in production.
- **Not in that run:** phone tests (\`mobile/tests\`; they have their own check, whose result is not recorded here), the engine tests run by hand, and the long family journey.

**Read each date with care.** It is the last commit that changed the test file, read from git at \`${asOf}\` (${asOfDate}, UTC). It is **not** proof that the test passed there. "Yes, all" means that every named test file was in the full run in exactly this form. The app's own code may have changed since, so only a new full run can say that it still passes.

**In short:** ${withTests.length} rows name a test file. Of the ${verified.length} verified rows among them, ${covered.length} have every named file in that run, unchanged. The other ${verified.length - covered.length} have at least one file that is newer, new or not part of it, so they still need a finished run. On \`integration\` the named test files are the same for ${count("Same")} rows, older for ${count("Newer here")}, and not there for ${count("Not there yet")}.

**${none.length} rows name no test file:** ${none.map((r) => r.id).join(", ")}. Verified among them: ${
    none
      .filter((r) => r.verified.startsWith("Yes"))
      .map((r) => r.id)
      .join(", ") || "none"
  }.

${table(
  [
    "Id",
    "Test files, with the last commit that changed each",
    "In the last full run?",
    "On integration",
    "Settings",
    "Limits",
  ],
  t.map((r) => [
    r.id,
    r.tests.map((f) => `${base(f)} ${files[f].commit}, ${files[f].date}`).join("; ") ||
      "Names no test file",
    r.tests.length ? inRun(r.tests) : "-",
    r.tests.length ? onIntegration(r.tests) : "-",
    r.switches.length ? `${ticks(r.switches)} on` : "Default",
    r.limits || "Software and invented children only",
  ]),
)}

## 3. Compared with CAR1

Hand-made in \`${LINKS}\` by Claude, who also built the software; not yet checked by anyone else. CAR1 was written on 23 December 2026, before most of this work. ${Object.entries(
    relations,
  )
    .map(([k, v]) => `**${k}** (${rest.filter((r) => r.link.relation === k).length}): ${v}`)
    .join(". ")}.

### Where the register says "Verified" and a CAR1 finding is still true

These are findings, not corrections: no row's state was changed because of them. Each needs someone to look at the row again.

${table(
  ["Requirement", "CAR1", "What does not fit", "What would settle it", "Seen in"],
  conflicts.map((c) => [c.le.join(", "), c.car1.join(", "), c.finding, c.ask, ticks(c.files)]),
)}

### The ${rest.length} requirements that CAR1 does not name

${table(
  ["Id", "Nearest CAR1 items", "Relation", "Why"],
  rest.map((r) => [r.id, r.link.car1.join(", ") || "-", r.link.relation, r.link.note]),
)}

## 4. Acceptance checks, founder decisions and issues for each row

Hand-made in \`${ROW_LINKS}\` by Claude, who also built the software; not yet checked by anyone else. A link means "about the same subject". It does **not** mean that the check has passed, that the decision approves the finished work, or that the issue is done.

- **Acceptance checks** are the numbered checks in the LE documents (${checks.filter((c) => c.includes("-AC")).length}: ${checks.filter((c) => /^LE[2-8]-AC/.test(c)).length} in LE2 to LE8 and ${checks.filter((c) => c.startsWith("LE9-AC")).length} in LE9). They are proposed checks. LE1 has no numbers, so LE1-1 to LE1-${checks.filter((c) => c.startsWith("LE1-")).length} are our own numbers for its points, in the order they stand.
- **Decisions** are in \`${DECISIONS}\`. All requirements also rest on the founder's approval of LE1 to LE9 themselves, which has no FD number.
- **Issues:** #67 follows all ${t.length} requirements together. It is named in a row only where it speaks about that requirement itself.
- **"${NONE}"** means that we read the lists and found nothing that clearly fits. It is a gap to look at, not a mistake in the row.
- **Still missing for LE9.36:** the research source of each row (private research, #52, was not read) and the device each check was done on.

${table(
  ["Kind of link", "Rows with one or more", `Rows with "${NONE}"`, "Links"],
  [
    tally("Acceptance checks", (r) => r.checks),
    tally("Founder decisions", (r) => r.decisions),
    tally("GitHub issues", (r) => r.issues),
    tally("Any of the three", (r) => [...r.checks, ...r.decisions, ...r.issues]),
  ],
)}

**Acceptance checks that no row points to:** ${unlinked.join(", ") || "none"}.

${table(
  ["Id", "Requirement", "Acceptance checks", "Founder decisions", "Issues"],
  t.map((r) => [
    r.id,
    r.name,
    r.checks.join(", ") || NONE,
    r.decisions.map((d) => (old.get(d)!.superseded ? `${d} (replaced)` : d)).join(", ") || NONE,
    r.issues.map((n) => `#${n}`).join(", ") || NONE,
  ]),
)}

### The issues named above

Titles and states as on GitHub on 26 December 2026. They are not updated by the script.

${table(
  ["Issue", "Title", "State then"],
  Object.entries(issues).map(([n, i]) => [`#${n}`, i.title, i.state]),
)}
`;
  return format(body, { ...(await resolveConfig(path.resolve(TRACE))), parser: "markdown" });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const evidence = JSON.stringify(evidenceFromGit());
  void (async () => {
    const options = await resolveConfig(path.resolve(EVIDENCE));
    writeFileSync(EVIDENCE, await format(evidence, { ...options, parser: "json" }));
    writeFileSync(TRACE, await page());
  })();
}
