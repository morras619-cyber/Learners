/**
 * Builds the Natural Sciences and Technology (Grades 4-6) and Natural Sciences (Grade 7)
 * topic-map spreadsheets for human review.
 *
 *   npm run curriculum:build-ns-maps
 *
 * Output: data/curriculum/grade{4,5,6}_nst_2026_atp_topic_map.xlsx and
 * grade7_ns_2026_atp_topic_map.xlsx, in the same format as Mathematics (so the same importer
 * reads them), plus a "Weekly notes (not imported)" sheet with strand headings, resources and
 * informal assessment.
 */
import { mkdirSync } from "node:fs";
import { buildWorkbook, type Map } from "./build-g5-g7-topic-maps";
import * as g4 from "./nst-g4-2026-atp.transcription";
import * as g5 from "./nst-g5-2026-atp.transcription";
import * as g6 from "./nst-g6-2026-atp.transcription";
import * as g7 from "./ns-g7-2026-atp.transcription";

export const MAPS: { output: string; map: Map }[] = [
  { output: "data/curriculum/grade4_nst_2026_atp_topic_map.xlsx", map: g4 },
  { output: "data/curriculum/grade5_nst_2026_atp_topic_map.xlsx", map: g5 },
  { output: "data/curriculum/grade6_nst_2026_atp_topic_map.xlsx", map: g6 },
  { output: "data/curriculum/grade7_ns_2026_atp_topic_map.xlsx", map: g7 },
];

async function main() {
  mkdirSync("data/curriculum", { recursive: true });
  for (const { output, map } of MAPS) {
    await (await buildWorkbook(map)).xlsx.writeFile(output);
    const n = map.TOPICS.reduce((s, t) => s + t.objectives.length, 0);
    console.log(
      `Wrote ${output}: ${map.TOPICS.length} topic rows, ${n} objectives, ${map.WEEKLY_NOTES?.length ?? 0} notes, ${map.FLAGS.length} flags.`,
    );
  }
}

if (process.argv[1]?.endsWith("build-ns-topic-maps.ts")) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
