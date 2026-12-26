/**
 * Two topics may carry the same printed name: "LEES EN KYK" stands in every term of the plan. On a
 * parent's page they then looked the same with two different statuses (founder, 25 December 2026).
 * Each one gets what really differs in the curriculum data: its subject, its term, its weeks. They
 * are never merged, and where the plan gives no difference nothing is made up.
 */
import type { ParentLanguage } from "@/learning/engine/parent-words";

export type NamedTopic = {
  id: string;
  title: string;
  /** Null where the page already names the subject beside the topic. */
  subject: string | null;
  term: number;
  /** As printed in the plan: "1-10", "4", "3, 5", or words where the plan gives no weeks. */
  weeks: string;
};

const WORDS = {
  en: { term: "Term", week: "week", weeks: "weeks" },
  af: { term: "Kwartaal", week: "week", weeks: "weke" },
};
const key = (title: string) => title.trim().toLowerCase();

/** The name of each topic by id; only a name that stands there more than once gets an addition. */
export function tellApart(topics: readonly NamedTopic[], language: ParentLanguage) {
  const w = WORDS[language === "af" ? "af" : "en"];
  return new Map(
    topics.map((t): [string, string] => {
      const same = topics.filter((x) => x.id !== t.id && key(x.title) === key(t.title));
      const inSubject = same.filter((x) => x.subject === t.subject);
      const inTerm = inSubject.filter((x) => x.term === t.term);
      const parts = [
        t.subject !== null && inSubject.length < same.length && t.subject,
        inTerm.length < inSubject.length && `${w.term} ${t.term}`,
        inTerm.some((x) => x.weeks !== t.weeks) &&
          /^\d/.test(t.weeks) &&
          `${/^\d+$/.test(t.weeks) ? w.week : w.weeks} ${t.weeks}`,
      ].filter(Boolean);
      return [t.id, parts.length > 0 ? `${t.title} (${parts.join(", ")})` : t.title];
    }),
  );
}
