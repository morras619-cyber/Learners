/** Every check-up question with typed numbers has an answer that fits in the child's boxes. */
import { readdirSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { generateAny } from "@/diagnosis/registry";
import { messagesFor } from "@/i18n";
import { JOURNEY_GENERATORS } from "@/learning/journeys/forms";
import { seededRng } from "@/practice/numbers";
import { padRoom } from "./pad-room";

const DIR = "data/diagnostics";
type Item = { key: string; params: unknown };
function itemsIn(x: unknown): Item[] {
  if (x === null || typeof x !== "object") return [];
  const { generator, params } = x as { generator?: unknown; params?: unknown };
  const here = typeof generator === "string" && params ? [{ key: generator, params }] : [];
  return [...here, ...Object.values(x).flatMap(itemsIn)];
}

it("the right answer can always be typed, also 155 454", () => {
  const items = [
    // The questions of the journeys carry their own settings.
    ...Object.keys(JOURNEY_GENERATORS).map((key) => ({ key, params: {} })),
    ...readdirSync(DIR)
      .filter((f) => f.endsWith(".json"))
      .flatMap((f) => itemsIn(JSON.parse(readFileSync(`${DIR}/${f}`, "utf8")))),
  ];
  expect(items.length).toBeGreaterThan(100);
  let longest = 0;
  for (const i of items)
    for (let seed = 1; seed <= 12; seed++) {
      const q = generateAny(i.key, i.params, seededRng(seed), messagesFor("en"));
      if (q.type === "multiple_choice") continue;
      for (const part of q.answer.split(/[ /]/)) {
        longest = Math.max(longest, part.length);
        expect(part, `${i.key}: ${q.prompt}`).toMatch(/^\d+$/);
        expect(part.length, `${i.key}: ${q.prompt}`).toBeLessThanOrEqual(padRoom(q.type));
      }
    }
  expect(longest).toBeGreaterThan(4);
});
