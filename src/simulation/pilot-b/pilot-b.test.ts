/** Pilot B: made-up children and Afrikaans plurals. It tests the software, never whether a child learns. */
import { describe, expect, it, vi } from "vitest";
import { mayCountFor } from "@/evidence/classes";
import { doubted } from "@/evidence/doubted-questions";
import { reasonFrom, wordsOf } from "@/evidence/mix-up";
import { markAnswer } from "@/questions/formats";
import { simRng } from "../learner/rng";
import { answerOf, caseSchema, HOWS, type PluralCase } from "./child";
import { QUESTIONS, REVIEW, runPilotB } from "./pilot";

vi.mock("server-only", () => ({}));

const IDS = Object.values(REVIEW.skill.objectives).flat();
type How = (typeof HOWS)[number];
const child = (how: How, more: object = {}, truth: object = {}): PluralCase =>
  caseSchema.parse({
    id: `T-${how}`,
    area: "afrikaans-plurals",
    language: "af",
    story: "Made up for this test.",
    truth: {
      difficulty: how !== "right",
      reason: how === "right" ? null : how,
      earlierGap: false,
      learns: how === "right" ? "not-needed" : "never",
      remembers: false,
      ...truth,
    },
    phases: [{ fromDay: 0, answers: { how, slip: 0, guess: 0 } }],
    days: [0, 1, 3, 8, 15, 29],
    usesHelp: "never",
    ...more,
  });
const learns = (how: How, learnsFrom: string, more: object = {}) =>
  child(
    how,
    {
      phases: [
        { fromDay: 0, answers: { how, slip: 0, guess: 0 } },
        { when: "taught", answers: { how: "right", slip: 0, guess: 0 } },
      ],
      ...more,
    },
    { learns: learnsFrom, remembers: true },
  );
const SEEDS = Array.from({ length: 25 }, (_, i) => i + 1);

describe("the review file", () => {
  it("has the 22 questions of three objectives, and not the two left out", () => {
    expect(IDS).toHaveLength(22);
    expect(Object.keys(REVIEW.skill.objectives)).toEqual([
      "AFRFAL-G3-T1-07-03",
      "AFRFAL-G3-T3-04-08",
      "AFRFAL-G3-T3-04-09",
    ]);
    for (const [objective, ids] of Object.entries(REVIEW.skill.objectives))
      for (const id of ids) {
        expect(QUESTIONS.has(id), id).toBe(true);
        expect(id.startsWith(`${objective}-Q`)).toBe(true);
        expect(doubted(id)).toBe(false);
      }
    expect(Object.keys(REVIEW.leftOut)).toEqual(["AFRFAL-G3-T3-04-09-Q3", "AFRFAL-G3-T3-04-09-Q4"]);
    expect(Object.keys(REVIEW.leftOut).filter((id) => IDS.includes(id))).toEqual([]);
  });
  it("is a draft, and its mix-ups are hypotheses nobody is told", () => {
    expect(REVIEW.skill.status).toBe("draft");
    for (const m of REVIEW.mixUps) {
      expect([m.status, m.words, m.reviewer]).toEqual(["hypothesis", null, null]);
      expect([wordsOf(m, "en"), wordsOf(m, "af")]).toEqual([null, null]);
      expect(reasonFrom(m, { code: m.id, status: "likely" }, "app")).toBe("not_known");
      for (const s of m.shownBy) {
        const q = QUESTIONS.get(s.question)!;
        expect(IDS).toContain(s.question);
        expect(Object.keys(q.af.options!)).toContain(s.answer);
        expect([q.answer].flat()).not.toContain(s.answer);
      }
      for (const id of m.separatingQuestions) expect(IDS).toContain(id);
    }
  });
  it("each way of spelling gives the wrong answers its hypothesis names, and no other way does", () => {
    for (const m of REVIEW.mixUps)
      for (const s of m.shownBy)
        for (const { id } of REVIEW.mixUps) {
          const q = QUESTIONS.get(s.question)!;
          const given = (seed: number) =>
            answerOf(q, { how: id as How, slip: 0, guess: 0 }, simRng(seed)).split(",");
          const always = SEEDS.every((seed) => given(seed).includes(s.answer));
          expect(always, `${id} on ${s.question} ${s.answer}`).toBe(id === m.id);
        }
  });
  it("every way of answering gives an answer the app can mark", () => {
    for (const id of IDS)
      for (const how of HOWS) {
        const q = QUESTIONS.get(id)!;
        const keys = q.format === "true_false" ? ["true", "false"] : Object.keys(q.af.options!);
        const k = { format: q.format, keys, answer: q.answer };
        const targets = q.af.targets && Object.keys(q.af.targets);
        const given = answerOf(q, { how, slip: 0, guess: 0 }, simRng(7));
        const marked = markAnswer({ ...k, targets }, given).status;
        expect(marked, `${id} ${how}`).not.toBe("unmarkable");
        if (how === "right") expect(marked).toBe("right");
      }
  });
});

