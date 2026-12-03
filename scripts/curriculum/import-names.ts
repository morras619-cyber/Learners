/**
 * Import an official-names spreadsheet (e.g. Afrikaans) into the curriculum tables (as draft).
 *
 *   npm run curriculum:import-names -- data/curriculum/grade4_maths_afrikaans_names.xlsx
 */
import { createDb } from "@/db/client";
import { ImportConflictError } from "@/curriculum/import";
import { importNames, readNamesFile } from "@/curriculum/names";
import { TopicMapError } from "@/curriculum/topic-map";

try {
  process.loadEnvFile?.(".env");
} catch {
  // use real environment
}

async function main() {
  const file = process.argv[2];
  if (!file) throw new Error("Usage: npm run curriculum:import-names -- <file.xlsx>");
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set.");
  const db = createDb(url);
  try {
    const summary = await importNames(db, await readNamesFile(file));
    console.log(`Imported "${summary.language}" names from ${file}`);
    console.log("  created:  ", summary.created);
    console.log("  unchanged:", summary.unchanged);
  } finally {
    await db.$disconnect();
  }
}

main().catch((err) => {
  if (err instanceof ImportConflictError || err instanceof TopicMapError) {
    console.error(err.message);
  } else {
    console.error(err);
  }
  process.exit(1);
});
