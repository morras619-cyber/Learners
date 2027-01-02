/**
 * The "Read to me" button and its player (#109), with a made-up recording of silence that never
 * ships: replay, stop, one at a time, what a screen reader hears, nothing fetched before a tap, no
 * dead button, and nothing recorded about the child.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { withSilentClip } from "./__fixtures__/silent-clip";

// Without a browser: the button as it is after the player has changed.
vi.mock("react", async (original) => {
  const react = await original<typeof import("react")>();
  return { ...react, useSyncExternalStore: (_: unknown, get: () => unknown) => get() };
});

const made: FakeAudio[] = [];
let refuse: string | null = null;
class FakeAudio {
  currentTime = 7;
  playing = false;
  plays = 0;
  on: Record<string, () => void> = {};
  constructor(readonly src: string) {
    made.push(this);
  }
  getAttribute() {
    return this.src;
  }
  addEventListener(name: string, f: () => void) {
    this.on[name] = f;
  }
  pause() {
    this.playing = false;
  }
  play() {
    if (refuse) return Promise.reject(Object.assign(new Error(), { name: refuse }));
    this.playing = true;
    this.plays++;
    return Promise.resolve();
  }
}
const settle = () => new Promise((r) => setTimeout(r));

let player: typeof import("./read-player");
let ReadToMe: typeof import("./ReadToMe").ReadToMe;
const undo: (() => void)[] = [];
const clip = (...a: Parameters<typeof withSilentClip>) => {
  const c = withSilentClip(...a);
  undo.push(c.undo);
  return c.url;
};
const html = (text: string, language = "en", part?: "lesson" | "mascot" | "help") =>
  renderToStaticMarkup(createElement(ReadToMe, { text, language, part }));

beforeEach(async () => {
  made.length = 0;
  refuse = null;
  vi.stubGlobal("Audio", FakeAudio);
  vi.stubGlobal("fetch", () => {
    throw new Error("nothing may be sent");
  });
  player = await import("./read-player");
  ({ ReadToMe } = await import("./ReadToMe"));
});
afterEach(() => {
  player.stopReading();
  undo.splice(0).forEach((f) => f());
  vi.unstubAllGlobals();
});

describe("the player", () => {
  it("fetches nothing before a tap, then reads, stops and reads again from the start", async () => {
    const url = clip("en", "Tap the gap.");
    html("Tap the gap.", "en", "lesson");
    expect(made).toHaveLength(0); // no mobile data for having the button there
    player.startReading(url);
    expect(player.reading()).toEqual({ url, state: "loading" });
    await settle();
    expect(player.reading()).toEqual({ url, state: "playing" });
    player.stopReading();
    expect(made[0].playing).toBe(false);
    expect(player.reading()).toBeNull();
    made[0].currentTime = 3;
    player.startReading(url);
    await settle();
    expect(made).toHaveLength(1); // the same download
    expect(made[0]).toMatchObject({ plays: 2, currentTime: 0, playing: true });
    made[0].on.ended();
    expect(player.reading()).toBeNull();
  });

  it("reads one line at a time", async () => {
    const [a, b] = [clip("en", "Look here."), clip("en", "Tap where you land.")];
    player.startReading(a);
    await settle();
    player.startReading(b);
    await settle();
    expect(made.map((x) => x.playing)).toEqual([false, true]);
    made[0].on.ended(); // a late end of the first does not end the second
    expect(player.reading()).toEqual({ url: b, state: "playing" });
    player.stopReading(a); // nor does the first line leaving the screen
    expect(made[1].playing).toBe(true);
  });

  it("a recording that is missing takes its button away; being stopped early does not", async () => {
    const url = clip("en", "Count.");
    refuse = "AbortError";
    player.startReading(url);
    await settle();
    expect(html("Count.")).toContain("read-to-me");
    refuse = "NotSupportedError";
    player.startReading(url);
    await settle();
    expect(player.reading()).toBeNull();
    expect(html("Count.")).toBe("");
  });
});

describe("the button", () => {
  for (const [lang, text, read, stop] of [
    ["en", "Tap the jump.", "Read to me", "Stop"],
    ["af", "Tik op die sprong.", "Lees vir my", "Stop"],
  ] as const)
    it(`says what it does and for which line, and turns into Stop (${lang})`, async () => {
      const url = clip(lang, text);
      const off = html(text, lang, "lesson");
      expect(off).toContain(`aria-label="${read}: ${text}"`);
      expect(off).toContain("min-h-12"); // 48 px
      expect(off).toMatch(/<svg[^>]*aria-hidden/);
      player.startReading(url);
      await settle();
      const on = html(text, lang, "lesson");
      expect(on).toContain(`aria-label="${stop}: ${text}"`);
      expect(on).toContain('data-reading="playing"');
    });

  it("is not there without a recording, for changed words, or for a stale or refused one", () => {
    expect(html("Tap the gap.")).toBe("");
    clip("en", "Tap the gap.");
    expect(html("Tap the gap.")).not.toBe("");
    expect(html("Tap a gap.")).toBe("");
    expect(html("Tap the gap.", "af")).toBe("");
    clip("en", "Look.", { approved: false });
    clip("en", "Listen.", { approvedTextHash: "old" });
    expect(html("Look.") + html("Listen.")).toBe("");
  });
});

describe("where it may be", () => {
  const files = execFileSync("git", ["ls-files", "-co", "--exclude-standard", "src"], {
    encoding: "utf8",
  })
    .split("\n")
    .filter((f) => /\.tsx?$/.test(f) && !/\.test\.tsx?$/.test(f) && existsSync(f));

  it("only on teaching and help screens, never in a test, a check-up or a parent's page", () => {
    expect(files.filter((f) => /<ReadToMe|readIn=/.test(readFileSync(f, "utf8"))).sort()).toEqual([
      "src/app/kids/lesson/[skillId]/LessonSteps.tsx",
      "src/app/kids/practice/[sessionId]/QuestionCard.tsx",
      "src/app/kids/quick/page.tsx",
      "src/app/kids/topics/[topicId]/page.tsx",
      "src/components/kids/OwnSolution.tsx",
      "src/components/kids/Tutor.tsx",
      "src/components/kids/TutorDo.tsx",
      "src/components/kids/WordTutor.tsx",
      "src/components/kids/ui.tsx",
    ]);
  });

  it("the player keeps and sends nothing: listening is never the child's own work", () => {
    for (const f of ["src/components/kids/read-player.ts", "src/components/kids/ReadToMe.tsx"]) {
      const code = readFileSync(f, "utf8");
      expect(code).not.toMatch(/fetch\(|sendBeacon|Storage|cookie|speechSynthesis|https?:/);
      expect(code).not.toMatch(/from "[^"]*(action|session|db)/i);
    }
  });

  it("the silent recording never ships", () => {
    expect(files.filter((f) => /from "[^"]*silent-clip"/.test(readFileSync(f, "utf8")))).toEqual(
      [],
    );
    expect(existsSync("public/audio") ? readdirSync("public/audio") : []).toEqual([]);
  });
});
