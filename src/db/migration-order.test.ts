/**
 * Migration names must keep their order (founder decision E, 10 December 2026). Prisma applies
 * migrations in name order. The names in this project are a planned sequence of 14-digit stamps
 * (not real dates), so a new migration could by mistake get a stamp that sorts BEFORE one already
 * applied somewhere; databases would then disagree about the order. This test stops that.
 *
 * prisma/migration-order.txt lists every migration in the order it was added. A new migration
 * is added at the end, and must sort after all of the others.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const DIR = path.join(process.cwd(), "prisma", "migrations");
const NAME = /^\d{14}_[a-z0-9_]+$/;

const onDisk = () =>
  readdirSync(DIR)
    .filter((f) => statSync(path.join(DIR, f)).isDirectory())
    .sort();
const listed = () =>
  readFileSync(path.join(process.cwd(), "prisma", "migration-order.txt"), "utf8")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"));

describe("migration order (decision E)", () => {
  it("every migration name follows the convention: 14-digit stamp, underscore, lower-case words", () => {
    for (const name of onDisk()) expect(name, name).toMatch(NAME);
    for (const name of onDisk())
      expect(readdirSync(path.join(DIR, name)), name).toContain("migration.sql");
  });

  it("the list of migrations in the order they were added matches the folder exactly", () => {
    expect([...listed()].sort()).toEqual(onDisk());
    expect(new Set(listed()).size).toBe(listed().length);
  });

  it("each migration sorts after every migration added before it (strictly increasing)", () => {
    const names = listed();
    for (let i = 1; i < names.length; i++)
      expect(names[i] > names[i - 1], `${names[i]} must sort after ${names[i - 1]}`).toBe(true);
    // The stamps themselves are strictly increasing too (no two migrations share one).
    const stamps = names.map((n) => n.slice(0, 14));
    expect(new Set(stamps).size).toBe(stamps.length);
  });

  it("the most recently added migration is the last one Prisma applies", () => {
    expect(onDisk().at(-1)).toBe(listed().at(-1));
  });

  it("would catch a new migration named to sort before an existing one", () => {
    const names = [...listed(), "20270101090000_misplaced"];
    const ok = names.every((n, i) => i === 0 || n > names[i - 1]);
    expect(ok).toBe(false);
  });
});
