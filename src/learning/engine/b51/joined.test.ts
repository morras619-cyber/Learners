/**
 * The joined line of the Brain ("v4.3-b51-joined", WP05 05A; off by default) and the table of what each
 * version can do (docs/specs/brain-versions.md). Made-up children: this shows what the software
 * does, never that children learn.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { PACKS } from "@/learning/packs";
import { grade6Fractions } from "@/learning/packs/grade6-fractions";
import { drive } from "../replay";
import { ENGINE_RULES, ENGINE_RULES_V44, type EngineRules } from "../rules";
import { ENGINE_RULES_V45, sameDayOf } from "../same-day-rules";
import type { EngineEvent, EngineRequest } from "../types";
import { ENGINE_RULES_V43_B51_JOINED } from "./joined";
import {
  b51Of,
  ENGINE_RULES_V43_B51,
  ENGINE_RULES_V43_B51_KIND,
  ENGINE_RULES_V43_B51_TRANSFER,
  repeatedKindOf,
  transferOf,
} from "./rules";

const [SLICE, TRANSFER, KIND, JOINED] = [
  ENGINE_RULES_V43_B51,
  ENGINE_RULES_V43_B51_TRANSFER,
  ENGINE_RULES_V43_B51_KIND,
  ENGINE_RULES_V43_B51_JOINED,
].map((r) => ({ ...r, entryQuestions: 0 }));

/** What a rules version can do, read from the rules themselves. */
const can = (R: EngineRules) => [
  !!b51Of(R),
  !!transferOf(R),
  !!repeatedKindOf(R),
  !!R.reteach,
  !!sameDayOf(R),
];

