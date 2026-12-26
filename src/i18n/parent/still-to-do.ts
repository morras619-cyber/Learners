/**
 * One line under a coming test: the first topic that is not ready, with its own word. Not "2 of 3
 * topics ready": that count stood beside "not sure of any topic alone yet", because "ready" (readiness.ts)
 * asks less than "can do alone" (open question 483). The test's own page lists every topic.
 */
import { displayTitle } from "@/components/kids/title";
import type { Readiness } from "@/exams/readiness";
import type { Language } from "../languages";
import { parentWords } from ".";

/** `topics`: what needs attention first (READINESS_ORDER). Null when nothing is left to name. */
export function stillToDo(
  topics: readonly { title: string; readiness: Readiness }[],
  language: Language,
): string | null {
  const w = parentWords(language).ready;
  if (topics.length === 0) return w.noTopics;
  const first = topics.find((t) => t.readiness !== "ready");
  return first ? `${displayTitle(first.title)}: ${w.words[first.readiness]}` : null;
}
