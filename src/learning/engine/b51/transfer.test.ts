/**
 * The transfer check on the corrected Brain ("v4.3-b51-transfer"; decision 270, FD-0086,
 * question 357): after "can do it alone", a few questions of a new kind, alone. Its result is its
 * own: never "can do it alone", never memory, never a reason to teach again or to ask for help.
 * Made-up children: this shows what the software does, never that children learn.
 */
import { describe, expect, it } from "vitest";
import { decisionWords } from "../parent-words";
import { drive } from "../replay";
import { ENGINE_RULES_V44 } from "../rules";
import type { EngineEvent, EngineRequest } from "../types";
import {
  B51_VERSIONS,
  ENGINE_RULES_V43_B51,
  ENGINE_RULES_V43_B51_TRANSFER,
  transferOf,
} from "./rules";

const SLICE = { ...ENGINE_RULES_V43_B51, entryQuestions: 0 };
const NEXT = { ...ENGINE_RULES_V43_B51_TRANSFER, entryQuestions: 0 };
type Ask = Extract<EngineRequest, { type: "ask" }>;
const TAGGED = { transferForms: ["add-estimate"] };

/** A child whose answers depend only on what is asked and when, never on how much was asked. */
function run(
  right: (a: { req: Ask; day: number; k: number; b: boolean }) => boolean,
  {
    rules = NEXT as typeof SLICE,
    opts = TAGGED as Parameters<typeof drive>[4],
    form = "add-estimate",
    gap = (() => 1) as (day: number) => number,
    mix = true,
    met = (() => undefined) as (day: number) => string[] | undefined,
  } = {},
) {
  let day = 0;
  let started = false;
  let b = false;
  const asked: Record<string, number> = {};
  const respond = (req: EngineRequest): EngineEvent => {
    if (req.type === "visit") {
      if (started) day = Math.max(day + gap(day), req.notBefore ?? 0);
      started = true;
      const m = met(day);
      return { type: "visit", day, ...(m && { metForms: m }) };
    }
    if (req.type === "session") {
      if (req.kind === "lesson" && req.method === "B") b = true;
      return { type: "session" };
    }
    if (req.type === "help-again") return { type: "help-again", correct: false };
    const k = (asked[req.purpose] = (asked[req.purpose] ?? 0) + 1);
    const correct = right({ req, day, k, b });
    return {
      type: "ask",
      answer: {
        correct,
        notSure: false,
        misconception: correct || !mix ? null : "MIX",
        form: req.purpose === "transfer" ? form : `f${k % 3}`,
        category: req.kind === "application" || k % 2 === 0 ? "application" : "procedural",
      },
    };
  };
  const r = drive("MIX", rules, respond, 50_000, opts);
  return { ...r, kinds: r.trace.decisions.map((d) => d.kind) };
}
const isTransfer = (k: string) => k.startsWith("transfer-");

describe("the rules version", () => {
  it("is the slice's rules plus v4.4's transfer numbers, and nothing else of v4.4", () => {
    const { version, transfer, ...rest } = ENGINE_RULES_V43_B51_TRANSFER;
    const { version: old, ...slice } = ENGINE_RULES_V43_B51;
    expect(rest).toEqual(slice);
    expect(transfer).toEqual(ENGINE_RULES_V44.reteach!.transfer);
    expect(B51_VERSIONS).toEqual([old, version]);
    expect(transferOf(SLICE)).toBeNull();
  });
});

