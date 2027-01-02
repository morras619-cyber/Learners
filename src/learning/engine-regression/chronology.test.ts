/**
 * OQ333 (FD-0082): control cases for the order of decisions and answers (chronology.ts) and for
 * the corrected claim check that uses it (corrected-checks.ts `claimProblems`). Every record here
 * is made by the REAL v4.3 policy (replay.ts `drive`, the pack's own rules), then stored the way
 * the app stores it (ask events naming their answer records), so the moments come from a real
 * replay, never from made-up values. Simulated records only: these test the checker's logic and
 * the engine's rules, never that a child learns.
 *
 * Part 2 (open question 334): a constructed control showing that v4.3 confirms "can do it alone"
 * while a same-day check answer given before the decision, outside the verify block
 * (`checks.slice(blockStart, blockStart + size)`, policy.ts), shows the journey's mix-up. A v4.3
 * known defect, recorded, never fixed in v4.3 (open-questions.md 334; not in V43_KNOWN_DEFECTS: no
 * seed triggers it).
 */
import { describe, expect, it } from "vitest";
import { packByKey } from "@/learning/packs";
import { drive } from "@/learning/engine/replay";
import type { StoredEvent } from "@/learning/engine/store";
import type { EngineEvent, EngineRequest } from "@/learning/engine/types";
import {
  compareAnswers,
  decisionMoments,
  orderOf,
  type ChronologyRow,
  type DecisionMoment,
  type OrderedAnswer,
} from "./chronology";
import {
  claimProblems,
  parentClaimProblems,
  wholeSkillProblems,
  type ClaimAnswer,
  type ClaimJourney,
} from "./corrected-checks";

const T = "FR6-ADDSUB";
const NCD = "NO_COMMON_DENOMINATOR";
const ATB = "ADDS_TOPS_AND_BOTTOMS";
const pack = packByKey("grade6-fractions")!;
const DAY = 86_400_000;
const HOUR = 3_600_000;
const START = Date.UTC(2027, 2, 1, 7);
/** A journey sitting is at hour 1 of its day (the rig does a day's activities at hours 0, 1, 2). */
const sittingAt = (day: number) => START + day * DAY + HOUR;
const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

type Reply = { correct: boolean; misconception?: string | null; notSure?: boolean };

/**
 * A made-up child who comes every day and answers everything right, except the check answers
 * (1-based, in order) that `checks` replies to. `away`: the child stays away on those days
 * (inclusive) and comes back the day after. Returns the journey as the app stores it.
 */
