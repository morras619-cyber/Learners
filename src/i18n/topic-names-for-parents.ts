/**
 * Topic names on a parent's pages (second walk of 26 December 2026): the same friendly name the
 * child reads ("Sums"), so that a family talks about one thing, with the official name of the
 * school plan beside it in small print. The stored CAPS and ATP wording never changes; a topic
 * without a friendly name keeps its own and has nothing beside it.
 */
import { displayTitle } from "@/components/kids/title";
import { topicNameFor } from "./young-topics";

type Reader = Parameters<typeof topicNameFor>[0];

export const parentTopicName = topicNameFor;

/** The official name, only where the parent reads a friendly one above it; else null. */
export function officialName(reader: Reader, title: string): string | null {
  const official = displayTitle(title.trim().replace(/\s+/g, " "));
  return topicNameFor(reader)(title) === official ? null : official;
}

/** "In the school plan: Calculations (context-free)". */
export const inThePlan = (language: unknown, official: string) =>
  `${language === "af" ? "In die skoolplan" : "In the school plan"}: ${official}`;
