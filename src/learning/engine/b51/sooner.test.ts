/**
 * Issue #168: earlier teaching when practice alone stays unsuccessful after a missed memory check
 * (sooner.ts; no child can meet it). Made-up children with fixed patterns: this shows what the
 * software does, never that children learn.
 */
import { describe, expect, it } from "vitest";
import { PACKS } from "@/learning/packs";
import { drive } from "../replay";
import type { EngineRules } from "../rules";
import type { EngineEvent, EngineRequest } from "../types";
import { decisionWords } from "../parent-words";
import { ENGINE_RULES_V43_B51_JOINED } from "./joined";
import { PRACTICE_ALONE } from "./review";
import { ENGINE_RULES_V43_B51_SOONER } from "./sooner";

const JOINED = { ...ENGINE_RULES_V43_B51_JOINED, entryQuestions: 0 };
const SOONER = { ...ENGINE_RULES_V43_B51_SOONER, entryQuestions: 0 };

/** What the child knows at the `k`-th answer alone after the missed check, `day` days after it. */
type Child = {
  /** The explanation that worked at first. */
  helped?: "A" | "B" | "practice";
  after: (x: { k: number; day: number; lessons: string[]; form: string }) => boolean;
  /** The answers of later memory checks, once able again. */
  remembers?: boolean;
  /** The mix-up shows in the missed check. */
  mixUp?: boolean;
  /** The check-ups show a gap in an earlier idea: still open `day` days after the missed check? */
  earlierOpen?: (day: number) => boolean;
};

/** One made-up child: able alone, practises, misses the one-week check, then as `after` says. */
function run(c: Child, rules: EngineRules, everyDays = 1) {
  let day = -1;
  let n = 0;
  let missedOn: number | null = null;
  let checks = 0;
  let k = 0;
  const lessons: { method: string; day: number }[] = [];
  const sittings: number[] = [];
  const respond = (req: EngineRequest): EngineEvent => {
    if (req.type === "visit") {
      // Practice three days before the check is due, so the check is missed "while practising".
      const due = req.reason === "later-check" ? (req.notBefore ?? 0) : 0;
      const early = missedOn === null && day < due - 3;
      day = early ? due - 3 : Math.max(day + (day < 0 ? 1 : everyDays), req.notBefore ?? 0);
      if (!c.earlierOpen) return { type: "visit", day };
      const open = c.earlierOpen(missedOn === null ? 0 : day - missedOn);
      return { type: "visit", day, earlier: open ? "open" : "reassessed" };
    }
    if (req.type === "session") {
      if (req.kind === "lesson") lessons.push({ method: req.method, day });
      if (req.kind === "guided") sittings.push(day);
      return { type: "session" };
    }
    if (req.type === "help-again") return { type: "help-again", correct: false };
    const since = lessons.filter((l) => missedOn !== null && l.day > missedOn);
    let correct = true;
    const form = req.form ?? `f${n % 4}`;
    if (req.purpose === "later-check") {
      if (missedOn === null || missedOn === day) {
        missedOn = day;
        correct = false;
      } else correct = c.remembers !== false;
      checks++;
    } else if (missedOn !== null && req.purpose === "check")
      correct = c.after({ k: k++, day: day - missedOn, lessons: since.map((l) => l.method), form });
    else if (missedOn === null && req.purpose === "after-explain") {
      // A or B helps at first; or neither does, and practice with help does.
      const m = lessons.at(-1)!.method;
      correct = (c.helped ?? "A") === m;
    }
    return {
      type: "ask",
      answer: {
        correct,
        notSure: false,
        misconception: !correct && c.mixUp && req.purpose === "later-check" ? "MIX" : null,
        form,
        category: req.kind === "application" || n++ % 2 === 0 ? "application" : "procedural",
      },
    };
  };
  const r = drive("MIX", rules, respond, 50_000);
  return {
    trace: r.trace,
    outcome: r.outcome,
    missedOn: missedOn!,
    checks,
    sittings,
    /** Lessons after the miss: explanation and days since the miss. */
    lessons: lessons.filter((l) => l.day > missedOn!).map((l) => `${l.method}${l.day - missedOn!}`),
    all: lessons.map((l) => l.method),
    kinds: r.trace.decisions.map((d) => `${d.kind}@${d.day - missedOn!}`),
  };
}

