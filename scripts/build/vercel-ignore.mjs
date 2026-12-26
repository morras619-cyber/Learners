/**
 * Vercel "Ignored Build Step" (vercel.json ignoreCommand). Exit 0 = skip this build,
 * exit 1 = build. Phase 0, founder approval 12 December 2026.
 *
 * A build is skipped when the branch is one the website is never built from, or when every
 * changed file is documentation or belongs to the native phone app, which Vercel does not build. When in doubt (no previous commit to compare with,
 * any git error), it builds. Plain Node with no packages: it runs before npm install.
 */
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

/** Changes that cannot affect the website or its database. */
export function isBuildIrrelevant(file) {
  return (
    file.startsWith("docs/") ||
    file.startsWith("mobile/") ||
    file.startsWith(".github/") ||
    (file.endsWith(".md") && !file.startsWith("src/") && !file.startsWith("data/"))
  );
}

/**
 * Branches the website is never built from (founder, 12 December 2026). The native phone app's
 * branch is built by its own workflows; a website build from it used to import its older
 * question files into the shared database. The CRA work branch and the WUI unified candidate
 * are isolated work in progress (founder, WUI2, 17 December 2026): never built or deployed.
 * vercel.json switches their deployments off as well.
 */
export const NEVER_BUILD_BRANCHES = [
  "learners-mobile-development",
  "learners-cra5a-academic-calendar",
  "wraggies-unified-candidate",
];

export function isNeverBuiltBranch(branch) {
  return NEVER_BUILD_BRANCHES.includes(branch ?? "");
}

export function shouldBuild(changedFiles) {
  if (changedFiles.length === 0) return true; // nothing to compare: build to be safe
  return !changedFiles.every(isBuildIrrelevant);
}

function changedSince(base) {
  const out = execFileSync("git", ["diff", "--name-only", base, "HEAD"], { encoding: "utf8" });
  return out.split("\n").filter(Boolean);
}

function main() {
  const branch = process.env.VERCEL_GIT_COMMIT_REF;
  if (isNeverBuiltBranch(branch)) {
    console.log(`The website is never built from ${branch}: build skipped.`);
    process.exit(0);
  }
  const previous = process.env.VERCEL_GIT_PREVIOUS_SHA;
  let files;
  try {
    files = changedSince(previous || "HEAD^");
  } catch {
    console.log("Could not compare with the previous commit: building.");
    process.exit(1);
  }
  if (shouldBuild(files)) {
    console.log("Website or content files changed: building.");
    process.exit(1);
  }
  console.log("Only documentation or phone-app files changed: build skipped.");
  process.exit(0);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main();
