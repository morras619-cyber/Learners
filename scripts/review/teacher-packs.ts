/**
 * Writes the MIF2 teacher review packs (Markdown and Word):
 *   npx tsx scripts/review/teacher-packs.ts [output folder]   (default docs/review/teacher-packs)
 * Needs pandoc for the Word files. Reads only; changes no rule or data.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildPacks } from "./teacher-packs-lib";

const OUT = process.argv[2] ?? "docs/review/teacher-packs";
mkdirSync(OUT, { recursive: true });
for (const f of buildPacks()) {
  const md = join(OUT, `${f.name}.md`);
  writeFileSync(md, f.text);
  const title = f.text.split("\n")[0].replace(/^# /, "");
  if (f.name !== "README")
    execFileSync("pandoc", [
      md,
      ...["-M", `title=${title}`, "-M", "lang=en-ZA"],
      ...["-o", join(OUT, `${f.name}.docx`)],
    ]);
  console.log(`wrote ${md}`);
}
