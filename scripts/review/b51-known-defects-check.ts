/**
 * A-B51-2 read-only check: compares a Vitest JSON report of the slice and route
 * engine-regression files with the pinned lists (SLICE_KNOWN_DEFECTS, B51_ROUTE_KNOWN_DEFECTS)
 * and sorts every test into: confirmed defect, measure, passing (observes behaviour), and NOT
 * OBSERVABLE. It reads the report only; it writes nothing and runs no test.
 *
 *   npx vitest run --project engine-regression \
 *     src/learning/engine-regression/b51-slice1.engine-regression.test.ts \
 *     src/learning/engine-regression/b51-routes.engine-regression.test.ts \
 *     --reporter=default --reporter=json --outputFile.json=<report.json>
 *   npx tsx --tsconfig tsconfig.json scripts/review/b51-known-defects-check.ts <report.json> [--seed N]
 *
 * Columns: confirmed defects, passing tests that observe behaviour, setup checks, G8 measures,
 * NOT OBSERVABLE.
 *
 * On every seed it exits 1 on a fault: a skipped, todo or other status, a missing file, or a
 * confirmed slice failure whose message does not name its children.
 *
 * On the pinned seed (PINNED_SEED, the default) it also exits 1 when:
 *  - a pinned failure passes, an unpinned test fails, or a pinned name is missing;
 *  - an expected pass (B51_EXPECTED_PASSING) is missing or not passing, or an unpinned test
 *    passes;
 *  - a column count or the total differs from B51_PINNED_COUNTS;
 *  - a pinned failure changes label (confirmed <-> NOT OBSERVABLE);
 *  - a slice failure names other children than the pinned ones.
 * On another seed (B51_SEED runs) the lists are not pinned: it prints the differences only.
 */
import { readFileSync } from "node:fs";
import {
  B51_EXPECTED_PASSING,
  B51_PINNED_COUNTS,
  B51_ROUTE_KNOWN_DEFECTS,
  PINNED_SEED,
  SLICE_KNOWN_DEFECTS,
  V43_B51_NOT_OBSERVABLE,
  V43_B51_ROUTES_NOT_OBSERVABLE,
  V43_B51_TESTS,
  SLICE_MEASURED,
} from "../../src/learning/engine-regression/b51-known-defects";

/** As B51_LINES in standard.ts, which cannot be loaded outside a test run. */
const B51_LINES = ["v4.3-b51", "v4.3-b51-joined"];

type Assertion = {
  ancestorTitles: string[];
  title: string;
  status: string;
  failureMessages?: string[];
};
type Report = { testResults: { name: string; assertionResults: Assertion[] }[] };

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith("--"));
if (!file) {
  console.error("usage: b51-known-defects-check.ts <vitest-json-report> [--seed N]");
  process.exit(2);
}
const seedAt = args.indexOf("--seed");
const seed = seedAt >= 0 ? Number(args[seedAt + 1]) : PINNED_SEED;
const pinnedSeed = seed === PINNED_SEED;

const report = JSON.parse(readFileSync(file, "utf8")) as Report;
const files = report.testResults.filter((f) =>
  /b51-(slice1|routes)\.engine-regression\.test\.ts$/.test(f.name),
);
const allTests = files
  .flatMap((f) => f.assertionResults)
  .map((a) => ({
    name: [...a.ancestorTitles, a.title].join(" > "),
    title: a.title,
    status: a.status,
    message: (a.failureMessages ?? []).join("\n"),
  }));

/** The #51 lines are checked apart (below), so the older engines' pins are read as they always were. */
const isB51 = (t: { name: string }) => /: v4\.3-b51(-joined)?,/.test(t.name);
const tests = allTests.filter((t) => !isB51(t));

const sliceName = (scenario: string, title: string) => {
  const [version, order] = scenario.split(" ");
  return `A-B51-2 slice 1: ${version}, ties ${order}, selection seed ${seed} (drafts off, founder approval applied) > ${title}`;
};
const pinned = new Set<string>([
  ...SLICE_KNOWN_DEFECTS.flatMap((d) => [
    ...Object.entries(d.fails)
      .filter(([, kids]) => kids && kids.length)
      .map(([s]) => sliceName(s, d.title)),
    ...(d.notObservable ?? []).map((s) => sliceName(s, d.title)),
  ]),
  ...B51_ROUTE_KNOWN_DEFECTS.map((d) => d.test),
]);
const expectNotObservable = new Set<string>([
  ...SLICE_KNOWN_DEFECTS.flatMap((d) => (d.notObservable ?? []).map((s) => sliceName(s, d.title))),
  ...B51_ROUTE_KNOWN_DEFECTS.filter((d) =>
    d.note.startsWith("A-B51-2, NOT OBSERVABLE (not a confirmed defect)"),
  ).map((d) => d.test),
]);
const measured = new Set(SLICE_MEASURED.map((m) => m.title));

