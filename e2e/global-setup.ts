import { execSync } from "node:child_process";

/**
 * Load the curriculum and the made-up demo accounts before the browser tests (safe to repeat), and
 * build the Pizza Shop from the audited archive, as the test environment does: the home shows
 * Wraggies World only when there is a game to open. (It changes
 * mobile/pizzaShopPreviewPayload.json; that change is never committed.)
 */
export default function globalSetup() {
  execSync("npx tsx scripts/db/seed.ts", { stdio: "inherit" });
  execSync("python3 scripts/prepare-pizza-preview.py", { stdio: "inherit" });
}
