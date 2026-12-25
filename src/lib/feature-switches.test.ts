/** Every feature switch in config.ts is in the register (FD-0090, section 6). */
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

it("the switch register names every true/false setting that turns a feature on or off", () => {
  const config = readFileSync("src/lib/config.ts", "utf8");
  const register = readFileSync("docs/release/feature-switches.md", "utf8");
  const switches = [...config.matchAll(/^ {2}([A-Z0-9_]+): booleanString/gm)].map((m) => m[1]!);
  expect(switches).toContain("INTELLIGENT_HOME");
  // SMTP_SECURE describes the mail server; it is not a feature.
  const missing = switches.filter((s) => s !== "SMTP_SECURE" && !register.includes(`\`${s}\``));
  expect(missing).toEqual([]);
});
