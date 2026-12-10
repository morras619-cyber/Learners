import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/** The app's engine and packs must not depend on simulation code (only tests may). */
describe("engine boundary", () => {
  it("imports no simulation code outside tests", () => {
    for (const dir of ["src/learning/engine", "src/learning/packs"]) {
      for (const f of readdirSync(dir)) {
        if (!f.endsWith(".ts") || f.endsWith(".test.ts")) continue;
        const text = readFileSync(join(dir, f), "utf8");
        expect(text, `${dir}/${f}`).not.toMatch(/^import[^;]*["'][^"']*simulation[^"']*["']/m);
      }
    }
  });

  it("is pure: no database, clock, randomness or network in the engine", () => {
    for (const f of ["policy.ts", "replay.ts", "rules.ts", "types.ts", "pack.ts"]) {
      const text = readFileSync(join("src/learning/engine", f), "utf8");
      expect(text, f).not.toMatch(/prisma|Date\.now|new Date|Math\.random|fetch\(/);
    }
  });
});
