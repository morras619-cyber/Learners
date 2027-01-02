/**
 * Builds the English and Afrikaans (Home Language and First Additional Language) topic-map
 * spreadsheets for Grades 4-7, for human review.
 *
 *   npm run curriculum:build-lang-maps
 *
 * Output: data/curriculum/grade{4,5,6,7}_{english,afrikaans}_{hl,fal}_2023-24_atp_topic_map.xlsx,
 * in the same format as Mathematics (so the same importer reads them), plus a "Weekly notes
 * (not imported)" sheet with the baseline notes, notes to the teacher and term summary pages.
 */
import { mkdirSync } from "node:fs";
import { buildWorkbook, type Map } from "./build-g5-g7-topic-maps";
import * as afFal4 from "./lang-afrikaans-fal-g4-2023-24-atp.transcription";
import * as afFal5 from "./lang-afrikaans-fal-g5-2023-24-atp.transcription";
import * as afFal6 from "./lang-afrikaans-fal-g6-2023-24-atp.transcription";
import * as afFal7 from "./lang-afrikaans-fal-g7-2023-24-atp.transcription";
import * as afHl4 from "./lang-afrikaans-hl-g4-2023-24-atp.transcription";
import * as afHl5 from "./lang-afrikaans-hl-g5-2023-24-atp.transcription";
import * as afHl6 from "./lang-afrikaans-hl-g6-2023-24-atp.transcription";
import * as afHl7 from "./lang-afrikaans-hl-g7-2023-24-atp.transcription";
import * as enFal4 from "./lang-english-fal-g4-2023-24-atp.transcription";
import * as enFal5 from "./lang-english-fal-g5-2023-24-atp.transcription";
import * as enFal6 from "./lang-english-fal-g6-2023-24-atp.transcription";
import * as enFal7 from "./lang-english-fal-g7-2023-24-atp.transcription";
import * as enHl4 from "./lang-english-hl-g4-2023-24-atp.transcription";
import * as enHl5 from "./lang-english-hl-g5-2023-24-atp.transcription";
import * as enHl6 from "./lang-english-hl-g6-2023-24-atp.transcription";
import * as enHl7 from "./lang-english-hl-g7-2023-24-atp.transcription";

export const LANGUAGE_PARTS = ["english_hl", "english_fal", "afrikaans_hl", "afrikaans_fal"];
export const langMapFile = (grade: number, part: string) =>
  `data/curriculum/grade${grade}_${part}_2023-24_atp_topic_map.xlsx`;

const BY_PART: Record<string, Map[]> = {
  english_hl: [enHl4, enHl5, enHl6, enHl7],
  english_fal: [enFal4, enFal5, enFal6, enFal7],
  afrikaans_hl: [afHl4, afHl5, afHl6, afHl7],
  afrikaans_fal: [afFal4, afFal5, afFal6, afFal7],
};

export const MAPS: { output: string; map: Map }[] = LANGUAGE_PARTS.flatMap((part) =>
  BY_PART[part].map((map, i) => ({ output: langMapFile(i + 4, part), map })),
);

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

if (process.argv[1]?.endsWith("build-lang-topic-maps.ts")) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
