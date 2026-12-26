/**
 * #38 verification scenarios whose substance is the Brain's own behaviour, run with synthetic
 * advice (the database scenarios are in planner.db.test.ts). The planner adds no rule here: these
 * tests show it passes the Brain's decisions through and keeps the approved FD-0064 rules.
 */
import { describe, expect, it } from "vitest";
import type { TutorStep } from "../tutor";
import { adviceFromTutor } from "./brain-v43";
import { plan } from "./plan";
import type { BrainAdvice, PlannerFacts } from "./types";

const facts = (brain: BrainAdvice[], over: Partial<PlannerFacts> = {}): PlannerFacts => ({
  today: "2027-03-10",
  dayKind: "instructional",
  allowDraftContent: false,
  subjects: ["MATH", "ENG_HL"],
  classTopics: {},
  brain,
  assessments: [],
  noEvidenceYet: false,
  ...over,
});
const t = (topicId: string, rest: Record<string, unknown>): BrainAdvice =>
  ({ topicId, subjectCode: "MATH", approved: true, brain: "v4.3", ...rest }) as BrainAdvice;
const retention = (topicId: string) =>
  t(topicId, { advice: "activity", kind: "journey", purpose: "retention_check", skillId: "s" });

describe("#38 scenarios (synthetic Brain advice)", () => {
  it("rapid progress through a term: finished topics end in 'completed', the next eligible work leads", () => {
    const p = plan(
      facts([
        t("a", { advice: "done" }),
        t("b", { advice: "done" }),
        t("c", { advice: "activity", kind: "checkup", purpose: "diagnose" }),
      ]),
      "home",
    );
    expect(p.primary).toMatchObject({ topicId: "c" });
    // The next topic in the sequence is known now, so nothing is recorded as "not built" any more.
    const seq = ["a", "b", "c", "d"].map((topicId) => ({
      topicId,
      approved: true,
      hasPractice: true,
      term: 1,
    }));
    const done = {
      ...facts([t("a", { advice: "done" }), t("b", { advice: "done" })]),
      sequences: { MATH: seq },
      termNow: 1,
    };
    expect(plan(done, "home").primary).toMatchObject({ topicId: "c", source: "next_topic" });
    // The end of the sequence: nothing is invented.
    const all = plan({ ...done, sequences: { MATH: seq.slice(0, 2) } }, "home");
    expect(all.situation).toBe("completed");
    expect(all.primary).toBeNull();
  });

  it("missing prerequisite (within the topic): the v4.3 look-back step becomes diagnosis, launched as the Brain said", () => {
    const step: TutorStep = {
      kind: "checkup",
      topicId: "a",
      resume: false,
      why: "look_back",
      skillIds: ["earlier"],
    };
    const advice = adviceFromTutor(
      { topicId: "a", subjectCode: "MATH", approved: true, hasPractice: true },
      step,
    );
    const p = plan(facts([advice]), "home");
    expect(p.primary).toMatchObject({ kind: "checkup", purpose: "diagnose", detail: step });
  });

  it("several overdue retention checks never block classroom learning", () => {
    const p = plan(
      facts(
        [
          retention("a"),
          retention("b"),
          retention("c"),
          t("k", { advice: "not_led", hasPractice: true }),
        ],
        { classTopics: { MATH: "k" } },
      ),
      "home",
    );
    expect(p.primary).toMatchObject({ topicId: "k", classTopic: true });
    // All three memory checks stay as choices, none dropped.
    expect(p.alternatives.filter((c) => c.purpose === "retention_check")).toHaveLength(3);
  });

  it("several overdue retention checks with no class topic: the Brain's own order stands", () => {
    const p = plan(facts([retention("b"), retention("a")]), "home");
    expect(p.primary).toMatchObject({ topicId: "b", purpose: "retention_check" });
    expect(p.chosenBy).toBe("brain_order");
  });

  it("back to automatic: removing the class topic restores the Brain's first step", () => {
    const brain = [retention("a"), t("k", { advice: "not_led", hasPractice: true })];
    expect(plan(facts(brain, { classTopics: { MATH: "k" } }), "home").primary).toMatchObject({
      topicId: "k",
    });
    expect(plan(facts(brain), "home").primary).toMatchObject({ topicId: "a" });
  });

  it("the child chooses another subject: only that subject is answered", () => {
    const p = plan(
      facts([retention("a"), { ...retention("e"), subjectCode: "ENG_HL" } as BrainAdvice]),
      "subject",
      "ENG_HL",
    );
    expect([p.primary, ...p.alternatives].map((c) => c?.subjectCode)).toEqual(["ENG_HL"]);
  });

  it("determinism check: the surfaces share one answer for the same facts (not FD-0064 behaviour 8)", () => {
    const f = facts([
      retention("a"),
      t("b", { advice: "activity", kind: "checkup", purpose: "diagnose" }),
    ]);
    const tops = (["home", "welcome", "mission"] as const).map((s) => plan(f, s).primary?.topicId);
    expect(new Set(tops).size).toBe(1);
  });
});
