/**
 * The buddies of the one learner look (public/mascots): the waving pose for each of the ten, the
 * same approved picture as the phone's, light enough for mobile data and see-through, as the
 * real-art rule requires. A child's own choice must never turn into another buddy.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { AVATAR_KEYS } from "@/lib/avatars";
import { ART_MAX_BYTES, hasAlpha } from "@/lib/character-art";
import { buddyArt } from "@/components/sketch/buddy-art";

describe("the buddies' pictures", () => {
  it.each(AVATAR_KEYS)("%s has its own waving picture on the website and the phone", (key) => {
    const { src } = buddyArt(key);
    expect(src).toBe(`/mascots/${key}-welcoming.webp`);
    expect(existsSync(`public${src}`)).toBe(true);
    expect(existsSync(`mobile/assets/mascots/poses/${key}/welcoming.webp`)).toBe(true);
    expect(readFileSync("mobile/livingMascot/poseArt.js", "utf8")).toContain(
      `poses/${key}/welcoming.webp`,
    );
  });

  it("the folder holds the ten buddies and nothing else", () => {
    expect(readdirSync("public/mascots").sort()).toEqual(
      AVATAR_KEYS.map((a) => `${a}-welcoming.webp`).sort(),
    );
  });

  it.each(
    ["public/mascots", "public/sketch"].flatMap((dir) =>
      readdirSync(dir)
        .filter((f) => !f.startsWith("."))
        .map((f) => `${dir}/${f}`),
    ),
  )("%s is at most 30 KB and see-through", (file) => {
    expect(statSync(file).size).toBeLessThanOrEqual(ART_MAX_BYTES);
    expect(hasAlpha(new Uint8Array(readFileSync(file)))).toBe(true);
  });
});