const notObservable = (t: (typeof tests)[number]) =>
  t.status === "failed" ? /not observable/i.test(t.message) : /not observable today/i.test(t.title);
/** The setup checks (every family reaches the request): needed, but they observe no #51 rule. */
const SETUP = /^runs the version, and every family reaches the request for a grown-up$/;
const columns = {
  confirmed: [] as string[],
  passing: [] as string[],
  setup: [] as string[],
  measured: [] as string[],
  notObservable: [] as string[],
  other: [] as string[],
};
for (const t of tests) {
  if (t.status !== "passed" && t.status !== "failed") columns.other.push(`${t.status}: ${t.name}`);
  else if (measured.has(t.title)) columns.measured.push(`${t.status}: ${t.name}`);
  else if (notObservable(t)) columns.notObservable.push(t.name);
  else if (t.status === "failed") columns.confirmed.push(t.name);
  else if (SETUP.test(t.title)) columns.setup.push(t.name);
  else columns.passing.push(t.name);
}

// Structural faults fail on every seed: a skipped, todo or other status, a missing file, or a
// slice failure whose message does not name its children in the expected form.
const faults = [
  ...columns.other.map((n) => `not run to a pass or a failure (${n})`),
  ...(files.length === 2 ? [] : [`expected both slice and route files, found ${files.length}`]),
  ...SLICE_KNOWN_DEFECTS.flatMap((d) =>
    Object.keys(d.fails).flatMap((scenario) => {
      const t = tests.find((x) => x.name === sliceName(scenario, d.title));
      if (!t || t.status !== "failed" || notObservable(t)) return [];
      return /children: ([^\n]*?): expected/.test(t.message)
        ? []
        : [`a confirmed slice failure does not name its children: ${t.name}`];
    }),
  ),
];

// The expected passes are pinned by name (seed 20270301; another seed's slice names carry it).
const forSeed = (n: string) =>
  n.replace(`selection seed ${PINNED_SEED} `, `selection seed ${seed} `);
const expectedPassing = new Set(B51_EXPECTED_PASSING.map(forSeed));
const counts = {
  total: tests.length,
  confirmed: columns.confirmed.length,
  passing: columns.passing.length,
  setup: columns.setup.length,
  measured: columns.measured.length,
  notObservable: columns.notObservable.length,
};

const names = new Set(tests.map((t) => t.name));
const problems = [
  ...[...expectedPassing]
    .filter((n) => !tests.some((t) => t.name === n && t.status === "passed"))
    .map((n) => `expected pass missing or not passing: ${n}`),
  ...tests
    .filter((t) => t.status === "passed" && !expectedPassing.has(t.name))
    .map((t) => `unpinned pass: ${t.name}`),
  ...Object.entries(B51_PINNED_COUNTS)
    .filter(([k, v]) => counts[k as keyof typeof counts] !== v)
    .map(([k, v]) => `count ${k}: pinned ${v}, run ${counts[k as keyof typeof counts]}`),
  ...tests
    .filter((t) => pinned.has(t.name) && t.status !== "failed")
    .map((t) => `pinned failure now ${t.status}: ${t.name}`),
  ...tests
    .filter((t) => !pinned.has(t.name) && t.status === "failed")
    .map((t) => `unpinned failure: ${t.name}`),
  ...[...pinned].filter((n) => !names.has(n)).map((n) => `pinned name missing: ${n}`),
  // A pinned failure must stay in its column: NOT OBSERVABLE pins must not see a defect, and
  // confirmed pins must not turn into "saw nothing".
  ...tests
    .filter((t) => t.status === "failed" && pinned.has(t.name))
    .flatMap((t) => {
      const want = expectNotObservable.has(t.name);
      return want === notObservable(t)
        ? []
        : [
            `pinned as ${want ? "NOT OBSERVABLE" : "a confirmed defect"}, run is ${want ? "a confirmed defect" : "NOT OBSERVABLE"}: ${t.name}`,
          ];
    }),
  // Slice failures also name their children ("children: A, B"): they must be the pinned ones.
  ...SLICE_KNOWN_DEFECTS.flatMap((d) =>
    Object.entries(d.fails).flatMap(([scenario, kids]) => {
      const t = tests.find((x) => x.name === sliceName(scenario, d.title));
      const got = t && /children: ([^\n]*?): expected/.exec(t.message)?.[1];
      // A missing or unnamed failure is reported above (as a missing pin or a fault).
      if (!t || t.status !== "failed" || got === undefined || got === null) return [];
      const want = [...(kids ?? [])].sort().join(", ");
      const have = got.split(", ").filter(Boolean).sort().join(", ");
      return have === want
        ? []
        : [`children differ (${scenario}, ${d.title}): pinned [${want}], run [${have}]`];
    }),
  ),
];

