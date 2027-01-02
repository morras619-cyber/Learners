/**
 * A-B51-3 step 4, the engine part (G6 and F13; "v4.3-b51" only): a journey never gives an
 * explanation its start review excluded (it failed before for this child and target), and with
 * no A round in the journey, B working is "explanation-worked", never "b-helped" (B better than A
 * cannot be claimed with no A to compare). Every other rules version ignores `exclude`, and
 * "v4.3-b51" with nothing excluded walks exactly as v4.3. Made-up children only.
 */
import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { JourneyBox } from "@/app/account/children/[childId]/learning/JourneyBox";
import { journeyForParent, type ParentJourneyInput } from "../parent-words";
import type { Trace } from "../policy";
import { ENGINE_RULES } from "../rules";
import { drive } from "../replay";
import type { EngineEvent, EngineRequest } from "../types";
import { B51_NOT_YET_NOTES } from "./review";
import { ENGINE_RULES_V43_B51 } from "./rules";

const V43 = { ...ENGINE_RULES, entryQuestions: 0 };
const B51 = { ...ENGINE_RULES_V43_B51, entryQuestions: 0 };

/** A made-up child: wrong after explanation A when `wrongA`, otherwise right; daily visits. */
function child(wrongA: boolean) {
  let day = 0;
  let started = false;
  const requests: EngineRequest[] = [];
  const respond = (req: EngineRequest): EngineEvent => {
    requests.push(req);
    if (req.type === "visit") {
      if (started) day = Math.max(day + 1, req.notBefore ?? 0);
      started = true;
      return { type: "visit", day };
    }
    if (req.type === "session") return { type: "session" };
    if (req.type === "help-again") return { type: "help-again", correct: true };
    const lastLesson = requests.flatMap((r) =>
      r.type === "session" && r.kind === "lesson" ? [r.method] : [],
    );
    const ok = !(wrongA && req.purpose === "after-explain" && lastLesson.at(-1) === "A");
    return {
      type: "ask",
      answer: {
        correct: ok,
        notSure: false,
        misconception: ok ? null : "MIX",
        form: `f${req.day % 3}`,
        category: req.kind === "application" ? "application" : "procedural",
      },
    };
  };
  return { respond, requests };
}
const lessons = (rs: EngineRequest[]) =>
  rs.flatMap((r) => (r.type === "session" && r.kind === "lesson" ? [r.method] : []));

describe("A-B51-3: excluded explanations and F13", () => {
  it("A excluded: only B is given, and B working is explanation-worked, never b-helped", () => {
    const c = child(false);
    const { trace, outcome } = drive("MIX", B51, c.respond, 50_000, { exclude: ["A"] });
    expect(lessons(c.requests)).not.toContain("A");
    expect(lessons(c.requests)[0]).toBe("B");
    const kinds = trace.decisions.map((d) => d.kind);
    expect(kinds).not.toContain("b-helped");
    const worked = trace.decisions.find((d) => d.kind === "explanation-worked")!;
    expect(worked.note).toContain("A was not given");
    expect(outcome.worked).toBe("B");
  });

  it("B excluded: A is given and B never comes, even when A does not work", () => {
    const c = child(true);
    drive("MIX", B51, c.respond, 50_000, { exclude: ["B"] });
    expect(lessons(c.requests).length).toBeGreaterThan(0);
    expect(lessons(c.requests)).not.toContain("B");
  });

  it("with A given and wrong, then B right, v4.3-b51 still says b-helped (F13 only without A)", () => {
    const c = child(true);
    const { trace } = drive("MIX", B51, c.respond, 50_000);
    expect(trace.decisions.map((d) => d.kind)).toContain("b-helped");
  });

  it("nothing excluded: v4.3-b51 walks exactly as v4.3", () => {
    for (const wrongA of [false, true]) {
      const a = child(wrongA);
      const b = child(wrongA);
      const x = drive("MIX", V43, a.respond, 50_000);
      const y = drive("MIX", B51, b.respond, 50_000, { exclude: [] });
      expect(y.events).toEqual(x.events);
      expect(y.trace.decisions).toEqual(x.trace.decisions);
      expect(y.outcome).toEqual(x.outcome);
    }
  });

  it("v4.3 ignores exclude (only v4.3-b51 reads it)", () => {
    const a = child(true);
    const b = child(true);
    const x = drive("MIX", V43, a.respond, 50_000);
    const y = drive("MIX", V43, b.respond, 50_000, { exclude: ["A", "B"] });
    expect(y.events).toEqual(x.events);
    expect(y.trace.decisions).toEqual(x.trace.decisions);
  });
});

