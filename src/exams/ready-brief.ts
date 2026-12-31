/**
 * "How ready?" in three short lines for the parent (#176, step 4): what goes well, what needs
 * attention, and what was not checked yet. It decides nothing. The words for a topic are the card's
 * own (readiness.ts) and its parts are the progress page's own (src/evidence/parts.ts), so the test
 * page, the dashboard and the phone cannot say different things.
 *
 * What we do not know is always said, also for a topic that is called "ready": which parts were not
 * practised, and that only the topics ticked for the test are looked at. Never a percentage, never
 * a promise about the paper.
 */
import { displayTitle } from "@/components/kids/title";
import type { ParentItem } from "@/dashboard/parent-progress";
import type { Language } from "@/i18n/languages";
import { parentWords } from "@/i18n/parent";
import type { ReadyTopic } from "./readiness";

export type BriefLine = { id: "well" | "needs" | "unknown"; title: string; text: string };
export type ReadyBrief = { lines: BriefLine[]; scope: string };

/** At most this many names in one line; the rest is counted. */
const NAMES = 3;

type Item = Pick<ParentItem, "id" | "topicId" | "title" | "group" | "parts" | "untried">;

/** The named parts of a topic: its own, or the skills the Brain follows one by one. */
function partsOf(topicId: string, items: readonly Item[]) {
  const skills = items.filter((x) => x.topicId === topicId);
  const whole = items.find((x) => x.id === topicId);
  const state = {
    alone: "well",
    needs: "needs",
    learning: "learning",
    unknown: "unknown",
  } as const;
  return [
    ...(whole?.parts ?? []).flatMap((p) => (p.name ? [{ name: p.name, state: p.state }] : [])),
    ...skills.map((x) => ({ name: x.title, state: state[x.group] })),
  ];
}

export function readyBrief(
  topics: readonly ReadyTopic[],
  items: readonly Item[],
  language: Language,
): ReadyBrief | null {
  if (topics.length === 0) return null;
  const t = parentWords(language).ready.brief;
  const said: Record<BriefLine["id"], string[]> = { well: [], needs: [], unknown: [] };
  for (const topic of topics) {
    const title = displayTitle(topic.title);
    const parts = partsOf(topic.id, items);
    const names = (s: string) => parts.filter((p) => p.state === s).map((p) => p.name);
    const [well, needs, unknown] = [names("well"), names("needs"), names("unknown")];
    const of = (xs: string[]) => (xs.length > 0 ? `${title} (${xs.join(", ")})` : title);
    // A hard part is told as a part: it never makes the whole topic hard, and is never hidden.
    if (topic.readiness === "needs_work" || needs.length > 0) said.needs.push(of(needs));
    if (well.length > 0) said.well.push(of(well));
    else if (topic.readiness === "ready" && needs.length === 0) said.well.push(title);
    if (topic.readiness === "not_started" || topic.readiness === "too_early")
      said.unknown.push(title);
    else {
      const untried = unknown.length + (items.find((x) => x.id === topic.id)?.untried ?? 0);
      if (untried > 0) said.unknown.push(t.parts(untried, title));
    }
  }
  const text = (xs: string[]) =>
    [...xs.slice(0, NAMES), ...(xs.length > NAMES ? [t.more(xs.length - NAMES)] : [])].join("; ");
  return {
    lines: (["well", "needs", "unknown"] as const).flatMap((id) =>
      said[id].length > 0 ? [{ id, title: t[id], text: `${text(said[id])}.` }] : [],
    ),
    scope: t.scope,
  };
}
