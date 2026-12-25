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
import { ENGINE_RULES_V43_B51 } from "./rules";

describe("recorded v4.3-b51 journeys replay to the same conclusions", () => {
  it("the record belongs to these rules", () =>
    expect(recorded.rules).toBe(ENGINE_RULES_V43_B51.version));
  for (const j of recorded.journeys)
    it(j.name, () => {
      const r = replay(
        "MIX",
        ENGINE_RULES_V43_B51,
        j.events as EngineEvent[],
        j.opts as JourneyOptions,
      );
      expect(JSON.parse(JSON.stringify(r.trace.decisions))).toEqual(j.decisions);
      expect(JSON.parse(JSON.stringify(r.outcome))).toEqual(j.outcome);
    });
});
