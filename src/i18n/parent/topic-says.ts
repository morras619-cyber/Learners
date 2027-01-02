/**
 * What a parent reads about ONE topic or skill (WP10 follow-up, founder, 31 December 2026: "less
 * text, more precision, balanced feedback and meaningful action"). The dashboard, the progress page
 * and the phone all say this, so they cannot say different things. First the short answer: how many
 * right alone, what goes well, what needs attention, what Wraggies does next. The evidence stands
 * apart, for a fold.
 *
 * It decides nothing: the parts are src/evidence/parts.ts, the next step is the one planner's.
 * Wording rules as in progress-words.ts. DRAFT; the Afrikaans needs a first-language reader.
 */
import { progressWords } from "@/app/account/children/[childId]/progress/progress-words";
import { calmWords, shortDate } from "@/app/account/children/[childId]/progress/calm-words";
import { displayTitle } from "@/components/kids/title";
import { count, tally } from "@/dashboard/day-work";
import type { ParentItem } from "@/dashboard/parent-progress";
import type { NamedPart } from "@/dashboard/parent-parts";
import type { PartState } from "@/evidence/parts";
import type { ParentLanguage } from "@/learning/engine/parent-words";
import type { Purpose } from "@/learning/planner/types";
import { evidenceLines } from "./evidence";

/** What the one planner has for this topic or skill. */
export type ItemPlan =
  | {
      kind: "offer";
      /** first: what the child is invited to next. choice: also there for the child to choose. */
      first: boolean;
      purpose: Purpose;
      /** The planner's help on a hard part: a lesson first, or after it the round without one. */
      help?: "lesson" | "alone";
      testDay?: string;
    }
  /** Helped today: the planner waits for another day. */
  | { kind: "later" }
  /** Every way of helping that Wraggies has here was used. */
  | { kind: "tried" }
  /** The parent or teacher was asked about this one. */
  | { kind: "asked" }
  | { kind: "off" }
  | { kind: "none" }
  | { kind: "unavailable" };

export type TopicSays = {
  /** The topic's group in words; a hard part is told as a part. */
  label: string;
  /** Null: nothing done alone yet. */
  alone: string | null;
  /** Said when no part can be named: what the group means. */
  means: string | null;
  lines: { id: Exclude<PartState, "unknown">; title: string; text: string }[];
  notes: string[];
  next: { title: string; text: string } | null;
  /** The heading of the fold, and the evidence behind it. */
  moreTitle: string;
  more: string[];
  /** The other counts, where no bars stand beside this. */
  counts: string[];
};

