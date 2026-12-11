/**
 * The Learners lion (founder, 11 December 2026): the mascot files stay small and see-through,
 * the guide picture is the thumb-free head, and both home-screen apps use the lion icons.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ART_MAX_BYTES, hasAlpha } from "@/lib/character-art";
import { LION_ICONS } from "@/lib/app-icons";
import manifest from "@/app/manifest";
import { GET as kidsManifest } from "@/app/kids/app.webmanifest/route";
import { Mascot } from "./ui";

const DIR = "public/mascot";

describe("the lion mascot files", () => {
  const files = readdirSync(DIR).filter((f) => !f.startsWith("."));

  it.each(files)("%s is a see-through WebP of at most 30 KB (mobile data)", (f) => {
    expect(f).toMatch(/^lion-(head|full)-\d+\.webp$/);
    expect(statSync(`${DIR}/${f}`).size).toBeLessThanOrEqual(ART_MAX_BYTES);
    expect(hasAlpha(readFileSync(`${DIR}/${f}`))).toBe(true);
  });

  it("the head picture fades out before its edges (no hard straight cut-off)", async () => {
    const sharp = (await import("sharp")).default;
    const { data, info } = await sharp(`${DIR}/lion-head-192.webp`)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const alpha = (x: number, y: number) => data[(y * info.width + x) * info.channels + 3];
    let solid = 0;
    for (let i = 0; i < info.width; i++) {
      for (const [x, y] of [
        [i, 0],
        [i, info.height - 1],
        [0, i],
        [info.width - 1, i],
      ]) {
        if (alpha(x, y) > 128) solid++;
      }
    }
    expect(solid).toBe(0);
  });

  it("the guide shows the head file and is decoration only", () => {
    const html = renderToStaticMarkup(createElement(Mascot));
    expect(html).toContain('src="/mascot/lion-head-192.webp"');
    expect(html).toContain('alt=""');
    expect(html).toContain('aria-hidden="true"');
    const full = renderToStaticMarkup(createElement(Mascot, { crop: "full" }));
    expect(full).toContain('src="/mascot/lion-full-256.webp"');
    for (const name of ["lion-head-192.webp", "lion-full-256.webp", "lion-full-384.webp"]) {
      expect(existsSync(`${DIR}/${name}`)).toBe(true);
    }
  });
});

describe("home-screen icons", () => {
  it("every listed icon file exists", () => {
    for (const icon of LION_ICONS) expect(existsSync(`public${icon.src}`)).toBe(true);
  });

  it("both apps use the lion icons, including maskable ones", async () => {
    expect(manifest().icons).toEqual(LION_ICONS);
    const kids = await kidsManifest().json();
    expect(kids.icons).toEqual(LION_ICONS);
    expect(LION_ICONS.some((i) => i.purpose === "maskable")).toBe(true);
  });
});