// ─── A-B51-3 step 6: checkpoint reviews (D2, D6; spec 0.9.2), "v4.3-b51" only ───

type Ask = Extract<EngineRequest, { type: "ask" }>;
/** A made-up child who comes every day; `right` decides each answer; the kinds of question
 * alternate, as real items vary, unless `oneKind` (then every answer is "procedural": too few
 * kinds for RULES.some). */
function kid(right: (req: Ask, n: number) => boolean, oneKind = false) {
  let day = 0;
  let started = false;
  let n = 0;
  return (req: EngineRequest): EngineEvent => {
    if (req.type === "visit") {
      if (started) day = Math.max(day + 1, req.notBefore ?? 0);
      started = true;
      return { type: "visit", day };
    }
    if (req.type === "session") return { type: "session" };
    if (req.type === "help-again") return { type: "help-again", correct: false };
    const ok = right(req, n++);
    return {
      type: "ask",
      answer: {
        correct: ok,
        notSure: false,
        misconception: ok ? null : "MIX",
        form: `f${req.day % 3}`,
        category:
          !oneKind && (req.kind === "application" || n % 2 === 0) ? "application" : "procedural",
      },
    };
  };
}
const kinds = (t: { decisions: { kind: string }[] }) => t.decisions.map((d) => d.kind);
/** Records the lessons the engine asked for while `respond` answers it. */
function recording(respond: (req: EngineRequest) => EngineEvent) {
  const lessons: string[] = [];
  return {
    lessons,
    respond: (req: EngineRequest) => {
      if (req.type === "session" && req.kind === "lesson") lessons.push(req.method);
      return respond(req);
    },
  };
}

describe("checkpoint reviews (D2): where v4.3-b51 must equal v4.3", () => {
  it("nothing left, not improving, enough evidence: (c) at day 12, and the request after checks alone", () => {
    const x = drive(
      "MIX",
      V43,
      kid(() => false),
    );
    const y = drive(
      "MIX",
      B51,
      kid(() => false),
    );
    expect(kinds(x.trace)).toContain("parent-suggested");
    // The same journey as v4.3 up to v4.3's request. Then (second review, 25 December 2026) this
    // child, who was never asked anything without help, is asked that first; then the request.
    const upTo = x.events.length - 1;
    expect(y.events.slice(0, upTo)).toEqual(x.events.slice(0, upTo));
    expect(x.trace.answers.filter((a) => a.purpose === "check")).toEqual([]);
    expect(y.trace.answers.filter((a) => a.purpose === "check")).toHaveLength(B51.progress.recent);
    const asked = (t: Trace) => t.decisions.find((d) => d.kind === "parent-suggested")!;
    expect(asked(y.trace).note).toBe(asked(x.trace).note);
    expect(asked(y.trace).day).toBeGreaterThan(asked(x.trace).day);
    expect(y.trace.reviews?.map((r) => [r.point, r.outcome, r.sufficient])).toEqual([
      ["day-12", "c", true],
    ]);
    // v4.3 records no review at all.
    expect(x.trace.reviews).toBeUndefined();
  });

  it("partial improvement at the window end: no request on either (v4.3's own measures)", () => {
    // Alternating right and wrong checks: at the low share, never flat.
    const right = (req: Ask, n: number) => req.purpose !== "check" || n % 2 === 0;
    const x = drive("MIX", V43, kid(right));
    const y = drive("MIX", B51, kid(right));
    expect(kinds(x.trace)).not.toContain("parent-suggested");
    expect(kinds(y.trace)).not.toContain("parent-suggested");
    expect(kinds(y.trace)).toEqual(kinds(x.trace));
  });
});