const EN = {
  alone: (right: number, of: number) =>
    `${right} of ${of} ${of === 1 ? "question" : "questions"} answered correctly alone.`,
  part: (n: number) => (n === 1 ? "1 part needs more teaching" : `${n} parts need more teaching`),
  line: { well: "Doing well", needs: "Needs attention", learning: "Getting there" },
  easier: "easier questions",
  easierSoFar: "easier questions so far",
  harder: "harder questions",
  better: "better than before",
  unnamed: (n: number, others: boolean) =>
    `${n} ${others ? "other " : ""}${n === 1 ? "part" : "parts"} of this topic`,
  next: "What Wraggies will do next",
  more: "See the evidence",
  offer: {
    lesson:
      "A short lesson on what was hard, then practice. If that goes well, questions alone on another day.",
    alone: "Questions without a lesson first, to see if it now goes well alone.",
  },
  choice: (x: string) => `Also ready to choose: ${x}`,
  later: "This had its help today. More comes on another day.",
  tried:
    "Wraggies has used the ways it has to explain this. A few calm minutes together, or a word with the teacher, will help most now.",
  asked: "We asked for your help with this one. See the request on the overview.",
  // Only what the planner of the home says: the study plan or a safety rule may still hold it.
  none: "No next activity is being recommended here right now.",
  why: "Several answers on this were not right, in more than one round. Right answers with help, or on easier questions, do not settle that yet.",
  whole: "The answers do not show which part is hard: only that several were not right.",
  counted: (x: string, own: string, helped: string | null) =>
    `${x}, so far: ${own} alone${helped ? `, ${helped} with help or seen before` : ""}.`,
  none0: "none",
  of: (right: number, of: number) => `${right} of ${of} right`,
  helped: (right: number, of: number) => `With help or seen before: ${right} of ${of} right.`,
  better2: (x: string) =>
    `${x}: this was hard before. Later answers alone, on questions just as hard, went better.`,
  mixUp: (x: string) => `A mix-up that came back: ${x}`,
  early: (x: string) => `Too early to say: ${x}.`,
  untried: (n: number) =>
    n === 1
      ? "1 part of this topic was not tried yet."
      : `${n} parts of this topic were not tried yet.`,
};
type Words = typeof EN;
const AF: Words = {
  alone: (right, of) =>
    `${right} van ${of} ${of === 1 ? "vraag" : "vrae"} sonder hulp reg beantwoord.`,
  part: (n) => (n === 1 ? "1 deel het nog onderrig nodig" : `${n} dele het nog onderrig nodig`),
  line: { well: "Gaan goed", needs: "Het aandag nodig", learning: "Op pad" },
  easier: "makliker vrae",
  easierSoFar: "tot nou toe makliker vrae",
  harder: "moeiliker vrae",
  better: "beter as voorheen",
  unnamed: (n, others) =>
    `${n} ${others ? "ander " : ""}${n === 1 ? "deel" : "dele"} van hierdie onderwerp`,
  next: "Wat Wraggies volgende gaan doen",
  more: "Sien die bewyse",
  offer: {
    lesson:
      "'n Kort les oor wat moeilik was, en dan oefening. As dit goed gaan, vra ons op 'n ander dag vrae sonder hulp.",
    alone: "Vrae sonder 'n les vooraf, om te sien of dit nou sonder hulp goed gaan.",
  },
  choice: (x) => `Kan ook gekies word: ${x}`,
  later: "Ons het vandag hiermee gehelp. Op 'n ander dag gaan ons daarmee verder.",
  tried:
    "Wraggies het dit al verduidelik op al die maniere wat ons het. 'n Paar rustige minute saam, of 'n geselsie met die onderwyser, sal nou die meeste help.",
  asked: "Ons het u gevra om hiermee te help. U kry die versoek op die oorsig.",
  none: "Ons het op die oomblik geen volgende voorstel hiervoor nie.",
  why: "Verskeie antwoorde hieroor was nie reg nie, in meer as een rondte. Regte antwoorde met hulp, of op makliker vrae, is nog nie genoeg om te sê dat dit nou goed gaan nie.",
  whole: "Die antwoorde wys nie watter deel moeilik is nie, net dat verskeie nie reg was nie.",
  counted: (x, own, helped) =>
    `${x}, tot nou toe: ${own} sonder hulp${helped ? `, ${helped} met hulp of voorheen gesien` : ""}.`,
  none0: "geen",
  of: (right, of) => `${right} van ${of} reg`,
  helped: (right, of) => `Met hulp of voorheen gesien: ${right} van ${of} reg.`,
  better2: (x) =>
    `${x}: dit was voorheen moeilik. Latere antwoorde sonder hulp, op vrae wat net so moeilik was, was beter.`,
  mixUp: (x) => `Iets wat weer deurmekaar geraak het: ${x}`,
  early: (x) => `Nog te vroeg om te sê: ${x}.`,
  untried: (n) =>
    n === 1
      ? "1 deel van hierdie onderwerp is nog nie probeer nie."
      : `${n} dele van hierdie onderwerp is nog nie probeer nie.`,
};
const topicWords = (language: ParentLanguage): Words => (language === "af" ? AF : EN);

/** At most this many names in one line; the rest is counted. */
const NAMES = 3;

/** The names of the hard parts, where they are known: "Subtracting". */
export const hardParts = (x: Pick<ParentItem, "parts">) =>
  (x.parts ?? []).flatMap((p) => (p.state === "needs" && p.name ? [p.name] : []));
/** "Adding and subtracting (Subtracting)": a hard part is told where the topic is named. */
export function titleWithPart(x: Pick<ParentItem, "title" | "parts" | "group">) {
  const title = displayTitle(x.title);
  const hard = hardParts(x);
  const all = x.parts?.length ?? 0;
  return x.group === "needs" && hard.length > 0 && hard.length < all
    ? `${title} (${hard.slice(0, NAMES).join(", ")})`
    : title;
}

function planSays(plan: ItemPlan, title: string, n: string, language: ParentLanguage) {
  const t = topicWords(language);
  const day = (d: string) => shortDate(new Date(`${d}T12:00:00Z`), language);
  switch (plan.kind) {
    case "offer": {
      const offer = plan.help
        ? t.offer[plan.help]
        : calmWords(language).offer[plan.purpose](
            n,
            title,
            plan.testDay ? day(plan.testDay) : null,
          );
      return plan.first ? offer : t.choice(offer);
    }
    case "off":
      return progressWords(language).off(n);
    case "unavailable":
      return progressWords(language).unavailable;
    default:
      return t[plan.kind];
  }
}

/**
 * The parts of a topic by how they are going, in words: "Subtracting (harder questions), 1 other
 * part of this topic". A part without a name is counted, never dropped, and "easier questions so
 * far" is always said. Null: no such part. Also the short answer before a test (exams/ready-brief).
 */
