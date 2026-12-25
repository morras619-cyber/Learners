/**
 * The Sketchbook buddies (public/sketch): one hand-drawn picture for each of the ten buddies,
 * light enough for mobile data and see-through, as the real-art rule requires.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { AVATAR_KEYS } from "@/lib/avatars";
import { ART_MAX_BYTES, hasAlpha } from "@/lib/character-art";
import { SKETCH_WIDTH } from "@/components/sketch/buddy-art";

const DIR = "public/sketch";

describe("Sketchbook buddy pictures", () => {
  it("every buddy has a sketch, and the list matches", () => {
    expect(Object.keys(SKETCH_WIDTH).sort()).toEqual([...AVATAR_KEYS].sort());
    const buddies = readdirSync(DIR).filter((f) => f.endsWith("-idle.webp"));
    expect(buddies.sort()).toEqual(AVATAR_KEYS.map((a) => `${a}-idle.webp`).sort());
  });

  it.each(readdirSync(DIR).filter((f) => !f.startsWith(".")))(
    "%s is at most 30 KB and see-through",
    (file) => {
      expect(statSync(`${DIR}/${file}`).size).toBeLessThanOrEqual(ART_MAX_BYTES);
      expect(hasAlpha(new Uint8Array(readFileSync(`${DIR}/${file}`)))).toBe(true);
    },
  );
});
