// BMR7: audit git snapshots, not mutable working-directory bytes. No database access.
const { execFileSync } = require("node:child_process");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");

const LOCK = "data/questions/marking-lock.json";

function compare(backend, mobile, ledger) {
  const errors = [];
  const contained = [];
  let identical = 0;
  if (
    ledger.version !== 1 ||
    !Array.isArray(ledger.exceptions) ||
    JSON.stringify(ledger.backendOnlyPolicy) !== JSON.stringify([LOCK])
  ) {
    throw Error("Invalid BMR7 ledger policy");
  }
  const exceptions = new Map();
  for (const e of ledger.exceptions) {
    if (
      !e.path.startsWith("data/questions/") ||
      e.path === LOCK ||
      !/^[a-f0-9]{40}$/.test(e.backendBlob) ||
      !/^[a-f0-9]{40}$/.test(e.mobileBlob) ||
      e.backendBlob === e.mobileBlob ||
      !e.reason ||
      exceptions.has(e.path)
    ) {
      throw Error("Invalid or duplicate exception: " + e.path);
    }
    exceptions.set(e.path, e);
  }
  if (!backend.has(LOCK)) errors.push("Authoritative backend marking lock missing");
  if (mobile.has(LOCK) && mobile.get(LOCK) !== backend.get(LOCK)) {
    errors.push("Mobile marking lock differs from authoritative backend");
  }
  const paths = [...new Set([...backend.keys(), ...mobile.keys()])].sort();
  for (const p of paths) {
    if (p === LOCK) continue;
    const a = backend.get(p);
    const b = mobile.get(p);
    const e = exceptions.get(p);
    if (a && b && a === b) {
      identical++;
      if (e) errors.push(p + ": resolved historical pair; remove stale exception after review");
    } else if (a && b && e && a === e.backendBlob && b === e.mobileBlob) {
      contained.push(p);
    } else {
      errors.push(
        p +
          ": unreviewed divergence (backend " +
          (a || "missing") +
          ", mobile " +
          (b || "missing") +
          ")",
      );
    }
  }
  for (const p of exceptions.keys()) {
    if (!backend.has(p) && !mobile.has(p)) errors.push(p + ": stale exception for missing file");
  }
  return { identical, contained, errors };
}

function snapshot(root) {
  const sha = execFileSync("git", ["-C", root, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  const raw = execFileSync(
    "git",
    ["-C", root, "ls-tree", "-r", "-z", "HEAD", "--", "data/questions/"],
    { encoding: "utf8" },
  );
  const files = new Map();
  for (const entry of raw.split("\0").filter(Boolean)) {
    const match = /^100(?:644|755) blob ([a-f0-9]{40})\t(data\/questions\/.+)$/.exec(entry);
    if (!match) throw Error("Unexpected tracked question entry: " + entry);
    files.set(match[2], match[1]);
  }
  if (!files.size) throw Error("No tracked question content in " + root);
  return { sha, files };
}

if (require.main === module) {
  const [backendRoot, mobileRoot] = process.argv.slice(2);
  if (!backendRoot || !mobileRoot)
    throw Error("Usage: node check-content.cjs BACKEND_ROOT MOBILE_ROOT");
  const a = snapshot(backendRoot);
  const b = snapshot(mobileRoot);
  const ledger = JSON.parse(
    readFileSync(join(mobileRoot, "docs/mobile/bmr7/content-divergence-ledger.json"), "utf8"),
  );
  const result = compare(a.files, b.files, ledger);
  console.log(
    JSON.stringify(
      {
        backend: a.sha,
        mobile: b.sha,
        backendFiles: a.files.size,
        mobileFiles: b.files.size,
        ...result,
      },
      null,
      2,
    ),
  );
  if (result.errors.length) process.exitCode = 1;
}
module.exports = { compare };