const KIDS = {
  "right on every third answer": { after: ({ k }) => k % 3 === 0 },
  "right from the third day": { after: ({ k }) => k >= 4 },
  "one kind stays wrong": { after: ({ lessons, form }) => lessons.length > 0 && form !== "f2" },
  "every answer wrong": { after: () => false },
  "half right": { after: ({ k }) => k % 2 === 0 },
  "one bad day": { after: ({ k }) => k >= 2 },
  "better quickly": { after: ({ k }) => k >= 1 },
  "better slowly": { after: ({ k }) => [false, false, false, true, true, false][k] ?? true },
  "the same explanation again": { after: ({ lessons }) => lessons.length > 0 },
  "a different explanation": { after: ({ lessons }) => lessons.includes("B") },
  "B helped first": { helped: "B", after: () => false },
  "practice helped first": { helped: "practice", after: () => false },
  "able, then forgets again": {
    after: ({ lessons }) => lessons.length > 0,
    remembers: false,
  },
} satisfies Record<string, Child>;

/** The days since the miss of each decision of these kinds. */
const on = (r: ReturnType<typeof run>, kind: string) =>
  r.kinds.filter((k) => k.startsWith(`${kind}@`)).map((k) => Number(k.split("@")[1]));
const both = (c: Child, everyDays = 1) => [run(c, JOINED, everyDays), run(c, SOONER, everyDays)];

