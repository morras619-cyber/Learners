/**
 * What a test covers (LE5.08). What the parent ticks and saves IS the scope: nothing else is ever
 * stored, planned or tested. Until then the app may only suggest, and says so: from the school
 * plan, the topics of the term the class is busy with, up to and with the topic marked "in class
 * now". No class topic, no suggestion. Which topics to suggest is a draft rule (OQ374).
 */
import type { Db } from "@/db/client";
import { classTopicIds } from "./class-topics";

type Terms = readonly { topics: readonly { id: string }[] }[];

export function suggestedTopics(terms: Terms, classTopicId: string | undefined): string[] {
  for (const { topics } of terms) {
    const i = topics.findIndex((t) => t.id === classTopicId);
    if (i >= 0) return topics.slice(0, i + 1).map((t) => t.id);
  }
  return [];
}

/** Per subject code, for a child the caller already checked is the parent's own (getChild). */
export async function suggestedScopes(
  db: Db,
  choices: { child: { id: string }; subjects: readonly { code: string; terms: Terms }[] },
): Promise<Record<string, string[]>> {
  const marked = await classTopicIds(db, choices.child.id);
  return Object.fromEntries(
    choices.subjects.map((s) => [s.code, suggestedTopics(s.terms, marked.get(s.code))]),
  );
}
