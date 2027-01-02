/**
 * Rules v4.5, teaching on the same day (founder, 22 December 2026; same-day-rules.ts). NOT
 * APPROVED FOR REAL LEARNERS and NOT INDEPENDENTLY VALIDATED: made-up children show that the rules
 * do what they say. They say nothing about whether real children learn better.
 *
 * The made-up child comes back as soon as the app would let them (sitting-rules.ts visitToday,
 * the same rule the app uses), so "the same day" here is exactly what a keen child would get.
 */
import { describe, expect, it } from "vitest";
import { ENGINE_RULES_V44 } from "./rules";
import { afterTeachingVerdict, ENGINE_RULES_V45, SAME_DAY_V45, type Band } from "./same-day-rules";
import { replay } from "./replay";
import { visitToday } from "./sitting-rules";
import type { JourneyOptions } from "./policy";
import type { EngineEvent, EngineRequest, Purpose } from "./types";
import { decisionWords, journeyForParent, sameDaySteps } from "./parent-words";

const v45 = { ...ENGINE_RULES_V45, entryQuestions: 0 };
type Ask = Extract<EngineRequest, { type: "ask" }>;

/** `answer(req, n, lesson)`: right, wrong or "not sure" (n counts per purpose, from 0). */
type Answer = (req: Ask, n: number, lesson: string | null) => boolean | "not-sure";

/** A keen child: every sitting the app would allow, up to the daily cap, then the next day. */
function run(
  answer: Answer,
  o: { band?: Band; code?: string | null; days?: number; perDay?: number; stepBack?: boolean } = {},
) {
  const code = o.code === undefined ? null : o.code;
  const opts: JourneyOptions = {
    band: o.band ?? "foundation",
    stepBack: o.stepBack ?? false,
    transferForms: [],
  };
  const events: EngineEvent[] = [];
  const requests: EngineRequest[] = [];
  const counts = new Map<Purpose, number>();
  let lesson: string | null = null;
  let today = 0;
  let sittingsToday = 0;
  for (let guard = 0; guard < 5000; guard++) {
    const pos = replay(code, v45, events, opts);
    if (pos.outcome || !pos.next || today > (o.days ?? 80)) return { pos, requests, events };
    const req = pos.next;
    requests.push(req);
    if (req.type === "visit") {
      // A new sitting: the app's own rule decides whether today still has one.
      for (;;) {
        const v =
          sittingsToday < (o.perDay ?? SAME_DAY_V45.sittingsPerDay)
            ? visitToday(code, v45, events, opts, today)
            : null;
        if (v?.ok) break;
        today = v && !v.ok ? Math.max(v.on, today + 1) : today + 1;
        sittingsToday = 0;
      }
      sittingsToday++;
      events.push({ type: "visit", day: today });
      // visitToday may add more than one visit event (start, then the first teaching visit).
      while (replay(code, v45, events, opts).next?.type === "visit")
        events.push({ type: "visit", day: today });
      continue;
    }
    if (req.type === "session") {
      if (req.kind === "lesson") lesson = req.method;
      events.push({ type: "session" });
      continue;
    }
    if (req.type === "help-again") {
      events.push({ type: "help-again", correct: true });
      continue;
    }
    const n = counts.get(req.purpose) ?? 0;
    counts.set(req.purpose, n + 1);
    const a = answer(req, n, lesson);
    events.push({
      type: "ask",
      answer: {
        correct: a === true,
        notSure: a === "not-sure",
        misconception: null,
        form: `f${n % 3}`,
        category: req.kind === "application" ? "application" : "procedural",
      },
    });
  }
  throw new Error("journey did not end");
}

const kinds = (r: ReturnType<typeof run>) => r.pos.trace.decisions.map((d) => `${d.kind}@${d.day}`);
const lessonDays = (r: ReturnType<typeof run>) =>
  r.requests.flatMap((q) =>
    q.type === "session" && q.kind === "lesson" ? [`${q.method}@${q.day}`] : [],
  );