/** The parent's box for a finished journey with this trace, rendered as the page renders it. */
function parentBox(trace: Trace, rulesVersion: string) {
  const start = new Date("2027-03-01T00:00:00Z");
  const j: ParentJourneyInput = {
    mixUp: "MIX",
    episode: 1,
    phase: "finished",
    startedOn: start,
    nextDueOn: null,
    finished: true,
    decisions: trace.decisions.map((d) => ({
      kind: d.kind.replace(/-/g, "_") as ParentJourneyInput["decisions"][number]["kind"],
      decidedOn: new Date(start.getTime() + d.day * 86_400_000),
      evidence: d.evidence,
      note: d.note,
      laterCheck: null,
      mixUpShown: null,
      practiceSessions: null,
      day: d.day,
    })),
    answers: trace.answers,
    observations: [],
    rulesVersion,
  };
  const view = journeyForParent(j, "Neo", "2027-06-01");
  const html = renderToStaticMarkup(
    createElement(JourneyBox, { mixUpText: "x", doTogether: "y", episode: 1, view }),
  );
  return { view, html };
}

describe("day 12 in each teaching window (review F5)", () => {
  it("(b) at the first day 12, verified, forgets, flat again: the re-teach window has its own day-12 review (fails without the reset)", () => {
    // The independent re-review's made-up child (T-F5): wrong and one kind of question until
    // day 18 (so the first day-12 review is (b) and teaching goes on); right from day 19 with
    // two visits a day (verified inside the window); every later check and every answer after
    // the first later check wrong. Without the per-window reset, the re-teach window had no
    // day-12 review and the request came only at its end (parent-suggested on day 50).
    const goodFrom = 19;
    const oneKindUntil = 18;
    const perDay = 2;
    let laterChecks = 0;
    let n = 0;
    let day = -1;
    let visitsToday = 0;
    const respond = (req: EngineRequest): EngineEvent => {
      if (req.type === "visit") {
        const want = Math.max(day + 1, req.notBefore ?? 0);
        if (
          day >= goodFrom &&
          laterChecks === 0 &&
          visitsToday < perDay &&
          (req.notBefore ?? 0) <= day
        ) {
          visitsToday++;
          return { type: "visit", day };
        }
        day = want;
        visitsToday = 1;
        return { type: "visit", day };
      }
      if (req.type === "session") return { type: "session" };
      if (req.type === "help-again") return { type: "help-again", correct: false };
      if (req.purpose === "later-check") laterChecks++;
      const ok = laterChecks === 0 && req.purpose !== "later-check" && req.day >= goodFrom;
      const category =
        req.day <= oneKindUntil
          ? "procedural"
          : req.kind === "application" || n++ % 2
            ? "application"
            : "procedural";
      return {
        type: "ask",
        answer: {
          correct: ok,
          notSure: false,
          misconception: ok ? null : "MIX",
          form: `f${n % 3}`,
          category,
        },
      };
    };
    const y = drive("MIX", { ...B51, entryQuestions: 0 }, respond, 50_000);
    expect(y.trace.decisions.map((d) => [d.kind, d.day])).toEqual([
      ["independent-confirmed", 21],
      ["forgotten", 28],
      ["retaught", 29],
      ["parent-suggested", 41],
    ]);
    const reviews = y.trace.reviews ?? [];
    expect(reviews.map((r) => [r.point, r.day, r.outcome])).toEqual([
      ["day-12", 18, "b"],
      ["day-12", 41, "c"],
    ]);
    const day12 = reviews.filter((r) => r.point === "day-12");
    expect(day12.length).toBe(2);
    const retaughtOn = y.trace.decisions.find((d) => d.kind === "retaught")!.day;
    expect(day12[1].day).toBeGreaterThan(retaughtOn);
    expect(day12[1].day - retaughtOn).toBeLessThan(ENGINE_RULES.window);
    expect(day12[1].outcome).toBe("c");
    expect(y.trace.decisions.at(-1)).toMatchObject({
      kind: "parent-suggested",
      day: day12[1].day,
    });
  });

  // Note: this one passes without the reset too (no (a)/(b) review in its first window).
  it("verified, forgets, flat again by day 12 of the re-teach window: that window has its own day-12 review", () => {
    let laterChecks = 0;
    let n = 0;
    let day = -1;
    const respond = (req: EngineRequest): EngineEvent => {
      if (req.type === "visit") {
        day = Math.max(day + 1, req.notBefore ?? 0);
        return { type: "visit", day };
      }
      if (req.type === "session") return { type: "session" };
      if (req.type === "help-again") return { type: "help-again", correct: false };
      // Practice with help goes well; the checks alone go well from day 13 until the first
      // memory check, which is forgotten; after that the checks alone are all wrong (flat).
      if (req.purpose === "later-check") laterChecks++;
      const ok =
        req.purpose === "practice" ||
        (req.purpose === "check" && laterChecks === 0 && req.day >= 13);
      return {
        type: "ask",
        answer: {
          correct: ok,
          notSure: false,
          misconception: ok ? null : "MIX",
          form: `f${n % 3}`,
          // One kind of question until day 12, then both (as real items vary).
          category:
            req.day <= 12
              ? "procedural"
              : req.kind === "application" || n++ % 2
                ? "application"
                : "procedural",
        },
      };
    };
    const y = drive("MIX", B51, respond, 50_000);
    const ks = y.trace.decisions.map((d) => d.kind);
    expect(ks.slice(0, 3)).toEqual(["independent-confirmed", "forgotten", "retaught"]);
    const retaughtOn = y.trace.decisions.find((d) => d.kind === "retaught")!.day;
    const day12 = (y.trace.reviews ?? []).filter((r) => r.point === "day-12");
    expect(day12.length).toBe(1);
    // In the re-teach window, at its own day 12, not at that window's end.
    expect(day12[0].day).toBeGreaterThan(retaughtOn);
    expect(day12[0].day - retaughtOn).toBeLessThan(ENGINE_RULES.window);
    expect(day12[0]).toMatchObject({ outcome: "c", remaining: [] });
    expect(ks.at(-1)).toBe("parent-suggested");
  });
});

