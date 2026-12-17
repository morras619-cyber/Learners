/**
 * Builds the Grade 1, 2 and 3 Mathematics topic-map spreadsheets for human review.
 *
 *   npm run curriculum:build-g1-g3-maps
 *
 * Output: data/curriculum/grade{1,2,3}_maths_2023-24_atp_topic_map.xlsx, in the same format as
 * Grades 4-7 (so the same importer reads them), plus a "Weekly notes (not imported)" sheet.
 */
import { mkdirSync } from "node:fs";
import { buildWorkbook, type Map } from "./build-g5-g7-topic-maps";
import * as g1 from "./g1-maths-2023-24-atp.transcription";
import * as g2 from "./g2-maths-2023-24-atp.transcription";
import * as g3 from "./g3-maths-2023-24-atp.transcription";

export const MAPS: { output: string; map: Map }[] = [
  { output: "data/curriculum/grade1_maths_2023-24_atp_topic_map.xlsx", map: g1 },
  { output: "data/curriculum/grade2_maths_2023-24_atp_topic_map.xlsx", map: g2 },
  { output: "data/curriculum/grade3_maths_2023-24_atp_topic_map.xlsx", map: g3 },
];

async function main() {
  mkdirSync("data/curriculum", { recursive: true });
  for (const { output, map } of MAPS) {
    await (await buildWorkbook(map)).xlsx.writeFile(output);
    const n = map.TOPICS.reduce((s, t) => s + t.objectives.length, 0);
    console.log(
      `Wrote ${output}: ${map.TOPICS.length} topic rows, ${n} objectives, ${map.WEEKLY_NOTES?.length ?? 0} weekly notes, ${map.FLAGS.length} flags.`,
    );
  }
}

if (process.argv[1]?.endsWith("build-g1-g3-topic-maps.ts")) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