describe("engine v4.5: teaching on the same day", () => {
  it("keeps every v4.4 value and only adds the same-day rules", () => {
    const { version, sameDay, ...rest } = ENGINE_RULES_V45;
    const { version: v, ...old } = ENGINE_RULES_V44;
    expect(version).toBe("v4.5");
    expect(v).toBe("v4.4");
    expect(rest).toEqual(old);
    expect(sameDay).toBe(SAME_DAY_V45);
  });

  it("the check after teaching adapts: stop on clear evidence, one more when unclear", () => {
    const S = SAME_DAY_V45;
    const g = (xs: (0 | 1 | 2)[]) =>
      xs.map((x) => ({ correct: x === 1, notSure: x === 2, mixUp: false }));
    expect(afterTeachingVerdict(S, "foundation", g([1, 1]))).toEqual({ done: false });
    expect(afterTeachingVerdict(S, "foundation", g([1, 1, 1]))).toMatchObject({ helped: true });
    expect(afterTeachingVerdict(S, "foundation", g([1, 0, 1]))).toEqual({ done: false });
    expect(afterTeachingVerdict(S, "foundation", g([1, 0, 1, 1]))).toMatchObject({ helped: true });
    expect(afterTeachingVerdict(S, "foundation", g([1, 0, 1, 0]))).toMatchObject({
      done: true,
      helped: false,
    });
    expect(afterTeachingVerdict(S, "senior", g([0, 1, 0]))).toMatchObject({ helped: false });
    // Two "not sure" in a row end the round, and another way waits for another day.
    expect(afterTeachingVerdict(S, "foundation", g([2, 2]))).toMatchObject({ tired: true });
    // A shown mix-up is never "helped".
    expect(
      afterTeachingVerdict(S, "foundation", [
        ...g([1, 1, 1]),
        { correct: false, notSure: false, mixUp: true },
      ]),
    ).toMatchObject({ helped: false });
  });

  it("quick improver: taught, practised and improved on day 0; 'alone' only from later days", () => {
    const r = run(() => true);
    expect(lessonDays(r)).toEqual(["A@0"]);
    const d = r.pos.trace.decisions;
    const worked = d.find((x) => x.kind === "explanation-worked")!;
    expect(worked.day).toBe(0);
    expect(worked.note).toMatch(/after teaching, the same day: not yet shown alone/);
    // Day 0: 2 guided, 3 after teaching; nothing more that day (no long session).
    const day0 = r.pos.trace.answers.filter((a) => a.day === 0).map((a) => a.purpose);
    expect(day0).toEqual([
      "practice",
      "practice",
      "after-explain",
      "after-explain",
      "after-explain",
    ]);
    // No check alone on the lesson day; "can do it alone" from 2+ later days, never day 0.
    expect(r.pos.trace.answers.some((a) => a.purpose === "check" && a.day === 0)).toBe(false);
    const alone = d.find((x) => x.kind === "independent-confirmed")!;
    expect(alone.day).toBeGreaterThanOrEqual(2);
    // The 7- and 21-day memory checks are v4.3's, unchanged.
    expect(r.pos.outcome!.laterChecks.map((c) => c.day - alone.day)).toEqual([7, 21]);
  });

  it("needs another way: A does not help, B the same day (a new sitting), B helps", () => {
    const r = run((req, n, lesson) => lesson === "B" || req.purpose !== "after-explain");
    expect(lessonDays(r)).toEqual(["A@0", "B@0"]);
    expect(kinds(r).slice(0, 2)).toEqual(["switched-method@0", "b-helped@0"]);
    expect(r.pos.trace.decisions[0].note).toMatch(/today if the child carries on/);
  });

  it("unsure child: two 'not sure' in a row: B waits for another day, A not called a failure", () => {
    const r = run((req, n, lesson) =>
      lesson === "A" && req.purpose === "after-explain" ? "not-sure" : true,
    );
    expect(lessonDays(r)).toEqual(["A@0", "B@1"]);
    expect(r.pos.trace.decisions[0].note).toMatch(/on another day/);
  });

  it("repeatedly struggles: A and B on day 0, a fresh look on day 1, only then the parent", () => {
    const r = run((req) => req.purpose !== "after-explain");
    expect(lessonDays(r)).toEqual(["A@0", "B@0"]);
    const told = r.pos.trace.decisions.find((d) => d.kind === "parent-suggested")!;
    // Never from one session: the parent is told after evidence from a second day.
    expect(told.day).toBe(1);
    expect(r.pos.outcome!.verifiedDay).toBeNull();
    // No explanation a third time.
    expect(lessonDays(r)).toHaveLength(2);
  });

  it("improves overnight: the later-day look counts, B is not credited, nothing is 'alone' yet", () => {
    const r = run((req, n) => req.purpose !== "after-explain" || n >= 6);
    expect(lessonDays(r)).toEqual(["A@0", "B@0"]);
    const k = kinds(r);
    expect(k).toContain("b-not-shown@1");
    expect(k).not.toContain("parent-suggested@1");
    expect(
      r.pos.trace.decisions.find((d) => d.kind === "independent-confirmed")!.day,
    ).toBeGreaterThan(1);
  });

  it("occasional mistake: one slip after teaching costs one more question, not another lesson", () => {
    const r = run((req, n) => !(req.purpose === "after-explain" && n === 1));
    expect(lessonDays(r)).toEqual(["A@0"]);
    expect(r.pos.trace.answers.filter((a) => a.purpose === "after-explain")).toHaveLength(4);
  });

  it("guesser: right about one time in three never reaches 'can do it alone'", () => {
    let k = 7;
    const r = run(() => {
      k = (k * 1103515245 + 12345) % 2147483648;
      return k % 3 === 0;
    });
    expect(r.pos.trace.decisions.some((d) => d.kind === "independent-confirmed")).toBe(false);
    expect(r.pos.outcome?.verifiedDay ?? null).toBeNull();
  });

  it("practice and checks stay once a day; at most three engine sittings a day", () => {
    const r = run(() => true);
    const perDay = new Map<number, number>();
    for (const q of r.requests)
      if (q.type === "session" && q.kind !== "extra")
        perDay.set(q.day, (perDay.get(q.day) ?? 0) + 1);
    for (const n of perDay.values()) expect(n).toBeLessThanOrEqual(SAME_DAY_V45.sittingsPerDay);
    const checkDays = r.pos.trace.answers.filter((a) => a.purpose === "check").map((a) => a.day);
    for (const d of new Set(checkDays)) expect(checkDays.filter((x) => x === d)).toHaveLength(2);
    expect(r.requests.some((q) => q.type === "session" && q.kind === "extra")).toBe(false);
  });

  it("Intermediate and Senior Phase get one more guided question after the lesson", () => {
    const r = run(() => true, { band: "senior" });
    const day0 = r.pos.trace.answers.filter((a) => a.day === 0 && a.purpose === "practice");
    expect(day0).toHaveLength(3);
  });
});