describe("what each version can do", () => {
  const ALL = [
    ENGINE_RULES,
    ENGINE_RULES_V44,
    ENGINE_RULES_V45,
    ENGINE_RULES_V43_B51,
    ENGINE_RULES_V43_B51_TRANSFER,
    ENGINE_RULES_V43_B51_KIND,
    ENGINE_RULES_V43_B51_JOINED,
  ];

  it("is what the table in the document says", () => {
    const rows = readFileSync("docs/specs/brain-versions.md", "utf8")
      .split("\n")
      .filter((l) => /^\| `v/.test(l))
      .map((l) => l.split("|").map((c) => c.trim()))
      .filter((c) => c.length === 8)
      .map((c) => [c[1].replaceAll("`", ""), ...c.slice(2, 7).map((x) => x === "Yes")]);
    expect(rows).toEqual(ALL.map((R) => [R.version, ...can(R)]));
  });

  it("the joined line is the slice plus the two steps with their own numbers, and nothing else", () => {
    const { version, transfer, repeatedKind, wholeDay, ...rest } = ENGINE_RULES_V43_B51_JOINED;
    const { version: old, ...slice } = ENGINE_RULES_V43_B51;
    expect([version, old]).toEqual(["v4.3-b51-joined", "v4.3-b51"]);
    expect(rest).toStrictEqual(slice);
    expect(transfer).toBe(ENGINE_RULES_V43_B51_TRANSFER.transfer);
    expect(wholeDay).toBe(true);
    expect(repeatedKind).toBe(ENGINE_RULES_V43_B51_KIND.repeatedKind);
  });

  it("only the Grade 6 fractions pack lists the joined line, and never as its own rules", () => {
    const has = PACKS.filter((p) =>
      p.ruleVersions.some((r) => r.version === ENGINE_RULES_V43_B51_JOINED.version),
    );
    expect(has).toEqual([grade6Fractions]);
    expect(grade6Fractions.rules.version).toBe("v4.3");
    expect(grade6Fractions.b51JoinedRules).toEqual(JOINED);
    const files = ["src", "scripts", "e2e"].flatMap((d) =>
      readdirSync(d, { recursive: true, encoding: "utf8" })
        .filter((f) => /\.tsx?$/.test(f) && !f.startsWith("generated"))
        .map((f) => join(d, f)),
    );
    expect(files.length).toBeGreaterThan(500);
    const importers = files.filter((f) => /b51\/joined"|\.\/joined"/.test(readFileSync(f, "utf8")));
    expect(importers.filter((f) => !f.endsWith(".test.ts")).sort()).toEqual([
      // Issue #168's prepared version, built on this line. Nothing but its own test reads it.
      "src/learning/engine/b51/sooner.ts",
      "src/learning/packs/grade6-fractions.ts",
    ]);
    const readsIt = (f: string) => /\/sooner"/.test(readFileSync(f, "utf8"));
    expect(files.filter((f) => !f.endsWith(".test.ts") && readsIt(f))).toEqual([]);
  });
});

/** A fixed scramble of whole numbers, 0 to 1 (so a made-up child is the same every time). */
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

type Transfer = "right" | "wrong" | "guess";
/**
 * Made-up child `n`, the same child under any rules: the answer depends on the kind of question,
 * how often that kind was asked for that purpose, and whether it was taught; never on what else was
 * asked. Some children are weak at one kind (`f0`).
 */
function run(n: number, rules: typeof SLICE, inTransfer: Transfer = "guess") {
  const p = 0.45 + 0.5 * pick(n, 1);
  const weak = pick(n, 2) < 0.6 ? pick(n, 3) * 0.5 : p;
  const asked: Record<string, number> = {};
  const taught = new Set<string>();
  const transferKinds: string[] = [];
  let day = -1;
  let b = false;
  const respond = (req: EngineRequest): EngineEvent => {
    if (req.type === "visit") {
      day = Math.max(day + 1, req.notBefore ?? 0);
      return { type: "visit", day };
    }
    if (req.type === "session") {
      if (req.kind === "lesson" && req.method === "B") b = true;
      if (req.kind === "guided" && req.form) taught.add(req.form);
      return { type: "session" };
    }
    if (req.type === "help-again") return { type: "help-again", correct: false };
    const isT = req.purpose === "transfer";
    const turn = (asked[req.purpose] = (asked[req.purpose] ?? 0) + 1);
    const form = isT
      ? "new-kind"
      : (req.form ?? (req.kind === "application" ? "f4" : `f${turn % 5}`));
    if (isT) transferKinds.push(form);
    const k = (asked[`${req.purpose} ${form}`] = (asked[`${req.purpose} ${form}`] ?? 0) + 1);
    const chance = Math.min(1, (form === "f0" && !taught.has("f0") ? weak : p) + (b ? 0.1 : 0));
    const guessed = pick(n, k, req.purpose.length, form.charCodeAt(1)) < chance;
    const correct = isT && inTransfer !== "guess" ? inTransfer === "right" : guessed;
    return {
      type: "ask",
      answer: {
        correct,
        notSure: false,
        misconception: correct ? null : "MIX",
        form,
        category: form === "f4" ? "application" : "procedural",
      },
    };
  };
  const r = drive("MIX", rules, respond, 50_000, { transferForms: ["new-kind"] });
  return { ...r, kinds: r.trace.decisions.map((d) => d.kind) };
}
/** Each step on its own, with the joined line's two corrections (whole-day.test.ts). */
const [SLICE_W, TRANSFER_W, KIND_W] = [SLICE, TRANSFER, KIND].map((r) => ({
  ...r,
  wholeDay: true as const,
}));
type Run = ReturnType<typeof run>;
const isTransfer = (k: string) => k.startsWith("transfer-");
/** Every decision but the transfer check's own. */
const plain = (r: Run) =>
  r.trace.decisions.filter((d) => !isTransfer(d.kind)).map((d) => [d.kind, d.day, d.note]);
const upToAble = (r: Run) => {
  const i = r.trace.decisions.findIndex((d) => d.kind === "independent-confirmed");
  return i < 0 ? r.trace.decisions : r.trace.decisions.slice(0, i + 1);
};

describe("1,500 made-up children on the joined line", () => {
  const CHILDREN = Array.from({ length: 1_500 }, (_, n) => n);

  it("each step does exactly what it does on its own, and neither disturbs the other", () => {
    let checked = 0;
    let differ = 0;
    let requests = 0;
    for (const n of CHILDREN) {
      const joined = run(n, JOINED);
      const kind = run(n, KIND_W);
      // Until "can do it alone", the joined line is the repeated-kind rule alone.
      expect(upToAble(joined), `child ${n}`).toEqual(upToAble(kind));
      if (kind.trace.answers.length !== run(n, SLICE_W).trace.answers.length) differ++;
      if (!joined.trace.answers.some((a) => a.purpose === "transfer")) continue;
      checked++;
      // Right or wrong in the transfer check, every other decision is the same: it opens no kind,
      // closes none, teaches nothing again and never causes a request.
      const fails = run(n, JOINED, "wrong");
      expect(plain(fails), `child ${n}`).toEqual(plain(run(n, JOINED, "right")));
      if (fails.outcome.referred) requests++;
      // Never before "can do it alone", and once.
      const able = joined.kinds.indexOf("independent-confirmed");
      expect(able).toBeGreaterThanOrEqual(0);
      expect(joined.kinds.findIndex(isTransfer)).toBeGreaterThan(able);
      expect(joined.kinds.filter(isTransfer)).toHaveLength(1);
    }
    // The comparison is not empty: both steps really happened.
    expect(checked).toBeGreaterThan(200);
    expect(differ).toBeGreaterThan(100);
    expect(requests).toBeGreaterThan(0);
  }, 120_000);

  it("a child with no repeated kind meets the transfer step alone, exactly", () => {
    let same = 0;
    for (const n of CHILDREN) {
      const kind = run(n, KIND_W);
      const slice = run(n, SLICE_W);
      if (JSON.stringify(kind.trace) !== JSON.stringify(slice.trace)) continue;
      const [a, b] = [run(n, JOINED), run(n, TRANSFER_W)];
      expect(a.trace, `child ${n}`).toEqual(b.trace);
      expect(a.outcome, `child ${n}`).toEqual(b.outcome);
      same++;
    }
    expect(same).toBeGreaterThan(200);
  }, 120_000);
});
