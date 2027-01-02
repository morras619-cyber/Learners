/**
 * Soft Mint: the website and the phone have one set of colours and one set of curves, and words
 * stay readable on all of them.
 */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";

const { MINT, CURVES, CURVE_LINE } = createRequire(import.meta.url)(
  "../../../mobile/softMint.cjs",
) as {
  MINT: Record<string, string>;
  CURVES: { fill: string; d: string }[];
  CURVE_LINE: string;
};
const css = readFileSync("src/components/sketch/sketch.module.css", "utf8");
const paper = css.slice(css.indexOf(".paper {"), css.indexOf("\n}", css.indexOf(".paper {")));
/** The custom properties that are colours, named as on the phone (--ink-soft: inkSoft). */
const web = Object.fromEntries(
  [...paper.matchAll(/--([a-z0-9-]+): (#[0-9a-f]{6}|rgba\([^)]*\));/g)].map(([, name, value]) => [
    name.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase()),
    value,
  ]),
);

const light = (hex: string) =>
  [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a: string, b: string) => {
  const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

describe("Soft Mint", () => {
  it("the phone's colours are the website's", () => {
    expect(MINT).toEqual(web);
  });

  it("the phone's curves are the website's", () => {
    const drawing = decodeURIComponent(paper.match(/url\("data:image\/svg\+xml,(.*?)"\)/)![1]);
    for (const { fill, d } of CURVES) expect(drawing).toContain(`<path fill='${fill}' d='${d}'/>`);
    expect(drawing).toContain(`d='${CURVE_LINE}'`);
  });

  it("the waiting page between two pages has the same paper, mint and words", () => {
    const waiting = readFileSync("src/app/kids/KidsWaiting.module.css", "utf8");
    for (const colour of waiting.match(/#[0-9a-f]{6}/g)!)
      expect([MINT.paper, MINT.mint1, MINT.text]).toContain(colour);
  });

  it("words have a contrast of at least 4.5 on the paper, the mint and every note", () => {
    const under = Object.keys(MINT).filter((k) => /^(paper|mint\d|note[A-Z].*)$/.test(k));
    expect(under).toHaveLength(10);
    for (const words of ["ink", "text", "inkSoft"])
      for (const k of under)
        expect(contrast(MINT[words], MINT[k]), `${words} on ${k}`).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#ffffff", MINT.ink)).toBeGreaterThanOrEqual(4.5);
    // The example in an empty box ("ABCDE-FGHJK") is words too.
    expect(css).toMatch(/\.answerInput::placeholder \{\s*color: var\(--ink-soft\);/);
    expect(contrast(MINT.inkSoft, "#ffffff")).toBeGreaterThanOrEqual(4.5);
    // A main button that cannot be used yet is pale, never faded, and its words stay readable.
    expect(css).toMatch(
      /\.check:is\(:disabled, \[aria-disabled="true"\]\) \{\s*border-color: var\(--mint-2\);\s*background: var\(--mint-2\);\s*box-shadow: none;\s*color: var\(--ink-soft\);/,
    );
    expect(css).not.toMatch(/\.(go|check)[^{}]*disabled[^{}]*\{[^}]*opacity/);
    expect(contrast(MINT.inkSoft, MINT.mint2)).toBeGreaterThanOrEqual(4.5);
    // What shows that something can be tapped or is in focus: 3 to 1.
    expect(contrast(MINT.edge, "#ffffff")).toBeGreaterThanOrEqual(3);
    for (const k of under) expect(contrast(MINT.focus, MINT[k]), k).toBeGreaterThanOrEqual(3);
  });
});
