/**
 * A-B51-3 step 9 (G5; spec 0.5, 0.9.5; OQ327, OQ328): the parent update as a pure projection.
 * Made-up facts only. These show what the words claim and never claim; whether the words help
 * real parents needs the parent-experience and language reviews (NOT OBSERVABLE here).
 */
import { describe, expect, it } from "vitest";
import { RULES } from "@/diagnosis/evidence";
import { ANOTHER_WAY, EXPLANATION_A, EXPLANATION_B } from "./strategies";
import { parentUpdateOf, type ParentUpdateFacts } from "./parent-update";
import { parentUpdateWords } from "./parent-update-words";

const base: ParentUpdateFacts = {
  name: "Ana",
  skillName: "Adding fractions",
  finding: "Adding the tops and the bottoms.",
  deliveries: [],
  reviews: [],
  next: { type: "visit", notBefore: null, reason: "teaching" },
  phase: "practising",
  finished: false,
  requested: false,
  confirmedBefore: false,
  closedAtRequest: false,
  before: { answers: 6, right: 0 },
  answers: [],
};
const textOf = (u: ReturnType<typeof parentUpdateOf>) => JSON.stringify(u);
// "Teach" may appear only to say the parent need not teach; never asked of them.
const BANNED = [
  /nothing for you to do/i,
  /master/i,
  /struggl/i,
  /try together/i,
  /(please|could you|can you)[^.?]*\bteach\b/i,
];

describe("G5: what Wraggies did lists only participation (OQ328: no false delivery claim)", () => {
  it("a lesson read alone, a scene without a choice and an offer are never listed as done", () => {
    const u = parentUpdateOf({
      ...base,
      deliveries: [
        { strategy: EXPLANATION_A, level: "exposure" },
        { strategy: ANOTHER_WAY, level: "exposure" },
        { strategy: EXPLANATION_B, level: "offered" },
      ],
    });
    expect(u.did.items).toEqual(["Nothing Ana has taken part in yet on this."]);
    expect(textOf(u)).not.toMatch(/first explanation|different explanation, and|own choices/);
  });

  it("participation is listed, once each, in order; the same lesson read twice is one item", () => {
    const u = parentUpdateOf({
      ...base,
      deliveries: [
        { strategy: EXPLANATION_A, level: "participation" },
        { strategy: EXPLANATION_A, level: "participation" },
        { strategy: ANOTHER_WAY, level: "participation" },
        { strategy: EXPLANATION_B, level: "exposure" },
      ],
    });
    expect(u.did.items).toEqual([
      "A first explanation, and Ana answered questions after it.",
      "Another way to see it (a short activity), with Ana's own choices.",
    ]);
  });
});

describe("D5: delivered and planned stay apart in English and Afrikaans", () => {
  for (const language of ["en", "af"] as const)
    it(`${language}: only the explanation taken part in is listed; the planned one is under "next"`, () => {
      const w = parentUpdateWords(language);
      const u = parentUpdateOf(
        {
          ...base,
          deliveries: [
            { strategy: EXPLANATION_A, level: "participation" },
            { strategy: ANOTHER_WAY, level: "exposure" },
          ],
          next: { type: "session", kind: "lesson", day: 9, method: "B" },
        },
        language,
      );
      expect(u.did.items).toEqual([w.did["explanation-A"]("Ana")]);
      expect(u.next).toMatchObject({ planned: true, title: w.nextTitle, intended: "lesson-B" });
      expect(u.did.items).not.toContain(u.next.text);
      // Thin evidence: the honest "too early to tell", in the same language.
      expect(u.change).toMatchObject({
        word: "too-early-to-tell",
        text: w.change["too-early-to-tell"]("Ana"),
      });
    });

  it("the two languages really differ (control)", () => {
    expect(parentUpdateWords("af").nextTitle).not.toBe(parentUpdateWords("en").nextTitle);
  });
});

