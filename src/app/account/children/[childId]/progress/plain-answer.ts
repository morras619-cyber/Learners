/**
 * "How is my child?" in words, before any picture: counts only. The website (PlainAnswer) and the
 * phone (src/lib/mobile-parent.ts) both say this.
 */
import { displayTitle } from "@/components/kids/title";
import type { ParentProgress } from "@/dashboard/parent-progress";
import { calmWords, shortDate } from "./calm-words";
import { overviewWords } from "./overview-words";
import { progressWords } from "./progress-words";

export function plainAnswer(p: ParentProgress) {
  const c = calmWords(p.language);
  const w = progressWords(p.language);
  const items = p.subjects.flatMap((s) => s.items);
  const alone = items.filter((x) => x.group === "alone").length;
  const early = items.every((x) => x.group === "unknown");
  const main =
    items.length === 0
      ? p.subjects.length + p.tests.length > 0 || p.activity
        ? w.noItems
        : w.nothingYet(p.child.nickname)
      : early
        ? `${w.group.unknown}. ${overviewWords(p.language).few}`
        : alone > 0
          ? c.alone(p.child.nickname, alone)
          : null;
  // What was done is a true fact on the first day too, when nothing can be said yet; and today's
  // work is told of every child, also one whose topics already stand somewhere.
  const done = early ? p.checkups[0] : undefined;
  const activity =
    p.activity &&
    // The line about the check-up below already tells of these same questions.
    done?.questions !== p.activity.questions &&
    (early || alone === 0 || p.activity.today)
      ? c.activity(p.activity)
      : null;
  const checkup = done
    ? c.checkUpOn(displayTitle(done.title), shortDate(done.last, p.language), done.questions)
    : null;
  // Only the Brain's own history of steps shows growth; where there is none, nothing is said.
  const kept = p.improved.filter((x) => x.level === "remembers_it").length;
  return { early, main, activity, checkup, remembered: kept > 0 ? c.remembered(kept) : null };
}
