/**
 * Every journey file (data/journeys/*.json), in the order the app loads them: D2, D3, D1 (as
 * before the data format), then the Term 1 batches, batch 3 (Term 2) and batch 4 (Terms 1 to 3).
 * Adding a journey = adding its file and one line here (a test checks that every file in data/journeys is listed). No schema here, so the
 * question registry can read the forms without an import cycle (load.ts checks the files).
 */
import d2 from "../../../data/journeys/grade6-decimals.json";
import d3 from "../../../data/journeys/grade7-operations.json";
import d1 from "../../../data/journeys/grade2-place-value.json";
import g1 from "../../../data/journeys/grade1-add-subtract-to-5.json";
import g2 from "../../../data/journeys/grade2-add-subtract-to-20.json";
import g3 from "../../../data/journeys/grade3-multiply-2-3-4-5.json";
import g4 from "../../../data/journeys/grade4-add-subtract-4-digit.json";
import g5 from "../../../data/journeys/grade5-multiply-3-by-2-digit.json";
import g6 from "../../../data/journeys/grade6-add-subtract-6-digit.json";
import g7 from "../../../data/journeys/grade7-percentages.json";
import g3b from "../../../data/journeys/grade3-add-subtract-to-400.json";
import g4b from "../../../data/journeys/grade4-divide-2-by-1-digit.json";
import g5b from "../../../data/journeys/grade5-fractions-of-numbers.json";
import g7b from "../../../data/journeys/grade7-input-output-rules.json";
import g1b from "../../../data/journeys/grade1-add-subtract-to-15.json";
import g2b from "../../../data/journeys/grade2-multiply-2-4-5.json";
import g4c from "../../../data/journeys/grade4-multiply-2-by-2-digit.json";
import g6b from "../../../data/journeys/grade6-number-sentences.json";

export const JOURNEY_DIR = "data/journeys";

/** Raw file contents, keyed by pack key (= file name). */
export const RAW_JOURNEYS: readonly unknown[] = [
  d2,
  d3,
  d1,
  g1,
  g2,
  g3,
  g4,
  g5,
  g6,
  g7,
  g3b,
  g4b,
  g5b,
  g7b,
  g1b,
  g2b,
  g4c,
  g6b,
];
