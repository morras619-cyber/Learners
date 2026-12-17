import { execSync } from "node:child_process";

/** Load the curriculum and the made-up demo accounts before the browser tests (safe to repeat). */
export default function globalSetup() {
  execSync("npx tsx scripts/db/seed.ts", { stdio: "inherit" });
}
