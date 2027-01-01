/**
 * What the parent's pages show at a glance (LE8.03, LE8.11, LE8.35): the bars of a week or month,
 * and at most two named things that went well and two that needed help. It only picks from what
 * parentProgress already decided: no new rule, no new threshold, nothing stored. Where no status
 * says "alone" or "needs more teaching", the plain numbers are given instead, without a judgement.
 * The website and the phone (mobile-parent.ts) both use this.
 */
import { saDay } from "@/diagnosis/evidence";
import { addDays, mondayOf } from "@/lib/calendar";
import type { DayWork } from "./day-work";
import { mostlyNotRight } from "./parent-facts";
import type { ParentProgress } from "./parent-progress";

/** One bar: a day of a week, or a week of a month. */
export type WorkBar = Omit<DayWork, "day" | "subject"> & {
  from: string;
  to: string;
  /** Still to come: no bar, and no "0 questions". */
  ahead: boolean;
  /** Today is in it. */
  now: boolean;
};
export type WorkBars = { kind: "week" | "month"; bars: WorkBar[] };

const barOf = (work: readonly DayWork[], from: string, to: string, today: string): WorkBar => {
  const mine = work.filter((w) => w.day >= from && w.day <= to);
  const sum = (k: keyof Omit<DayWork, "day" | "subject">) =>
    mine.reduce((n, w) => n + (w[k] ?? 0), 0);
  return {
    from,
    to,
    alone: sum("alone"),
    right: sum("right"),
    unmarked: sum("unmarked"),
    helped: sum("helped"),
    helpedRight: sum("helpedRight"),
    helpedUnmarked: sum("helpedUnmarked"),
    after: sum("after"),
    taught: sum("taught"),
    taughtRight: sum("taughtRight"),
    later: sum("later"),
    leftOut: sum("leftOut"),
    byParent: sum("byParent"),
    laterRight: sum("laterRight"),
    unsure: sum("unsure"),
    ahead: from > today,
    now: from <= today && today <= to,
  };
};

/** The seven days of the week that starts on this Monday. */
export const weekBars = (work: readonly DayWork[], monday: string, today: string): WorkBars => ({
  kind: "week",
  bars: [0, 1, 2, 3, 4, 5, 6].map((n) => {
    const day = addDays(monday, n);
    return barOf(work, day, day, today);
  }),
});

/** The weeks (Monday to Sunday) of a month, the first and last cut to the month. */
export function monthBars(
  work: readonly DayWork[],
  first: string,
  last: string,
  today: string,
): WorkBars {
  const bars: WorkBar[] = [];
  for (let from = first; from <= last;) {
    const sunday = addDays(mondayOf(from), 6);
    const to = sunday < last ? sunday : last;
    bars.push(barOf(work, from, to, today));
    from = addDays(to, 1);
  }
  return { kind: "month", bars };
}

