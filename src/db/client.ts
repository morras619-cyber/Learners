/**
 * Database access. Use `getDb()` in the app; scripts and tests can use `createDb(url)`.
 */
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { getConfig } from "@/lib/config";

export type Db = PrismaClient;

export function createDb(databaseUrl: string): Db {
  return new PrismaClient({ adapter: new PrismaPg({ connectionString: databaseUrl }) });
}

// Reuse one client per server process (and across hot reloads in development).
const globalForDb = globalThis as unknown as { learnersDb?: Db };

export function getDb(): Db {
  globalForDb.learnersDb ??= createDb(getConfig().databaseUrl);
  return globalForDb.learnersDb;
}
