/**
 * MIF2 r2: check that a held-out set 5 file follows the brief's format before it is sealed and
 * scored (simulation only). It never reads the reader, only the frozen taxonomy and contrast sets.
 * Usage: npx tsx --tsconfig tsconfig.json scripts/review/difficulty-set5-validate.ts <cases.json>
 * Exits 1 and lists every problem if the file does not follow the format.
 */
import { readFileSync } from "node:fs";
import { readContrastFile, REPRESENTATIONS } from "@/teaching/difficulty/r2/contrast";
import { readTaxonomyR2 } from "@/teaching/difficulty/r2/taxonomy";

const STAGES = ["no conclusion", "possible", "likely", "persistent", "resolved", "not supported"];
const ORIGINS = ["current concept", "prerequisite gap", "both present", "undetermined"];
const LANG = [
  "reading comprehension",
  "mathematical vocabulary",
  "language of the story",
  "operation selection",
];
const FACTS = ["attempt", "hintBefore", "exampleBefore", "afterTeaching", "familiar"];

const t = readTaxonomyR2();
const sets = new Set(readContrastFile().sets.map((s) => s.id));
const probes = new Map(t.probes.map((p) => [p.id, p]));
const ms = new Map(t.manifestations.map((m) => [m.id, m]));
const codes = new Set(t.errorPatterns.map((e) => e.code));
const file = JSON.parse(readFileSync(process.argv[2], "utf8"));
const problems: string[] = [];
const bad = (where: string, what: string) => problems.push(`${where}: ${what}`);
const day = (d: unknown) => Number.isInteger(d) && (d as number) >= 1 && (d as number) <= 30;
const facts = (where: string, f: Record<string, unknown> | undefined) => {
  if (!f || !["first", "after_help"].includes(f.attempt as string)) bad(where, "facts.attempt");
  for (const k of Object.keys(f ?? {})) if (!FACTS.includes(k)) bad(where, `unknown fact ${k}`);
};

if (!Array.isArray(file.cases)) bad("file", "no cases array");
const ids = new Set<string>();
for (const c of file.cases ?? []) {
  const w = String(c.id);
  if (ids.has(w)) bad(w, "duplicate id");
  ids.add(w);
  if (!Number.isInteger(c.grade) || c.grade < 1 || c.grade > 7) bad(w, "grade");
  if (typeof c.scenario !== "string") bad(w, "scenario");
  for (const [i, o] of (c.observations ?? []).entries()) {
    const at = `${w} obs ${i}`;
    if (!day(o.day)) bad(at, "day");
    if (!probes.has(o.probeId)) bad(at, `unknown probe ${o.probeId}`);
    if (typeof o.questionKey !== "string") bad(at, "questionKey");
    if (!["correct", "other-wrong"].includes(o.response) && !codes.has(o.response))
      bad(at, `unknown response ${o.response}`);
    facts(at, o.facts);
  }
  for (const [i, a] of (c.contrastAnswers ?? []).entries()) {
    const at = `${w} contrast ${i}`;
    if (!day(a.day)) bad(at, "day");
    if (!sets.has(a.set)) bad(at, `unknown set ${a.set}`);
    if (!(REPRESENTATIONS as readonly string[]).includes(a.representation))
      bad(at, "representation");
    if (!["correct", "OPS_WRONG_OPERATION", "other-wrong"].includes(a.response))
      bad(at, "response");
    facts(at, a.facts);
  }
  if (!c.expected || !Object.keys(c.expected).length) bad(w, "no expected readings");
  for (const [id, e] of Object.entries(c.expected ?? {}) as [string, Record<string, unknown>][]) {
    const at = `${w} ${id}`;
    const m = ms.get(id);
    if (!m) bad(at, "unknown manifestation");
    if (!STAGES.includes(e.stage as string)) bad(at, `stage ${e.stage}`);
    if (typeof e.stillDeveloping !== "boolean") bad(at, "stillDeveloping");
    const o = e.origin as { prerequisite?: string; origin?: string } | undefined;
    if (o) {
      if (!m?.prerequisites.some((p) => p.id === o.prerequisite))
        bad(at, `origin prerequisite ${o.prerequisite} is not declared`);
      if (!ORIGINS.includes(o.origin ?? "")) bad(at, `origin ${o.origin}`);
    }
  }
  if (c.language) {
    if (c.language.explanation !== null && !LANG.includes(c.language.explanation))
      bad(w, "language.explanation");
    if (!["no conclusion", "possible", "likely"].includes(c.language.stage))
      bad(w, "language.stage");
  }
  if (c.profile) {
    for (const p of Object.keys(c.profile.responses ?? {}))
      if (!probes.has(p)) bad(w, `profile probe ${p}`);
    for (const [id, s] of Object.entries(c.profile.target ?? {}))
      if (!ms.has(id) || !STAGES.includes(s as string)) bad(w, `profile target ${id}`);
  }
}
if (problems.length) {
  console.log(problems.join("\n"));
  console.log(`${problems.length} problem(s)`);
  process.exit(1);
}
console.log(`format OK: ${ids.size} cases`);
