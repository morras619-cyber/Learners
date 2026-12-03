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

/** Empty every table (TRUNCATE skips the append-only row triggers, which is what tests need). */
export async function resetDb(d: Db = testDb()) {
  const tables = await d.$queryRaw<{ name: string }[]>`
    SELECT format('%I.%I', schemaname, tablename) AS name
    FROM pg_tables WHERE schemaname IN ('app', 'curriculum')`;
  if (tables.length) {
    await d.$executeRawUnsafe(
      `TRUNCATE ${tables.map((t) => t.name).join(", ")} RESTART IDENTITY CASCADE`,
    );
  }
}
