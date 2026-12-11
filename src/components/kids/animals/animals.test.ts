/**
 * Stage 37, updated 11 December 2026: the ten buddies use the founder's pictures; the code
 * drawings stay as a stand-in and still draw in every mood. Picture files (public/characters)
 * follow the rules: listed, named <animal>-<mood>, at most 30 KB, with a see-through background.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AVATAR_KEYS } from "@/lib/avatars";
import { ART_MAX_BYTES, ART_NAME, CHARACTER_ART, hasAlpha } from "@/lib/character-art";
import { AnimalArt, artFileFor } from "./AnimalArt";
import { AnimalSvg, MOODS } from "./kit";
import { LOOKS } from "./looks";

const draw = (animal: string, mood: (typeof MOODS)[number]) =>
  renderToStaticMarkup(createElement(AnimalArt, { animal, mood, px: 80 }));

describe("the founder's buddy pictures (11 December 2026)", () => {
  it("the ten buddies, each with its picture for every mood (idle stands in)", () => {
    expect([...AVATAR_KEYS].sort()).toEqual([
      "elephant",
      "fox",
      "giraffe",
      "lion",
      "owl",
      "panda",
      "penguin",
      "rabbit",
      "rhino",
      "zebra",
    ]);
    for (const a of AVATAR_KEYS) {
      for (const m of MOODS) expect(artFileFor(a, m)).toBe(`/characters/${a}-idle.webp`);
    }
  });

  it("the picture is decorative and fits its square without stretching", () => {
    const html = draw("fox", "happy");
    expect(html).toContain('src="/characters/fox-idle.webp"');
    expect(html).toContain('alt=""');
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain("object-fit:contain");
  });

  it("the round buddy shows the face: normal, excited for a right answer or a cheer", () => {
    const faces = ["fox", "giraffe", "owl", "panda", "penguin", "rabbit", "rhino", "zebra"];
    for (const a of faces) {
      expect(artFileFor(a, "idle", true)).toBe(`/characters/${a}-face-idle.webp`);
      expect(artFileFor(a, "happy", true)).toBe(`/characters/${a}-face-happy.webp`);
      expect(artFileFor(a, "cheering", true)).toBe(`/characters/${a}-face-happy.webp`);
      // After a mistake: the calm face, never a sad one.
      expect(artFileFor(a, "thinking", true)).toBe(`/characters/${a}-face-idle.webp`);
    }
    // No face pictures yet for the lion and the elephant: the whole body stands in.
    for (const a of ["lion", "elephant"]) {
      expect(artFileFor(a, "happy", true)).toBe(`/characters/${a}-idle.webp`);
    }
  });

  it("an unknown animal key shows the lion, never breaks the page", () => {
    expect(draw("unicorn", "idle")).toContain('src="/characters/lion-idle.webp"');
  });
});

describe("the code drawings (stand-in if a picture is ever missing)", () => {
  it.each(Object.keys(LOOKS))("%s draws in every mood, small and decorative", (key) => {
    const look = LOOKS[key as keyof typeof LOOKS] ?? LOOKS.lion;
    const faces = MOODS.map((mood) => {
      const svg = renderToStaticMarkup(createElement(AnimalSvg, { look, mood }));
      expect(svg.startsWith("<svg")).toBe(true);
      expect(svg).toContain('aria-hidden="true"');
      expect(svg).toContain(`data-mood="${mood}"`);
      expect(svg).not.toMatch(/undefined|NaN/);
      // Small enough for mobile data (well under the 30 KB allowed for real artwork).
      expect(svg.length).toBeLessThan(6000);
      // Nothing is fetched from anywhere.
      expect(svg).not.toMatch(/https?:|<image|xlink:href/);
      return svg.replace(/data-mood="[a-z]+"/, "");
    });
    // The four moods have four different faces.
    expect(new Set(faces).size).toBe(MOODS.length);
  });

  it("only cheering raises the arms; thinking is never a sad face", () => {
    const arms = (mood: (typeof MOODS)[number]) =>
      renderToStaticMarkup(createElement(AnimalSvg, { look: LOOKS.lion, mood }));
    expect(arms("cheering")).toContain("rotate(-40 15 42)");
    for (const mood of ["idle", "happy", "thinking"] as const) {
      expect(arms(mood)).not.toContain("rotate(-40 15 42)");
    }
    // The thinking mouth is a small "o", not a downturned frown.
    expect(arms("thinking")).toContain('r="2.4"');
  });
});

describe("finished artwork (public/characters)", () => {
  const DIR = "public/characters";
  const files = readdirSync(DIR).filter((f) => !f.startsWith("."));

  it("the list and the folder match", () => {
    expect([...CHARACTER_ART].sort()).toEqual(files.sort());
  });

  it.each(files.length ? files : ["(none yet)"])("%s: name, size, see-through", (file) => {
    if (file === "(none yet)") return;
    expect(file).toMatch(ART_NAME);
    expect(AVATAR_KEYS).toContain(file.split("-")[0]);
    expect(statSync(`${DIR}/${file}`).size).toBeLessThanOrEqual(ART_MAX_BYTES);
    expect(hasAlpha(new Uint8Array(readFileSync(`${DIR}/${file}`)))).toBe(true);
  });
});

describe("the see-through check reads PNG and WebP headers", () => {
  const png = (colourType: number) => {
    const b = new Uint8Array(40);
    b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    b.set(
      [...("IHDR" as string)].map((c) => c.charCodeAt(0)),
      12,
    );
    b[25] = colourType;
    return b;
  };
  const webp = (chunk: "VP8 " | "VP8L" | "VP8X", alpha: boolean) => {
    const b = new Uint8Array(32);
    const put = (s: string, at: number) =>
      b.set(
        [...s].map((c) => c.charCodeAt(0)),
        at,
      );
    put("RIFF", 0);
    put("WEBP", 8);
    put(chunk, 12);
    if (chunk === "VP8X" && alpha) b[20] = 0x10;
    if (chunk === "VP8L" && alpha) b[24] = 0x10;
    return b;
  };

  it("PNG: RGBA yes, RGB no", () => {
    expect(hasAlpha(png(6))).toBe(true);
    expect(hasAlpha(png(2))).toBe(false);
  });

  it("WebP: alpha flag yes, plain VP8 no", () => {
    expect(hasAlpha(webp("VP8X", true))).toBe(true);
    expect(hasAlpha(webp("VP8L", true))).toBe(true);
    expect(hasAlpha(webp("VP8X", false))).toBe(false);
    expect(hasAlpha(webp("VP8 ", false))).toBe(false);
  });

  it("anything else is refused", () => {
    expect(hasAlpha(new TextEncoder().encode("GIF89a........"))).toBe(false);
  });
});
