/**
 * LE1.09, LE7.18: the website's copy of the Pizza Shop, made from the audited game itself (its ZIP
 * and the connected overlay in scripts/pizza-preview): every place that speaks of stars is found
 * exactly once, and none is left in what a child can see. The game files are only read.
 */
import { readFileSync } from "node:fs";
import { inflateRawSync } from "node:zlib";
import { expect, it } from "vitest";
import { STAR_WORDS, withoutStars } from "./decor";

/** One file out of a ZIP (no extra package needed for one test). */
function unzip(zip: Buffer, name: string) {
  const end = zip.lastIndexOf(Buffer.from([0x50, 0x4b, 5, 6]));
  let at = zip.readUInt32LE(end + 16);
  for (let i = zip.readUInt16LE(end + 10); i > 0; i--) {
    const [nameLength, extra, comment] = [28, 30, 32].map((o) => zip.readUInt16LE(at + o));
    if (zip.toString("utf8", at + 46, at + 46 + nameLength) === name) {
      const local = zip.readUInt32LE(at + 42);
      const start = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28);
      const data = zip.subarray(start, start + zip.readUInt32LE(at + 20));
      return (zip.readUInt16LE(at + 10) === 8 ? inflateRawSync(data) : data).toString("utf8");
    }
    at += 46 + nameLength + extra + comment;
  }
  throw new Error(`${name} is not in the ZIP`);
}

const game = unzip(
  readFileSync("mobile/assets/games/pizza-shop/Wraggies-Pizza-Shop-V2-integration.zip"),
  "Wraggies-V2.html",
);
// Both overlays the build script adds (scripts/prepare-pizza-preview.py).
const page = ["connected.js", "quick-prep.js"].reduce(
  (html, file) => html + readFileSync(`scripts/pizza-preview/${file}`, "utf8"),
  game,
);
const times = (text: string, part: string) => text.split(part).length - 1;

it("finds each of the game's star words exactly once", () => {
  expect(times(game, "</head>")).toBe(1);
  for (const [from] of STAR_WORDS) expect(times(page, from), from).toBe(1);
});

it("hides the Decor and star button, and leaves no other words about stars to see", () => {
  const calm = withoutStars(page);
  expect(calm).toContain('[data-a="shop"]{display:none!important}');
  for (const [from] of STAR_WORDS) expect(calm).not.toContain(from);
  // Every quoted text that still speaks of stars. All need something the server no longer sends
  // (after-game.db.test.ts) or the hidden Decor sheet.
  const left = [...calm.matchAll(/'[^'\n]*'|"[^"\n]*"/g)]
    .map(([text]) => text)
    .filter((text) =>
      /[a-z’!.] ?\b(?:stars?|sterre?|bonussterre)\b|★|\b(?:stars|sterre)\b[ !.]/i.test(text),
    );
  const KNOWN = [
    // The daily special's star-shaped button and its explanation: not a reward.
    "The star by the rolling pin",
    // The name of a style, not words.
    "dark stars",
    // Only inside the hidden Decor sheet.
    "Serve more customers to earn stars",
    "Bedien nog klante om sterre te verdien",
    "One star per order",
    "Your stars unlock new styles",
    "Jou sterre sluit nuwe style oop",
    // Only when the server sends a reached limit, which it never does now.
    "That’s today’s stars!",
    "Dis vandag se sterre!",
  ];
  // A good check and one that did not go well each get their own words.
  expect(times(calm, "Well done. You worked these out on your own.")).toBe(2);
  expect(times(calm, "Keep practising. You are getting there!")).toBe(2);
  expect(left.filter((text) => !KNOWN.some((k) => text.includes(k)))).toEqual([]);
});
