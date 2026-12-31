/**
 * "How ready?" in a few short lines for the parent (#176, step 4): what goes well, what needs
 * attention, what is on its way, and what was not checked yet. It decides nothing. The words for a topic are the card's
 * own (readiness.ts) and its parts are the progress page's own words (topic-says.ts), so the test
 * page, the dashboard and the phone cannot say different things.
 *
 * What we do not know is always said, also for a topic that is called "ready": which parts were not
 * practised, and that only the topics ticked for the test are looked at. Never a percentage, never
 * a promise about the paper.
 */
import { displayTitle } from "@/components/kids/title";
import type { NamedPart } from "@/dashboard/parent-parts";
import type { ParentItem } from "@/dashboard/parent-progress";
import type { PartState } from "@/evidence/parts";
import type { Language } from "@/i18n/languages";
import { parentWords } from "@/i18n/parent";
import { partsSaid } from "@/i18n/parent/topic-says";
import type { Readiness, ReadyTopic } from "./readiness";

export type BriefLine = { id: PartState; title: string; text: string };
export type ReadyBrief = { lines: BriefLine[]; scope: string };

/** At most this many names in one line; the rest is counted. */
const NAMES = 3;
const LINES = ["well", "needs", "learning", "unknown"] as const;

type Item = Pick<ParentItem, "id" | "topicId" | "title" | "group" | "parts" | "untried">;

const STATE = { alone: "well", needs: "needs", learning: "learning", unknown: "unknown" } as const;
/** The parts of a topic: its own, or the skills the Brain follows one by one. */
const partsOf = (topicId: string, items: readonly Item[]): NamedPart[] => [
  ...(items.find((x) => x.id === topicId)?.parts ?? []),
  ...items
    .filter((x) => x.topicId === topicId)
    .map((x) => ({ name: x.title, state: STATE[x.group], answers: [] })),
];

/** What the card's own word says of a topic of which no part can be told apart. */
const WHOLE = {
  ready: "well",
  nearly: "learning",
  needs_work: "needs",
  not_started: "unknown",
  too_early: "unknown",
} as const satisfies Record<Readiness, BriefLine["id"]>;

export function readyBrief(
  topics: readonly ReadyTopic[],
  items: readonly Item[],
  language: Language,
): ReadyBrief | null {
  if (topics.length === 0) return null;
  const t = parentWords(language).ready.brief;
  const said: Record<BriefLine["id"], string[]> = {
    well: [],
    needs: [],
    learning: [],
    unknown: [],
  };
  for (const topic of topics) {
    const title = displayTitle(topic.title);
    const parts = partsSaid(partsOf(topic.id, items), language);
    for (const id of LINES) if (parts[id]) said[id].push(`${title}: ${parts[id]}`);
    // The whole topic only where nothing its parts say goes against it: a hard part, named or not,
    // never leaves the topic "going well".
    const whole = WHOLE[topic.readiness];
    const against = whole === "well" && (parts.well || parts.needs || parts.learning);
    if (!parts[whole] && !against) said[whole].push(title);
    const untried = items.find((x) => x.id === topic.id)?.untried ?? 0;
    if (untried > 0 && whole !== "unknown") said.unknown.push(t.parts(untried, title));
  }
  const text = (xs: string[]) =>
    [...xs.slice(0, NAMES), ...(xs.length > NAMES ? [t.more(xs.length - NAMES)] : [])].join("; ");
  return {
    lines: LINES.flatMap((id) =>
      said[id].length > 0 ? [{ id, title: t[id], text: `${text(said[id])}.` }] : [],
    ),
    scope: t.scope,
  };
}
