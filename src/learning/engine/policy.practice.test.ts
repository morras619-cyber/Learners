/**
 * Founder decision D (10 December 2026): children may practise as often as they like.
 *   - Practice sessions advance the teaching (less help sooner).
 *   - Repeated sessions on one day are never evidence from different days.
 *   - Independence and retention are still confirmed only by spaced, unsupported checks.
 *   - Extra practice is never refused or thrown away (its answers are kept, never evidence).
 */
import { describe, expect, it } from "vitest";
import { ENGINE_RULES } from "./rules";
import { drive, replay } from "./replay";
import type { Trace } from "./policy";
import type { EngineEvent, EngineOutcome, EngineRequest } from "./types";

const app = { ...ENGINE_RULES, entryQuestions: 0 };
type Ask = Extract<EngineRequest, { type: "ask" }>;

/**
 * A made-up child. `sittings(d)` is how many times they sit down on calendar day d (0 = away);
 * `early` lets them come before a later check is due. First tries follow `right`.
 */
function child(o: {
  right: (n: number, req: Ask) => boolean;
  sittings: (day: number) => number;
  /** Whether they also sit down before a later check is due (on calendar day d). */
  early?: (day: number) => boolean;
}) {
  let day = 0;
  let used = 0;
  let started = false;
  let n = 0;
  return (req: EngineRequest): EngineEvent => {
    if (req.type === "visit") {
      if (!started) {
        started = true;
        used = 1;
        return { type: "visit", day: 0 };
      }
      for (;;) {
        if (used < o.sittings(day) && (o.early?.(day) || day >= (req.notBefore ?? 0))) {
          used++;
          return { type: "visit", day };
        }
        day++;
        used = 0;
        if (day > 2000) throw new Error("no sitting");
      }
    }
    if (req.type === "session") return { type: "session" };
    if (req.type === "help-again") return { type: "help-again", correct: true };
    const ok = o.right(n++, req);
    return {
      type: "ask",
      answer: {
        correct: ok,
        notSure: false,
        misconception: ok ? null : "MIX",
        form: `f${n % 3}`,
        category: req.kind === "application" ? "application" : "procedural",
      },
    };
  };
}

const run = (c: ReturnType<typeof child>) => drive("MIX", app, c, 50_000);
const evidenceAnswers = (t: Trace) =>
  t.decisions.flatMap((d) => d.evidence.map((i) => ({ d, a: t.answers[i] })));

/** Many made-up children: different answer patterns, 1 to 3 sittings a day, some days away. */
function many() {
  const out: { label: string; outcome: EngineOutcome; trace: Trace; events: EngineEvent[] }[] = [];
  for (let seed = 0; seed < 40; seed++) {
    const per = 1 + (seed % 3);
    const right = (n: number) => ((n * 7 + seed * 13) % 10) / 10 < 0.3 + (seed % 7) / 10;
    const sittings = (d: number) => ((d + seed) % 5 === 0 ? 0 : per);
    // Half of them also come before checks are due, for their first 60 days.
    const r = run(child({ right, sittings, early: (d) => seed % 2 === 0 && d < 60 }));
    out.push({ label: `seed ${seed}`, ...r });
  }
  return out;
}

describe("extra practice (decision D)", () => {
  it("a second session on the same day still moves the child to less help", () => {
    // Wrong after every explanation (so daily practice starts with the most help), then right.
    const right = (_n: number, req: Ask) => req.purpose !== "after-explain";
    const once = run(child({ right, sittings: () => 1 }));
    const twice = run(child({ right, sittings: () => 2 }));
    const firstCheckDay = (t: Trace) => t.answers.find((a) => a.purpose === "check")!.day;
    expect(firstCheckDay(twice.trace)).toBeLessThan(firstCheckDay(once.trace));
  });

  it("never asks more than the daily number of checks alone on one date, however many sittings", () => {
    for (const { label, trace } of many()) {
      const perDay = new Map<number, number>();
      for (const a of trace.answers.filter((a) => a.purpose === "check"))
        perDay.set(a.day, (perDay.get(a.day) ?? 0) + 1);
      for (const [d, k] of perDay) expect(k, `${label} day ${d}`).toBeLessThanOrEqual(2);
    }
  });

  it("confirms independence only from checks alone, spread over at least two days", () => {
    let confirmed = 0;
    for (const { label, trace } of many()) {
      for (const d of trace.decisions.filter((d) => d.kind === "independent-confirmed")) {
        confirmed++;
        const answers = d.evidence.map((i) => trace.answers[i]);
        expect(
          answers.every((a) => a.purpose === "check" && !a.helped),
          label,
        ).toBe(true);
        expect(new Set(answers.map((a) => a.day)).size, label).toBeGreaterThanOrEqual(2);
      }
    }
    expect(confirmed).toBeGreaterThan(5);
  });

  it("never uses an extra-practice or practice answer as evidence for any conclusion", () => {
    let extra = 0;
    for (const { label, trace } of many()) {
      extra += trace.answers.filter((a) => a.purpose === "extra-practice").length;
      for (const { d, a } of evidenceAnswers(trace))
        expect(["extra-practice", "practice"], `${label} ${d.kind}`).not.toContain(a.purpose);
    }
    expect(extra).toBeGreaterThan(0); // extra sittings happened and were kept
  });

  it("does not suggest a parent before 12 practice days, however many sessions a day", () => {
    // Always wrong, three sittings every day.
    const { outcome, trace } = run(child({ right: () => false, sittings: () => 3 }));
    expect(outcome.referred).not.toBeNull();
    const teachingDays = new Set(
      trace.answers
        .filter((a) => a.purpose === "practice" || a.purpose === "check")
        .map((a) => a.day),
    );
    expect(teachingDays.size).toBeGreaterThanOrEqual(app.progress.earliestDay);
  });

  it("does not credit explanation B when extra practice happened alongside it", () => {
    // Wrong in both A rounds, right from the B round on.
    let round = 0;
    const right = (_n: number, req: Ask) => (req.purpose === "after-explain" ? round >= 3 : true);
    const counting = (c: ReturnType<typeof child>) => (req: EngineRequest) => {
      if (req.type === "session" && req.kind === "lesson") round++;
      return c(req);
    };
    const plain = drive("MIX", app, counting(child({ right, sittings: () => 1 })), 50_000);
    expect(plain.outcome.bEffect).toBe("B helped");
    round = 0;
    const withExtra = drive("MIX", app, counting(child({ right, sittings: () => 2 })), 50_000);
    expect(withExtra.outcome.bEffect).toBe("improved, B not shown to be the cause");
    expect(withExtra.trace.decisions.find((d) => d.kind === "b-not-shown")?.note).toMatch(
      /extra practice/,
    );
  });

  it("replays to exactly the same position from the saved sittings", () => {
    for (const { label, events, trace } of many().slice(0, 10)) {
      const back = replay("MIX", app, events);
      expect(back.trace.decisions, label).toEqual(trace.decisions);
      expect(back.trace.answers, label).toEqual(trace.answers);
    }
  });
});
