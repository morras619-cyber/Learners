/**
 * Builds the Social Sciences (Geography and History) topic-map spreadsheets for Grades 4-7, for
 * human review.
 *
 *   npm run curriculum:build-ss-maps
 *
 * Output: data/curriculum/grade{4,5,6,7}_ss_{geography,history}_2023-24_atp_topic_map.xlsx, in
 * the same format as Mathematics (so the same importer reads them), plus a "Weekly notes (not
 * imported)" sheet with skills, resources, informal assessment and mark breakdowns.
 */
import { mkdirSync } from "node:fs";
import { buildWorkbook, type Map } from "./build-g5-g7-topic-maps";
import * as g4g from "./ss-geography-g4-2023-24-atp.transcription";
import * as g4h from "./ss-history-g4-2023-24-atp.transcription";
import * as g5g from "./ss-geography-g5-2023-24-atp.transcription";
import * as g5h from "./ss-history-g5-2023-24-atp.transcription";
import * as g6g from "./ss-geography-g6-2023-24-atp.transcription";
import * as g6h from "./ss-history-g6-2023-24-atp.transcription";
import * as g7g from "./ss-geography-g7-2023-24-atp.transcription";
import * as g7h from "./ss-history-g7-2023-24-atp.transcription";

const out = (grade: number, part: string) =>
  `data/curriculum/grade${grade}_ss_${part}_2023-24_atp_topic_map.xlsx`;

export const MAPS: { output: string; map: Map }[] = [
  { output: out(4, "geography"), map: g4g },
  { output: out(4, "history"), map: g4h },
  { output: out(5, "geography"), map: g5g },
  { output: out(5, "history"), map: g5h },
  { output: out(6, "geography"), map: g6g },
  { output: out(6, "history"), map: g6h },
  { output: out(7, "geography"), map: g7g },
  { output: out(7, "history"), map: g7h },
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

if (process.argv[1]?.endsWith("build-ss-topic-maps.ts")) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
