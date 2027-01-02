/**
 * Vercel "Ignored Build Step" (vercel.json ignoreCommand). Exit 0 = skip this build,
 * exit 1 = build. Phase 0, founder approval 12 December 2026.
 *
 * Second layer only. The first is vercel.json (git.deploymentEnabled): no deployment is created
 * for any branch but integration and main (founder, 1 January 2027, FD-0132). A build skipped
 * here still uses up one of the day's deployments; a branch switched off there does not.
 *
 * A build is skipped when the branch is not one the website is built from, or when every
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
 * The only branches the website is built from (founder, FD-0132, permanent). A special testing
 * branch is added here and in vercel.json only with the founder's explicit approval, and taken
 * out again afterwards (docs/deployment-safety.md, section 12).
 */
export const BUILD_BRANCHES = ["integration", "main"];

/** An unknown branch (Vercel did not say) is not refused here; it can never write to a database. */
export function isNeverBuiltBranch(branch) {
  return Boolean(branch) && !BUILD_BRANCHES.includes(branch);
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
