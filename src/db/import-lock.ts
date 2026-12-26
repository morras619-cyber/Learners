/**
 * One curriculum import at a time (founder request, 12 December 2026).
 *
 * Two website builds can start together (for example two branches pushed a minute apart) and
 * both used to import into the same database at once. Now each import first takes a PostgreSQL
 * advisory lock: a named flag the database holds for one connection. A second import waits for
 * the first to finish (then usually finds nothing left to do), or gives up cleanly after
 * `waitMs` without writing anything.
 *
 * The lock is held on its own direct connection, never through a connection pooler: a pooler can
 * hand the connection to someone else and the lock would silently stop meaning anything. If the
 * process dies, the connection closes and the database releases the lock by itself.
 */
import { Client } from "pg";

/** Fixed lock number for "curriculum import" (any constant works; this one spells LRNIMPT). */
export const IMPORT_LOCK_KEY = "21482594420740180"; // 0x4c524e494d5054

export class ImportLockTimeout extends Error {
  constructor(waitedMs: number) {
    super(
      `Another curriculum import is still running after ${Math.round(waitedMs / 1000)} s: ` +
        "this import stopped without changing anything. Run it again once the other has finished.",
    );
    this.name = "ImportLockTimeout";
  }
}

export class ImportLockLost extends Error {
  constructor() {
    super(
      "The import lock was lost during the import (the database connection dropped). The import " +
        "itself finished, but another import may have run at the same time: run the preflight.",
    );
    this.name = "ImportLockLost";
  }
}

/**
 * Known pooled addresses: Neon ("-pooler" in the host), Supabase-style ".pooler." hosts, and
 * PgBouncer's usual port 6432. An advisory lock through a pooler means nothing. Other hosting
 * may name its pooler differently: check this when moving to South African hosting.
 */
export function isPooledAddress(url: string) {
  const u = new URL(url);
  return u.hostname.includes("-pooler") || u.hostname.includes(".pooler.") || u.port === "6432";
}

export async function withImportLock<T>(
  directUrl: string,
  fn: () => Promise<T>,
  opts: { waitMs?: number; pollMs?: number; log?: (line: string) => void } = {},
): Promise<T> {
  const waitMs = opts.waitMs ?? 10 * 60_000;
  const pollMs = opts.pollMs ?? 5_000;
  const log = opts.log ?? console.log;
  if (isPooledAddress(directUrl))
    throw new Error(
      "The import lock needs a direct (unpooled) database address; set DATABASE_URL_UNPOOLED. " +
        "Nothing was imported.",
    );
  const client = new Client({ connectionString: directUrl });
  // Without a listener a dropped connection would crash the process with an unhandled error.
  let connectionLost = false;
  client.on("error", () => {
    connectionLost = true;
  });
  await client.connect();
  try {
    const started = Date.now();
    let told = false;
    for (;;) {
      const { rows } = await client.query<{ ok: boolean }>(
        "SELECT pg_try_advisory_lock($1::bigint) AS ok",
        [IMPORT_LOCK_KEY],
      );
      if (rows[0].ok) break;
      if (Date.now() - started >= waitMs) throw new ImportLockTimeout(Date.now() - started);
      if (!told) {
        log("Another curriculum import is running: waiting for it to finish.");
        told = true;
      }
      await new Promise((r) => setTimeout(r, pollMs));
    }
    let result: T;
    try {
      result = await fn();
    } catch (e) {
      // Keep the import's own error; closing the connection below releases the lock anyway.
      await client
        .query("SELECT pg_advisory_unlock($1::bigint)", [IMPORT_LOCK_KEY])
        .catch(() => undefined);
      throw e;
    }
    const unlocked = await client
      .query<{ ok: boolean }>("SELECT pg_advisory_unlock($1::bigint) AS ok", [IMPORT_LOCK_KEY])
      .then((r) => r.rows[0].ok)
      .catch(() => false);
    if (!unlocked || connectionLost) throw new ImportLockLost();
    return result;
  } finally {
    await client.end().catch(() => undefined);
  }
}
