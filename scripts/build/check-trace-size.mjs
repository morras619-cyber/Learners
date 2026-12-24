/**
 * After `next build`: every server page and route must stay well under Vercel's 250 MB function
 * limit, and the two data files the server reads at runtime must be in every bundle that needs
 * them. On 23 December 2026 a dynamic file read made the bundler trace the whole repository
 * (about 750 MB per page) and the preview deployment failed after a green build. This check
 * measures the real trace files (.next/server/**\/*.nft.json), so it fails in CI instead.
 *
 *   node scripts/build/check-trace-size.mjs
 */
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

const LIMIT_MB = 150; // Vercel refuses 250 MB; keep a wide margin.
const RUNTIME_DATA = ["data/exams/blueprints.json", "data/diagnostics/grade6_fractions_ideas.json"];
const NEVER = ["docs/", "mobile/", "design/", "illustration-inbox/", "data/simulation/hidden/"];
// The web Pizza Shop page imports Astra's audited game payload from the phone app's folder.
const ALLOWED = ["mobile/pizzaShopPreviewPayload.json"];
// A build writes the real game into that file in the working folder. The repository must only
// ever hold the small placeholder (founder decision 2, #38 comment 8037029768): the copy in the
// commit being built and the copy staged for the next commit are checked, never the working file.
const PAYLOAD = ALLOWED[0];
const PAYLOAD_STUB = '{"html":null}';

function traces(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    if (e.isDirectory()) return traces(p);
    return p.endsWith(".nft.json") ? [p] : [];
  });
}

const root = process.cwd();
const files = traces(join(root, ".next", "server", "app"));
if (files.length === 0) {
  console.error("No trace files found: run `next build` first.");
  process.exit(1);
}

const problems = [];
let largest = { mb: 0, page: "" };
const dataSeen = new Set();
for (const trace of files) {
  const page = relative(join(root, ".next", "server", "app"), trace).replace(/\.nft\.json$/, "");
  let bytes = 0;
  for (const f of JSON.parse(readFileSync(trace, "utf8")).files) {
    const abs = resolve(dirname(trace), f);
    const rel = relative(root, abs);
    if (RUNTIME_DATA.includes(rel)) dataSeen.add(rel);
    const banned = !ALLOWED.includes(rel) && NEVER.find((n) => rel.startsWith(n));
    if (banned)
      problems.push(`${page}: bundles ${rel} (nothing under ${banned} belongs on the server)`);
    try {
      bytes += statSync(abs).size;
    } catch {
      // Listed but absent (optional native files): not deployed either.
    }
  }
  const mb = bytes / 1e6;
  if (mb > largest.mb) largest = { mb, page };
  if (mb > LIMIT_MB) problems.push(`${page}: ${mb.toFixed(0)} MB (limit ${LIMIT_MB} MB)`);
}
for (const d of RUNTIME_DATA)
  if (!dataSeen.has(d)) problems.push(`${d} is in no server bundle, but the server reads it`);
for (const [where, spec] of [
  ["committed", `HEAD:${PAYLOAD}`],
  ["staged", `:${PAYLOAD}`],
]) {
  // Size first, so a large wrong copy fails with this message rather than overflowing a buffer.
  const size = Number(execFileSync("git", ["cat-file", "-s", spec], { encoding: "utf8" }).trim());
  const blob = size <= 64 ? execFileSync("git", ["show", spec], { encoding: "utf8" }).trim() : "";
  if (blob !== PAYLOAD_STUB)
    problems.push(
      `${PAYLOAD}: the ${where} copy is not the placeholder ${PAYLOAD_STUB} (${size} bytes). ` +
        `Write ${PAYLOAD_STUB} into it, then git add it (and amend the commit if it was committed).`,
    );
}

if (problems.length) {
  const shown = problems.slice(0, 15);
  console.error(`Server bundles refused:\n- ${shown.join("\n- ")}`);
  if (problems.length > shown.length)
    console.error(`... and ${problems.length - shown.length} more.`);
  process.exit(1);
}
console.log(
  `Server bundles fine: ${files.length} traces, largest ${largest.mb.toFixed(1)} MB (${largest.page}); runtime data files included; ${PAYLOAD} is the placeholder in the commit.`,
);
