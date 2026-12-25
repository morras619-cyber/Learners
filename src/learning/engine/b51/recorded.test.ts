/**
 * Stored journeys are replayed from their events, so a changed rule would silently change what was
 * concluded about a child. These recorded, made-up journeys must always replay to the same
 * conclusions. If this fails: before "v4.3-b51" is ever activated, record them again on purpose
 * (scripts/review/b51-record-journeys.ts) and say so in the commit; after that, use a new version.
 */
import { describe, expect, it } from "vitest";
import type { JourneyOptions } from "../policy";
import { replay } from "../replay";
import type { EngineEvent } from "../types";
import recorded from "./__fixtures__/recorded-v43-b51.json";
import { grade6Fractions } from "@/learning/packs/grade6-fractions";

/** The rules the app stores with a journey: the pack's own. */
const RULES = grade6Fractions.b51Rules!;

describe("recorded v4.3-b51 journeys replay to the same conclusions", () => {
  it("the record was made with exactly these rules", () =>
    expect(JSON.parse(JSON.stringify(RULES))).toEqual(recorded.rules));
  it("the record holds reviews that were set aside", () =>
    expect(JSON.stringify(recorded.journeys)).toContain('"setAside":true'));
  const plain = (x: unknown) => JSON.parse(JSON.stringify(x));
  for (const j of recorded.journeys)
    it(j.name, () => {
      const events = j.events as EngineEvent[];
      const r = replay(j.code, RULES, events, j.opts as JourneyOptions);
      expect(plain(r.trace.decisions)).toEqual(j.decisions);
      expect(plain(r.trace.reviews ?? [])).toEqual(j.reviews);
      expect(plain(r.outcome)).toEqual(j.outcome);
      for (const p of j.partWay) {
        const at = replay(j.code, RULES, events.slice(0, p.events), j.opts as JourneyOptions);
        expect(plain(at.next)).toEqual(p.next);
        expect(at.trace.decisions.length).toBe(p.decisions);
      }
    });
});
