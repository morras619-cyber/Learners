/**
 * The small teaching set (#109, 26 December 2026): the essential lines for Grades 1 to 3 that never
 * change with the numbers of a question, so each needs one recording per language. The words are
 * not written here: they are taken from the app's own word lists, so this list can never say
 * something else than the screen does. docs/review/read-aloud-teaching-clips.md is made from it
 * (`npx tsx --tsconfig tsconfig.json scripts/review/read-aloud-teaching.ts --write`).
 *
 * Server and scripts only (clip ids use node:crypto).
 */
import { messagesFor } from "@/i18n";
import { childProgressMessagesFor } from "@/i18n/child-progress";
import { doItWords } from "@/i18n/do-it";
import type { Language } from "@/i18n/languages";
import type { TapAsk } from "@/practice/how-to/act";
import type { Why } from "@/practice/how-to/wrong-ideas";
import type { ReadPart } from "./read-aloud";

export type EssentialLine = {
  /** Names the line, whatever its words are: "lesson/tap/jump". */
  key: string;
  part: Extract<ReadPart, "lesson" | "mascot" | "help">;
  en: string;
  af: string;
};

/**
 * Lines of the hands-on lessons that Grades 1 to 3 meet and that hold nothing but fixed words
 * (essential-lines.test.ts goes through every lesson of these grades and compares).
 */
const TAP: TapAsk[] = [
  "jump",
  "land",
  "gap",
  "line",
  "side",
  "fives",
  "left",
  "right",
  "deal",
  "turn",
  "openTen",
  "openTenBlock",
  "openHundredBlock",
  "tieOnes",
  "makeTen",
  "makeHundred",
];
const PICK: ("box" | "find")[] = ["box", "find"];
const WHY: Why[] = ["lostTen", "add", "take", "swapped", "notNext"];

export function essentialLines(): EssentialLine[] {
  const of = (key: string, part: EssentialLine["part"], say: (l: Language) => string) => ({
    key: `${part}/${key}`,
    part,
    en: say("en"),
    af: say("af"),
  });
  return [
    ...TAP.map((k) => of(`tap/${k}`, "lesson", (l) => doItWords[l].tap[k](""))),
    ...PICK.map((k) => of(`pick/${k}`, "lesson", (l) => doItWords[l].pick[k])),
    ...WHY.map((k) => of(`look-again/${k}`, "lesson", (l) => doItWords[l].why[k]("", ""))),
    of("not-quite", "help", (l) => messagesFor(l).help.notQuite),
    of("now-you", "help", (l) => messagesFor(l).help.nowYou),
    of("resting", "mascot", (l) => childProgressMessagesFor(l).resting),
    of("no-questions", "mascot", (l) => messagesFor(l).kids.noQuestions),
    of("tomorrow", "mascot", (l) => messagesFor(l).activity.masteryTomorrow),
    of("no-quick", "mascot", (l) => messagesFor(l).activity.quickNone),
  ];
}

/** A slow, clear pace for young children: the same planning estimate as the audio manifest's. */
export const estSeconds = (text: string) =>
  Math.round(((text.match(/[\p{L}\p{N}]+/gu)?.length ?? 1) / 2 + 0.5) * 10) / 10;
