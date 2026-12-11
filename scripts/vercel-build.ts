/**
 * Build steps on Vercel. If no real database is connected yet (DATABASE_URL missing or a
 * placeholder pointing at localhost), the database steps are skipped so the test link still
 * builds. The app itself works without a database until features that store data arrive.
 *
 * Preview builds only: if the seed is refused because stored wording changed (for example a
 * curriculum plan replaced by a newer DBE document), the preview database, which holds made-up
 * data only, is wiped and loaded fresh. Production is never reset (see preview-reset.ts).
 */
import { execSync, spawnSync } from "node:child_process";
import { mayResetPreviewDatabase } from "./preview-reset";

const run = (cmd: string) => execSync(cmd, { stdio: "inherit" });

function hasRealDatabase(): boolean {
  const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
  if (!url) return false;
  try {
    const host = new URL(url).hostname;
    return !["localhost", "127.0.0.1", ""].includes(host) && !url.includes("placeholder");
  } catch {
    return false;
  }
}

/** Runs the seed, showing its output, and returns whether it worked plus what it printed. */
function seed(): { ok: boolean; output: string } {
  const result = spawnSync("tsx", ["scripts/db/seed.ts"], { encoding: "utf8", shell: true });
  process.stdout.write(result.stdout ?? "");
  process.stderr.write(result.stderr ?? "");
  return { ok: result.status === 0, output: `${result.stdout ?? ""}\n${result.stderr ?? ""}` };
}

run("prisma generate");
if (hasRealDatabase()) {
  run("prisma migrate deploy");
  const first = seed();
  if (!first.ok) {
    if (!mayResetPreviewDatabase(process.env.VERCEL_ENV, first.output)) {
      throw new Error("The database seed failed (see the output above).");
    }
    console.log(
      "Preview only: the stored content differs from the new content, so the preview database " +
        "(made-up data only) is wiped and loaded fresh.",
    );
    run("prisma migrate reset --force");
    if (!seed().ok) throw new Error("The database seed failed after the preview reset.");
  }
} else {
  console.log("No real database connected yet: skipping migrations and seed.");
}
run("next build");