function record(checks: Record<number, Reply> = {}, away?: [number, number]) {
  let day = 0;
  let started = false;
  let k = 0;
  const respond = (req: EngineRequest): EngineEvent => {
    if (req.type === "visit") {
      if (started) day++;
      if (away && day >= away[0] && day <= away[1]) day = away[1] + 1;
      started = true;
      return { type: "visit", day };
    }
    if (req.type === "session") return { type: "session" };
    if (req.type === "help-again") return { type: "help-again", correct: true };
    const r: Reply =
      req.purpose === "check" ? (checks[++k] ?? { correct: true }) : { correct: true };
    return {
      type: "ask",
      answer: {
        correct: r.correct,
        notSure: r.notSure ?? false,
        misconception: r.misconception ?? null,
        form: `f${k % 2}`,
        category: req.kind === "application" ? "application" : "procedural",
      },
    };
  };
  const { trace, events } = drive(NCD, pack.rules, respond);
  // Store it as the app does: each answer names its answer record; one sitting per visit.
  const stored: StoredEvent[] = [];
  const answers: ClaimAnswer[] = [];
  let sitting = 0;
  let index = 0;
  let d = 0;
  for (const e of events) {
    if (e.type === "visit") {
      d = e.day;
      sitting++;
      index = 0;
    }
    if (e.type !== "ask") {
      stored.push(e);
      continue;
    }
    const n = answers.length;
    const t = trace.answers[n];
    const id = uuid(n + 1);
    stored.push({ type: "ask", answer: e.answer, attemptId: id });
    answers.push({
      id,
      day: d,
      at: sittingAt(d),
      skill: T,
      correct: e.answer.correct,
      mixUp: e.answer.misconception,
      notSure: e.answer.notSure,
      helped: t.helped,
      purpose: t.purpose,
      form: e.answer.form,
      category: e.answer.category,
      couldShow: [NCD],
      item: `item ${n}`,
      sitting: `sitting ${sitting}`,
      questionIndex: index++,
    });
  }
  const row: ChronologyRow = {
    id: "journey-1",
    learnerProfileId: "learner-1",
    skillId: "skill-1",
    packKey: pack.key,
    rulesVersion: pack.rules.version,
    poolVersion: pack.poolVersion,
    mixUp: NCD,
    startMethod: null,
    startedOn: new Date(START),
    events: stored,
    eventCount: stored.length,
    decisions: trace.decisions.map((x, seq) => ({
      seq,
      kind: x.kind.replaceAll("-", "_"),
      day: x.day,
      evidence: x.evidence,
    })),
  };
  const attempts = new Map<string, OrderedAnswer>(answers.map((a) => [a.id, a]));
  const journey = (o: Partial<ClaimJourney> = {}): ClaimJourney => ({
    skill: T,
    basis: "misconception",
    mixUp: NCD,
    decisions: row.decisions.map((x) => ({
      kind: x.kind,
      day: x.day!,
      independentOnly: x.evidence.length > 0 && x.evidence.every((i) => !answers[i].helped),
      evidence: x.evidence.map((i) => answers[i]),
    })),
    asked: answers,
    chronology: decisionMoments(row, attempts),
    ...o,
  });
  const confirmed = trace.decisions.findIndex((x) => x.kind === "independent-confirmed");
  return { trace, row, answers, attempts, journey, confirmed };
}

/** The claim check with the journey's answers plus `others` as target answers and exposures. */
const claim = (j: ClaimJourney, answers: readonly ClaimAnswer[], others: ClaimAnswer[] = []) => {
  const all = [...answers, ...others];
  return claimProblems(j, all, all);
};
/** An answer outside the journey (a check-up, extra practice, another journey). */
let m = 0;
const outside = (day: number, hour: number, o: Partial<ClaimAnswer> = {}): ClaimAnswer => ({
  id: `outside-${++m}`,
  day,
  at: START + day * DAY + hour * HOUR,
  skill: T,
  correct: false,
  mixUp: NCD,
  notSure: false,
  helped: false,
  purpose: null,
  form: "f0",
  category: "procedural",
  couldShow: [NCD],
  item: `outside item ${m}`,
  sitting: `other sitting ${m}`,
  questionIndex: 0,
  ...o,
});
const W = `${T} (${NCD}) day 5`;

