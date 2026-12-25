/**
 * Small guards for promises that were only kept because nobody had broken them yet: no streaks,
 * leaderboards, chance or pressure in what a child or parent reads (LE7.19, LE7.20), nothing sent
 * to an outside AI or tracker (LE6.22), and a light, quick game (LE7.29; the short standard is
 * docs/standards/game-standard.md).
 * NOT OBSERVABLE here: pictures, sounds, the packed game's own drawings, and how anything feels.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { cellEntries, makeCard } from "@/games/pizza/orders";

const files = (dir: string, ending: RegExp): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((f) => {
    const p = path.join(dir, f.name);
    if (f.isDirectory())
      return ["generated", "node_modules", "__fixtures__", "simulation"].includes(f.name)
        ? []
        : files(p, ending);
    return ending.test(f.name) && !/\.(test|spec)\./.test(f.name) ? [p] : [];
  });
/** The code without its comments, so an explanation such as "no streaks" is not a finding. */
const code = (file: string) =>
  readFileSync(file, "utf8")
    .replace(/\/\*[^]*?\*\//g, "")
    .replace(/(^|\s)\/\/.*$/gm, "$1");

describe("No streaks, leaderboards, chance or pressure", () => {
  const PRESSURE: [RegExp, string][] = [
    [/leader ?board|high ?score|top ?(10|ten) (players|learners)|ranglys/i, "a comparison"],
    [/\b(day|days)[- ]streak|keep your streak|lose your streak|dae[- ]reeks\b/i, "a streak"],
    [/loot ?box|lucky (spin|wheel|dip)|mystery box|spin the wheel|jackpot/i, "chance"],
    [/buy (more )?(coins|gems|stars|lives)|out of lives|geen lewens/i, "buying or losing"],
    [/don'?t (lose|miss) (out|your)|hurry up|last chance|you missed (a|your) day/i, "pressure"],
  ];
  const SCREENS = [
    ...files("src/i18n", /\.ts$/),
    ...files("src/app/kids", /\.tsx?$/),
    ...files("src/app/account", /\.tsx?$/),
    ...files("src/components", /\.tsx?$/),
    ...files("src/games", /\.ts$/),
    ...files("src/notifications", /\.ts$/),
    ...files("mobile", /\.(js|cjs)$/),
  ];

  it("in no child or parent screen, message or game file", () => {
    expect(SCREENS.length).toBeGreaterThan(150);
    const found = SCREENS.flatMap((f) =>
      PRESSURE.flatMap(([re, what]) => {
        const m = code(f).match(re);
        return m ? [`${f}: ${what} ("${m[0]}")`] : [];
      }),
    );
    expect(found).toEqual([]);
  });

  it("the guard does see them (it is not silently blind)", () => {
    for (const bad of [
      "Top of the leaderboard!",
      "A 5-day streak",
      "Open the mystery box",
      "Buy more gems",
      "Last chance!",
    ])
      expect(
        PRESSURE.some(([re]) => re.test(bad)),
        bad,
      ).toBe(true);
  });
});

describe("Nothing leaves for an outside AI or tracker (LE6.22)", () => {
  const SRC = files("src", /\.tsx?$/);

  it("the website's own code calls no other server", () => {
    const CALL =
      /\bfetch\(|\baxios\b|XMLHttpRequest|sendBeacon|new WebSocket\(|new EventSource\(|\bhttps?\.(request|get)\(|from "(node:)?(https?|net|tls|undici)"/;
    expect(SRC.filter((f) => CALL.test(code(f)))).toEqual([]);
  });

  it("only two files use a package that sends: email to the parent, and phone notifications", () => {
    const using = (name: string) => SRC.filter((f) => code(f).includes(`from "${name}"`)).length;
    expect({ email: using("nodemailer"), push: using("web-push") }).toEqual({ email: 1, push: 1 });
  });

  it("a new package in the app needs a decision first: could it send a child's work away?", () => {
    const { dependencies } = JSON.parse(readFileSync("package.json", "utf8"));
    expect(Object.keys(dependencies).sort()).toEqual([
      "@node-rs/argon2",
      "@prisma/adapter-pg",
      "@prisma/client",
      "better-auth",
      "next",
      "nodemailer",
      "pg",
      "qrcode",
      "react",
      "react-dom",
      "server-only",
      "web-push",
      "zod",
    ]);
  });
});

describe("The game stays light and quick (docs/standards/game-standard.md)", () => {
  it("the packed game is at most 2 MB (here it may be the empty stand-in)", () => {
    expect(statSync("mobile/pizzaShopPreviewPayload.json").size).toBeLessThanOrEqual(2_000_000);
  });

  it("the server makes 200 whole games of 5 questions in under 2 seconds", () => {
    const entries = cellEntries(6, 2);
    const start = performance.now();
    for (let n = 0; n < 1000; n++) makeCard(entries[n % entries.length], 6, n % 3, n + 1);
    expect(performance.now() - start).toBeLessThan(2000);
  });
});
