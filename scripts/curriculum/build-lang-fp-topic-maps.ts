/**
 * Builds the English and Afrikaans (Home Language and First Additional Language) topic-map
 * spreadsheets for Grades 1-3, for human review.
 *
 *   npm run curriculum:build-lang-fp-maps
 *
 * No 2026 or 2023/24 plan for these subjects and grades was on the DBE website, so the 2021
 * revised Annual Teaching Plans are used and labelled as such on every topic.
 *
 * The DBE publishes these plans one file per term (one file per year for Afrikaans Home
 * Language; Grade 3 English First Additional Language is one file for Terms 1-4, found on the
 * DBE 'Recovery plan' page), so there is one spreadsheet per term or file:
 * data/curriculum/grade{1,2,3}_{english,afrikaans}_{hl,fal}_2021_atp[_term{n}]_topic_map.xlsx,
 * in the same format as Mathematics (so the same importer reads them), plus a "Weekly notes
 * (not imported)" sheet with the guidelines, resources, assessment and other notes.
 *
 * Plans that are not on the DBE website (Grade 3 Afrikaans Huistaal) or whose link gives
 * another plan (Grade 1 Afrikaans FAL Term 4 and Grade 2 English HL Term 3) are filled from the
 * official CAPS / KABV books (2011), as the founder decided on 11 December 2026:
 * data/curriculum/grade{n}_{english,afrikaans}_{hl,fal}_caps_2011[_term{n}]_topic_map.xlsx.
 * Grade 3 Afrikaans Huistaal is one file per year like the other Afrikaans Huistaal plans.
 * (Grade 3 English FAL also came from the CAPS book until its 2021 plan was found on
 * 11 December 2026; open question 26.)
 */
import { mkdirSync } from "node:fs";
import { buildWorkbook, type Map } from "./build-g5-g7-topic-maps";
import * as afFal1t1 from "./lang-afrikaans-fal-g1-t1-2021-atp.transcription";
import * as afFal1t2 from "./lang-afrikaans-fal-g1-t2-2021-atp.transcription";
import * as afFal1t3 from "./lang-afrikaans-fal-g1-t3-2021-atp.transcription";
import * as afFal2t1 from "./lang-afrikaans-fal-g2-t1-2021-atp.transcription";
import * as afFal2t2 from "./lang-afrikaans-fal-g2-t2-2021-atp.transcription";
import * as afFal2t3 from "./lang-afrikaans-fal-g2-t3-2021-atp.transcription";
import * as afFal2t4 from "./lang-afrikaans-fal-g2-t4-2021-atp.transcription";
import * as afFal3t1 from "./lang-afrikaans-fal-g3-t1-2021-atp.transcription";
import * as afFal3t2 from "./lang-afrikaans-fal-g3-t2-2021-atp.transcription";
import * as afFal3t3 from "./lang-afrikaans-fal-g3-t3-2021-atp.transcription";
import * as afFal3t4 from "./lang-afrikaans-fal-g3-t4-2021-atp.transcription";
import * as afFal1t4Caps from "./lang-afrikaans-fal-g1-t4-caps-2011.transcription";
import * as afHl1 from "./lang-afrikaans-hl-g1-2021-atp.transcription";
import * as afHl2 from "./lang-afrikaans-hl-g2-2021-atp.transcription";
import * as afHl3Caps from "./lang-afrikaans-hl-g3-caps-2011.transcription";
import * as enFal1t1 from "./lang-english-fal-g1-t1-2021-atp.transcription";
import * as enFal1t2 from "./lang-english-fal-g1-t2-2021-atp.transcription";
import * as enFal1t3 from "./lang-english-fal-g1-t3-2021-atp.transcription";
import * as enFal1t4 from "./lang-english-fal-g1-t4-2021-atp.transcription";
import * as enFal2t1 from "./lang-english-fal-g2-t1-2021-atp.transcription";
import * as enFal2t2 from "./lang-english-fal-g2-t2-2021-atp.transcription";
import * as enFal2t3 from "./lang-english-fal-g2-t3-2021-atp.transcription";
import * as enFal2t4 from "./lang-english-fal-g2-t4-2021-atp.transcription";
import * as enFal3t1 from "./lang-english-fal-g3-t1-2021-atp.transcription";
import * as enFal3t2 from "./lang-english-fal-g3-t2-2021-atp.transcription";
import * as enFal3t3 from "./lang-english-fal-g3-t3-2021-atp.transcription";
import * as enFal3t4 from "./lang-english-fal-g3-t4-2021-atp.transcription";
import * as enHl1t1 from "./lang-english-hl-g1-t1-2021-atp.transcription";
import * as enHl1t2 from "./lang-english-hl-g1-t2-2021-atp.transcription";
import * as enHl1t3 from "./lang-english-hl-g1-t3-2021-atp.transcription";
import * as enHl1t4 from "./lang-english-hl-g1-t4-2021-atp.transcription";
import * as enHl2t1 from "./lang-english-hl-g2-t1-2021-atp.transcription";
import * as enHl2t2 from "./lang-english-hl-g2-t2-2021-atp.transcription";
import * as enHl2t3Caps from "./lang-english-hl-g2-t3-caps-2011.transcription";
import * as enHl2t4 from "./lang-english-hl-g2-t4-2021-atp.transcription";
import * as enHl3t1 from "./lang-english-hl-g3-t1-2021-atp.transcription";
import * as enHl3t2 from "./lang-english-hl-g3-t2-2021-atp.transcription";
import * as enHl3t3 from "./lang-english-hl-g3-t3-2021-atp.transcription";
import * as enHl3t4 from "./lang-english-hl-g3-t4-2021-atp.transcription";

