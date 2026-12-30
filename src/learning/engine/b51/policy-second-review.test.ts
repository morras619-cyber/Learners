/**
 * The faults the second A-B51-4 educational review found (25 December 2026), each reproduced
 * against the engine before it was corrected, with controls. "v4.3-b51" only. Made-up children:
 * these show what the software does, never that children learn.
 */
import { describe, expect, it } from "vitest";
import { decisionWords } from "../parent-words";
import type { Trace } from "../policy";
import { drive } from "../replay";
import type { EarlierState, EngineEvent, EngineRequest } from "../types";
import { failedStrategies, journeyWalk } from "./delivery";
import { B51_NOT_YET_NOTES } from "./review";
import { ENGINE_RULES_V43_B51_JOINED } from "./joined";
import { ENGINE_RULES_V43_B51 } from "./rules";
import { EXPLANATION_A, EXPLANATION_B } from "./strategies";

/** The same safety rules on both lines: the first slice, and the test-only joined line (WP05 05C). */
describe.each([ENGINE_RULES_V43_B51, ENGINE_RULES_V43_B51_JOINED])("$version", (LINE) => {
  const B51 = { ...LINE, entryQuestions: 0 };
  type Ask = Extract<EngineRequest, { type: "ask" }>;
  type Now = {
    req: Ask;
    day: number;
    b: boolean;
    asked: number;
    checks: number;
    later: number;
    /** Anything this made-up child remembers between answers. */
    mem: Record<string, number>;
  };
  /** true: right; a word: wrong, showing that mix-up; null: wrong with no mix-up. */
  type Says = true | "MIX" | "OTHER" | null;

  function run(
    says: (n: Now) => Says,
    opts: Parameters<typeof drive>[4] = {},
    gap: (n: { day: number; checks: number }) => number = () => 1,
    /** What the store says about an earlier idea at each visit, if anything. */
    earlier: (n: { day: number; checks: number }) => EarlierState | undefined = () => undefined,
  ) {
    let day = 0;
    let started = false;
    let asked = 0;
    let checks = 0;
    let later = 0;
    const mem: Record<string, number> = {};
    const lessons: { method: string; day: number }[] = [];
    const respond = (req: EngineRequest): EngineEvent => {
      if (req.type === "visit") {
        if (started) day = Math.max(day + gap({ day, checks }), req.notBefore ?? 0);
        started = true;
        const e = earlier({ day, checks });
        return { type: "visit", day, ...(e && { earlier: e }) };
      }
      if (req.type === "session") {
        if (req.kind === "lesson") lessons.push({ method: req.method, day });
        return { type: "session" };
      }
      if (req.type === "help-again") return { type: "help-again", correct: false };
      asked++;
      const b = lessons.some((l) => l.method === "B");
      const said = says({ req, day, b, asked, checks, later, mem });
      if (req.purpose === "check") checks++;
      if (req.purpose === "later-check") later++;
      return {
        type: "ask",
        answer: {
          correct: said === true,
          notSure: false,
          misconception: said === true ? null : said,
          form: `f${asked % 3}`,
          category: req.kind === "application" || asked % 2 === 0 ? "application" : "procedural",
        },
      };
    };
    const r = drive("MIX", B51, respond, 50_000, opts);
    return { ...r, lessons };
  }
  const request = (t: Trace) => t.decisions.find((d) => d.kind === "parent-suggested");
  const alone = (t: Trace) => t.answers.filter((a) => a.purpose === "check" && !a.helped);
  const words = (r: ReturnType<typeof run>, kind: string) =>
    r.trace.decisions
      .filter((d) => d.kind === kind)
      .map((d) =>
        decisionWords(
          {
            ...d,
            kind: kind.replaceAll("-", "_"),
            mixUpShown: d.check?.mixUpShown ?? null,
          } as unknown as Parameters<typeof decisionWords>[0],
          "Neo",
          r.trace.answers as unknown as Parameters<typeof decisionWords>[2],
        ),
      );

  describe("E1: the explanation that cured the child is the one kept", () => {
    /** A works; the mix-up returns; A again fails; B cures it; then one plain forgotten check. */
    const rudi = () =>
      run((n) => {
        if (n.b) {
          if (n.req.purpose === "later-check" && (n.mem.f ?? 0) < 4) {
            n.mem.f = (n.mem.f ?? 0) + 1;
            return null;
          }
          return true;
        }
        if (n.req.purpose === "later-check") n.mem.back = 1;
        return n.mem.back ? "MIX" : true;
      });
    it("after B worked, a forgotten check is taught again with B, never with A", () => {
      const r = rudi();
      const firstB = r.lessons.findIndex((l) => l.method === "B");
      expect(firstB).toBeGreaterThan(0);
      expect(r.lessons.slice(firstB).map((l) => l.method)).not.toContain("A");
      expect(r.outcome!.worked).toBe("B");
    });
    it("control: A works and is only forgotten once: A again, and A is what worked", () => {
      const r = run((n) => (n.req.purpose === "later-check" && n.later < 4 ? null : true));
      expect(r.lessons.map((l) => l.method)).toEqual(["A", "A"]);
      expect(r.outcome!.worked).toBe("A");
    });
  });

  describe("E2: a request needs this skill checked alone enough first", () => {
    const some = { answers: 5, days: 2 }; // RULES.some (diagnosis/evidence.ts), used for "enough"
    for (const windowUsed of [0, 12, 25])
      for (const [who, says] of [
        ["always wrong", () => "MIX"],
        ["half of everything right", (n: Now) => (n.asked % 2 ? true : "MIX")],
      ] as [string, (n: Now) => Says][])
        it(`${who}, ${windowUsed} days used: checked alone since the last lesson, before any request`, () => {
          const r = run(says, { windowUsed });
          const req = request(r.trace);
          if (who === "always wrong") expect(req).toBeDefined();
          if (!req) return;
          const last = r.lessons.at(-1)!.day;
          const own = alone(r.trace).filter((a) => a.day > last && a.day <= req.day);
          expect(own.length).toBeGreaterThanOrEqual(some.answers);
          expect(new Set(own.map((a) => a.day)).size).toBeGreaterThanOrEqual(some.days);
        });
    it("those checks go well: no request, teaching goes on", () => {
      // Never manages the practice (shown an example or hints), but can do it alone from the start.
      const own = (n: Now) => n.req.purpose === "check" || n.req.purpose === "later-check";
      const r = run((n) => (own(n) ? true : "MIX"), { windowUsed: 25 });
      expect(alone(r.trace).length).toBeGreaterThan(0);
      expect(request(r.trace)).toBeUndefined();
    });
  });

  describe("E3: being away is never the reason for a request", () => {
    const says = (n: Now): Says =>
      n.b ? (n.req.purpose !== "check" || n.checks % 3 !== 0 ? true : null) : "MIX";
    for (const windowUsed of [0, 25])
      it(`two in three right alone, then 50 days away (${windowUsed} days used before): no request on return`, () => {
        let away = false;
        const r = run(says, { windowUsed }, (n) => {
          if (n.checks < 14 || away) return 1;
          away = true;
          return 50;
        });
        const back = r.trace.answers.at(-1)!.day;
        expect(request(r.trace), JSON.stringify(r.trace.reviews?.at(-1))).toBeUndefined();
        expect(r.outcome!.insufficientRecentEvidence).toBe(true);
        expect(back).toBeLessThan(60);
      });
  });

  describe("E4 and E8: what a failed memory check shows", () => {
    const failsWith = (first: Says, rest: Says) =>
      run((n) =>
        n.req.purpose === "later-check" && n.later < 4 ? (n.later === 0 ? first : rest) : true,
      );
    it("one answer with the mix-up: never 'the same mix-up came back'; we don't know yet why", () => {
      const r = failsWith("MIX", null);
      expect(r.trace.decisions.map((d) => d.note).join()).not.toContain("mix-up showed again");
      const said = [...words(r, "retaught"), ...words(r, "forgotten")].join(" ");
      expect(said).not.toContain("same mix-up");
      expect(said).toContain("don't know yet why");
    });
    it("another mix-up in every answer: not called forgetting to the parent", () => {
      const said = words(failsWith("OTHER", "OTHER"), "forgotten").join(" ");
      expect(said).toContain("don't know yet why");
      expect(said).not.toContain("normal");
    });
    it("one such answer at every failed check never makes question 107 choose B", () => {
      const r = run((n) =>
        n.req.purpose === "later-check" ? (n.later % 4 === 0 ? "MIX" : null) : true,
      );
      expect(r.lessons.map((l) => l.method)).not.toContain("B");
    });
    it("control: the mix-up twice is the mix-up back; no mix-up at all is forgetting, as before", () => {
      const two = run((n) =>
        n.req.purpose === "later-check" && n.later < 4 ? (n.later < 2 ? "MIX" : null) : true,
      );
      expect(two.trace.decisions.map((d) => d.note).join()).toContain("the mix-up showed again");
      expect(words(failsWith(null, null), "forgotten").join()).not.toContain("don't know yet why");
    });
  });

  describe("E5: steady at half right is said as it is", () => {
    it("the note and the parent's words never say 'still improving' or that practice continues", () => {
      const r = run((n) => (n.req.purpose !== "check" || n.checks % 2 === 0 ? true : "MIX"));
      const end = r.trace.decisions.filter((d) => d.kind === "not-yet-confirmed").at(-1)!;
      expect(end.note).toBe(B51_NOT_YET_NOTES.steady);
      const said = words(r, "not-yet-confirmed").join(" ");
      expect(said).not.toMatch(/improving|practice continues/);
      expect(said).toContain("half");
    });
  });

  describe("E6: forgetting never switches the explanation by itself (question 348)", () => {
    /** Forgets with no mix-up, then answers the checks alone as `after` says. */
    const forgets = (after: (n: Now) => Says) =>
      run((n) => {
        if (n.b) return true;
        if (n.req.purpose === "later-check" && !n.mem.b) {
          n.mem.l = 1;
          return null;
        }
        return n.mem.l && n.req.purpose === "check" ? after(n) : true;
      });
    it("forgets, relearns, forgets again: never B", () => {
      expect(forgets(() => true).lessons.map((l) => l.method)).not.toContain("B");
    });
    it("after the same explanation again, still nothing right alone at its own review: then B, not a request", () => {
      // No longer forgetting: teaching it again had its own fair try and did not help.
      const r = forgets(() => null);
      const [again, b] = r.lessons.slice(-2);
      expect([again.method, b.method]).toEqual(["A", "B"]);
      const own = alone(r.trace).filter((a) => a.day > again.day && a.day <= b.day);
      expect(own.length).toBeGreaterThanOrEqual(B51.progress.recent);
      expect(request(r.trace)).toBeUndefined();
    });
  });

  describe("E7: used-up days stop counting once the child could do it alone (D6)", () => {
    it("the same child gets the same ending with 0 and with 25 days used before", () => {
      const says = (n: Now): Says => {
        if (n.req.purpose === "later-check") {
          n.mem.l = 1;
          return null;
        }
        return n.mem.l && n.req.purpose === "check" && n.checks % 2 ? null : true;
      };
      const ends = [0, 25].map((windowUsed) => {
        const r = run(says, { windowUsed });
        return !!request(r.trace);
      });
      expect(ends[1]).toBe(ends[0]);
    });
  });

  describe("any made-up child (2 000 random ones): what must always hold", () => {
    it("requests, switches and absences", () => {
      let seed = 1;
      const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
      const bad: string[] = [];
      let requests = 0;
      for (let i = 0; i < 2000; i++) {
        const [start, withA, withB, guided, mix] = [rnd(), rnd(), rnd(), rnd(), rnd()];
        const decay = rnd() * 0.05;
        const goesAway = rnd() < 0.2;
        const opts = [{}, { windowUsed: 25 }, { windowUsed: 12 }, { windowUsed: 21 }][i % 4];
        const r = run(
          (n) => {
            let p = n.b ? withB : n.asked > 1 ? withA : start;
            if (n.req.purpose === "practice") p = Math.max(p, guided);
            return rnd() < p - decay * (n.day % 14) ? true : rnd() < mix ? "MIX" : null;
          },
          opts,
          () => (goesAway && rnd() < 0.05 ? 30 : 1),
        );
        const req = request(r.trace);
        if (req) {
          requests++;
          const last = r.lessons.at(-1)!.day;
          if (last === req.day) bad.push(`${i}: a request on the day of a lesson`);
          const own = r.trace.answers.filter(
            (a) => (a.purpose === "check" || a.purpose === "later-check") && a.day > last,
          );
          if (own.length < B51.progress.recent) bad.push(`${i}: ${own.length} answers alone only`);
          if (req.day - r.trace.answers.at(-1)!.day >= B51.retention.withoutPracticeDays)
            bad.push(`${i}: a request on return, with no new answers`);
        }
        const sw = r.trace.decisions.find((d) => d.kind === "switched-method");
        if (sw && sw.note.includes("explanation B") && r.outcome?.worked === "B")
          if (r.lessons.some((l) => l.method === "A" && l.day > sw.day))
            bad.push(`${i}: back to A after B worked`);
      }
      expect(bad).toEqual([]);
      expect(requests).toBeGreaterThan(200); // not empty: help is still asked for
    });
  });

  /** Both explanations failed for this child, as the history reader would count this journey. */
  function lockedOut(r: ReturnType<typeof run>, opts: Parameters<typeof drive>[4] = {}) {
    const w = journeyWalk("MIX", B51, opts, r.events, null);
    const failed = failedStrategies("child", [
      {
        journeyId: "j",
        skill: "S",
        focus: "MIX",
        episode: 1,
        deliveries: w.lessons.map((l) => ({
          ...l,
          level: "participation" as const,
          sessionId: null,
        })),
        failurePoints: [
          ...w.decisions
            .filter((d) => d.kind === "parent-suggested")
            .map((d) => ({ kind: "request" as const, day: d.day, order: d.order })),
          ...w.reviews
            .filter((v) => v.outcome === "c" && !v.setAside)
            .map((v) => ({ kind: "not-improving-review" as const, day: v.day, order: v.order })),
        ],
        confirmed: w.decisions
          .filter((d) => d.kind === "independent-confirmed")
          .map((d) => ({ day: d.day, order: d.order })),
        learningDays: w.learningDays,
      },
    ]).map((f) => f.strategy);
    return failed.includes(EXPLANATION_A) && failed.includes(EXPLANATION_B);
  }

  describe("N1, N2 (third review): a child who practises seldom still gets help, or teaching", () => {
    const rhythms: [string, number[]][] = [
      ["every day", [1]],
      ["weekdays", [1, 1, 1, 1, 3]],
      ["twice a week", [3, 4]],
      ["every 3 days", [3]],
      ["every 6 days", [6]],
      ["once a week", [7]],
    ];
    for (const [name, gaps] of rhythms)
      for (const windowUsed of [0, 13])
        it(`always wrong, ${name}, ${windowUsed} days used: a request, on enough checked alone`, () => {
          let i = 0;
          const r = run(
            () => "MIX",
            { windowUsed },
            () => gaps[i++ % gaps.length],
          );
          const req = request(r.trace);
          // Six weeks can pass before the first review (v4.3's own limit). Then nothing counts as
          // failed, so teaching is offered again, and that journey, with the days carried on, asks.
          if (!req) {
            expect(r.trace.decisions.at(-1)!.kind).toBe("insufficient-recent-evidence");
            expect(lockedOut(r, { windowUsed })).toBe(false);
            const used = journeyWalk("MIX", B51, { windowUsed }, r.events, null).learningDays;
            const next = run(
              () => "MIX",
              { windowUsed: windowUsed + used },
              () => gaps[i++ % gaps.length],
            );
            expect(request(next.trace)).toBeDefined();
            return;
          }
          const last = r.lessons.at(-1)!.day;
          expect(alone(r.trace).filter((a) => a.day > last).length).toBeGreaterThanOrEqual(6);
        });
    it("the checks after the review go well: that review no longer counts against the explanations", () => {
      const own = (n: Now) => n.req.purpose === "check" || n.req.purpose === "later-check";
      // Never manages with hints; alone, the first checks go well, then nothing goes well.
      const r = run((n) => (own(n) && n.checks < 6 ? (n.checks % 2 ? true : null) : "MIX"), {});
      const set = r.trace.reviews!.filter((v) => v.outcome === "c" && v.setAside);
      expect(set.length).toBeGreaterThan(0);
    });
    it("control: away for months in the middle of those checks: no request on old answers alone", () => {
      const r = run(
        () => "MIX",
        {},
        ({ checks }) => (checks === 2 ? 60 : 1),
      );
      expect(request(r.trace)).toBeUndefined();
      expect(lockedOut(r)).toBe(false);
    });
    it("2 000 random children, every 1 to 7 days: never without teaching AND without a request", () => {
      let seed = 7;
      const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
      const bad: string[] = [];
      let requests = 0;
      for (let i = 0; i < 2000; i++) {
        const [p, h, every] = [rnd() * 0.6, rnd(), 1 + Math.floor(rnd() * 7)];
        const opts = { windowUsed: [0, 13, 25][i % 3] };
        const r = run(
          (n) => (rnd() < (n.req.purpose === "check" ? p : h) ? true : "MIX"),
          opts,
          () => (i % 2 ? every : 1 + Math.floor(rnd() * 7)),
        );
        if (request(r.trace)) requests++;
        else if (lockedOut(r, opts)) bad.push(`${i}: every ${every}, ${opts.windowUsed} used`);
      }
      expect(bad).toEqual([]);
      expect(requests).toBeGreaterThan(200);
    });
  });

  describe("P1 (fourth review): a break never leads to a request on old answers", () => {
    /** The newest answer alone before the request was this many days old. */
    const age = (r: ReturnType<typeof run>) => {
      const req = request(r.trace);
      return req && req.day - Math.max(...alone(r.trace).map((a) => a.day));
    };
    it("two holidays: no request on the day of return (right with help, half right alone)", () => {
      const bad: string[] = [];
      let ended = 0;
      for (const windowUsed of [0, 13, 25])
        for (const first of [3, 4, 6, 8])
          for (let second = first + 2; second <= 24; second += 2)
            for (const of of [3, 4]) {
              let left = [first, second];
              const own = (n: Now) => n.req.purpose === "check";
              const r = run(
                (n) => (own(n) ? (n.checks % of < of - 2 ? true : "MIX") : true),
                { windowUsed },
                ({ checks }) => {
                  if (left.length === 0 || checks < left[0]) return 1;
                  left = left.slice(1);
                  return 21;
                },
              );
              ended++;
              const old = age(r) ?? 0;
              if (old >= 7) bad.push(`${windowUsed} used, away at ${first} and ${second}: ${old}`);
            }
      expect(ended).toBeGreaterThan(100);
      expect(bad).toEqual([]);
    });
    it("2 000 random children who often take breaks: never on an answer 7 or more days old", () => {
      let seed = 23;
      const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
      const bad: string[] = [];
      let requests = 0;
      for (let i = 0; i < 2000; i++) {
        const [p, h, often] = [rnd() * 0.6, rnd(), rnd() * 0.15];
        const r = run(
          (n) => (rnd() < (n.req.purpose === "check" ? p : h) ? true : "MIX"),
          { windowUsed: [0, 13, 25][i % 3] },
          () => (rnd() < often ? 7 + Math.floor(rnd() * 25) : 1 + Math.floor(rnd() * 2)),
        );
        const old = age(r);
        if (old === undefined) continue;
        requests++;
        if (old >= 7) bad.push(`${i}: ${old} days`);
      }
      expect(bad).toEqual([]);
      expect(requests).toBeGreaterThan(200);
    });
  });

  describe("S1 (third review): an earlier idea that shows only while the last checks are asked", () => {
    it("no request while it is open; after it, this skill is checked alone again", () => {
      let openFrom = -1;
      const r = run(
        () => "MIX",
        {},
        () => 1,
        ({ day, checks }) => {
          if (checks > 0 && openFrom < 0) openFrom = day;
          if (openFrom < 0) return undefined;
          return day < openFrom + 10 ? "open" : day < openFrom + 12 ? "reassess" : "reassessed";
        },
      );
      const req = request(r.trace);
      expect(openFrom).toBeGreaterThan(0);
      expect(req).toBeDefined();
      expect(req!.day).toBeGreaterThanOrEqual(openFrom + 12);
      expect(r.trace.decisions.map((d) => d.note)).toContain(B51_NOT_YET_NOTES.earlierFirst);
    });
    it("2 000 random children with an idea that shows part-way: never a request while it is open", () => {
      let seed = 11;
      const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
      const bad: number[] = [];
      let requests = 0;
      for (let i = 0; i < 2000; i++) {
        const [p, from, long] = [rnd() * 0.6, Math.floor(rnd() * 40), 3 + Math.floor(rnd() * 20)];
        const r = run(
          () => (rnd() < p ? true : "MIX"),
          { windowUsed: [0, 13, 25][i % 3] },
          () => 1 + Math.floor(rnd() * 3),
          ({ day }) =>
            day < from
              ? undefined
              : day < from + long
                ? "open"
                : day < from + long + 3
                  ? "reassess"
                  : "reassessed",
        );
        const req = request(r.trace);
        if (!req) continue;
        requests++;
        if (req.day >= from && req.day < from + long) bad.push(i);
      }
      expect(bad).toEqual([]);
      expect(requests).toBeGreaterThan(200);
    });
  });
});