describe("earlier help after a missed memory check (#168; no child can meet it)", () => {
  it("no subject can choose it", () => {
    for (const p of PACKS)
      expect(p.ruleVersions.map((r) => r.version)).not.toContain(SOONER.version);
    const { version, soonerHelp, ...rest } = ENGINE_RULES_V43_B51_SOONER;
    const { version: old, ...joined } = ENGINE_RULES_V43_B51_JOINED;
    expect([version, old, soonerHelp]).toEqual(["v4.3-b51-sooner", "v4.3-b51-joined", true]);
    expect(rest).toStrictEqual(joined);
  });

  it("every answer wrong: the explanation that helped, then the other one; a grown-up no sooner", () => {
    const [now, next] = both(KIDS["every answer wrong"]);
    expect(now.lessons).toEqual(["B13"]);
    expect(next.lessons).toEqual(["A4", "B8"]);
    expect(on(next, "parent-suggested")).toEqual(on(now, "parent-suggested"));
  });

  it("the same explanation once more is enough: able on day 8, not day 20", () => {
    const [now, next] = both(KIDS["the same explanation again"]);
    expect([on(now, "independent-confirmed").at(-1), next.lessons]).toEqual([20, ["A4"]]);
    expect(on(next, "independent-confirmed").at(-1)).toBe(8);
  });

  it("needs a different explanation: it comes on day 8, not day 13", () => {
    const [now, next] = both(KIDS["a different explanation"]);
    expect([now.lessons, next.lessons]).toEqual([["B13"], ["A4", "B8"]]);
    expect(on(now, "independent-confirmed").at(-1)).toBe(20);
    expect(on(next, "independent-confirmed").at(-1)).toBe(13);
  });

  it.each([
    "one bad day",
    "better quickly",
    "better slowly",
    "right from the third day",
    "half right",
  ] as const)("%s: nothing changes at all", (kid) => {
    const [now, next] = both(KIDS[kid]);
    expect(next.trace).toEqual(now.trace);
  });

  it("an explanation given early keeps its place in the reviews, so a request is not brought forward", () => {
    for (const every of [1, 2, 3]) {
      const [now, next] = both(KIDS["right on every third answer"], every);
      const asked = [now, next].map((r) => on(r, "parent-suggested"));
      // Every day: day 24, not 25, only because no practice day goes to a second lesson B.
      // On two days or fewer in three: no request now, and none here.
      expect(asked).toEqual(every === 1 ? [[25], [24]] : [[], []]);
      const points = (r: typeof now) => r.trace.reviews?.map((x) => [x.point, x.chosen]);
      if (every === 1) expect(points(next)).toEqual(points(now));
    }
  });

  it("KNOWN DIFFERENCE, one kind stays wrong after every lesson: a request, but not before the practice weeks end (day 21)", () => {
    const [now, next] = both(KIDS["one kind stays wrong"]);
    expect([now, next].map((r) => on(r, "parent-suggested"))).toMatchInlineSnapshot(`
      [
        [],
        [
          21,
        ],
      ]
    `);
    expect([now.lessons, next.lessons]).toMatchInlineSnapshot(`
      [
        [
          "B13",
        ],
        [
          "A4",
          "B11",
        ],
      ]
    `);
  });

  it("what the parent reads is true: nothing says the explanation that helped before failed", () => {
    for (const language of ["en", "af"] as const) {
      const say = (kind: "switched_method" | "retaught", x: string) =>
        decisionWords(
          {
            kind,
            note: `${PRACTICE_ALONE}: explanation ${x}`,
            decidedOn: new Date("2027-03-01T00:00:00Z"),
            evidence: [],
            laterCheck: null,
            mixUpShown: false,
            practiceSessions: 3,
          },
          "Sam",
          [],
          language,
        );
      expect(say("switched_method", "B, a different way")).toMatch(
        language === "en" ? /now explaining it a different way/ : /nou op 'n ander manier/,
      );
      expect(say("switched_method", "B, a different way")).not.toMatch(/first expl|eerste verd/i);
      expect(say("retaught", "A, once more")).toMatch(/helped before|voorheen|vantevore|gehelp/);
    }
  });

  it("both explanations used before: none is given a third time, and a request stays on its day", () => {
    const [now, next] = both(KIDS["practice helped first"]);
    expect(next.trace).toEqual(now.trace);
    const [b, bNext] = both(KIDS["B helped first"]);
    expect(bNext.lessons).toEqual(["B4"]);
    expect(on(bNext, "parent-suggested")).toEqual(on(b, "parent-suggested"));
  });

  it("an earlier idea has a gap too: no request while it is open, and help comes as soon as for others", () => {
    const earlierOpen = (day: number) => day < 30;
    const [now, next] = both({ ...KIDS["every answer wrong"], earlierOpen });
    expect(next.lessons).toEqual(["A4", "B8"]);
    for (const r of [now, next]) expect(on(r, "parent-suggested")).toEqual([30]);
    // Once it is closed in time, the day of the request is the same as without the gap.
    const soon = both({ ...KIDS["every answer wrong"], earlierOpen: (day) => day < 10 });
    expect(soon.map((r) => on(r, "parent-suggested"))).toEqual([[21], [21]]);
  });

  it("the mix-up shows in the missed check: taught again at once, exactly as now", () => {
    const [now, next] = both({ after: () => false, mixUp: true });
    expect(next.trace).toEqual(now.trace);
  });
});

/** A fixed scramble of whole numbers, 0 to 1 (a made-up child is the same every time). */
function pick(...xs: number[]) {
  let h = 2166136261;
  for (const x of xs) {
    h = Math.imul(h ^ x, 16777619);
    h ^= h >>> 13;
    h = Math.imul(h, 0x5bd1e995);
    h ^= h >>> 15;
  }
  return (h >>> 0) / 4294967296;
}
/** Child `n`: a share right after the miss, growing with days, more after one of the explanations. */
const child = (n: number): Child => {
  const [base, grow, a, b] = [
    pick(n, 1) * 0.7,
    pick(n, 2) * 0.05,
    pick(n, 3) * 0.6,
    pick(n, 4) * 0.6,
  ];
  return {
    helped: pick(n, 5) < 0.8 ? "A" : "B",
    after: ({ k, day, lessons }) =>
      pick(n, 6, k) <
      base + grow * day + (lessons.includes("A") ? a : 0) + (lessons.includes("B") ? b : 0),
    remembers: pick(n, 7) < 0.7,
  };
};

