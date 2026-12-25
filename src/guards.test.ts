/**
 * Small guards for promises that were only kept because nobody had broken them yet: no streaks,
 * leaderboards, chance or pressure in what a child or parent reads (LE7.19, LE7.20), nothing sent
 * to an outside AI or tracker (LE6.22), no AI chat or AI marking (LE6.24), nothing released or paid
 * for without a decision (LE7.30, LE8.34), and a light, quick game (LE7.29; the short standard is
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

describe("No AI chat and no AI marking (LE6.24)", () => {
  const AI =
    /open-?ai|anthropic|\bclaude\b|chat-?gpt|\bgpt-?\d|gemini|mistral|langchain|hugging ?face|\bllm\b/i;

  it("no server or phone code names an AI service", () => {
    const all = [...files("src", /\.tsx?$/), ...files("mobile", /\.(js|cjs)$/)];
    // Left out: packed picture data, and the note on teacher review sheets saying who wrote them.
    const own = (f: string) =>
      code(f)
        .replace(/data:[\w/+.-]+;base64,[A-Za-z0-9+/=]+/g, "")
        .replaceAll("Written by Claude from the objectives, not yet checked by a teacher", "");
    expect(all.filter((f) => AI.test(own(f)))).toEqual([]);
    expect(AI.test('import OpenAI from "openai"')).toBe(true);
    const { dependencies } = JSON.parse(readFileSync("mobile/package.json", "utf8"));
    expect(Object.keys(dependencies).filter((d) => AI.test(d))).toEqual([]);
  });

  it("a child can type longer text in one place only: a written answer that the PARENT checks", () => {
    const boxes = [...files("src/app/kids", /\.tsx$/), ...files("src/components/kids", /\.tsx$/)];
    expect(boxes.filter((f) => /<textarea/.test(code(f)))).toEqual([
      "src/app/kids/test/[testId]/TestQuestion.tsx",
    ]);
  });
});

describe("Nothing is released or paid for without a decision (LE7.30, LE8.34)", () => {
  it("no content version is approved for a production database", () => {
    const { approved, verified } = JSON.parse(
      readFileSync("deploy/database-approval.json", "utf8"),
    );
    expect([approved.production, verified.production]).toEqual([null, null]);
  });

  it("no workflow or script releases to production or to an app store", () => {
    const RELEASE = /vercel[^\n]*--prod|eas(-cli)?( |@\S+ )submit|fastlane|--auto-submit/;
    const all = [...files(".github/workflows", /\.ya?ml$/), "package.json", "mobile/package.json"];
    expect(all.length).toBeGreaterThan(10);
    expect(all.filter((f) => RELEASE.test(readFileSync(f, "utf8")))).toEqual([]);
    expect(RELEASE.test("npx vercel deploy --prod")).toBe(true);
  });

  it("the app cannot take money: no payment service", () => {
    const PAY = /stripe|payfast|paystack|yoco|peach-?payments|react-native-iap|revenuecat/i;
    for (const p of ["package.json", "mobile/package.json"])
      expect(readFileSync(p, "utf8"), p).not.toMatch(PAY);
  });
});

describe("School results stay out, and practice is called practice (LE8.13)", () => {
  it("no table or column holds a school mark or report", () => {
    const schema = readFileSync("prisma/schema.prisma", "utf8").replace(/\/\/.*$/gm, "");
    expect(schema).not.toMatch(/school_?(mark|result|report|grade)|report_?card|term_?mark/i);
  });

  it("the parent's test pages say 'practice', in both languages", () => {
    for (const [file, word] of [
      ["en", /practice test/i],
      ["af", /oefentoets/i],
    ] as const) {
      const words = code(`src/i18n/parent/${file}.ts`);
      const tests = words.slice(words.search(/^ {2}tests: \{/m));
      expect(tests.slice(0, tests.indexOf("\n  },"))).toMatch(word);
    }
  });
});
