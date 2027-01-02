/**
 * Builds the Life Skills topic-map spreadsheets for Grades 1-6, for human review.
 *
 *   npm run curriculum:build-ls-maps
 *
 * Output: data/curriculum/grade{1,2,3}_ls_caps_2011_topic_map.xlsx (from the CAPS, as the
 * founder chose) and data/curriculum/grade{4,5,6}_ls_2023-24_atp_topic_map.xlsx, in the same format as
 * Mathematics (so the same importer reads them), plus a "Weekly notes (not imported)" sheet with
 * the hygiene line, requisite pre-knowledge, resources, informal assessment and test outlines.
 */
import { mkdirSync } from "node:fs";
import { buildWorkbook, type Map } from "./build-g5-g7-topic-maps";
import * as g1 from "./ls-g1-caps-2011.transcription";
import * as g2 from "./ls-g2-caps-2011.transcription";
import * as g3 from "./ls-g3-caps-2011.transcription";
import * as g4 from "./ls-g4-2023-24-atp.transcription";
import * as g5 from "./ls-g5-2023-24-atp.transcription";
import * as g6 from "./ls-g6-2023-24-atp.transcription";

const out = (grade: number) => `data/curriculum/grade${grade}_ls_2023-24_atp_topic_map.xlsx`;
const caps = (grade: number) => `data/curriculum/grade${grade}_ls_caps_2011_topic_map.xlsx`;

export const MAPS: { output: string; map: Map }[] = [
  { output: caps(1), map: g1 },
  { output: caps(2), map: g2 },
  { output: caps(3), map: g3 },
  { output: out(4), map: g4 },
  { output: out(5), map: g5 },
  { output: out(6), map: g6 },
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

if (process.argv[1]?.endsWith("build-ls-topic-maps.ts")) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