describe("G5: planned is labelled apart from done", () => {
  it("the next lesson the engine asks for is planned, never in 'did'", () => {
    const u = parentUpdateOf({
      ...base,
      deliveries: [{ strategy: EXPLANATION_A, level: "participation" }],
      next: { type: "session", kind: "lesson", day: 9, method: "B" },
    });
    expect(u.next).toMatchObject({
      planned: true,
      intended: "lesson-B",
      title: "What Wraggies plans next",
    });
    expect(u.did.items.join(" ")).not.toMatch(/different explanation/);
  });

  it("a review that could not decide says 'we don't know yet' (outcome b)", () => {
    const u = parentUpdateOf({ ...base, reviews: [{ outcome: "b", chosen: null }] });
    expect(u.next.intended).toBe("more-evidence");
    expect(u.next.text).toMatch(/We don't know yet/);
  });

  it("a review that chose explanation B plans it", () => {
    const u = parentUpdateOf({ ...base, reviews: [{ outcome: "a", chosen: "B" }] });
    expect(u.next.intended).toBe("lesson-B");
  });

  it("explanation B already read is no longer 'planned next' (A-B51-4 review)", () => {
    const next = (level: "offered" | "exposure" | "participation", phase = "checking") =>
      parentUpdateOf({
        ...base,
        phase,
        reviews: [{ outcome: "a", chosen: "B" }],
        deliveries: [{ strategy: EXPLANATION_B, level }],
      }).next.intended;
    expect(next("offered")).toBe("lesson-B");
    expect(next("exposure")).toBe("questions-alone");
    expect(next("participation")).toBe("questions-alone");
    expect(next("participation", "waiting_for_later_check")).toBe("memory-check");
  });

  it("a request never says 'not yet shown' of a child who has done it alone (EN and AF)", () => {
    const tried = (confirmedBefore: boolean, language: "en" | "af") =>
      parentUpdateOf({ ...base, finished: true, requested: true, confirmedBefore }, language)
        .request!.tried;
    expect(tried(false, "en")).toContain("has not yet shown it without help");
    expect(tried(true, "en")).toBe(
      "Ana has done this without help before, but it has not lasted yet.",
    );
    expect(tried(false, "af")).toContain("nog nie sonder hulp gewys nie");
    expect(tried(true, "af")).not.toContain("nog nie sonder hulp gewys nie");
  });

  it("a memory check that is due later is planned as a check", () => {
    const u = parentUpdateOf({
      ...base,
      phase: "waiting_for_later_check",
      next: { type: "visit", notBefore: 30, reason: "later-check" },
    });
    expect(u.next.intended).toBe("memory-check");
  });
});

describe("G5 item 4: RULES.change, or 'too early to tell'", () => {
  /** `n` answers on checks taken alone, `right` of them right, over `days` days. */
  const alone = (right: number, n: number, days: number, purpose = "check") =>
    Array.from({ length: n }, (_, i) => ({
      day: (i % days) + 1,
      correct: i < right,
      helped: false,
      purpose,
    }));
  it("too few answers alone (or on one day): too early to tell", () => {
    expect(
      parentUpdateOf({ ...base, answers: alone(5, RULES.change.after - 1, 2) }).change.word,
    ).toBe("too-early-to-tell");
    expect(parentUpdateOf({ ...base, answers: alone(6, RULES.change.after, 1) }).change.word).toBe(
      "too-early-to-tell",
    );
    expect(parentUpdateOf({ ...base, before: null, answers: alone(6, 6, 2) }).change.word).toBe(
      "too-early-to-tell",
    );
  });
  it("review F1: after-explain and practice answers all right, checks alone wrong: never 'improved'", () => {
    const answers = [
      ...alone(6, 6, 2, "after-explain"),
      ...alone(6, 6, 2, "practice"),
      ...alone(6, 6, 2, "check").map((a) => ({ ...a, helped: true })),
      ...alone(0, 6, 2, "check"),
    ];
    const u = parentUpdateOf({ ...base, before: { answers: 6, right: 0 }, answers });
    expect(u.change.word).toBe("no_clear_change");
    // Without the checks alone there is nothing to compare: too early to tell.
    expect(
      parentUpdateOf({ ...base, answers: answers.filter((a) => a.purpose !== "check") }).change
        .word,
    ).toBe("too-early-to-tell");
    // A later check alone counts as the child's own work.
    expect(parentUpdateOf({ ...base, answers: alone(4, 6, 2, "later-check") }).change.word).toBe(
      "improved",
    );
  });

  it("enough answers on both sides: the RULES.change word", () => {
    expect(parentUpdateOf({ ...base, answers: alone(4, 6, 2) }).change.word).toBe("improved");
    expect(parentUpdateOf({ ...base, answers: alone(0, 6, 2) }).change.word).toBe(
      "no_clear_change",
    );
    expect(
      parentUpdateOf({ ...base, before: { answers: 6, right: 6 }, answers: alone(2, 6, 2) }).change
        .word,
    ).toBe("went_back");
  });
});

describe("G5: requests and the no-action line (OQ327, spec 0.5)", () => {
  it("never a no-action line, in any state, in either language", () => {
    const states: Partial<ParentUpdateFacts>[] = [
      {},
      { finished: true, next: null },
      { requested: true },
      { closedAtRequest: true, finished: true, next: null },
      { reviews: [{ outcome: "b", chosen: null }] },
    ];
    for (const s of states)
      for (const lang of ["en", "af"] as const) {
        const u = parentUpdateOf({ ...base, ...s }, lang);
        expect(u.noActionLine).toBe(false);
        for (const b of BANNED) expect(textOf(u), `${lang} ${JSON.stringify(s)}`).not.toMatch(b);
      }
  });

  it("no request without outcome (c); with it, one specific step and what was tried", () => {
    expect(parentUpdateOf(base).request).toBeNull();
    const u = parentUpdateOf({
      ...base,
      requested: true,
      deliveries: [{ strategy: EXPLANATION_A, level: "participation" }],
    });
    expect(u.request?.ask).toBe(
      "Could you have a short chat with Ana's teacher about adding fractions?",
    );
    expect(u.request?.tried).toMatch(/^Wraggies tried: A first explanation/);
    expect(u.request?.noRush).toMatch(/keep learning everything else/);
    expect(u.next.intended).toBe("paused-for-request");
  });

  it("a part closed because another part asked for help makes no request of its own (D3)", () => {
    const u = parentUpdateOf({ ...base, requested: false, closedAtRequest: true, finished: true });
    expect(u.request).toBeNull();
    expect(u.next.intended).toBe("paused-for-request");
  });
});

describe("G5 words: both languages have every line", () => {
  it("Afrikaans has the same lines as English (language review still needed)", () => {
    const keys = (o: object): string[] =>
      Object.entries(o).flatMap(([k, v]) =>
        typeof v === "object" ? keys(v).map((x) => `${k}.${x}`) : [k],
      );
    expect(keys(parentUpdateWords("af"))).toEqual(keys(parentUpdateWords("en")));
  });
});