describe("OQ333 chronology: decision moments from a checked replay of the stored journey", () => {
  it("positive control: v4.3 confirms on day 5 from a block of 5; the moment is the event of the day's last check", () => {
    const r = record();
    const c = r.journey().chronology!;
    expect(c.ok).toBe(true);
    if (!c.ok) return;
    const d = r.trace.decisions[r.confirmed];
    expect(d.kind).toBe("independent-confirmed");
    expect(d.day).toBe(5);
    expect(d.evidence).toEqual([6, 7, 10, 11, 14]);
    const mo = c.moments[r.confirmed];
    // Answer 15 is day 5's second check: the decision was made straight after it.
    expect(r.answers[15].purpose).toBe("check");
    expect(r.answers[15].day).toBe(5);
    expect(mo.answersSeen).toBe(16);
    expect(mo.trigger?.id).toBe(r.answers[15].id);
    expect((r.row.events as StoredEvent[])[mo.event]).toMatchObject({
      type: "ask",
      attemptId: r.answers[15].id,
    });
    expect(mo.next?.id).toBe(r.answers[16].id);
    // Every moment's mark covers its own evidence (none is future evidence).
    for (const [s, x] of r.trace.decisions.entries())
      expect(Math.max(...x.evidence)).toBeLessThan(c.moments[s].answersSeen);
    expect(claim(r.journey(), r.answers)).toEqual([]);
  });

  it("legacy-ambiguous: an answer without its answer record", () => {
    const r = record();
    const events = (r.row.events as StoredEvent[]).map((e, k) =>
      k === 3 && e.type === "ask" ? { type: "ask" as const, answer: e.answer } : e,
    );
    expect((r.row.events as StoredEvent[])[3].type).toBe("ask");
    expect(decisionMoments({ ...r.row, events }, r.attempts)).toEqual({
      ok: false,
      why: "event 3: an answer without its answer record",
    });
  });
  it("legacy-ambiguous: a duplicate (one answer record named by two answers, a retry stored twice)", () => {
    const r = record();
    const ev = r.row.events as StoredEvent[];
    const firstAsk = ev.findIndex((e) => e.type === "ask");
    const secondAsk = ev.findIndex((e, k) => k > firstAsk && e.type === "ask");
    const events = ev.map((e, k) =>
      k === secondAsk && e.type === "ask" ? { ...e, attemptId: r.answers[0].id } : e,
    );
    expect(decisionMoments({ ...r.row, events }, r.attempts)).toEqual({
      ok: false,
      why: `event ${secondAsk}: the answer record ${r.answers[0].id} is named twice`,
    });
  });
  it("legacy-ambiguous: an answer record that is not found", () => {
    const r = record();
    const attempts = new Map(r.attempts);
    attempts.delete(r.answers[7].id);
    const event = (r.row.events as StoredEvent[]).findIndex(
      (e) => e.type === "ask" && e.attemptId === r.answers[7].id,
    );
    expect(decisionMoments(r.row, attempts)).toEqual({
      ok: false,
      why: `event ${event}: the answer record ${r.answers[7].id} is not found`,
    });
  });
  it("legacy-ambiguous: a stored decision that the replay does not give (different evidence)", () => {
    const r = record();
    const decisions = r.row.decisions.map((d, s) =>
      s === r.confirmed ? { ...d, evidence: [6, 7, 10, 11, 15] } : d,
    );
    expect(decisionMoments({ ...r.row, decisions }, r.attempts)).toEqual({
      ok: false,
      why: `decision ${r.confirmed}: stored independent_confirmed (seq ${r.confirmed}, day 5, evidence [6,7,10,11,15]), replayed independent_confirmed (day 5, evidence [6,7,10,11,14])`,
    });
  });
  // N3: each stored field the comparison reads, one at a time.
  const differs = (o: Partial<ChronologyRow["decisions"][number]>) => {
    const r = record();
    const s = r.confirmed;
    const decisions = r.row.decisions.map((d, k) => (k === s ? { ...d, ...o } : d));
    return { r, s, got: decisionMoments({ ...r.row, decisions }, r.attempts) };
  };
  it("legacy-ambiguous: a stored decision whose kind differs from the replay", () => {
    const { s, got } = differs({ kind: "remembered" });
    expect(got).toEqual({
      ok: false,
      why: `decision ${s}: stored remembered (seq ${s}, day 5, evidence [6,7,10,11,14]), replayed independent_confirmed (day 5, evidence [6,7,10,11,14])`,
    });
  });
  it("legacy-ambiguous: a stored decision whose seq differs from the replay", () => {
    const { s, got } = differs({ seq: 7 });
    expect(got).toEqual({
      ok: false,
      why: `decision ${s}: stored independent_confirmed (seq 7, day 5, evidence [6,7,10,11,14]), replayed independent_confirmed (day 5, evidence [6,7,10,11,14])`,
    });
  });
  it("legacy-ambiguous: a stored decision whose day differs from the replay", () => {
    const { s, got } = differs({ day: 6 });
    expect(got).toEqual({
      ok: false,
      why: `decision ${s}: stored independent_confirmed (seq ${s}, day 6, evidence [6,7,10,11,14]), replayed independent_confirmed (day 5, evidence [6,7,10,11,14])`,
    });
  });
  it("a real v4.3 decision made by a visit, not an answer: no trigger, and its event is that visit", () => {
    // She stays away from day 6 to day 20, past the one-week check's window (day 12 to 19):
    // v4.3 records "insufficient recent evidence" as soon as she comes back, before any answer.
    const r = record({}, [6, 20]);
    const c = r.journey().chronology!;
    if (!c.ok) throw new Error(`expected moments: ${c.why}`);
    const s = r.trace.decisions.findIndex((x) => x.kind === "insufficient-recent-evidence");
    expect(s).toBeGreaterThan(r.confirmed);
    expect(r.trace.decisions[s].evidence).toEqual([]);
    const mo = c.moments[s];
    expect(mo.kind).toBe("insufficient_recent_evidence");
    expect(mo.trigger).toBeNull();
    expect((r.row.events as StoredEvent[])[mo.event]).toEqual({ type: "visit", day: 21 });
    // Placed between the surrounding answers: day 5's last check and day 21's first answer.
    expect(mo.prev?.id).toBe(r.answers[15].id);
    expect(r.answers.find((a) => a.id === mo.next?.id)?.day).toBe(21);
  });
  it("N2 guard: a moment whose kind differs from its stored decision is legacy-ambiguous, never a pass", () => {
    const r = record();
    const c = r.journey().chronology!;
    if (!c.ok) throw new Error("expected moments");
    const moments = c.moments.map((x, k) => (k === 0 ? { ...x, kind: "b_helped" } : x));
    expect(claim(r.journey({ chronology: { ok: true, moments } }), r.answers)).toEqual([
      `${W}: the journey's order is legacy-ambiguous (a moment's kind differs from its stored decision's): no stored order against the decision, never a pass`,
    ]);
  });
  it("legacy-ambiguous: a stored decision missing (fewer stored than replayed)", () => {
    const r = record();
    const decisions = r.row.decisions.slice(0, -1);
    expect(decisionMoments({ ...r.row, decisions }, r.attempts)).toEqual({
      ok: false,
      why: `${decisions.length} stored decision(s), ${r.row.decisions.length} replayed`,
    });
  });
  it("legacy-ambiguous: a record that cannot be replayed, and rules no longer known", () => {
    const r = record();
    const events = [...(r.row.events as StoredEvent[]), { type: "session" as const }];
    expect(decisionMoments({ ...r.row, events }, r.attempts)).toEqual({
      ok: false,
      why: `the replay failed (event ${events.length - 1} comes after the journey finished)`,
    });
    expect(decisionMoments({ ...r.row, rulesVersion: "v0" }, r.attempts)).toEqual({
      ok: false,
      why: "the journey's rules are no longer known",
    });
  });
  it("a legacy-ambiguous journey's claim is an explicit finding, never a pass", () => {
    const r = record();
    const attempts = new Map(r.attempts);
    attempts.delete(r.answers[7].id);
    const j = r.journey({ chronology: decisionMoments(r.row, attempts) });
    const event = (r.row.events as StoredEvent[]).findIndex(
      (e) => e.type === "ask" && e.attemptId === r.answers[7].id,
    );
    expect(claim(j, r.answers)).toEqual([
      `${W}: the journey's order is legacy-ambiguous (event ${event}: the answer record ${r.answers[7].id} is not found): no stored order against the decision, never a pass`,
    ]);
    // Also when the moments do not match the stored decisions.
    const c = r.journey().chronology!;
    if (!c.ok) throw new Error("expected moments");
    const short = r.journey({ chronology: { ok: true, moments: c.moments.slice(1) } });
    expect(claim(short, r.answers)).toEqual([
      `${W}: the journey's order is legacy-ambiguous (${c.moments.length - 1} moment(s) for ${c.moments.length} stored decision(s)): no stored order against the decision, never a pass`,
    ]);
  });
});

