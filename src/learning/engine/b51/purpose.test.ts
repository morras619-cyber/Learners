import { describe, expect, it } from "vitest";
import checkKinds from "../../../../data/engine/grade6-fractions-check-kinds.json";
import skillMap from "../../../../data/curriculum/skill-map/maths-skill-map.json";
import diagnostics from "../../../../data/diagnostics/grade6_fractions.json";
import { LEFT_OUT, mixUpBlocked } from "@/learning/packs/grade6-fractions";
import { objectiveAnswerCount } from "@/learning/engine-regression/b51-slice1-checks";
import { servesTeaching } from "./purpose";

const adding = { skill: "FR6-ADDSUB", stepBackSkill: null, mixUp: "ADDS_TOPS_AND_BOTTOMS" };

describe("OQ343: which questions serve what is being taught", () => {
  it("its own skill, the earlier skill it steps back to, and the same mix-up in a related skill", () => {
    expect(servesTeaching(adding, { skill: "FR6-ADDSUB", form: "add-sub" })).toBe("own");
    expect(servesTeaching(adding, { skill: "FR6-MIXED", form: "mixed-add-sub" })).toBe(
      "same-mix-up",
    );
    expect(
      servesTeaching(
        { ...adding, stepBackSkill: "FR5-EQUIV" },
        { skill: "FR5-EQUIV", form: "equiv-choose" },
      ),
    ).toBe("earlier");
  });
  it.each([
    ["a related skill's question that cannot show the mix-up", "FR6-MIXED", "mixed-compare"],
    ["an unrelated skill", "FR6-OF", "of-story"],
    ["an earlier skill the journey never stepped back to", "FR5-EQUIV", "equiv-choose"],
    ["a related skill with an unknown question", "FR6-MIXED", null],
  ])("control: %s does not", (_, skill, form) => {
    expect(servesTeaching(adding, { skill, form })).toBeNull();
  });
  it("control: with no mix-up being taught (a skill gap), only its own skill does", () => {
    const gap = { ...adding, mixUp: null };
    expect(servesTeaching(gap, { skill: "FR6-MIXED", form: "mixed-add-sub" })).toBeNull();
    expect(servesTeaching(gap, { skill: "FR6-ADDSUB", form: "add-sub" })).toBe("own");
  });

  it("the verifier's separately written rule agrees on every mix-up, skill and question kind", () => {
    let related = 0;
    for (const mixUp of [...Object.keys(checkKinds.mixUps), null])
      for (const s of diagnostics.skills)
        for (const q of diagnostics.items)
          for (const stepBackSkill of [null, s.earlier[0] ?? null]) {
            // No journey starts on a blocked mix-up, and none asks a retired question kind.
            if ((mixUp && mixUpBlocked(mixUp)) || q.generator in LEFT_OUT) continue;
            const mine = servesTeaching(
              { skill: s.code, stepBackSkill, mixUp },
              { skill: q.skill, form: q.generator },
            );
            if (mine === "same-mix-up") related++;
            expect(
              objectiveAnswerCount([{ skill: q.skill, form: q.generator }], {
                skill: s.code,
                stepBackSkill,
                focus: mixUp ?? "skill-gap",
              }),
              `${mixUp} ${s.code} ${q.skill}:${q.generator}`,
            ).toBe(mine ? 1 : 0);
          }
    expect(related).toBeGreaterThan(0);
  });

  it("records which cross-skill pairs rest on the mix-up alone, for a teacher (question 329)", () => {
    const linked = (a: string, b: string) =>
      (skillMap.links as { skill?: string; requiresSkill?: string }[]).some(
        (l) => (l.skill === a && l.requiresSkill === b) || (l.skill === b && l.requiresSkill === a),
      );
    // The journeys the pack starts today on a mix-up two skills share, by its first skill.
    expect(linked("FR6-ADDSUB", "FR6-MIXED")).toBe(true);
    expect(linked("FR6-COMPARE", "FR6-EQUIV")).toBe(false);
  });
});