/** The last day of the month that starts on this day. */
export function monthEnd(first: string) {
  const d = new Date(`${first}T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + 1);
  return addDays(d.toISOString().slice(0, 10), -1);
}

/** All bars together. */
export const totalOf = ({ bars }: WorkBars) => {
  const alone = bars.reduce((n, b) => n + b.alone, 0);
  const helped = bars.reduce((n, b) => n + b.helped, 0);
  return { questions: alone + helped, alone, helped };
};

export type Say =
  | { kind: "remembers" | "shown" | "slipped" | "later"; day: string }
  | { kind: "alone" | "needs" }
  /** Only what was counted: right of the questions done alone, or how many had help. */
  | { kind: "right"; right: number; of: number }
  | { kind: "helped"; count: number };
export type Named = { title: string; say: Say };
export type Highlights = {
  /** `judged`: from a status the app already gave; else plain numbers under a neutral heading. */
  well: { judged: boolean; items: Named[] };
  help: { judged: boolean; items: Named[] };
};

const MOST = 2;

/**
 * `from` / `to`: the period ("" is everything so far). `now`: the period includes today, so a
 * status, which is always about now, may be told. `shown`: titles already drawn beside it.
 */
export function highlights(
  p: Pick<ParentProgress, "subjects" | "improved">,
  o: { from?: string; to?: string; now?: boolean; shown?: readonly string[] } = {},
): Highlights {
  const { from = "", to = "9999", now = true, shown = [] } = o;
  const within = (day: string) => day >= from && day <= to;
  const items = p.subjects
    .flatMap((s) => s.items)
    .map((x) => ({ x, did: x.answers.filter((a) => !a.again && within(saDay(a.at))) }));
  const worked = items.filter(({ did }) => did.length > 0);

  // What is not all right comes first, and is never told as something that went well.
  const help: Named[] = !now
    ? []
    : [
        ...worked
          .filter(({ x }) => x.group === "needs")
          .map(({ x }) => ({ title: x.title, say: { kind: "needs" as const } })),
        ...worked
          .filter(({ x }) => x.group !== "needs" && x.slippedSince)
          .map(({ x }) => ({
            title: x.title,
            say: { kind: "slipped" as const, day: x.slippedSince! },
          })),
        ...worked
          .filter(({ x }) => x.group !== "needs" && !x.slippedSince && x.notYetLater)
          .map(({ x }) => ({
            title: x.title,
            say: { kind: "later" as const, day: x.notYetLater! },
          })),
      ];
  const careful = new Set(
    items
      .filter(({ x }) => x.group === "needs" || x.slippedSince || x.notYetLater)
      .map(({ x }) => x.title),
  );
  const fine = (title: string) => !careful.has(title) && !shown.includes(title);
  const gains = p.improved
    .filter((g) => within(g.day))
    .map((g) => ({
      title: g.title,
      say: {
        kind: g.level === "remembers_it" ? ("remembers" as const) : ("shown" as const),
        day: g.day,
      },
    }));
  const well: Named[] = [
    ...gains,
    ...(now ? worked : [])
      .filter(({ x }) => x.group === "alone" && !gains.some((g) => g.title === x.title))
      .map(({ x }) => ({ title: x.title, say: { kind: "alone" as const } })),
  ].filter((n) => fine(n.title));

  const alone = worked
    .map(({ x, did }) => {
      const own = did.filter((a) => a.own);
      return { title: x.title, right: own.filter((a) => a.correct).length, of: own.length };
    })
    // "2 of 10 right" is no good news; it is told where the questions are counted.
    .filter((n) => n.right > 0 && !mostlyNotRight(n.right, n.of) && (!now || fine(n.title)))
    .sort((a, b) => b.right - a.right);
  const helped = worked
    .map(({ x, did }) => ({ title: x.title, count: did.filter((a) => !a.own).length }))
    .filter((n) => n.count > 0)
    .sort((a, b) => b.count - a.count);
  return {
    well:
      well.length > 0
        ? { judged: true, items: well.slice(0, MOST) }
        : {
            judged: false,
            items: alone
              .slice(0, MOST)
              .map(({ title, right, of }) => ({ title, say: { kind: "right", right, of } })),
          },
    help:
      help.length > 0
        ? { judged: true, items: help.slice(0, MOST) }
        : {
            judged: false,
            items: helped
              .slice(0, MOST)
              .map(({ title, count }) => ({ title, say: { kind: "helped", count } })),
          },
  };
}

/** This week (or month) so far; without any work in it, what is named is about all the work. */
export function currentStory(
  p: ParentProgress,
  today: string,
  kind: WorkBars["kind"] = "week",
  shown?: readonly string[],
) {
  const from = kind === "month" ? `${today.slice(0, 7)}-01` : mondayOf(today);
  const work =
    kind === "month"
      ? monthBars(p.work, from, monthEnd(from), today)
      : weekBars(p.work, from, today);
  const any = totalOf(work).questions > 0;
  return {
    work,
    any,
    /** The last day with work, for a week without any. */
    last: p.work.at(-1)?.day ?? null,
    h: highlights(p, { from: any ? from : "", shown }),
  };
}

/** Beside a request to the parent: what is asked there is not named here as well. */
export function besideRequest(
  h: Highlights,
  p: Pick<ParentProgress, "youCan" | "alsoAsked"> & Partial<Pick<ParentProgress, "facts">>,
) {
  const asked = [p.youCan, ...p.alsoAsked].flatMap((x) => (x.kind === "asked" ? [x.title] : []));
  // The facts (parent-facts.ts) already say where it got stuck. What was right stays named.
  const counted = (p.facts?.stuck ?? []).map((x) => x.title);
  return {
    // A topic that was all right at first is told by the facts too.
    well: {
      ...h.well,
      items: h.well.items.filter(
        (x) => h.well.judged || !(p.facts?.right ?? []).some((r) => r.title === x.title),
      ),
    },
    help: {
      ...h.help,
      items: h.help.items.filter(
        (x) => !asked.includes(x.title) && (h.help.judged || !counted.includes(x.title)),
      ),
    },
  };
}

/**
 * The story on "How it is going": the skills drawn on their steps there, and what went back or was
 * not all right at a later check, have their own place on that page, so they are not named twice.
 */
export function dashboardStory(p: ParentProgress, today: string, kind: WorkBars["kind"]) {
  const shown = p.improved.slice(0, 2).map((x) => x.title);
  const story = currentStory(p, today, kind, shown);
  const h = besideRequest(story.h, p);
  const elsewhere = (x: Named) => x.say.kind === "slipped" || x.say.kind === "later";
  return {
    ...story,
    h: { ...h, help: { ...h.help, items: h.help.items.filter((x) => !elsewhere(x)) } },
  };
}

/** What a page already says is hard: named with that status, or in the request. */
export const saidToNeed = (
  h: Highlights | null,
  p: Pick<ParentProgress, "youCan" | "alsoAsked">,
) => [
  ...(h?.help.judged ? h.help.items.map((x) => x.title) : []),
  ...[p.youCan, ...p.alsoAsked].flatMap((x) => (x.kind === "asked" ? [x.title] : [])),
];
/** Named with a status of its own ("can do this alone", "needs more teaching"). */
export const judgedTitles = (h: Highlights) =>
  [h.well, h.help].flatMap((x) => (x.judged ? x.items.map((n) => n.title) : []));
/** The same for a glance (Glance.tsx), which names one of each. */
export function saidAtAGlance(p: ParentProgress, today: string) {
  const h = besideRequest(currentStory(p, today).h, p);
  return [
    ...saidToNeed({ ...h, help: { ...h.help, items: h.help.items.slice(0, 1) } }, p),
    ...(p.facts?.stuck ?? []).map((x) => x.title),
  ];
}
/** The same for "How it is going": beside the bars, or under "Where things stand now". */
export function saidOnDashboard(p: ParentProgress, h: Highlights, all: ParentProgress) {
  const needs = p.subjects.flatMap((s) => s.items).filter((x) => x.group === "needs");
  return [
    ...saidToNeed(h, all),
    ...needs.slice(0, 2).map((x) => x.title),
    ...(all.facts?.stuck ?? []).map((x) => x.title),
  ];
}