const DAY12_KIND_UNTIL = 18;
const PINNED_F7: unknown[] = [
  ["day-12", "b", false],
  ["window-end", "c", true],
];
describe("pinned as it stands, for review (review F7: record only, not a judgement)", () => {
  it("one kind at day 12, two by the window end: (b), then (c), and checks alone before the request", () => {
    let n = 0;
    let day = -1;
    const respond = (req: EngineRequest): EngineEvent => {
      if (req.type === "visit") {
        day = Math.max(day + 1, req.notBefore ?? 0);
        return { type: "visit", day };
      }
      if (req.type === "session") return { type: "session" };
      if (req.type === "help-again") return { type: "help-again", correct: false };
      return {
        type: "ask",
        answer: {
          correct: false,
          notSure: false,
          misconception: "MIX",
          form: `f${n % 3}`,
          category:
            req.day <= DAY12_KIND_UNTIL ? "procedural" : n++ % 2 ? "application" : "procedural",
        },
      };
    };
    const y = drive("MIX", B51, respond, 50_000);
    // F7 as corrected after the second review (25 December 2026): the review still rests on
    // answers with help, but the request does not: this skill is asked alone first. Whether
    // helped answers may settle "enough evidence" at a review stays a teacher-review question.
    const request = y.trace.decisions.find((d) => d.kind === "parent-suggested")!;
    const own = y.trace.answers.filter((a) => a.purpose === "check" && a.day <= request.day);
    expect(own).toHaveLength(B51.progress.recent);
    expect(y.trace.reviews?.map((r) => [r.point, r.outcome, r.sufficient])).toEqual(PINNED_F7);
  });
});

