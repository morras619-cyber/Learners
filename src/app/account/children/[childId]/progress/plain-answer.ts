/**
 * "How is my child?" in words, before any picture: counts only. The website (PlainAnswer) and the
 * phone (src/lib/mobile-parent.ts) both say this.
 */
import { displayTitle } from "@/components/kids/title";
import type { ParentProgress } from "@/dashboard/parent-progress";
import { calmWords, shortDate } from "./calm-words";
import { overviewWords } from "./overview-words";
import { progressWords } from "./progress-words";

/** `short`: on a card between other children, one sentence and at most two facts. */
export function plainAnswer(p: ParentProgress, short = false) {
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
      : early && short
        ? c.notKnown(p.child.nickname)
        : early
          ? `${w.group.unknown}. ${overviewWords(p.language).few}`
          : alone > 0
            ? c.alone(p.child.nickname, alone)
            : null;
  // What was done is a true fact on the first day too, when nothing can be said yet; and today's
  // work is told of every child, also one whose topics already stand somewhere.
  const done = early ? p.checkups[0] : undefined;
  const f = p.facts;
  const activity =
    // The facts below say the same by topic.
    p.activity && !f && (early || alone === 0 || p.activity.today) ? c.activity(p.activity) : null;
  const say = <T extends { title: string }>(xs: T[]) =>
    xs.map((x) => ({ ...x, title: displayTitle(x.title) }));
  // Between other children: the first topic of each line, and what then went right with help is
  // told on the child's own page.
  const { topics, more } = f?.worked ?? { topics: [], more: 0 };
  const worked = short
    ? { topics: topics.slice(0, 1), more: more + Math.max(0, topics.length - 1) }
    : { topics, more };
  const all = f?.stuck ?? [];
  const stuck = short ? all.slice(0, 1).map((x) => ({ ...x, helped: 0 })) : all;
  /** What was done, where nothing can be said yet: each line one fact with its count. */
  const facts = f
    ? [
        { id: "worked", text: c.worked({ ...f.worked, ...worked, topics: say(worked.topics) }) },
        ...(stuck.length > 0 ? [{ id: "stuck", text: c.stuck(say(stuck)) }] : []),
        ...(f.lessons.length > 0 ? [{ id: "opened", text: c.opened(say(f.lessons)) }] : []),
      ]
    : [];
  if (short) facts.splice(2);
  const told = f?.worked.topics.some((t) => t.checkup && t.topicId === done?.topicId);
  const checkup =
    done && !told
      ? c.checkUpOn(displayTitle(done.title), shortDate(done.last, p.language), done.questions)
      : null;
  // Only the Brain's own history of steps shows growth; where there is none, nothing is said.
  const kept = p.improved.filter((x) => x.level === "remembers_it").length;
  return {
    early,
    main,
    activity,
    checkup,
    facts,
    remembered: kept > 0 ? c.remembered(kept) : null,
  };
}
