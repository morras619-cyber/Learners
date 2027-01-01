/**
 * What a kind of check-up question is like, for every kind the app knows (registry.ts) and not only
 * the frozen fraction kinds: is it answered with a tap, and which mix-ups can it show? One place,
 * so that a tap in any subject is read as a tap: it may be a guess, and evidence.ts asks for more of
 * them before it names a mix-up. A kind the app does not know is no tap question and shows nothing.
 */
import { GENERATORS, isGeneratorKey } from "./generators";
import { D_GENERATORS, isDKey, isJourneyKey, revealsOf } from "./registry";
import { JOURNEY_GENERATORS } from "@/learning/journeys/forms";

export type QuestionTraits = { multipleChoice: boolean; reveals: readonly string[] };

export function questionTraits(key: string): QuestionTraits {
  const kind = isGeneratorKey(key)
    ? GENERATORS[key]
    : isDKey(key)
      ? D_GENERATORS[key]
      : isJourneyKey(key)
        ? JOURNEY_GENERATORS[key]
        : null;
  return { multipleChoice: kind?.type === "multiple_choice", reveals: revealsOf(key) };
}