/** The most questions any one sitting asked (between two visits). */
const mostPerSitting = (r: ReturnType<typeof run>) => {
  let most = 0;
  let n = 0;
  for (const q of r.requests) {
    if (q.type === "visit") n = 0;
    else if (q.type === "ask") most = Math.max(most, ++n);
  }
  return most;
};

describe("v4.5: one sitting never asks more than sittingMax (the daily limit relies on it)", () => {
  const children: Record<string, Answer> = {
    right: () => true,
    wrong: () => false,
    unsure: () => "not-sure",
    alternating: (_q, n) => n % 2 === 0,
    "wrong after teaching": (q) => q.purpose !== "after-explain",
  };
  for (const band of ["foundation", "intermediate", "senior"] as const)
    for (const [name, a] of Object.entries(children))
      it(`${band}, ${name}`, () => {
        expect(mostPerSitting(run(a, { band }))).toBeLessThanOrEqual(SAME_DAY_V45.sittingMax);
      });
});

describe("v4.5 review fixes (22 December 2026)", () => {
  it("unsure after A, B and the later day all wrong: the step back is still offered, no 'A and B have not worked'", () => {
    const r = run(
      (req, n, lesson) =>
        req.purpose === "after-explain"
          ? lesson === "A"
            ? "not-sure"
            : false
          : req.purpose !== "earlier-check" && true,
      { stepBack: true, days: 20 },
    );
    expect(r.requests.some((q) => q.type === "session" && q.kind === "step-back")).toBe(true);
    for (const d of r.pos.trace.decisions) expect(d.note).not.toMatch(/A and B have not worked/);
  });

  it("the parent is never told from answers straight after teaching only", () => {
    // Once a day: A on day 0, B on day 1, all wrong after each lesson.
    const r = run((req) => req.purpose !== "after-explain", { perDay: 1 });
    expect(lessonDays(r)).toEqual(["A@0", "B@1"]);
    const told = r.pos.trace.decisions.find((d) => d.kind === "parent-suggested")!;
    const fresh = r.pos.trace.answers.filter((a) => a.purpose === "after-explain" && a.day >= 2);
    expect(fresh.length).toBeGreaterThan(0);
    expect(told.day).toBeGreaterThanOrEqual(2);
  });

  it("'not sure' twice after A, then all wrong: a later-day check, and no pause from it", () => {
    const r = run((req, n, lesson) =>
      req.purpose === "after-explain" ? (lesson === "A" ? "not-sure" : false) : true,
    );
    expect(lessonDays(r)).toEqual(["A@0", "B@1"]);
    const fresh = r.pos.trace.answers.filter((a) => a.purpose === "after-explain" && a.day >= 2);
    expect(fresh.length).toBeGreaterThan(0);
    // Decision 275: the unsure round never counts towards a pause.
    const k = kinds(r);
    const told = r.pos.trace.decisions.find((d) => d.kind === "parent-suggested");
    if (told) expect(told.note).not.toMatch(/explanations A and B/);
    expect(k[0]).toBe("switched-method@0");
    expect(r.pos.trace.decisions[0].note).toMatch(
      /^child unsure after explanation A: not shown yet/,
    );
  });
});

