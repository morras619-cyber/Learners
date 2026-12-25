/**
 * Question 300 (founder, 23 December 2026): "the Brain must reconsider its original diagnostic
 * interpretation when the evidence changes" and never "refer a child based solely on an
 * unsupported historical diagnosis"; "the absence of a misconception must not automatically be
 * read as resolution". Found on 25 December 2026: a made-up child stopped showing one mix-up on
 * day 4, showed another one for two weeks, and the request still named the first one.
 * "v4.3-b51" only. Made-up children: this shows what the software does, never that children learn.
 */
import { describe, expect, it } from "vitest";
import { ENGINE_RULES } from "../rules";
import { drive } from "../replay";
import type { EngineEvent, EngineRequest } from "../types";
import { mixUpAtRequest, reconsidered, requestNoteOf } from "./review";
import { ENGINE_RULES_V43_B51 } from "./rules";

type Says = true | string | null;
function run(
  says: (n: { b: boolean; helped: boolean; asked: number }) => Says,
  rules: typeof ENGINE_RULES = ENGINE_RULES_V43_B51,
) {
  let day = -1;
  let asked = 0;
  let b = false;
  const respond = (req: EngineRequest): EngineEvent => {
    if (req.type === "visit") {
      day = Math.max(day + 1, req.notBefore ?? 0);
      return { type: "visit", day };
    }
    if (req.type === "session") {
      if (req.kind === "lesson" && req.method === "B") b = true;
      return { type: "session" };
    }
    if (req.type === "help-again") return { type: "help-again", correct: false };
    asked++;
    const said = says({ b, helped: req.activity === "guided", asked });
    return {
      type: "ask",
      answer: {
        correct: said === true,
        notSure: false,
        misconception: said === true ? null : said,
        form: `f${asked % 3}`,
        category: asked % 2 ? "procedural" : "application",
      },
    };
  };
  const r = drive("MIX", { ...rules, entryQuestions: 0 }, respond);
  const note = r.trace.decisions.find((d) => d.kind === "parent-suggested")?.note ?? null;
  return { ...r, note };
}

describe("a request never rests on a mix-up the child stopped showing", () => {
  it("another mix-up since the last explanation: the request says which one shows now", () => {
    const r = run(({ b }) => (b ? "OTHER" : "MIX"));
    expect(r.outcome!.referred).not.toBeNull();
    expect(mixUpAtRequest(r.note!)).toEqual({ first: "MIX", now: "OTHER" });
  });

  it("no mix-up since the last explanation: the request says the reason is not known", () => {
    const r = run(({ b }) => (b ? null : "MIX"));
    expect(r.outcome!.referred).not.toBeNull();
    expect(mixUpAtRequest(r.note!)).toEqual({ first: "MIX", now: null });
  });

  it("control: the mix-up still shows in the latest answers (even once): not reconsidered", () => {
    expect(mixUpAtRequest(run(() => "MIX").note!)).toBeNull();
    const now = (...codes: string[]) =>
      reconsidered(
        "MIX",
        codes.map((misconception) => ({ misconception })),
        2,
        6,
      );
    expect(now("OTHER", "OTHER", "OTHER", "OTHER", "OTHER", "OTHER", "OTHER", "MIX")).toBeNull();
    expect(now("OTHER", "MIX", "OTHER", "OTHER", "OTHER", "OTHER", "OTHER")).toBeNull();
  });

  it("one early sighting after the last explanation does not keep an outdated mix-up", () => {
    let once = false;
    const r = run(({ b }) => {
      if (b && !once) {
        once = true;
        return "MIX";
      }
      return b ? "OTHER" : "MIX";
    });
    expect(mixUpAtRequest(r.note!)).toEqual({ first: "MIX", now: "OTHER" });
  });

  it("control: one answer with another mix-up does not name it (it is not clear)", () => {
    let once = false;
    const r = run(({ b }) => {
      if (b && !once) {
        once = true;
        return "OTHER";
      }
      return b ? null : "MIX";
    });
    expect(mixUpAtRequest(r.note!)).toEqual({ first: "MIX", now: null });
  });

  it("a request stored with the earlier wording is still read", () => {
    const before = "x; since the last explanation the answers ";
    expect(mixUpAtRequest(`${before}show OTHER, not MIX`)).toEqual({ first: "MIX", now: "OTHER" });
    expect(mixUpAtRequest(`${before}do not show MIX: the reason is not known yet`)).toEqual({
      first: "MIX",
      now: null,
    });
  });

  it("two other mix-ups shown as often: neither is named; too few answers: nothing is said", () => {
    const as = (...codes: (string | null)[]) => codes.map((misconception) => ({ misconception }));
    const of = (xs: ReturnType<typeof as>) => reconsidered("MIX", xs, 2, 6);
    expect(of(as("A", "A", "C", "C", null, null))).toEqual({ first: "MIX", now: null });
    expect(of(as("A", "A", "A", "C", "C", null))).toEqual({ first: "MIX", now: "A" });
    expect(of(as("A", "A", "A", "A", "A"))).toBeNull();
    // Clear since the last explanation, but no longer in the latest six: not named either.
    expect(of(as("A", "A", "A", null, null, null, null, null, null))).toEqual({
      first: "MIX",
      now: null,
    });
    // Clear over the whole time since, and still showing: named, though only once in the last six.
    expect(of(as("A", "A", null, null, null, null, null, "A"))).toEqual({ first: "MIX", now: "A" });
    expect(reconsidered(null, as("A", "A", "A", "A", "A", "A"), 2, 6)).toBeNull();
  });

  it("only the words change: the same day, the same evidence; v4.3 itself is unchanged", () => {
    const now = run(({ b }) => (b ? "OTHER" : "MIX"));
    const shown = run(() => "MIX");
    const day = (r: typeof now) => r.trace.decisions.find((d) => d.kind === "parent-suggested")!;
    expect(day(now).day).toBe(day(shown).day);
    expect(day(now).evidence).toEqual(day(shown).evidence);
    expect(now.note!.startsWith(shown.note!)).toBe(true);
    const old = run(({ b }) => (b ? "OTHER" : "MIX"), ENGINE_RULES);
    expect(old.note).not.toBeNull();
    expect(mixUpAtRequest(old.note!)).toBeNull();
  });

  it("the note reads back exactly, and any other note reads as nothing", () => {
    for (const now of ["ADDS_TOPS_AND_BOTTOMS", null])
      expect(
        mixUpAtRequest(requestNoteOf("no progress", { first: "NO_COMMON_DENOMINATOR", now })),
      ).toEqual({ first: "NO_COMMON_DENOMINATOR", now });
    expect(mixUpAtRequest("no progress in the checks alone after many sessions")).toBeNull();
  });
});
