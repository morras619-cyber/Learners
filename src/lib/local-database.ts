/**
 * Whether a database address is on this machine, judged as the database driver reads it. The driver
 * lets a setting behind the "?" replace the host in the address, so "…@localhost/db?host=elsewhere"
 * connects elsewhere. Anything not clearly this machine is "no": another host, and any setting that
 * is not on this short list of harmless ones, whatever it does. Never shows or keeps the address.
 */
const LOCAL_HOSTS = ["localhost", "127.0.0.1", "[::1]"];
const HARMLESS = [
  "schema",
  "sslmode",
  "application_name",
  "connection_limit",
  "connect_timeout",
  "pool_timeout",
  "pgbouncer",
];

export function isLocalDatabase(url: string | undefined): boolean {
  // The driver rewrites these before it reads the address; nothing ordinary needs them.
  if (!url || /[\s\\]|%(?![0-9a-f]{2})/i.test(url)) return false;
  try {
    const { protocol, hostname, searchParams } = new URL(url);
    return (
      ["postgresql:", "postgres:"].includes(protocol) &&
      LOCAL_HOSTS.includes(hostname) &&
      [...searchParams.keys()].every((k) => HARMLESS.includes(k))
    );
  } catch {
    return false;
  }
}
