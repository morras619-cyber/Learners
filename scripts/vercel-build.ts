/**
 * Build steps on Vercel. If no real database is connected yet (DATABASE_URL missing or a
 * placeholder pointing at localhost), the database steps are skipped so the test link still
 * builds. The app itself works without a database until features that store data arrive.
 *
 * A failed or refused content import stops the build and changes nothing else. No build ever
 * wipes, resets or replaces a database (founder, 12 December 2026). If stored wording must
 * change, a person decides how, by hand.
 *
 * Unchanged content is not re-imported: the seed compares a content fingerprint first
 * (scripts/db/content-fingerprint.ts), so most builds read almost nothing from the database.
 */
import { execSync } from "node:child_process";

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

run("prisma generate");
if (hasRealDatabase()) {
  run("prisma migrate deploy");
  run("tsx scripts/db/seed.ts");
} else {
  console.log("No real database connected yet: skipping migrations and seed.");
}
run("next build");
