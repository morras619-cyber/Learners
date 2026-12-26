/**
 * DX populations (all made up):
 *   - the S1 population, unchanged (default traits: answers exactly as in S1),
 *   - a STRESS population: every S1 guesser again with each new guess style,
 *   - the DX scenarios (data/simulation/dx-scenarios.json), with expectations written before running.
 */
import scenarios from "../../../data/simulation/dx-scenarios.json";
import { population } from "../learner/population";
import { DIMENSIONS, profileSchema, type Profile } from "../learner/profile";
import { DEFAULT_TRAITS, dxTraitsSchema, type DxTraits } from "./learner/dx-learner";
import type { Outcome } from "./system/model";

export type DxMember = { profile: Profile; traits: DxTraits; group: string };
export type Expect = {
  likelyBy?: Record<string, number>;
  acceptable?: Record<string, Outcome[]>;
};
export type Scenario = DxMember & { note: string; expect: Expect };

export function s1Members(): DxMember[] {
  return population().map((profile) => ({ profile, traits: DEFAULT_TRAITS, group: "S1" }));
}

export const GUESS_STYLES: { name: string; traits: Partial<DxTraits> }[] = [
  { name: "plausible+copy", traits: { tapGuess: "plausible", typedGuess: "copy" } },
  { name: "repeat+seen", traits: { tapGuess: "repeat", typedGuess: "seen" } },
  { name: "random+copy", traits: { typedGuess: "copy" } },
];

export function stressMembers(): DxMember[] {
  return population()
    .filter((p) => p.guesser)
    .flatMap((p) =>
      GUESS_STYLES.map((s) => ({
        profile: { ...p, id: `${p.id}~${s.name}` },
        traits: dxTraitsSchema.parse(s.traits),
        group: `stress ${s.name}`,
      })),
    );
}

type Entry = (typeof scenarios.learners)[number] & Record<string, unknown>;

export function scenarioMembers(): Scenario[] {
  return (scenarios.learners as Entry[]).map((e) => {
    const { traits, expect, group, dims, ...rest } = e;
    return {
      profile: profileSchema.parse({
        grade: 6,
        ...rest,
        dims: { ...Object.fromEntries(DIMENSIONS.map((d) => [d, "mid"])), ...(dims ?? {}) },
      }),
      traits: dxTraitsSchema.parse(traits ?? {}),
      group: group as string,
      note: (e.note as string) ?? "",
      expect: (expect ?? {}) as Expect,
    };
  });
}