export function partsSaid(
  parts: readonly NamedPart[],
  language: ParentLanguage,
): Record<PartState, string | null> {
  const t = topicWords(language);
  const named = (xs: { p: NamedPart; note?: string }[]) => {
    const said = xs.flatMap(({ p, note }) =>
      p.name
        ? [
            [p.name, [note, p.better && t.better].filter(Boolean).join(", ")]
              .filter(Boolean)
              .map((s, i) => (i === 0 ? s : `(${s})`))
              .join(" "),
          ]
        : [],
    );
    const shown = said.slice(0, NAMES);
    const rest = xs.length - shown.length;
    return [...shown, ...(rest > 0 ? [t.unnamed(rest, shown.length > 0)] : [])].join(", ");
  };
  const of = (s: PartState) => parts.filter((p) => p.state === s);
  const groups: Record<PartState, { p: NamedPart; note?: string }[]> = {
    well: [
      ...of("well").map((p) => ({ p, note: p.only && t.easierSoFar })),
      ...of("needs").flatMap((p) => (p.only ? [{ p, note: t.easier }] : [])),
    ],
    needs: of("needs").map((p) => ({ p, note: p.only && t.harder })),
    learning: of("learning").map((p) => ({ p })),
    unknown: of("unknown").map((p) => ({ p })),
  };
  const text = (id: PartState) => (groups[id].length > 0 ? named(groups[id]) : null);
  return {
    well: text("well"),
    needs: text("needs"),
    learning: text("learning"),
    unknown: text("unknown"),
  };
}

export function topicSays(x: ParentItem, nickname: string, language: ParentLanguage): TopicSays {
  const t = topicWords(language);
  const w = progressWords(language);
  const day = (d: string) => shortDate(new Date(`${d}T12:00:00Z`), language);
  const parts = x.parts ?? [];
  const first = x.answers.filter((a) => !a.again && !a.withdrawn);
  const own = count(first.filter((a) => a.own));
  const helped = count(first.filter((a) => !a.own));

  const of = (state: PartState) => parts.filter((p) => p.state === state);
  const said = partsSaid(parts, language);
  const lines = (["well", "needs", "learning"] as const).flatMap((id) =>
    said[id] ? [{ id, title: t.line[id], text: `${said[id]}.` }] : [],
  );
  const hard = of("needs").length;
  const isPart = x.group === "needs" && hard > 0 && (hard < parts.length || !!of("needs")[0].only);
  const later = evidenceLines(tally(x.answers), language).shown;
  const early = of("unknown");
  const lineOf = (p: NamedPart) => {
    const done = p.answers.filter((a) => a.correct !== null);
    const mine = done.filter((a) => a.how === "own" || a.how === "after_break");
    const others = done.filter((a) => !mine.includes(a));
    const says = (xs: typeof done) => t.of(xs.filter((a) => a.correct).length, xs.length);
    return p.name && done.length > 0
      ? [
          t.counted(
            p.name,
            mine.length > 0 ? says(mine) : t.none0,
            others.length > 0 ? says(others) : null,
          ),
        ]
      : [];
  };
  const plan = x.plan;
  // Nothing planned is only worth a line where something needs attention.
  const next =
    plan && (plan.kind === "offer" || hard > 0 || x.group === "needs")
      ? planSays(plan, displayTitle(x.title), nickname, language)
      : null;
  return {
    label: isPart ? t.part(hard) : w.group[x.group],
    alone: own.of > 0 ? t.alone(own.right, own.of) : null,
    // Waiting for the later check is said beside the parts too: nothing else says it (#167).
    means: x.waiting
      ? w.waiting[x.waiting](nickname)
      : lines.length === 0
        ? w.groupMeans[x.group](nickname)
        : null,
    lines,
    notes: [
      ...(x.slippedSince ? [w.slipped(day(x.slippedSince))] : []),
      ...(x.notYetLater ? [w.notYetLater(day(x.notYetLater))] : []),
    ],
    next: next ? { title: t.next, text: next } : null,
    moreTitle: t.more,
    more: [
      ...(hard > 0 ? [t.why] : []),
      ...(x.group === "needs" && parts.length === 1 && !parts[0].name ? [t.whole] : []),
      ...parts.flatMap((p) => (p.better && p.name ? [t.better2(p.name)] : [])),
      ...(x.mixUps ?? []).map(t.mixUp),
      ...(parts.length > 1 ? parts.flatMap(lineOf) : []),
      ...(lines.length > 0 && early.length > 0 ? [t.early(said.unknown!)] : []),
      ...(parts.length > 0 && x.untried ? [t.untried(x.untried)] : []),
    ],
    counts: [...(helped.of > 0 ? [t.helped(helped.right, helped.of)] : []), ...later],
  };
}