describe("what it says", () => {
  it("one of two things, never a reason, and never that it was remembered", () => {
    for (const how of HOWS)
      for (const seed of SEEDS.slice(0, 5)) {
        const r = runPilotB(child(how), seed);
        expect(r.remembered).toBe("not_known");
        for (const d of r.days) {
          expect([
            "plural spelling is still hard, the reason is not known",
            "not known yet",
          ]).toContain(d.words);
          expect(d.says.reason).toBe("not_known");
          expect(JSON.stringify(d)).not.toMatch(/vowels|doubles|adds-s/);
        }
        for (const a of r.evidence)
          expect(mayCountFor(a)).toMatchObject({ reason: "no", remembered: "no" });
      }
  });
  it("sees a child who never doubles, and never calls a child who spells well", () => {
    for (const seed of SEEDS) {
      expect(runPilotB(child("never-doubles"), seed).days[1].says.says).toBe("still_hard");
      const slips = { phases: [{ fromDay: 0, answers: { how: "right", slip: 0.05, guess: 0 } }] };
      for (const c of [child("right"), child("right", slips)])
        expect(runPilotB(c, seed).days.map((d) => d.says.says)).not.toContain("still_hard");
    }
  });
  it("never decides from one round", () => {
    for (const how of HOWS)
      for (const seed of SEEDS)
        expect(runPilotB(child(how), seed).days[0].says.says).toBe("not_known");
  });
  it("draws every round from all three objectives while it can", () => {
    for (const d of runPilotB(child("never-doubles")).days.slice(0, 4))
      expect(new Set(d.asked.map((id) => id.replace(/-Q\d$/, ""))).size).toBe(3);
  });
  it("a child who always doubles is right on all of two objectives: only the third shows it", () => {
    const wrong = runPilotB(child("always-doubles")).evidence.filter((a) => !a.correct);
    expect(wrong.length).toBeGreaterThan(2);
    expect(new Set(wrong.map((a) => a.objectiveId))).toEqual(new Set(["AFRFAL-G3-T1-07-03"]));
  });
  /**
   * A finding, not a goal: the existing rule needs under half right, and a child with ONE wrong way
   * of spelling is right on most of these questions. Never change a rule or a child to improve it.
   */
  it("how many of 25 such children it sees at all: the two wrong ways it mostly misses", () => {
    const seen = (how: How) =>
      SEEDS.filter((s) => runPilotB(child(how), s).days.some((d) => d.says.says === "still_hard"))
        .length;
    expect(Object.fromEntries(HOWS.map((how) => [how, seen(how)]))).toEqual({
      right: 0,
      "always-doubles": 0,
      "never-doubles": 25,
      "keeps-both-vowels": 0,
      "adds-s": 25,
      "does-not-know-the-word": 25,
      guess: 24,
    });
  });
});

describe("teaching and the later check", () => {
  it("another explanation when it is still hard, and never one a third time", () => {
    const { days, evidence } = runPilotB(child("never-doubles"));
    expect(days.flatMap((d) => (d.taught ? [[d.day, d.taught]] : []))).toEqual([
      [3, "hear-long-or-short"],
      [15, "compare-with-a-known-word"],
    ]);
    // Whether the second one helped cannot be seen: no new question is left after it.
    const since = evidence.filter((a) => a.at > new Date(Date.UTC(2027, 1, 17)));
    expect(since.length).toBeGreaterThan(0);
    expect(since.every((a) => a.seenBefore)).toBe(true);
  });
  it("answers straight after the explanation do not show it is over", () => {
    const { evidence, days } = runPilotB(learns("never-doubles", "first-explanation"));
    const day = days.find((d) => d.taught)!.day;
    const then = evidence.filter((a) => a.session === `round ${day}`);
    expect(then.length).toBeGreaterThan(0);
    expect(then.every((a) => a.correct && a.how === "after_teaching")).toBe(true);
    expect(days.find((d) => d.day === day)!.words).toContain("still hard");
  });
  it("refuses a later check once the questions have been met, and says so", () => {
    const r = runPilotB(learns("never-doubles", "first-explanation"));
    const checks = r.days.flatMap((d) => d.laterCheck ?? []);
    expect(checks.length).toBeGreaterThan(0);
    for (const c of checks) expect(c).toMatchObject({ refused: "no_new_question" });
    expect(checks.at(-1)).toEqual({ refused: "no_new_question", left: 0 });
    // What is asked then was met before: it shows nothing, in either direction.
    const last = r.evidence.filter((a) => a.session === "round 29");
    expect(last.every((a) => a.seenBefore && mayCountFor(a).difficulty === "no")).toBe(true);
    expect(r.remembered).toBe("not_known");
  });
  it("NOT OBSERVED: a later check that can be asked. 22 questions never last that long", () => {
    for (const days of [
      [0, 1, 3, 8, 15, 29],
      [0, 1, 7, 14, 21],
      [0, 1, 2, 9, 16],
    ])
      for (const how of ["never-doubles", "adds-s", "guess"] as const)
        for (const seed of SEEDS)
          for (const d of runPilotB(learns(how, "first-explanation", { days }), seed).days)
            if (d.laterCheck) expect(d.laterCheck).toHaveProperty("refused");
  });
  it("help before every answer: nothing of it is the child's own", () => {
    const r = runPilotB(child("right", { usesHelp: "always" }));
    expect(r.evidence.every((a) => mayCountFor(a).alone === "no")).toBe(true);
    expect(r.days.map((d) => d.says.says)).not.toContain("still_hard");
  });
});

it("the same child and seed give the same days", () => {
  const c = child("keeps-both-vowels", {
    phases: [{ fromDay: 0, answers: { how: "guess", slip: 0, guess: 1 } }],
  });
  expect(runPilotB(c, 3)).toEqual(runPilotB(c, 3));
  expect(runPilotB(c, 3).evidence).not.toEqual(runPilotB(c, 4).evidence);
});
