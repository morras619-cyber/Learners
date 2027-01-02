/**
 * Whether the DRAFT library of mascot invitations may be used for this child, and for whom
 * (LE2-AC04): only with the intelligent homepage switch AND where draft content may be shown.
 * Undefined everywhere else, and then today's approved words stay (src/i18n/home-en.ts).
 */
import type { Inviter } from "@/i18n/invitations";
import { todayInSA } from "./calendar";
import { getConfig } from "./config";

export function inviterFor(learner: Omit<Inviter, "day">, now?: Date): Inviter | undefined {
  const { intelligentHome, allowDraftContent } = getConfig();
  if (!intelligentHome || !allowDraftContent) return undefined;
  const { id, gradeNumber, language, nickname } = learner;
  return { id, gradeNumber, language, nickname, day: todayInSA(now) };
}
