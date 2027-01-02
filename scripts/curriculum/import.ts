/**
 * Import a topic-map spreadsheet into the curriculum tables (as draft).
 *
 *   npm run curriculum:import -- data/curriculum/grade4_maths_2026_atp_topic_map.xlsx
 */
import { createDb } from "@/db/client";
import { ImportConflictError, importTopicMap } from "@/curriculum/import";
import { readTopicMap, TopicMapError } from "@/curriculum/topic-map";

try {
  process.loadEnvFile?.(".env");
} catch {
  // use real environment
}

async function main() {
  const file = process.argv[2];
  if (!file) throw new Error("Usage: npm run curriculum:import -- <file.xlsx>");
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set.");
  const db = createDb(url);
  try {
    const map = await readTopicMap(file);
    const summary = await importTopicMap(db, map);
    console.log(`Imported "${summary.version}" from ${file}`);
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
