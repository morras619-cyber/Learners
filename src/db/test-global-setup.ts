/**
 * Before database tests: make sure TEST_DATABASE_URL points at a test database, then
 * apply any pending migrations (non-destructive). Each test file empties the tables itself.
 */
import { execSync } from "node:child_process";

export default function setup() {
  try {
    process.loadEnvFile?.(".env");
  } catch {
    // CI provides the environment directly
  }
  const url = process.env.TEST_DATABASE_URL;
  if (!url) throw new Error("TEST_DATABASE_URL is not set (see .env.example).");
  if (!/test/i.test(new URL(url).pathname)) {
    throw new Error(`Refusing to run tests: TEST_DATABASE_URL database name must contain "test".`);
  }
  execSync("npx prisma migrate deploy", {
    env: { ...process.env, DATABASE_URL: url },
    stdio: "pipe",
  });
}
