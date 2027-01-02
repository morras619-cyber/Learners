/** The mix-up contract (UEI, section 3.2), with a made-up example. No real record exists for the app. */
import { describe, expect, it } from "vitest";
import { mixUpSchema, mixUpsSchema, reasonFrom, wordsOf } from "./mix-up";

/** Made up: no such skill or question exists. */
const example = {
  contract: 1,
  id: "counts-the-fence-posts",
  version: 1,
  skill: "EXAMPLE-GAPS",
  statement: "Counts the posts where the spaces between them are asked.",
  source: "none",
  status: "hypothesis",
  shownBy: [{ question: "EXAMPLE-Q1", answer: "b" }],
  mustBeToldApartFrom: ["a slip", "guessing"],
  separatingQuestions: ["EXAMPLE-Q2"],
  neverAbout: [],
  words: { en: "Counting posts, not spaces.", af: "Tel pale, nie spasies nie." },
  teaching: ["lesson-1"],
  reviewer: null,
};
const reviewed = {
  ...example,
  status: "teacher-reviewed",
  reviewer: { role: "teacher", date: "2027-01-01" },
};
const ok = (x: unknown) => mixUpSchema.safeParse(x).success;
const likely = { code: example.id, status: "likely" } as const;

describe("the record", () => {
  it("takes the example, and nothing that says something about the child as a person", () => {
    expect([ok(example), ok(reviewed)]).toEqual([true, true]);
    for (const x of ["conduct", "belief", "family", "self"])
      expect(ok({ ...example, neverAbout: [x] })).toBe(false);
    expect(ok({ ...example, id: "UNKIND_CHOICE" })).toBe(false);
    expect(ok({ ...example, shownBy: [{ question: "LO-G7-T1-01-01-Q1", answer: "a" }] })).toBe(
      false,
    );
  });
  it("is complete, and knows no field of its own", () => {
    for (const key of Object.keys(example))
      expect(ok({ ...example, [key]: undefined }), key).toBe(false);
    expect(ok({ ...example, severity: 3 })).toBe(false);
    expect(ok({ ...reviewed, reviewer: null })).toBe(false);
    expect(ok({ ...reviewed, words: null })).toBe(false);
  });
  it("changes only by a new version", () => {
    const changed = { ...example, statement: "Something else." };
    expect(mixUpsSchema.safeParse([example, changed]).success).toBe(false);
    expect(mixUpsSchema.safeParse([example, { ...changed, version: 2 }]).success).toBe(true);
  });
});

describe("when it may be given as the reason", () => {
  const [hypothesis, real] = [example, reviewed].map((x) => mixUpSchema.parse(x));
  it("only when the check-up rule found it likely", () => {
    expect(reasonFrom(real, likely, "app")).toEqual({ likely: example.id, version: 1 });
    for (const status of ["possible", "grown_out_of"] as const)
      expect(reasonFrom(real, { ...likely, status }, "app")).toBe("not_known");
    expect(reasonFrom(real, { ...likely, code: "another" }, "app")).toBe("not_known");
    expect(reasonFrom(real, undefined, "app")).toBe("not_known");
  });
  it("without a record the reason is not known", () => {
    expect(reasonFrom(undefined, likely, "app")).toBe("not_known");
    expect(wordsOf(undefined, "en")).toBeNull();
  });
  it("a hypothesis is for simulation only, and is never worded for anybody", () => {
    expect(reasonFrom(hypothesis, likely, "app")).toBe("not_known");
    expect(reasonFrom(hypothesis, likely, "simulation")).toEqual({
      likely: example.id,
      version: 1,
    });
    for (const language of ["en", "af"] as const) {
      expect(wordsOf(hypothesis, language)).toBeNull();
      expect(wordsOf({ ...real, status: "retired" }, language)).toBeNull();
      expect(wordsOf(real, language)).toBe(example.words[language]);
    }
  });
  it("without a question that tells it apart it is never likely", () => {
    const blind = { ...real, separatingQuestions: [] };
    for (const use of ["app", "simulation"] as const)
      expect(reasonFrom(blind, likely, use)).toBe("not_known");
    expect(wordsOf(blind, "en")).toBeNull();
    expect(reasonFrom({ ...real, status: "retired" }, likely, "simulation")).toBe("not_known");
  });
});