describe("parent words for a review's 'not yet confirmed' (review F3)", () => {
  it("the 'explanation still to give' and 'after revision' notes: their own words, never 'improving' (N-F3b)", () => {
    const y = drive(
      "MIX",
      B51,
      kid(() => false, true),
    );
    const last = y.trace.decisions.at(-1)!;
    const withNote = (note: string): Trace => ({ ...y.trace, decisions: [{ ...last, note }] });
    const left = parentBox(withNote(B51_NOT_YET_NOTES.lessonLeft), "v4.3-b51");
    expect(left.html).not.toMatch(/improv/i);
    expect(left.view.status).toBe(
      "We don't know yet whether Neo can do this without help. Another explanation is still to be tried.",
    );
    expect(left.view.timeline.at(-1)?.text).toBe(left.view.status);
    expect(left.view.next).toBe("Another explanation when this comes up again.");
    const revised = parentBox(withNote(B51_NOT_YET_NOTES.afterRevision), "v4.3-b51");
    expect(revised.html).not.toMatch(/improv/i);
    expect(revised.view.status).toBe(
      "Neo did not yet show this without help at the later check. We don't know yet why.",
    );
    expect(revised.view.timeline.at(-1)?.text).toMatch(
      /^After going over it again, Neo did not yet show this without help at the later check\./,
    );
    expect(revised.view.next).toBe("More questions on this later, to find out.");
  });

  it("a rendered outcome-(b) journey never says 'improving'; v4.3's own wording is unchanged", () => {
    const y = drive(
      "MIX",
      B51,
      kid(() => false, true),
    );
    expect(y.trace.decisions.at(-1)).toMatchObject({ kind: "not-yet-confirmed" });
    expect(y.trace.reviews?.at(-1)?.outcome).toBe("b");
    const b = parentBox(y.trace, "v4.3-b51");
    expect(b.html).not.toMatch(/improv/i);
    expect(b.view.status).toMatch(/We don't know yet/);
    expect(b.view.timeline.at(-1)?.text).toMatch(/not enough evidence to decide/);

    // Control: v4.3's own "still improving" decision keeps its words exactly.
    const v43: Trace = {
      ...y.trace,
      decisions: [{ ...y.trace.decisions.at(-1)!, note: "still improving; not yet confirmed" }],
    };
    const c = parentBox(v43, "v4.3");
    expect(c.view.status).toBe(
      "Neo is improving, but we don't know yet whether Neo can do this without help.",
    );
    expect(c.view.timeline.at(-1)?.text).toBe(
      "Neo is still improving. We don't know yet whether Neo can do this without help, so practice continues.",
    );
    expect(c.view.next).toBe("More practice will help; we'll start again from what helped.");
  });
});

describe("checkpoint reviews (D2): where v4.3-b51 differs, and why", () => {
  it("too little evidence (one kind of question): (b) at day 12 and the window end, no request", () => {
    const x = drive(
      "MIX",
      V43,
      kid(() => false, true),
    );
    const y = drive(
      "MIX",
      B51,
      kid(() => false, true),
    );
    expect(kinds(x.trace)).toContain("parent-suggested");
    expect(kinds(y.trace)).not.toContain("parent-suggested");
    expect(y.outcome.referred).toBeNull();
    expect(y.trace.reviews?.map((r) => [r.point, r.outcome])).toEqual([
      ["day-12", "b"],
      ["window-end", "b"],
    ]);
    const last = y.trace.decisions.at(-1)!;
    expect(last.kind).toBe("not-yet-confirmed");
    expect(last.note).toMatch(/not enough evidence/);
  });

  it("an explanation left (A worked at first, B never given): (a) gives B, never a request at day 12", () => {
    // Right after lesson A, wrong at every check alone.
    const right = (req: Ask) => req.purpose === "after-explain";
    const rx = recording(kid(right));
    const ry = recording(kid(right));
    const x = drive("MIX", V43, rx.respond);
    const y = drive("MIX", B51, ry.respond);
    expect(rx.lessons).toEqual(["A"]);
    expect(x.trace.decisions.find((d) => d.kind === "parent-suggested")).toBeDefined();
    const r12 = y.trace.reviews?.find((r) => r.point === "day-12");
    expect(r12).toMatchObject({ outcome: "a", chosen: "B", remaining: ["B"], improving: false });
    expect(ry.lessons).toEqual(["A", "B"]);
    // The request, if any, comes only at a later review that found nothing left.
    const request = y.trace.decisions.find((d) => d.kind === "parent-suggested");
    if (request) {
      const c = y.trace.reviews!.find((r) => r.outcome === "c")!;
      expect(c.remaining).toEqual([]);
      expect(c.day).toBe(request.day);
    }
  });

  it("A excluded at the start: only B; with nothing left and enough evidence, (c)", () => {
    const r = recording(kid(() => false));
    const y = drive("MIX", B51, r.respond, 50_000, { exclude: ["A"] });
    expect(r.lessons).toEqual(["B"]);
    // Every answer wrong, even with hints, in two kinds over many days: not thin evidence.
    expect(y.trace.reviews?.[0], JSON.stringify(y.trace.reviews)).toMatchObject({
      point: "day-12",
      outcome: "c",
      sufficient: true,
      remaining: [],
    });
    expect(kinds(y.trace)).toContain("parent-suggested");
  });

  it("D6: the window counts on from the chain; the six-week cap is unchanged", () => {
    const short = drive(
      "MIX",
      B51,
      kid(() => false, true),
      50_000,
      { windowUsed: 1_000 },
    );
    const full = drive(
      "MIX",
      B51,
      kid(() => false, true),
      50_000,
      { windowUsed: 0 },
    );
    const days = (e: EngineEvent[]) =>
      new Set(e.flatMap((x) => (x.type === "visit" ? [x.day] : []))).size;
    expect(days(short.events)).toBeLessThan(days(full.events));
    // Window used up: no day-12 review is reached; the window end reviews at once.
    expect(short.trace.reviews?.map((r) => r.point)).toEqual(["window-end"]);
    // v4.3 ignores it.
    const a = drive(
      "MIX",
      V43,
      kid(() => false),
      50_000,
      { windowUsed: 1_000 },
    );
    const b = drive(
      "MIX",
      V43,
      kid(() => false),
    );
    expect(a.events).toEqual(b.events);
  });

  it("question 107: the request never asks a parent to revise or teach (F6)", () => {
    // Right everywhere except every memory check: verified, forgotten, revised, forgotten again.
    const right = (req: Ask) => req.purpose !== "later-check";
    const x = drive("MIX", V43, kid(right));
    const y = drive("MIX", B51, kid(right));
    const xr = x.trace.decisions.find((d) => d.kind === "parent-suggested");
    expect(xr?.note).toMatch(/with a parent/);
    // The mix-up came back, so the explanation not yet given comes first (A-B51-4 correction);
    // the last review decides about a request.
    expect(y.trace.reviews?.find((r) => r.point === "q107")).toMatchObject({ chosen: "B" });
    const q = y.trace.reviews?.findLast((r) => r.point === "q107");
    expect(q).toBeDefined();
    const yr = y.trace.decisions.find((d) => d.kind === "parent-suggested");
    if (q!.outcome === "c") expect(yr?.note).toMatch(/review q107/);
    else expect(yr).toBeUndefined();
    for (const d of y.trace.decisions) expect(d.note).not.toMatch(/parent/);
  });
});