console.log(
  `seed ${seed}${pinnedSeed ? " (pinned)" : " (not pinned: differences are reported only)"}`,
);
console.log(`tests ${counts.total}`);
console.log(`confirmed defects (failing, observed): ${counts.confirmed}`);
console.log(`passing tests that observe behaviour: ${counts.passing}`);
console.log(`setup checks (passing; observe no #51 rule): ${counts.setup}`);
console.log(`G8 measures (pinned measure, not a defect): ${counts.measured}`);
console.log(
  `NOT OBSERVABLE (failing, or pinned openly as refused; never counted as verified): ${counts.notObservable}`,
);
if (args.includes("--list"))
  for (const [k, v] of Object.entries(columns)) for (const n of v) console.log(`${k}\t${n}`);
// The #51 lines (A-B51-3 step 10; WP05), each held to the same pins: exactly the pinned checks fail, each because it saw nothing.
for (const line of B51_LINES) {
  const b51Tests = allTests.filter((t) => t.name.includes(`: ${line},`));
  const b51Unseen = new Set(V43_B51_NOT_OBSERVABLE.map((x) => x.title));
  const b51RoutesUnseen = new Set(V43_B51_ROUTES_NOT_OBSERVABLE.map((x) => x.title));
  const b51Failed = b51Tests.filter((t) => t.status === "failed");
  // It passes only because the route tests it names exist: never counted as observed here.
  const b51Named = b51Tests.filter(
    (t) => t.status === "passed" && /NOT OBSERVABLE here/.test(t.title),
  );
  console.log(
    `${line}: tests ${b51Tests.length}, passing ${b51Tests.filter((t) => t.status === "passed").length - b51Named.length}, named as NOT OBSERVABLE here ${b51Named.length}, NOT OBSERVABLE (failing, never counted as verified) ${b51Failed.filter(notObservable).length}, observed failures ${b51Failed.filter((t) => !notObservable(t)).length}`,
  );
  if (b51Tests.length !== V43_B51_TESTS)
    faults.push(`${line}: expected ${V43_B51_TESTS} tests, found ${b51Tests.length}`);
  const b51Titles = new Set(b51Tests.map((t) => t.title));
  for (const t of [...b51Unseen, ...b51RoutesUnseen])
    if (!b51Titles.has(t)) faults.push(`${line}: missing from the report: ${t}`);
  for (const t of b51Tests) {
    const pin = (/slice 1/.test(t.name) ? b51Unseen : b51RoutesUnseen).has(t.title);
    if (t.status !== "passed" && t.status !== "failed") faults.push(`not run: ${t.name}`);
    else if (t.status === "failed" && !notObservable(t)) problems.push(`${line} fails: ${t.name}`);
    else if (t.status === "failed" && !pin) problems.push(`${line} saw nothing: ${t.name}`);
    else if (t.status === "passed" && pin) problems.push(`${line} now observes: ${t.name}`);
  }
}
if (faults.length) {
  console.log(`FAULT (${faults.length}):\n  ${faults.join("\n  ")}`);
}
if (problems.length)
  console.log(
    `${pinnedSeed ? "MISMATCH" : "differences from the seed-" + PINNED_SEED + " pins"} (${problems.length}):\n  ${problems.join("\n  ")}`,
  );
if (faults.length || (pinnedSeed && problems.length)) process.exit(1);
if (!problems.length) console.log("matches the pinned lists");