/** The parent's four lines, from a made-up journey's own record (as store.parentJourneys reads it). */
function parentInput(
  r: ReturnType<typeof run>,
  observed: NonNullable<Parameters<typeof sameDaySteps>[0]["observed"]> = { answers: 4, right: 0 },
): Parameters<typeof sameDaySteps>[0] {
  const start = new Date("2027-03-01T00:00:00Z");
  const at = (d: number) => new Date(start.getTime() + d * 86_400_000);
  return {
    mixUp: null,
    basis: "skill_gap",
    episode: 1,
    phase: "explaining",
    startedOn: start,
    nextDueOn: null,
    finished: !!r.pos.outcome,
    rulesVersion: "v4.5",
    observed,
    lessons: r.pos.trace.steps.flatMap((s) => {
      const m = /^taught explanation ([AB])$/.exec(s.what);
      return m ? [{ day: s.day, method: m[1] as "A" | "B" }] : [];
    }),
    answers: r.pos.trace.answers,
    observations: [],
    decisions: r.pos.trace.decisions.map((d) => ({
      kind: d.kind.replaceAll("-", "_") as never,
      decidedOn: at(d.day),
      evidence: d.evidence,
      note: d.note,
      laterCheck: d.check?.number ?? null,
      mixUpShown: d.check?.mixUpShown ?? null,
      practiceSessions: d.check?.practiceSessions ?? null,
      day: d.day,
    })),
  };
}

function parentSteps(
  r: ReturnType<typeof run>,
  language: "en" | "af" = "en",
  observed: NonNullable<Parameters<typeof sameDaySteps>[0]["observed"]> = { answers: 4, right: 0 },
) {
  return sameDaySteps(parentInput(r, observed), "Ana", language)!;
}

const BANNED = /struggl|master|fail|forgot|diagnos|proven|weak|behind|sukkel|bemeester|swak/i;