describe("after 'can do it alone'", () => {
  it("right alone on questions of a new kind: shown, on a later day, before the memory check", () => {
    const a = run(() => true);
    const alone = a.trace.decisions.find((d) => d.kind === "independent-confirmed")!;
    const tr = a.trace.decisions.find((d) => d.kind === "transfer-shown")!;
    expect(tr.day).toBeGreaterThan(alone.day);
    expect(a.kinds.indexOf("remembered")).toBeGreaterThan(a.kinds.indexOf("transfer-shown"));
    expect(a.outcome.transfer).toMatchObject({ shown: true, unfamiliar: 3 });
    // Its answers support nothing else, and nothing else supports it.
    for (const d of a.trace.decisions)
      for (const k of d.evidence)
        expect(a.trace.answers[k].purpose === "transfer").toBe(isTransfer(d.kind));
  });

  it("wrong there: 'not shown', and what the child can do stays; no request, no new teaching", () => {
    const a = run(({ req }) => req.purpose !== "transfer");
    expect(a.kinds).toContain("transfer-not-shown");
    expect(a.kinds).toContain("remembered");
    expect(a.kinds).not.toContain("parent-suggested");
    expect(a.kinds).not.toContain("retaught");
    expect(a.outcome).toMatchObject({ referred: null, transfer: { shown: false } });
  });

  it("the mix-up seen once there is enough for 'not shown', never enough for 'it is back'", () => {
    const a = run(({ req, k }) => req.purpose !== "transfer" || k > 1);
    expect(a.kinds).toContain("transfer-not-shown");
    expect(a.kinds).toContain("remembered");
    const other = run(({ req, k }) => req.purpose !== "transfer" || k > 1, { mix: false });
    expect(other.kinds).toContain("transfer-shown");
  });

  it("questions the child already met, or not tagged as new, prove nothing: we don't know yet", () => {
    for (const form of ["f0", "some-other-form"]) {
      const a = run(() => true, { form });
      expect(a.kinds).toContain("transfer-not-enough-evidence");
      expect(a.kinds).not.toContain("transfer-shown");
    }
  });

  it("a kind the child met elsewhere is not new: before 'can do it alone' or after it, nothing is asked", () => {
    for (const since of [0, 6]) {
      const a = run(() => true, { met: (day) => (day >= since ? ["add-estimate"] : undefined) });
      expect(a.kinds).toContain("transfer-not-available");
      expect(a.trace.answers.some((x) => x.purpose === "transfer")).toBe(false);
      expect(a.kinds).toContain("remembered");
    }
    // Control: another kind met elsewhere changes nothing.
    expect(run(() => true, { met: () => ["order-fractions"] }).kinds).toContain("transfer-shown");
  });

  it("no question of a new kind exists: said plainly, nothing asked", () => {
    const a = run(() => true, { opts: { transferForms: [] } });
    expect(a.kinds).toContain("transfer-not-available");
    expect(a.trace.answers.some((x) => x.purpose === "transfer")).toBe(false);
  });

  it("never before the child can do it alone, and once only", () => {
    const never = run(() => false);
    expect(never.trace.answers.some((x) => x.purpose === "transfer")).toBe(false);
    // Forgets the first memory check, is taught again, can do it again: still one check.
    const again = run(({ req, k }) => req.purpose !== "later-check" || k > 4);
    expect(again.kinds.filter(isTransfer)).toHaveLength(1);
  });

  it("control: the reviewed slice asks none and says nothing about it", () => {
    const a = run(() => true, { rules: SLICE });
    expect(a.kinds.some(isTransfer)).toBe(false);
    expect("transfer" in a.outcome).toBe(false);
  });
});

/** A small, repeatable random number (mulberry32). */
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe("2,000 random children, with and without the transfer check", () => {
  it("everything up to 'can do it alone' is the same, and the check never causes a request", () => {
    let took = 0;
    for (let s = 0; s < 2000; s++) {
      // The nth answer of each kind is fixed for the child, whatever else was asked in between.
      const p = rng(s)();
      const say = ({ req, k, b }: { req: Ask; k: number; b: boolean }) =>
        rng(s * 7919 + k * 31 + req.purpose.length * 1009)() < (b ? (p + 1) / 2 : p);
      const mine = run(say);
      const slice = run(say, { rules: SLICE });
      const upTo = (d: typeof mine.trace.decisions) => {
        const i = d.findIndex((x) => x.kind === "independent-confirmed");
        return i < 0 ? d : d.slice(0, i + 1);
      };
      expect(upTo(mine.trace.decisions), `child ${s}`).toEqual(upTo(slice.trace.decisions));
      if (mine.kinds.some(isTransfer)) {
        took++;
        // Right or wrong there, every other decision is the same.
        const plain = (r: typeof mine) =>
          r.trace.decisions.filter((d) => !isTransfer(d.kind)).map((d) => [d.kind, d.day, d.note]);
        const fails = run((a) => a.req.purpose !== "transfer" && say(a));
        const passes = run((a) => a.req.purpose === "transfer" || say(a));
        expect(plain(fails), `child ${s}`).toEqual(plain(passes));
      }
    }
    expect(took).toBeGreaterThan(200);
  }, 120_000);
});

const D = {
  decidedOn: new Date("2027-06-09"),
  evidence: [],
  note: "",
  laterCheck: null,
  mixUpShown: null,
  practiceSessions: null,
};

describe("the words", () => {
  it("say what was seen, in English and Afrikaans, and never promise more", () => {
    const say = (language: "en" | "af") =>
      (
        [
          "transfer_shown",
          "transfer_not_shown",
          "transfer_not_enough_evidence",
          "transfer_not_available",
        ] as const
      ).map((kind) => decisionWords({ ...D, kind }, "Ana", [], language));
    const [en, af] = [say("en"), say("af")];
    expect(new Set([...en, ...af]).size).toBe(8);
    for (const w of en) expect(w).not.toMatch(/master|fully learnt|always/i);
    for (const w of [...en, ...af]) expect(w).toContain("Ana");
  });
});
