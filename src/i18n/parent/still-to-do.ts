/**
 * One line under a coming test: the first topic that is not ready, with its own word. Not "2 of 3
 * topics ready": that count stood beside "not sure of any topic alone yet", because "ready" (readiness.ts)
 * asks less than "can do alone" (open question 530). The test's own page lists every topic.
 */
import { displayTitle } from "@/components/kids/title";
import type { Readiness } from "@/exams/readiness";
import type { Language } from "../languages";
import { parentWords } from ".";

/** `topics`: what needs attention first (READINESS_ORDER). Null when nothing is left to name. */
export function stillToDo(
  topics: readonly { title: string; readiness: Readiness }[],
  language: Language,
  /** Said of a test without a topic: it has a book, or it is not known yet what is in it (#176). */
  { about = [], sentence = "" }: { about?: readonly string[]; sentence?: string } = {},
): string | null {
  const w = parentWords(language).ready;
  if (topics.length === 0) return (about.length > 0 && sentence) || w.noTopics;
  const first = topics.find((t) => t.readiness !== "ready");
  return first ? `${displayTitle(first.title)}: ${w.words[first.readiness]}` : null;
}
