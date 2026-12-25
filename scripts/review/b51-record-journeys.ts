/**
 * Records a few made-up journeys under the rules "v4.3-b51" (what happened, and what the Brain
 * concluded) for the frozen-replay test (src/learning/engine/b51/recorded.test.ts).
 *   npx tsx --tsconfig tsconfig.json scripts/review/b51-record-journeys.ts
 * Run it again only while "v4.3-b51" has never been activated. After activation a stored journey
 * must always replay to the same conclusions: a change of behaviour then needs a new version label.
 */
import { writeFileSync } from "node:fs";
import type { JourneyOptions } from "@/learning/engine/policy";
import { drive, replay } from "@/learning/engine/replay";
import type { EarlierState, EngineEvent, EngineRequest } from "@/learning/engine/types";
import { grade6Fractions } from "@/learning/packs/grade6-fractions";

/** The rules the app stores with a journey (the pack's own), never the bare engine rules. */
const RULES = grade6Fractions.b51Rules!;

type Now = { purpose: string; b: boolean; n: number; checks: number; later: number };
type Child = {
  opts?: JourneyOptions;
  /** null: a general skill gap, no mix-up known. */
  code?: null;
  right: (n: Now) => boolean;
  /** Days until the child comes again. */
  gap?: (n: Now) => number;
  /** What the store said about an earlier idea at a visit. */
  earlier?: (day: number, n: Now) => EarlierState | undefined;
  /** Practised this skill in another journey the day before this visit. */
  elsewhere?: (day: number) => boolean;
};
const children: Record<string, Child> = {
  "always right": { right: () => true },
  "right only after explanation B": { right: (n) => n.b },
  "never right": { right: () => false },
  "never right, 25 days used before": { opts: { windowUsed: 25 }, right: () => false },
  "half right alone": { right: (n) => n.purpose !== "check" || n.checks % 2 === 0 },
  "mix-up back at the first later check, B cures it": {
    right: (n) => n.b || (n.purpose !== "later-check" && n.later === 0),
  },
  "forgets every later check": { right: (n) => n.purpose !== "later-check" },
  "explanation A failed before: starts with B, never right": {
    opts: { exclude: ["A"], windowUsed: 13 },
    right: () => false,
  },
  "a new episode that starts with B, which worked before": {
    opts: { start: "B" },
    right: () => true,
  },
  "a skill gap with no known mix-up, never right": { code: null, right: () => false },
  "an earlier idea is the gap: taught first, then never right": {
    right: () => false,
    earlier: (day) => (day < 30 ? "open" : day < 33 ? "reassess" : "reassessed"),
  },
  "an earlier idea shows only while the last checks are asked": {
    right: () => false,
    earlier: (day, n) =>
      n.checks === 0 ? undefined : day < 40 ? "open" : day < 43 ? "reassess" : "reassessed",
  },
  "an earlier idea with no teaching for it": { right: () => false, earlier: () => "unavailable" },
  "practises twice a week, never right": { right: () => false, gap: (n) => (n.n % 2 ? 3 : 4) },
  "practises once a week, 13 days used before": {
    opts: { windowUsed: 13 },
    right: () => false,
    gap: () => 7,
  },
  "away for months before the six weeks end": {
    right: (n) => n.purpose !== "check",
    gap: (n) => (n.checks === 4 ? 60 : 1),
  },
  "the last checks before a request go well: that review is set aside": {
    right: (n) => n.purpose === "check" && n.checks < 6 && n.checks % 2 === 1,
  },
  "the last checks before a request are never finished": {
    right: () => false,
    gap: (n) => (n.checks === 2 ? 60 : 1),
  },
  "late for a memory check": { right: () => true, gap: (n) => (n.checks >= 6 ? 20 : 1) },
  "practised elsewhere now and then": {
    right: (n) => n.b,
    elsewhere: (day) => day % 5 === 4,
  },
};

const out = Object.entries(children).map(([name, c]) => {
  const { opts = {}, right, code = "MIX" } = c;
  let day = 0;
  let started = false;
  const n: Now = { purpose: "", b: false, n: 0, checks: 0, later: 0 };
  const respond = (req: EngineRequest): EngineEvent | EngineEvent[] => {
    if (req.type === "visit") {
      if (started) day = Math.max(day + (c.gap?.(n) ?? 1), req.notBefore ?? 0);
      started = true;
      const earlier = c.earlier?.(day, n);
      const visit: EngineEvent = { type: "visit", day, ...(earlier && { earlier }) };
      return c.elsewhere?.(day) ? [{ type: "elsewhere", day }, visit] : visit;
    }
    if (req.type === "session") {
      if (req.kind === "lesson" && req.method === "B") n.b = true;
      return { type: "session" };
    }
    if (req.type === "help-again") return { type: "help-again", correct: false };
    n.purpose = req.purpose;
    const correct = right(n);
    n.n++;
    if (req.purpose === "check") n.checks++;
    if (req.purpose === "later-check") n.later++;
    return {
      type: "ask",
      answer: {
        correct,
        notSure: false,
        misconception: correct ? null : code,
        form: `f${n.n % 3}`,
        category: req.kind === "application" || n.n % 2 === 0 ? "application" : "procedural",
      },
    };
  };
  const r = drive(code, RULES, respond, 50_000, opts);
  // Stored part-way too: what the Brain asks for next, at a quarter, half and three quarters.
  const partWay = [1, 2, 3].map((q) => {
    const events = Math.floor((r.events.length * q) / 4);
    const at = replay(code, RULES, r.events.slice(0, events), opts);
    return { events, next: at.next, decisions: at.trace.decisions.length };
  });
  return {
    name,
    code,
    opts,
    events: r.events,
    partWay,
    decisions: r.trace.decisions,
    reviews: r.trace.reviews ?? [],
    outcome: r.outcome,
  };
});
writeFileSync(
  "src/learning/engine/b51/__fixtures__/recorded-v43-b51.json",
  JSON.stringify({ rules: RULES, journeys: out }) + "\n",
);
console.log(
  out.map((j) => `${j.name}: ${j.events.length} events, ${j.decisions.at(-1)?.kind}`).join("\n"),
);
