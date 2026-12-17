/**
 * I3: the words for teaching sittings, in the child's language. Kept outside the main
 * catalogue (en.ts, af.ts and dx-*.ts are part of the frozen DX v2 system and must not change).
 */
import { toLanguage } from "./languages";
import { journeyAf } from "./journey-af";
import { journeyEn, type JourneyMessages } from "./journey-en";

export function journeyMessagesFor(language: unknown): JourneyMessages {
  return toLanguage(language) === "af" ? journeyAf : journeyEn;
}
