/**
 * The eight SIMULATED children of A-B51-4 (founder, 25 December 2026; FD-0086): what each made-up
 * child brings, and how teaching that really reached them changes their answers. Used by the engine
 * test (src/learning/engine-regression/b51-learners.engine-regression.test.ts) and by the local
 * demonstration (demo-learners.ts). The rules are invented, not measured: they show that the
 * software answers each child's own evidence, never that the app helps real children learn.
 */
import type { Profile } from "./synthetic-child";

export const SKILL = "FR6-ADDSUB";
export const MIX = "ADDS_TOPS_AND_BOTTOMS";

/** What the driver tells a child's rule about the teaching that really reached it. */
export type Met = {
  /** The first day explanation A, or B, reached the child (read or taken part in). */
  a: number | null;
  b: number | null;
  /** The last day any teaching of the journey reached the child. */
  taught: number;
  practised: number;
  /** The last day the child worked on the skill and still knew it. */
  last: number;
  /** The day the child lost it again (null: has it). */
  lost: number | null;
};
export type Kind = {
  name: string;
  about: string;
  profile: (met: Met) => Omit<Profile, "name">;
  /** The days on which the child starts a teaching sitting and then chooses to stop. */
  stopsOn?: number[];
};

const onSkill = (skill: string | undefined) => skill === SKILL || skill === "FR6-MIXED";

export const KINDS: Kind[] = [
  {
    name: "Zinzi",
    about: "improves at once, after a genuinely different explanation",
    profile: (m) => ({ gap: {}, behave: (x) => (onSkill(x.skill) && m.b === null ? MIX : null) }),
  },
  {
    name: "Bongi",
    about: "improves gradually: more and more answers right with each day's practice",
    profile: (m) => ({
      gap: {},
      behave: (x) => {
        if (!onSkill(x.skill)) return null;
        m.practised++;
        if (m.a === null) return MIX;
        const share = Math.min(1, (x.day - m.a) / 14);
        return ((m.practised * 7) % 10) / 10 < share ? "right" : MIX;
      },
    }),
  },
  {
    name: "Marike",
    about: "keeps struggling whatever is taught",
    profile: () => ({ gap: {}, behave: (x) => (onSkill(x.skill) ? MIX : null) }),
  },
  {
    name: "Lerato",
    about: "is missing an earlier idea; once it is taught, the later skill can be learnt",
    profile: () => ({
      gap: {
        EQUIV_CHANGES_ONE_PART: ["FR6-EQUIV"],
        NO_COMMON_DENOMINATOR: ["FR6-EQUIV", "FR6-ADDSUB"],
      },
    }),
  },
  {
    name: "Fikile",
    about: "understands, then forgets after days without practice (no mix-up behind it)",
    profile: (m) => ({
      gap: {},
      behave: (x) => {
        if (!onSkill(x.skill)) return null;
        if (m.a === null) return MIX;
        // Four days without it is enough to lose it, once; teaching it again brings it back.
        if (m.lost === null && m.last > 0 && x.day - m.last >= 4) m.lost = x.day;
        const gone = m.lost !== null && m.taught <= m.lost;
        if (!gone) m.last = m.lost === null ? x.day : 0;
        return gone ? "plain" : "right";
      },
    }),
  },
  {
    name: "Hanna",
    about: "succeeds only when a hint or an example comes first",
    profile: () => ({
      gap: {},
      takesHints: true,
      behave: (x) =>
        !onSkill(x.skill) ? null : x.item.hintBefore || x.item.exampleShown ? "right" : MIX,
    }),
  },
  {
    name: "Sam",
    about: "chooses to stop on two days, comes back, and learns",
    profile: (m) => ({ gap: {}, behave: (x) => (onSkill(x.skill) && m.b === null ? MIX : null) }),
    stopsOn: [4, 6],
  },
  {
    name: "Rudi",
    about: "gets over a mix-up, and the same mix-up truly comes back later",
    profile: (m) => ({
      gap: {},
      behave: (x) => {
        if (!onSkill(x.skill)) return null;
        if (m.a === null) return MIX;
        if (m.b !== null) return "right";
        // Two weeks on, the old mix-up is back, and stays until the other explanation is given.
        return x.day >= m.a + 13 ? MIX : "right";
      },
    }),
  },
];