export const langFpMapFile = (grade: number, part: string, term?: number, edition = "2021_atp") =>
  `data/curriculum/grade${grade}_${part}_${edition}${term ? `_term${term}` : ""}_topic_map.xlsx`;

/** Plans missing from the DBE website, filled from the CAPS / KABV books (founder, 11 Dec 2026). */
const CAPS = "caps_2011";

const PLANS: { grade: number; part: string; term?: number; edition?: string; map: Map }[] = [
  { grade: 1, part: "english_hl", term: 1, map: enHl1t1 },
  { grade: 1, part: "english_hl", term: 2, map: enHl1t2 },
  { grade: 1, part: "english_hl", term: 3, map: enHl1t3 },
  { grade: 1, part: "english_hl", term: 4, map: enHl1t4 },
  { grade: 1, part: "english_fal", term: 1, map: enFal1t1 },
  { grade: 1, part: "english_fal", term: 2, map: enFal1t2 },
  { grade: 1, part: "english_fal", term: 3, map: enFal1t3 },
  { grade: 1, part: "english_fal", term: 4, map: enFal1t4 },
  { grade: 1, part: "afrikaans_hl", term: undefined, map: afHl1 },
  { grade: 1, part: "afrikaans_fal", term: 1, map: afFal1t1 },
  { grade: 1, part: "afrikaans_fal", term: 2, map: afFal1t2 },
  { grade: 1, part: "afrikaans_fal", term: 3, map: afFal1t3 },
  { grade: 1, part: "afrikaans_fal", term: 4, edition: CAPS, map: afFal1t4Caps },
  { grade: 2, part: "english_hl", term: 1, map: enHl2t1 },
  { grade: 2, part: "english_hl", term: 2, map: enHl2t2 },
  { grade: 2, part: "english_hl", term: 3, edition: CAPS, map: enHl2t3Caps },
  { grade: 2, part: "english_hl", term: 4, map: enHl2t4 },
  { grade: 2, part: "english_fal", term: 1, map: enFal2t1 },
  { grade: 2, part: "english_fal", term: 2, map: enFal2t2 },
  { grade: 2, part: "english_fal", term: 3, map: enFal2t3 },
  { grade: 2, part: "english_fal", term: 4, map: enFal2t4 },
  { grade: 2, part: "afrikaans_hl", term: undefined, map: afHl2 },
  { grade: 2, part: "afrikaans_fal", term: 1, map: afFal2t1 },
  { grade: 2, part: "afrikaans_fal", term: 2, map: afFal2t2 },
  { grade: 2, part: "afrikaans_fal", term: 3, map: afFal2t3 },
  { grade: 2, part: "afrikaans_fal", term: 4, map: afFal2t4 },
  { grade: 3, part: "english_hl", term: 1, map: enHl3t1 },
  { grade: 3, part: "english_hl", term: 2, map: enHl3t2 },
  { grade: 3, part: "english_hl", term: 3, map: enHl3t3 },
  { grade: 3, part: "english_hl", term: 4, map: enHl3t4 },
  { grade: 3, part: "english_fal", term: 1, map: enFal3t1 },
  { grade: 3, part: "english_fal", term: 2, map: enFal3t2 },
  { grade: 3, part: "english_fal", term: 3, map: enFal3t3 },
  { grade: 3, part: "english_fal", term: 4, map: enFal3t4 },
  { grade: 3, part: "afrikaans_hl", term: undefined, edition: CAPS, map: afHl3Caps },
  { grade: 3, part: "afrikaans_fal", term: 1, map: afFal3t1 },
  { grade: 3, part: "afrikaans_fal", term: 2, map: afFal3t2 },
  { grade: 3, part: "afrikaans_fal", term: 3, map: afFal3t3 },
  { grade: 3, part: "afrikaans_fal", term: 4, map: afFal3t4 },
];

export const MAPS: { output: string; map: Map }[] = PLANS.map(
  ({ grade, part, term, edition, map }) => ({
    output: langFpMapFile(grade, part, term, edition),
    map,
  }),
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

if (process.argv[1]?.endsWith("build-lang-fp-topic-maps.ts")) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
