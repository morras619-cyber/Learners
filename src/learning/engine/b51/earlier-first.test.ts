/**
 * No request for a grown-up before an earlier gap is taught, checked alone, and the ORIGINAL
 * skill checked alone again (FD-0067 3a; founder, 25 December 2026). The engine's part: what it
 * does with the state the store writes on each visit (b51/earlier-first.ts). "v4.3-b51" only.
 */
import { describe, expect, it } from "vitest";
import { RULES } from "@/diagnosis/evidence";
import { drive } from "../replay";
import { ENGINE_RULES } from "../rules";
import { visitToday } from "../sitting-rules";
import type { EarlierState, EngineEvent, EngineRequest } from "../types";
import { B51_NOT_YET_NOTES } from "./review";
import { ENGINE_RULES_V43_B51_JOINED } from "./joined";
import { ENGINE_RULES_V43_B51 } from "./rules";
import { ENGINE_RULES_V43_B51_SOONER } from "./sooner";

/** The same safety rules on every line: the first slice, the joined line (WP05 05C), and the line
 * with earlier help, which no child can meet (#168). */
describe.each([ENGINE_RULES_V43_B51, ENGINE_RULES_V43_B51_JOINED, ENGINE_RULES_V43_B51_SOONER])(
  "$version",
  (LINE) => {
    const B51 = { ...LINE, entryQuestions: 0 };
    type Ask = Extract<EngineRequest, { type: "ask" }>;

    /**
     * Comes every day; `right` decides each answer; `earlier` is what the store writes that day
     * (`done`: this skill was checked alone enough since the earlier idea was).
     */
    function run(
      right: (req: Ask, day: number) => boolean,
      earlier: (day: number, done: boolean) => EarlierState | undefined,
      rules: typeof B51 = B51,
    ) {
      let day = 0;
      let started = false;
      let asked = 0;
      /** Days with checks alone since the store last said "reassess" (as it counts them). */
      let since: number[] = [];
      const respond = (req: EngineRequest): EngineEvent => {
        if (req.type === "visit") {
          if (started) day = Math.max(day + 1, req.notBefore ?? 0);
          started = true;
          const enough =
            since.length >= RULES.some.answers && new Set(since).size >= RULES.some.days;
          const state = earlier(day, enough);
          if (state !== "reassess") since = [];
          return { type: "visit", day, ...(state && { earlier: state }) };
        }
        if (req.type === "session") return { type: "session" };
        if (req.type === "help-again") return { type: "help-again", correct: false };
        asked++;
        if (req.purpose === "check") since.push(day);
        const ok = right(req, day);
        return {
          type: "ask",
          answer: {
            correct: ok,
            notSure: false,
            misconception: ok ? null : "MIX",
            form: `f${asked % 3}`,
            category: req.kind === "application" || asked % 2 === 0 ? "application" : "procedural",
          },
        };
      };
      const { trace, events } = drive("MIX", rules, respond, 50_000, {});
      return {
        trace,
        events,
        request: trace.decisions.find((d) => d.kind === "parent-suggested"),
        last: trace.decisions.at(-1),
        alone: trace.answers.filter((a) => a.purpose === "check" && !a.helped),
      };
    }
    const never = () => false;
    const afterIdea = (_: number, done: boolean) => (done ? "reassessed" : "reassess");

    describe("an earlier gap comes before a request for a grown-up", () => {
      it("open: no request; the journey waits, and goes on when the earlier idea is done", () => {
        // Open for 60 days (longer than six weeks): the wait uses no teaching time.
        const r = run(never, (d, done) => (d < 60 ? "open" : afterIdea(d, done)));
        const wait = r.trace.decisions.findIndex((d) => d.note === B51_NOT_YET_NOTES.earlierFirst);
        expect(wait).toBeGreaterThanOrEqual(0);
        expect(r.trace.decisions[wait].kind).toBe("not-yet-confirmed");
        // Said once, not at every visit.
        expect(
          r.trace.decisions.filter((d) => d.note === B51_NOT_YET_NOTES.earlierFirst),
        ).toHaveLength(1);
        expect(r.request!.day).toBeGreaterThanOrEqual(60);
        // Nothing is asked or taught while it waits; then this skill alone, before the request.
        const from = r.trace.decisions[wait].day;
        expect(r.trace.answers.filter((a) => a.day > from && a.day < 60)).toEqual([]);
        expect(r.alone.filter((a) => a.day >= 60).length).toBeGreaterThanOrEqual(
          RULES.some.answers,
        );
      });

      it("while it waits, the app offers no sitting; once addressed, it does", () => {
        const { events } = run(never, (d, done) => (d < 60 ? "open" : afterIdea(d, done)));
        const last = events.findIndex((e) => e.type === "visit" && e.day === 59);
        const before = events.slice(0, last);
        const today = (state: EarlierState) =>
          visitToday("MIX", B51, before, {}, 61, { earlier: state });
        expect(today("open")).toEqual({ ok: false, on: 62, why: "earlier-first" });
        expect(today("reassess")).toMatchObject({ ok: true, visits: 1 });
      });

      it("taught and checked, the original not checked again: checks alone first, then the request", () => {
        const r = run(never, afterIdea);
        expect(r.request).toBeDefined();
        const before = r.alone.filter((a) => a.day <= r.request!.day);
        expect(before.length).toBeGreaterThanOrEqual(RULES.some.answers);
        expect(new Set(before.map((a) => a.day)).size).toBeGreaterThanOrEqual(RULES.some.days);
      });

      it("the original goes well in those checks alone: no request on that evidence", () => {
        // The later memory checks are the child's own work too.
        const r = run((q) => q.purpose === "check" || q.purpose === "later-check", afterIdea);
        expect(r.request).toBeUndefined();
      });

      it("open, then taught and checked during the journey: the request waits for the checks alone", () => {
        const r = run(never, (d, done) => (d < 10 ? "open" : afterIdea(d, done)));
        expect(r.trace.decisions.map((d) => d.note)).not.toContain(B51_NOT_YET_NOTES.earlierFirst);
        expect(r.request).toBeDefined();
        expect(r.alone.filter((a) => a.day >= 10).length).toBeGreaterThanOrEqual(
          RULES.some.answers,
        );
      });

      it("the original already checked alone since: the request is not delayed", () => {
        const plain = run(never, () => undefined);
        const done = run(never, () => "reassessed");
        expect(plain.request).toBeDefined();
        expect(done.request?.day).toBe(plain.request!.day);
      });

      it("no approved teaching for the earlier idea: the request may go, and the limit is recorded", () => {
        const r = run(never, () => "unavailable");
        expect(r.request).toBeDefined();
        expect(r.trace.reviews!.at(-1)!.reasons.join()).toMatch(/earlier idea.*no approved/i);
      });

      it("a child who improves is never held up by an open gap", () => {
        const r = run(
          () => true,
          () => "open",
        );
        expect(r.trace.decisions.map((d) => d.kind)).toContain("independent-confirmed");
        expect(r.request).toBeUndefined();
      });

      it("v4.3 is unchanged: it never reads the state", () => {
        const v43 = { ...ENGINE_RULES, entryQuestions: 0 } as unknown as typeof B51;
        expect(run(never, () => "open", v43).trace).toEqual(run(never, () => undefined, v43).trace);
      });
    });
  },
);