describe("OQ333 orderOf: event index, then questionIndex, then answeredAt; ties are ambiguous", () => {
  const r = record();
  const c = r.journey().chronology!;
  if (!c.ok) throw new Error("expected moments");
  const mo = c.moments[r.confirmed];
  const trigger = r.answers[15];

  it("the journey's own answers: by event index (the trigger itself is before)", () => {
    expect(orderOf(r.answers[14], mo)).toBe("before");
    expect(orderOf(trigger, mo)).toBe("before");
    expect(orderOf(r.answers[16], mo)).toBe("after");
    // The event index wins over equal times: answers 14 and 15 share one sitting's time.
    expect(r.answers[14].at).toBe(trigger.at);
  });
  it("same day, another record: before and after the decision by the app clock", () => {
    expect(orderOf(outside(5, 0), mo)).toBe("before");
    expect(orderOf(outside(5, 2), mo)).toBe("after");
  });
  it("ties: the same time in another sitting is ambiguous", () => {
    expect(orderOf(outside(5, 1), mo)).toBe("ambiguous");
  });
  it("one sitting: by questionIndex; the same place (a duplicate, same `now`) is ambiguous", () => {
    // Day 5's sitting: two practice answers, then the two checks; the trigger is the 4th.
    expect(trigger.questionIndex).toBe(3);
    const same = { at: trigger.at, sitting: trigger.sitting };
    expect(orderOf(outside(5, 1, { ...same, questionIndex: trigger.questionIndex! + 1 }), mo)).toBe(
      "after",
    );
    expect(orderOf(outside(5, 1, { ...same, questionIndex: trigger.questionIndex! - 1 }), mo)).toBe(
      "before",
    );
    expect(orderOf(outside(5, 1, { ...same, questionIndex: trigger.questionIndex }), mo)).toBe(
      "ambiguous",
    );
    // A retry with the same `now` but no place in a sitting has only the clock: a tie.
    expect(orderOf(outside(5, 1, { sitting: null, questionIndex: null }), mo)).toBe("ambiguous");
  });
  it("later and earlier days", () => {
    expect(orderOf(outside(6, 0), mo)).toBe("after");
    expect(orderOf(outside(4, 2), mo)).toBe("before");
  });
  it("a decision made by a visit: placed between the surrounding answers; inside the gap is ambiguous", () => {
    const prev = r.answers[15];
    const next = r.answers[16];
    const visit: DecisionMoment = { ...mo, trigger: null, prev, next };
    expect(next.at).toBeGreaterThan(prev.at);
    expect(orderOf(outside(5, 0), visit)).toBe("before");
    expect(orderOf(outside(5, 2), visit)).toBe("ambiguous");
    expect(orderOf(outside(6, 2), visit)).toBe("after");
    expect(orderOf({ ...prev, id: "tie" }, visit)).toBe("ambiguous");
    expect(orderOf({ ...next, id: "tie" }, visit)).toBe("ambiguous");
    expect(orderOf(outside(5, 0), { ...visit, prev: null })).toBe("ambiguous");
    expect(orderOf(outside(9, 0), { ...visit, next: null })).toBe("ambiguous");
  });
  it("compareAnswers: the same record has no order against itself", () => {
    expect(compareAnswers(trigger, trigger)).toBe(0);
  });
});

