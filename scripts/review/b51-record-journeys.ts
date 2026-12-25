/**
 * Records a few made-up journeys under the rules "v4.3-b51" (what happened, and what the Brain
 * concluded) for the frozen-replay test (src/learning/engine/b51/recorded.test.ts).
 *   npx tsx --tsconfig tsconfig.json scripts/review/b51-record-journeys.ts
 * Run it again only while "v4.3-b51" has never been activated. After activation a stored journey
 * must always replay to the same conclusions: a change of behaviour then needs a new version label.
 */
import { writeFileSync } from "node:fs";
import { drive } from "@/learning/engine/replay";
import { ENGINE_RULES_V43_B51 } from "@/learning/engine/b51/rules";
import type { EngineEvent, EngineRequest } from "@/learning/engine/types";

type Now = { purpose: string; b: boolean; n: number; checks: number; later: number };
const children: Record<string, { opts?: { windowUsed?: number }; right: (n: Now) => boolean }> = {
  "always right": { right: () => true },
  "right only after explanation B": { right: (n) => n.b },
  "never right": { right: () => false },
  "never right, 25 days used before": { opts: { windowUsed: 25 }, right: () => false },
  "half right alone": { right: (n) => n.purpose !== "check" || n.checks % 2 === 0 },
  "mix-up back at the first later check, B cures it": {
    right: (n) => n.b || (n.purpose !== "later-check" && n.later === 0),
  },
  "forgets every later check": { right: (n) => n.purpose !== "later-check" },
};

const out = Object.entries(children).map(([name, { opts = {}, right }]) => {
  let day = 0;
  let started = false;
  const n: Now = { purpose: "", b: false, n: 0, checks: 0, later: 0 };
  const respond = (req: EngineRequest): EngineEvent => {
    if (req.type === "visit") {
      if (started) day = Math.max(day + 1, req.notBefore ?? 0);
      started = true;
      return { type: "visit", day };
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
        misconception: correct ? null : "MIX",
        form: `f${n.n % 3}`,
        category: req.kind === "application" || n.n % 2 === 0 ? "application" : "procedural",
      },
    };
  };
  const r = drive("MIX", ENGINE_RULES_V43_B51, respond, 50_000, opts);
  return { name, opts, events: r.events, decisions: r.trace.decisions, outcome: r.outcome };
});
writeFileSync(
  "src/learning/engine/b51/__fixtures__/recorded-v43-b51.json",
  JSON.stringify({ rules: ENGINE_RULES_V43_B51.version, journeys: out }) + "\n",
);
console.log(out.map((j) => `${j.name}: ${j.events.length} events`).join("\n"));
