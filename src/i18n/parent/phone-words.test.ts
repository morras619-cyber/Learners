/** LE8.25, LE8.33: the parent area on the phone says exactly what the website says. */
import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { pageWords } from "@/app/account/children/[childId]/learning/page-words";
import { filterWords } from "@/app/account/children/[childId]/progress/filter-words";
import { overviewWords } from "@/app/account/children/[childId]/progress/overview-words";
import {
  nextText,
  progressWords,
  youText,
} from "@/app/account/children/[childId]/progress/progress-words";
import { periodWords } from "@/app/account/children/[childId]/week/period-words";
import { messagesFor } from "@/i18n";
import { parentWords } from ".";
import { evidenceLines } from "./evidence";

const load = createRequire(import.meta.url);
const { WORDS } = load("../../../mobile/parentWords.cjs") as { WORDS: Record<string, object>[] };
const phone = load("../../../mobile/parentView.cjs") as {
  nextText: (next: unknown, n: string, w: object, lang: number) => string;
  youText: (you: unknown, n: string, w: object) => string;
  shortDay: (day: string, lang: number) => string;
};

type Answers = Record<"own" | "helped", { right: number; of: number }> & { kinds?: string[] };
const { sampleParent } = load("../../../mobile/parentSample.cjs") as {
  sampleParent: () => { load: (name: string, q: object) => Promise<{ answers: Answers }> };
};

/** Functions are compared by what they say, for one and for more, for each kind of value. */
const ARGS = [
  [0, 0, 0],
  [1, 1, 1],
  [2, 5, 6],
  [1, 4, "exam"],
  [1, "Neo"],
  [3, "Neo"],
  ["Neo", 1],
  ["Neo", 4],
  ["Neo", "test"],
  ["Neo", "exam"],
  ["Neo", "x", "2 Mar", "can_do_alone"],
  ["Neo", "x", "2 Mar", "remembers_it"],
  ["x", 3, 5],
];
let compared = 0;
function same(mine: unknown, web: unknown, where: string) {
  expect(typeof mine, where).toBe(typeof web);
  if (typeof mine === "function") {
    for (const args of ARGS) {
      const say = (f: unknown) => {
        try {
          return (f as (...a: unknown[]) => unknown)(...args);
        } catch {
          return "does not take these";
        }
      };
      expect(say(mine), `${where}(${args.join(", ")})`).toEqual(say(web));
    }
    compared++;
  } else if (mine && typeof mine === "object")
    for (const [k, v] of Object.entries(mine))
      same(v, (web as Record<string, unknown>)?.[k], `${where}.${k}`);
  else {
    expect(mine, where).toBe(web);
    compared++;
  }
}

describe.each([
  [0, "en"],
  [1, "af"],
] as const)("the phone's parent area, language %i (%s)", (i, language) => {
  it("uses the website's own words, part by part", () => {
    const { own, ...parts } = WORDS[i];
    compared = 0;
    same(
      parts,
      {
        progress: progressWords(language),
        overview: overviewWords(language),
        filter: filterWords(language),
        period: periodWords(language),
        box: pageWords(language),
        parent: parentWords(language),
      },
      "words",
    );
    expect(compared).toBeGreaterThan(200);
    expect((own as { prototype: string }).prototype).toBe(messagesFor(language).prototype);
  });

  it("says what comes next and what the parent can do as the website does", () => {
    const w = progressWords(language);
    const date = (day: string) => phone.shortDay(day, i);
    for (const next of [
      ...Object.keys(w.offer).flatMap((purpose) => [
        { kind: "offer", purpose, title: "Division" },
        { kind: "offer", purpose, title: "Division", testDay: "2027-03-09" },
      ]),
      ...[...Object.keys(w.none), "another"].map((situation) => ({ kind: "none", situation })),
      { kind: "offer", purpose: "diagnose", title: "Division", allAlone: true },
      { kind: "off" },
      { kind: "unavailable" },
    ])
      expect(phone.nextText(next, "Neo", WORDS[i], i), JSON.stringify(next)).toBe(
        nextText(next as Parameters<typeof nextText>[0], "Neo", w, date),
      );
    for (const you of [
      { kind: "asked", title: "Division" },
      { kind: "asked", title: "Division", teacher: true },
      { kind: "check_answers", count: 1 },
      { kind: "check_answers", count: 3 },
      { kind: "try_together", title: "Division" },
      { kind: "chat" },
      { kind: "nothing" },
    ])
      expect(phone.youText(you, "Neo", WORDS[i]), JSON.stringify(you)).toBe(
        youText(you as Parameters<typeof youText>[0], "Neo", w),
      );
  });

  it("the sample family's lines about what answers show are the website's own", async () => {
    const page = await sampleParent().load("progress", { language, childId: "sample-neo" });
    const none = { right: 0, of: 0 };
    const counted = { ...page.answers, after: 0, unmarked: 0 };
    expect(page.answers.kinds).toEqual(
      evidenceLines({ ...counted, kinds: { taught: none, later: none, unsure: 0 } }, language),
    );
  });
});