describe("2,000 made-up children after a missed memory check", () => {
  const first = (r: ReturnType<typeof run>, kind: string) => on(r, kind).find((d) => d > 0);
  const MISSED = ["not-shown-while-practising", "forgotten", "late-check-failed"];

  it("keeps the safeguards for every child, and shows honestly who gains and who does not", () => {
    const count = {
      same: 0,
      ableSooner: 0,
      ableOnlyNew: 0,
      ableLater: 0,
      ableOnlyNow: 0,
      neverAble: 0,
    };
    let latest = 0;
    let requestsAfterAble = 0;
    let requestsInPractice = 0;
    const R12 = SOONER.progress.earliestDay;
    for (let n = 0; n < 2_000; n++) {
      const [now, next] = both(child(n), 1 + Math.floor(pick(n, 8) * 3));
      if (JSON.stringify(now.trace) === JSON.stringify(next.trace)) {
        count.same++;
        continue;
      }
      // One practice a day, as now.
      expect(new Set(next.sittings).size, `child ${n}`).toBe(next.sittings.length);
      // Teaching comes only after six answers alone, so never in the first three sittings.
      expect(Number(next.lessons[0].slice(1)), `child ${n}`).toBeGreaterThanOrEqual(4);
      const able = [now, next].map((r) => first(r, "independent-confirmed"));
      const asked = [now, next].map((r) => on(r, "parent-suggested")[0]);
      // Every request still passes the existing reviews. Sooner on the calendar happens in two ways:
      // the child was able again sooner and then missed the later checks (question 107, unchanged),
      // or the answers, which follow the days and the lessons, went worse than without them.
      if (asked[1] !== undefined && asked[1] < (asked[0] ?? Infinity)) {
        if (able[1] === undefined) {
          requestsInPractice++;
          expect(asked[1], `child ${n}`).toBeGreaterThanOrEqual(R12);
          const last = next.trace.reviews!.at(-1)!;
          // A new explanation given early was counted by a review first, as one given by it is.
          const fresh = next.lessons
            .map((l) => l[0])
            .filter((m) => !next.all.slice(0, next.all.length - next.lessons.length).includes(m));
          const counted = next.trace.reviews!.map((x) => x.chosen);
          for (const m of fresh) expect(counted, `child ${n}`).toContain(m);
          expect(["day-12", "window-end"], `child ${n}`).toContain(last.point);
          expect([last.outcome, last.improving], `child ${n}`).toEqual(["c", false]);
        } else {
          requestsAfterAble++;
          const missed = MISSED.flatMap((k) => on(next, k)).filter((d) => d <= asked[1]!);
          expect(missed.length, `child ${n}`).toBeGreaterThanOrEqual(3);
        }
      }
      if (able[0] === undefined && able[1] !== undefined) count.ableOnlyNew++;
      else if (able[0] !== undefined && able[1] === undefined) count.ableOnlyNow++;
      else if (able[0] === undefined) count.neverAble++;
      else if (able[1]! < able[0]!) count.ableSooner++;
      else if (able[1]! > able[0]!) {
        count.ableLater++;
        latest = Math.max(latest, able[1]! - able[0]!);
      }
    }
    expect({ ...count, latest, requestsAfterAble, requestsInPractice }).toMatchInlineSnapshot(`
      {
        "ableLater": 94,
        "ableOnlyNew": 265,
        "ableOnlyNow": 10,
        "ableSooner": 478,
        "latest": 17,
        "neverAble": 206,
        "requestsAfterAble": 201,
        "requestsInPractice": 9,
        "same": 921,
      }
    `);
  });
});