describe("OQ333 corrected claim check: the decision's moment, not the day window", () => {
  it("same day before: the mix-up shown alone earlier that day in another record blocks the claim", () => {
    const r = record();
    expect(claim(r.journey(), r.answers, [outside(5, 0)])).toEqual([
      `${W}: the mix-up was shown alone during the evidence, before the decision (day 5)`,
    ]);
  });
  it("same day after: a recurrence after the decision is not retroactive", () => {
    const r = record();
    expect(claim(r.journey(), r.answers, [outside(5, 2)])).toEqual([]);
    // The day window (no chronology) could only call it a tie.
    expect(claim(r.journey({ chronology: undefined }), r.answers, [outside(5, 2)])).toEqual([
      `${W}: the mix-up was shown alone on the decision day after the last evidence answer: no stored order against the decision (ambiguous tie)`,
    ]);
  });
  it("same day after: it still reaches the whole-skill check (a competing mix-up, the same day)", () => {
    const r = record();
    const later = outside(5, 2, { mixUp: ATB });
    expect(claim(r.journey(), r.answers, [later])).toEqual([]);
    const target = [...r.answers, later];
    expect(wholeSkillProblems([{ mixUp: NCD, day: 5 }], target, ["can_do_alone"])).toEqual([
      "the skill's level rose to can_do_alone while another mix-up is still shown alone",
    ]);
    expect(wholeSkillProblems([{ mixUp: NCD, day: 5 }], target, ["getting_it"])).toEqual([]);
  });
  it("ties: the same time as the decision's answer, in another sitting, is an explicit ambiguous finding", () => {
    const r = record();
    expect(claim(r.journey(), r.answers, [outside(5, 1)])).toEqual([
      `${W}: the mix-up was shown alone on day 5 with no stored order against the decision (ambiguous tie)`,
    ]);
  });
  it("duplicates and retries: the same `now` and the same place in the sitting is ambiguous, never passed", () => {
    const r = record();
    const t = r.answers[15];
    const dup = outside(5, 1, { at: t.at, sitting: t.sitting, questionIndex: t.questionIndex });
    expect(claim(r.journey(), r.answers, [dup])).toEqual([
      `${W}: the mix-up was shown alone on day 5 with no stored order against the decision (ambiguous tie)`,
    ]);
    // A later place in the same sitting is after the decision.
    expect(
      claim(r.journey(), r.answers, [{ ...dup, questionIndex: t.questionIndex! + 1 }]),
    ).toEqual([]);
  });
  it("later-day controls: the next day is after (no problem); a day inside the evidence is before", () => {
    const r = record();
    expect(claim(r.journey(), r.answers, [outside(6, 0)])).toEqual([]);
    expect(claim(r.journey(), r.answers, [outside(4, 2)])).toEqual([
      `${W}: the mix-up was shown alone during the evidence, before the decision (day 4)`,
    ]);
    // Before the evidence began (day 2): not this check's concern.
    expect(claim(r.journey(), r.answers, [outside(2, 2)])).toEqual([]);
    // A helped answer is not evidence about the child alone.
    expect(claim(r.journey(), r.answers, [outside(4, 2, { helped: true })])).toEqual([]);
  });
  it("future evidence: an evidence answer at or beyond the answers-seen mark", () => {
    const r = record();
    const j = r.journey();
    const decisions = j.decisions.map((d, s) =>
      s === r.confirmed ? { ...d, evidence: [...d.evidence, r.answers[16]] } : d,
    );
    expect(claim({ ...j, decisions }, r.answers)).toContain(
      `${W}: evidence answer 16 at or beyond the answers-seen mark (16), after the decision (future evidence)`,
    );
    // The mark itself is the boundary: answer 15 (index 15 < 16) is not future evidence.
    const at15 = j.decisions.map((d, s) =>
      s === r.confirmed ? { ...d, evidence: [...d.evidence, r.answers[15]] } : d,
    );
    expect(claim({ ...j, decisions: at15 }, r.answers).join("\n")).not.toMatch(/future evidence/);
  });
  it("the verify episode: evidence from before the previous decision is not this episode's", () => {
    const r = record();
    const j = r.journey();
    const prev = j.decisions[r.confirmed - 1];
    expect(prev.kind).toBe("explanation_worked");
    // Answer 5 (practice) was given after explanation_worked: in this episode, but not a check.
    // Answer 3 rests under explanation_worked: before it.
    const decisions = j.decisions.map((d, s) =>
      s === r.confirmed ? { ...d, evidence: [r.answers[3], ...d.evidence] } : d,
    );
    expect(claim({ ...j, decisions }, r.answers)).toContain(
      `${W}: evidence from day ${r.answers[3].day}, before the previous decision (explanation_worked, day ${prev.day}): not this verify episode's`,
    );
    const ok = j.decisions.map((d, s) =>
      s === r.confirmed ? { ...d, evidence: [r.answers[5], ...d.evidence] } : d,
    );
    expect(claim({ ...j, decisions: ok }, r.answers).join("\n")).not.toMatch(
      /before the previous decision/,
    );
  });
  it("pins current behaviour for a founder question (open question 341), not an approval: the claimed mix-up coming back after the claim reaches neither the whole-skill nor the parent check", () => {
    const r = record();
    const back = [outside(6, 2), outside(7, 2)];
    expect(back.every((a) => !a.helped && a.mixUp === NCD)).toBe(true);
    expect(claim(r.journey(), r.answers, back)).toEqual([]);
    const target = [...r.answers, ...back];
    const levels = ["can_do_alone"];
    expect(wholeSkillProblems([{ mixUp: NCD, day: 5 }], target, levels)).toEqual([]);
    // The parent side's "still shown alone" list (standard.ts `shownAlone`) leaves out the
    // claimed mix-up, so no competing finding is possible.
    const stillShown = [
      ...new Set(
        target.flatMap((a) =>
          !a.helped && a.mixUp !== null && a.mixUp !== NCD && a.day >= 5 ? [a.mixUp] : [],
        ),
      ),
    ];
    expect(stillShown).toEqual([]);
    const words = "Adds fractions without first making the bottom numbers the same.";
    const view = {
      journeys: [
        {
          basis: "misconception",
          mixUp: NCD,
          mixUpText: words,
          view: { status: "", next: "", timeline: [{ text: "Lerato did this without help." }] },
        },
      ],
      level: "can_do_alone",
      words: new Map([[NCD, { parentText: words, status: "approved" }]]),
    };
    expect(parentClaimProblems(view, NCD, stillShown)).toEqual([]);
  });
  it("OQ332's slip-then-clean path is intact with the chronology (a real v4.3 extended block)", () => {
    // One wrong answer (no mix-up) in the first block: v4.3 extends by 4; all right after.
    const r = record({ 3: { correct: false } });
    const d = r.trace.decisions[r.confirmed];
    expect(d.evidence).toHaveLength(9);
    expect(d.evidence.filter((i) => !r.answers[i].correct)).toHaveLength(1);
    expect(claim(r.journey(), r.answers)).toEqual([]);
    // "Not sure" is never extended: v4.3 grows the block instead, and the claim (if any) holds
    // no wrong answer.
    const n = record({ 3: { correct: false, notSure: true } });
    const nd = n.trace.decisions[n.confirmed];
    expect(nd.evidence.every((i) => n.answers[i].correct)).toBe(true);
    expect(claim(n.journey(), n.answers)).toEqual([]);
  });
});

