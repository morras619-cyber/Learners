/**
 * Every journey file (data/journeys/*.json), in the order the app loads them: D2, D3, D1 (as
 * before the data format), then the Term 1 batch. Adding a journey = adding its file and one
 * line here (a test checks that every file in data/journeys is listed). No schema here, so the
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

export const JOURNEY_DIR = "data/journeys";

/** Raw file contents, keyed by pack key (= file name). */
export const RAW_JOURNEYS: readonly unknown[] = [d2, d3, d1, g1, g2, g3, g4, g5, g6, g7];
