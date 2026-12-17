import { createDb, type Db } from "./client";

let db: Db | undefined;

/** A client connected to the TEST database only. */
export function testDb(): Db {
  if (!db) {
    try {
      process.loadEnvFile?.(".env");
    } catch {
      // CI provides the environment directly
    }
    const url = process.env.TEST_DATABASE_URL;
    if (!url || !/test/i.test(new URL(url).pathname)) {
      throw new Error("TEST_DATABASE_URL must be set and point at a test database.");
    }
    db = createDb(url);
  }
  return db;
}

let admin: Db | undefined;

/**
 * A privileged client for test SETUP and RESET only: seeding the curriculum, emptying tables and
 * fixtures that a build or the founder would create (CRA5E.3). Set TEST_ADMIN_DATABASE_URL to run
 * the tests with TEST_DATABASE_URL as the website's restricted login (docs/specs/cra5e3/
 * run-db-suite.sh restricted); unset, it is the same client as testDb() and nothing changes.
 */
export function adminDb(): Db {
  const url = process.env.TEST_ADMIN_DATABASE_URL;
  if (!url) return testDb();
  if (!/test/i.test(new URL(url).pathname)) {
    throw new Error("TEST_ADMIN_DATABASE_URL must point at a test database.");
  }
  admin ??= createDb(url);
  return admin;
}

/** Empty every table (TRUNCATE skips the append-only row triggers, which is what tests need).
 *  With TEST_ADMIN_DATABASE_URL set, always through the privileged client. */
export async function resetDb(given: Db = testDb()) {
  const d = process.env.TEST_ADMIN_DATABASE_URL ? adminDb() : given;
  const tables = await d.$queryRaw<{ name: string }[]>`
    SELECT format('%I.%I', schemaname, tablename) AS name
    FROM pg_tables WHERE schemaname IN ('app', 'curriculum')`;
  if (tables.length) {
    await d.$executeRawUnsafe(
      `TRUNCATE ${tables.map((t) => t.name).join(", ")} RESTART IDENTITY CASCADE`,
    );
  }
}
