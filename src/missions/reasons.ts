/**
 * Daily missions for the parent (Stage 32): each step's name and the reason it was chosen, in
 * plain English words. The child never sees these reasons.
 */
import type { Reason, StepKind } from "./plan";

export const STEP_NAMES: Record<StepKind, string> = {
  get_ready: "Get ready",
  book: "Book revision",
  fix: "Fix a mix-up",
  remember: "Remember",
  keep_strong: "Keep it strong",
  in_class: "In class now",
  new: "Something new",
};

/** "12 March" for a "YYYY-MM-DD" day. */
const dayWords = (day: string) =>
  new Intl.DateTimeFormat("en-ZA", { day: "numeric", month: "long", timeZone: "UTC" }).format(
    new Date(`${day}T00:00:00Z`),
  );

const ago = (n: number) => (n === 1 ? "1 day ago" : `${n} days ago`);

export function reasonWords(reason: Reason, balance = false): string {
  const words = (() => {
    switch (reason.code) {
      case "test":
        return `Get ready for: ${reason.testTitle} on ${dayWords(reason.testDay)} (study plan)`;
      case "warm_up":
        return `A short warm-up on the day of: ${reason.testTitle}`;
      case "fix":
        return "The next check-up step for a skill that needs help";
      case "revision":
        return `Revision: still learning, last practised ${ago(reason.daysAgo)}`;
      case "keep_strong":
        return `Keeping it strong: mastered, last practised ${ago(reason.daysAgo)}`;
      case "in_class":
        return "What the class is doing now";
      case "new":
        return "The next new topic of this term, in the ATP's order";
    }
  })();
  return balance ? `${words}. Other subjects: no test soon` : words;
}
