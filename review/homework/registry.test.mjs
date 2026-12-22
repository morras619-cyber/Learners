// Read-only review against the unified candidate. No production import.
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { interpret } from "./rules.mjs";
const revision = "e5a86ae9d5d4a9a86cc369bda0e19c7cea8f4251";
const registry = JSON.parse(
  execFileSync("git", [
    "show",
    revision + ":data/curriculum/learning-skills/fractions-pilot.json",
  ], { encoding: "utf8" }),
);
const examples = {
  "FR5-ADDSUB": "1/4 + 2/4",
  "FR6-ADDSUB": "1/2 - 1/4",
  "FR5-OF": "1/4 van 12",
  "FR6-OF": "3/5 of 20",
};
for (const [code, expression] of Object.entries(examples)) {
  const entry = registry.skills.find((s) => s.fromDiagnosticSkill === code);
  assert.equal(entry.status, "proposed");
  assert.equal(interpret(expression).skill, entry.skillKey);
}
console.log("4/4 proposed keys agree with", registry.pilotVersion);
