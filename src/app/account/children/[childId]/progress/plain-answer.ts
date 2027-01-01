/**
 * "How is my child?" in words, before any picture: counts only. The website (PlainAnswer) and the
 * phone (src/lib/mobile-parent.ts) both say this.
 */
import { displayTitle } from "@/components/kids/title";
import { tally } from "@/dashboard/day-work";
import { mostlyNotRight } from "@/dashboard/parent-facts";
import type { ParentProgress } from "@/dashboard/parent-progress";
import { taughtLine } from "@/i18n/parent/evidence";
import { titleWithPart } from "@/i18n/parent/topic-says";
import { helpLessons } from "@/i18n/help-lessons";
import { calmWords, shortDate } from "./calm-words";
import { overviewWords } from "./overview-words";
import { progressWords } from "./progress-words";

const capital = (x: string) => `${x.charAt(0).toUpperCase()}${x.slice(1)}`;

/** `short`: on a card between other children, one sentence and one fact. */
export function plainAnswer(p: ParentProgress, short = false) {
  const c = calmWords(p.language);
  const w = progressWords(p.language);
  const items = p.subjects.flatMap((s) => s.items);
  const alone = items.filter((x) => x.group === "alone").length;
  const early = items.every((x) => x.group === "unknown");
  // None shown alone, and not all of it unknown: what needs more teaching, else what is under way.
  const most = items.some((x) => x.group === "needs") ? "needs" : "learning";
  const stands = items.filter((x) => x.group === most);
  // A card names the topic that needs more teaching, unless it already asks something about one.
  const asked = [p.youCan, ...p.alsoAsked].flatMap((y) =>
    y.kind === "asked" || y.kind === "try_together" ? [y.title] : [],
  );
  const needs = items.filter((x) => x.group === "needs");
  const named = short && !needs.some((x) => asked.includes(x.title)) ? needs[0] : undefined;
  const name = named && capital(titleWithPart(named));
  // A child who does well straight after an explanation is told so first, before "not sure yet".
  const { taught } = tally(stands.flatMap((x) => x.answers)).kinds;
  const well =
    most === "learning" && taught.of > 0 && !mostlyNotRight(taught.right, taught.of)
      ? `${taughtLine(taught, p.language)} `
      : "";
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
            : name
              ? c.noneAloneBut(
                  name,
                  needs.length - 1,
                  stands.every((x) => x.steps),
                )
              : `${well}${c.noneAlone(
                  most,
                  stands.length,
                  stands.every((x) => x.steps),
                )}`;
  // What was done is a true fact on the first day too, when nothing can be said yet; and today's
  // work is told of every child, also one whose topics already stand somewhere.
  const done = early ? p.checkups[0] : undefined;
  const f = p.facts;
  const activity =
    // The facts below say the same by topic.
    p.activity && !f && (early || alone === 0 || p.activity.today) ? c.activity(p.activity) : null;
  const say = <T extends { title: string }>(xs: T[]) =>
    xs.map((x) => ({ ...x, title: displayTitle(x.title) }));
  /** With "A parent marked some of these answers", where one did (FD-0124). */
  const marked = (xs: { byParent?: true }[], text: string) =>
    xs.some((x) => x.byParent) ? `${text} ${overviewWords(p.language).byParent}` : text;
  const stuck = (xs: NonNullable<typeof f>["stuck"]) => marked(xs, c.stuck(say(xs)));
  const right = (xs: NonNullable<typeof f>["right"]) => marked(xs, c.rightFirst(say(xs)));
  // Lessons and "Show me how" are counted apart, as on the week's page.
  const opened = [
    f && f.lessons.length > 0 ? c.opened(say(f.lessons)) : null,
    helpLessons(p.language, p.child.nickname, p.helpLessons, "soFar"),
  ].filter((x) => x !== null);
  /** What was done, where little can be said yet: each line one fact with its count. */
  const all = f
    ? [
        { id: "worked", text: c.worked({ ...f.worked, topics: say(f.worked.topics) }) },
        ...(f.stuck.length > 0 ? [{ id: "stuck", text: stuck(f.stuck) }] : []),
        ...(f.right.length > 0 ? [{ id: "right", text: right(f.right) }] : []),
        ...(opened.length > 0 ? [{ id: "opened", text: opened.join(" ") }] : []),
      ]
    : [];
  // Between other children one line: what was hard, else what went right, else what was done.
  const one = !f
    ? []
    : f.stuck.length > 0
      ? [{ id: "stuck", text: stuck(f.stuck.slice(0, 1).map((x) => ({ ...x, helped: 0 }))) }]
      : f.right.length > 0
        ? [{ id: "right", text: right(f.right.slice(0, 1)) }]
        : all.slice(0, 1);
  const facts = !short
    ? all
    : name && alone > 0
      ? [{ id: "needs", text: c.needs(name, needs.length - 1) }]
      : one;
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
