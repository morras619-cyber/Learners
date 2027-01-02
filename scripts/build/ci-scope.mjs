/**
 * CI scope (WUI2 CI efficiency review, 17 December 2026; docs/integration/wui2-ci-efficiency.md).
 * Reads changed file paths (one per line) on stdin. Exit 0 = every file is "light" (documentation
 * or graphics nothing tests read), so the push needs only the static checks. Exit 1 = run the full
 * CI. When in doubt the answer is full. Plain Node, no packages.
 */
import { pathToFileURL } from "node:url";

/**
 * Folders under docs/ that tests or the content fingerprint read: changes there always run the
 * full CI. scripts/build/ci-scope.test.ts fails if a test starts reading another docs/ or design/
 * path that this list does not cover.
 */
export const DOCS_READ_BY_TESTS = [
  "docs/review/",
  "docs/sources/",
  "docs/standards/",
  "docs/specs/master-teaching-library/",
  // WUI4: CRA registry, release-candidate proposal and learner-schema guard records.
  "docs/specs/cra5e1/",
  "docs/specs/cra5c1-source-reconciliation.md",
  // WP05: src/learning/engine/b51/joined.test.ts compares this table with the rules.
  "docs/specs/brain-versions.md",
  "docs/recovery/",
  // One record per LE requirement (scripts/review/le-trace.test.ts).
  "docs/reconciliation/car1/",
  "docs/specs/learner-experience/",
  // MIF1.1: the research reference check (src/teaching/reference-check.test.ts).
  "docs/research/",
  // G4.1: scripts/review/g4-base-ten.test.ts reads the base-ten generator and masters.
  "docs/design/intelligent-teaching/manipulatives/",
  // G4.2: scripts/review/g4-number-line.test.ts reads the number-line module and previews.
  "docs/design/intelligent-teaching/number-lines/",
  // G5.1: scripts/review/g5-d1.test.ts reads the G2 views and the G3 mascot manifest.
  "docs/design/intelligent-teaching/source/",
  "docs/design/intelligent-teaching/teachers/manifest.json",
  // A1: scripts/review/a1-living-mascot.test.ts checks Astra's A1.12 library and the artwork it animates.
  "docs/design/intelligent-teaching/A1.12/",
  "docs/design/intelligent-teaching/A1.15/",
  "docs/design/intelligent-teaching/teachers/",
  // A1 founder decision: the same test checks the reason and Astra's brief are recorded.
  "docs/design/living-mascot-integration.md",
  "docs/open-questions.md",
  // scripts/review/le-trace.ts reads the decisions, and its test checks the page is up to date.
  "docs/decisions/register.md",
  // FD-0090: src/lib/feature-switches.test.ts checks that every switch is in the register.
  "docs/release/feature-switches.md",
];

const IMAGE = /\.(png|jpe?g|webp|gif|avif)$/i;

export function isLightPath(file) {
  if (DOCS_READ_BY_TESTS.some((dir) => file.startsWith(dir))) return false;
  if (file.startsWith("docs/")) return true;
  // The test-environment request file only starts a temporary environment; nothing reads it.
  if (file === ".github/test-environment-request") return true;
  if (file.startsWith("design/")) return true;
  // G5.1: scripts/review/g5-d1.test.ts checks every teacher pose picture.
  if (file.startsWith("mobile/assets/mascots/poses/")) return false;
  if (file.startsWith("mobile/assets/") && IMAGE.test(file)) return true;
  // Markdown outside code, content, agent instructions and the folders above.
  if (
    file.endsWith(".md") &&
    !["src/", "data/", "prisma/", "scripts/", ".claude/", ".github/", "mobile/"].some((d) =>
      file.startsWith(d),
    )
  )
    return true;
  return false;
}

export function isLightChange(files) {
  return files.length > 0 && files.every(isLightPath);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  let input = "";
  process.stdin.on("data", (d) => (input += d));
  process.stdin.on("end", () => {
    const files = input
      .split("\n")
      .map((f) => f.trim())
      .filter(Boolean);
    const light = isLightChange(files);
    console.log(`${files.length} changed file(s): ${light ? "light" : "full"} CI.`);
    process.exit(light ? 0 : 1);
  });
}
