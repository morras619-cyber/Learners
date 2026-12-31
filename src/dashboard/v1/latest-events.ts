import type { HelpEvent } from "./view";

/** How many things that happened stand in the line of help. */
const EVENTS = 5;
/** The latest ones of a subject (or of all), then what is under way now. */
export function latestEvents(events: readonly HelpEvent[], subject?: string) {
  const mine = events.filter((e) => !subject || e.subject === subject);
  return [
    ...mine.filter((e) => e.kind !== "journey").slice(-EVENTS),
    ...mine.filter((e) => e.kind === "journey"),
  ];
}
