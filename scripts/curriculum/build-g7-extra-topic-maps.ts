/**
 * Builds the topic-map spreadsheets for the Grade 7 subjects that have no Grade 4-6 equivalent
 * in the app yet: Economic and Management Sciences, Life Orientation, Technology and Creative
 * Arts (Dance, Drama, Music and Visual Arts, one plan each), for human review.
 *
 *   npm run curriculum:build-g7-extra-maps
 *
 * Output: data/curriculum/grade7_{ems,lo,technology,ca_dance,ca_drama,ca_music,ca_visual_arts}_2023-24_atp_topic_map.xlsx,
 * in the same format as Mathematics (so the same importer reads them), plus a "Weekly notes
 * (not imported)" sheet with pre-knowledge, resources, assessment rows and banners.
 */
import { mkdirSync } from "node:fs";
import { buildWorkbook, type Map } from "./build-g5-g7-topic-maps";
import * as caDance from "./g7-ca-dance-2023-24-atp.transcription";
import * as caDrama from "./g7-ca-drama-2023-24-atp.transcription";
import * as caMusic from "./g7-ca-music-2023-24-atp.transcription";
import * as caVisual from "./g7-ca-visual-arts-2023-24-atp.transcription";
import * as ems from "./g7-ems-2023-24-atp.transcription";
import * as lo from "./g7-lo-2023-24-atp.transcription";
import * as technology from "./g7-technology-2023-24-atp.transcription";

export const G7_EXTRA_PARTS = [
  "ems",
  "lo",
  "technology",
  "ca_dance",
  "ca_drama",
  "ca_music",
  "ca_visual_arts",
];
export const g7ExtraMapFile = (part: string) =>
  `data/curriculum/grade7_${part}_2023-24_atp_topic_map.xlsx`;

const BY_PART: Record<string, Map> = {
  ems,
  lo,
  technology,
  ca_dance: caDance,
  ca_drama: caDrama,
  ca_music: caMusic,
  ca_visual_arts: caVisual,
};

export const MAPS: { output: string; map: Map }[] = G7_EXTRA_PARTS.map((part) => ({
  output: g7ExtraMapFile(part),
  map: BY_PART[part],
}));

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

if (process.argv[1]?.endsWith("build-g7-extra-topic-maps.ts")) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
