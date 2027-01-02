/** Only made-up addresses; nothing here connects. */
import pg from "pg";
import { describe, expect, it } from "vitest";
import { isLocalDatabase } from "./local-database";

const at = (rest: string) => `postgresql://u:p@${rest}`;
/** The host the real driver would connect to. */
const driverHost = (connectionString: string) => new pg.Client({ connectionString }).host;

describe("isLocalDatabase", () => {
  it.each([
    "localhost:5432/db",
    "localhost/db",
    "127.0.0.1:5432/db",
    "[::1]:5432/db",
    "localhost:5432/db?schema=app",
    "localhost:5432/db?schema=app&connection_limit=5&sslmode=disable",
  ])("yes: %s", (rest) => {
    expect(isLocalDatabase(at(rest))).toBe(true);
    expect(isLocalDatabase(at(rest).replace("postgresql:", "postgres:"))).toBe(true);
    expect(["localhost", "127.0.0.1", "::1"]).toContain(driverHost(at(rest)));
  });

  // The driver goes to another machine, though the address says localhost.
  it.each([
    "localhost:5432/db?host=db.example.com",
    "localhost:5432/db?schema=app&host=db.example.com",
    "localhost:5432/db?host=localhost&host=db.example.com",
    "localhost:5432/db?%68ost=db.example.com",
    "127.0.0.1/db?host=10.0.0.5",
    "[::1]/db?host=db.example.com",
  ])("no, the driver would leave this machine: %s", (rest) => {
    expect(["localhost", "127.0.0.1", "::1"]).not.toContain(driverHost(at(rest)));
    expect(isLocalDatabase(at(rest))).toBe(false);
  });

  it.each([
    "db.example.com:5432/db",
    "10.0.0.5:5432/db",
    "postgres:5432/db",
    "localhost.example.com/db",
    "localhost,db.example.com/db",
    "localhost%2edb.example.com/db",
    "localhost@db.example.com/db",
    "/db",
    "/db?host=localhost",
    // Settings that are not known to be harmless, whatever they do.
    "localhost/db?hostaddr=10.0.0.5",
    "localhost/db?port=6543",
    "localhost/db?HOST=db.example.com",
    "localhost/db?service=elsewhere",
    "localhost/db?host=/var/run/postgresql",
    "localhost/db?host=",
    "localhost /db",
    "localhost/db%",
  ])("no: %s", (rest) => expect(isLocalDatabase(at(rest))).toBe(false));

  it.each([
    undefined,
    "",
    "not an address",
    "/var/run db",
    "socket://u:p@localhost/x",
    "http://localhost/db",
  ])("no: %s", (url) => expect(isLocalDatabase(url)).toBe(false));
});