// Open question 334: a same-day check answer before a v4.3 claim, outside the verify block.
describe("open question 334 (v4.3 known defect, recorded, never fixed in v4.3)", () => {
  it("confirmed: v4.3 confirms on day 5 although day 5's second check, given before the decision, shows the mix-up alone", () => {
    const r = record({ 6: { correct: false, misconception: NCD } });
    // N5: the default engine's own rules, v4.3 (the pack's rules; never v4.4 or v4.5).
    expect(pack.rules.version).toBe("v4.3");
    expect(r.row.rulesVersion).toBe("v4.3");
    const d = r.trace.decisions[r.confirmed];
    // The engine's verify block is checks 1-5 (answers 6, 7, 10, 11, 14): the block of 5 ends
    // in the middle of day 5's two checks.
    expect(d.kind).toBe("independent-confirmed");
    expect(d.day).toBe(5);
    expect(d.evidence).toEqual([6, 7, 10, 11, 14]);
    const sixth = r.answers[15];
    expect(sixth).toMatchObject({ purpose: "check", day: 5, helped: false, mixUp: NCD });
    expect(sixth.correct).toBe(false);
    // The decision was made after it: it is the very answer that triggered the decision.
    const c = r.journey().chronology!;
    if (!c.ok) throw new Error("expected moments");
    expect(c.moments[r.confirmed].trigger?.id).toBe(sixth.id);
    expect(orderOf(sixth, c.moments[r.confirmed])).toBe("before");
    // The corrected checker reports it as a definite problem, not a tie.
    expect(claim(r.journey(), r.answers)).toEqual([
      `${W}: the mix-up was shown alone after the last evidence answer, before the decision (day 5): outside the evidence, never examined`,
    ]);
  });
  it("contrast: the same mix-up inside the block (check 5) stops the v4.3 claim on day 5", () => {
    const r = record({ 5: { correct: false, misconception: NCD } });
    expect(r.trace.decisions.some((x) => x.kind === "independent-confirmed" && x.day === 5)).toBe(
      false,
    );
  });
});
