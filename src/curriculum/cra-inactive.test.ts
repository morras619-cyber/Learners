import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * WUI4 (founder, 17 December 2026): the CRA registry, the numeric registry, the CRA6 fraction
 * skill-mapping pilot and the school-calendar data come onto the unified candidate inactive.
 * No running part of the web app, native app or seed may use them until a separately approved
 * step (and, for the database, the A3-A5 migration path) switches them on. The school calendar's
 * effect on missions is held with the postponed holiday work.
 *
 * #82 (founder, 26 December 2026): screens may SHOW the checked school dates on the preview. One
 * file reads them (school-days.ts, behind the preview switch); types carry no dates.
 */
const INACTIVE =
  /(version-registry|numeric-registry|learning-skills-pilot|school-calendar|version-record-hash|evidence-path)/;
const OWN =
  /src\/(curriculum\/(version-registry|version-record-hash|numeric-registry|evidence-path|learning-skills-pilot|cra)|lib\/school-calendar)/;

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    if (name === "node_modules" || name.startsWith(".")) return [];
    const p = join(dir, name);
    return statSync(p).isDirectory() ? files(p) : [p];
  });
}

describe("CRA registry and CRA6 pilot stay inactive on the candidate", () => {
  it("no app, seed or native code imports them", () => {
    const code = [...files("src"), ...files("mobile"), ...files("scripts")].filter(
      (f) =>
        /\.(ts|tsx|js|jsx|cjs|mjs)$/.test(f) && !/\.test\.[cm]?[jt]sx?$/.test(f) && !OWN.test(f),
    );
    expect(code.length).toBeGreaterThan(100);
    const allowed = new Set([
      "scripts/curriculum/version-record-hash.ts", // read-only hash printer
      "src/lib/school-days.ts", // #82: what a screen may show, and only on the preview
    ]);
    const runs = (f: string) =>
      readFileSync(f, "utf8").replace(/^import type .* from "@\/lib\/school-calendar";$/gm, "");
    const hits = code.filter((f) => !allowed.has(f) && INACTIVE.test(runs(f)));
    expect(hits).toEqual([]);
  });

  it("every pilot skill and link is still only proposed", () => {
    const pilot = JSON.parse(
      readFileSync("data/curriculum/learning-skills/fractions-pilot.json", "utf8"),
    );
    const text = JSON.stringify(pilot);
    expect(text).not.toMatch(/"status":"(approved|active|retired)"/);
    expect(text).not.toMatch(/"verification":"(?!proposed")/);
    expect(pilot.links.length).toBeGreaterThan(0);
  });
});