describe("v4.5 parent lines: observed, taught, first sign, lasting", () => {
  it("quick improver: four separate lines; the first sign is never 'learnt'", () => {
    // Stop after day 0 (the parent looks on the evening of the first session).
    const r = run(() => true, { days: 0 });
    const s = parentSteps(r);
    expect(s.observed).toMatch(/Seen on 1 Mar: in the check-up, Ana got 0 of 4 .* not a label/);
    expect(s.taught).toBe("Teaching given on 1 Mar: a short lesson, with practice with help.");
    expect(s.initial).toMatch(
      /^First sign of improvement after the teaching on 1 Mar: Ana got 3 of 3 .* still fresh, so this is not yet learnt/,
    );
    expect(s.lasting).toMatch(/not checked yet/);
    const full = parentSteps(run(() => true));
    expect(full.lasting).toMatch(
      /^Shown without help on later days: \d+ of \d+ new questions right, on [2-9] days/,
    );
  });

  it("another way the same day, and a child it has not clicked for yet: factual, no labels", () => {
    const b = parentSteps(
      run((req, n, lesson) => lesson === "B" || req.purpose !== "after-explain", { days: 0 }),
    );
    expect(b.taught).toMatch(/a short lesson, then a second, different explanation/);
    const hard = parentSteps(run((req) => req.purpose !== "after-explain", { days: 0 }));
    expect(hard.initial).toBe("Straight after the teaching on 1 Mar, it hadn't clicked yet.");
    for (const lang of ["en", "af"] as const)
      for (const s of [
        b,
        hard,
        parentSteps(
          run(() => true),
          lang,
        ),
        parentSteps(
          run((req) => req.purpose !== "after-explain"),
          lang,
        ),
      ])
        for (const line of Object.values(s)) if (line) expect(line).not.toMatch(BANNED);
  });

  it("states only what happened: real dates, 'not sure' apart, lesson date, 'fresh' only same day", () => {
    const days = parentSteps(
      run(() => true, { days: 0 }),
      "en",
      {
        answers: 6,
        right: 1,
        notSure: 2,
        from: "2027-02-27",
        to: "2027-03-01",
      },
    );
    expect(days.observed).toBe(
      'Seen in check-ups between 27 Feb and 1 Mar: Ana got 1 of 6 questions on this right (3 wrong, 2 "not sure"). This is what we saw, not a label.',
    );
    const af = parentSteps(
      run(() => true, { days: 0 }),
      "af",
      {
        answers: 6,
        right: 1,
        notSure: 2,
        from: "2027-02-27",
        to: "2027-03-01",
      },
    );
    expect(af.observed).toMatch(
      /^Gesien in die kykies tussen 27 Feb en 1 Mrt: .*3 verkeerd, 2 "nie seker nie"/,
    );
    // Improved only at the later-day look: the lesson's date, and no "still fresh".
    const late = parentSteps(
      run((req, n) => req.purpose !== "after-explain" || n >= 6, { days: 1 }),
    );
    expect(late.initial).toMatch(
      /^First sign of improvement after the teaching on 1 Mar: .* on 2 Mar\./,
    );
    expect(late.initial).not.toMatch(/fresh/);
  });

  it("'not sure' twice after A: no wording says A failed (decision 275)", () => {
    const r = run(
      (req, n, lesson) => (req.purpose === "after-explain" && lesson === "A" ? "not-sure" : true),
      { days: 0 },
    );
    for (const lang of ["en", "af"] as const) {
      const s = parentSteps(r, lang);
      expect(s.initial).toMatch(
        lang === "en" ? /wasn't sure yet, so we don't know yet/ : /nog nie seker nie/,
      );
      expect(s.initial).not.toMatch(/hadn't clicked|nie gevat nie/);
    }
    const words = decisionWords(
      {
        kind: "switched_method",
        decidedOn: new Date("2027-03-01"),
        evidence: [],
        note: r.pos.trace.decisions[0].note,
        laterCheck: null,
        mixUpShown: null,
        practiceSessions: null,
      },
      "Ana",
      [],
    );
    expect(words).toMatch(/We don't know yet whether it helped/);
    expect(words).not.toMatch(/didn't help|wasn't working/);
  });

  it("an Afrikaans parent view uses the Afrikaans lines, the 'not sure' line included", () => {
    const r = run(
      (req, n, lesson) => (req.purpose === "after-explain" && lesson === "A" ? "not-sure" : true),
      { days: 0 },
    );
    const af = journeyForParent(parentInput(r), "Ana", "2027-03-01", "af");
    expect(af.steps!.observed).toMatch(/^Gesien op 1 Mrt/);
    expect(af.steps!.initial).toMatch(/nog nie seker nie/);
    expect(af.timeline.map((t) => t.text).join(" ")).toMatch(/nog nie seker nie/);
    const en = journeyForParent(parentInput(r), "Ana", "2027-03-01");
    expect(en.steps!.observed).toMatch(/^Seen on 1 Mar/);
  });

  it("Afrikaans has the same four lines", () => {
    const s = parentSteps(
      run(() => true, { days: 0 }),
      "af",
    );
    expect(s.observed).toMatch(/^Gesien op 1 Mrt/);
    expect(s.taught).toMatch(/^Onderrig gegee op 1 Mrt/);
    expect(s.initial).toMatch(/^Eerste teken van verbetering/);
    expect(s.lasting).toMatch(/^Of dit bly, weet ons nog nie\./);
  });

  it("older journeys (v4.4 and earlier) get no such lines", () => {
    expect(
      sameDaySteps({ ...({} as Parameters<typeof sameDaySteps>[0]), rulesVersion: "v4.4" }, "Ana"),
    ).toBeNull();
  });
});
