/**
 * The questions with a subject lesson (DRAFT), each read by hand in English and Afrikaans on 26 December
 * 2026. The `read` prints come from `scripts/review/subject-lessons.ts --print`: change one only after
 * reading the changed question next to its lesson. See index.ts.
 */
import type { EnergyOptions, PathOptions } from "./circuit-lessons";
import type { TownOptions } from "./map-lessons";

export type Attached = { read: { en: string; af: string } } & (
  | ({ kind: "path" } & PathOptions)
  | { kind: "gap" }
  | ({ kind: "energy" } & EnergyOptions)
  | ({ kind: "grid" | "compass" } & Omit<TownOptions, "town">)
  | { kind: "scale"; road?: true }
  | { kind: "timeline"; undated?: true }
  | { kind: "source"; object?: true }
  | { kind: "compare" }
  | { kind: "budget"; stall?: true }
  | { kind: "lever" }
  | { kind: "food" }
  | { kind: "leverClass"; own: "broom" | "suitcase" }
);

export const ATTACHED: Record<string, Attached> = {
  // The path of a circuit. The example is broken in another way than the child's question.
  "NST-G6-T3-01-03-Q2": {
    kind: "path",
    read: { en: "2e694a85", af: "09de0275" },
  },
  "NST-G6-T3-01-03-Q3": {
    kind: "path",
    read: { en: "b240574b", af: "2ab64af6" },
  },
  "NST-G6-T3-01-03-Q7": {
    kind: "path",
    read: { en: "dece0067", af: "c85d71e9" },
  },
  "NST-G6-T3-01-03-Q4": {
    kind: "path",
    noSameEnd: true,
    read: { en: "a3d97988", af: "4fcb33b1" },
  },
  "NST-G6-T3-01-04-Q4": { kind: "path", read: { en: "118ee22b", af: "36109f0c" } },
  "NST-G6-T3-01-04-Q5": { kind: "path", read: { en: "4a0ce33e", af: "24b96ed2" } },
  "NST-G6-T3-03-02-Q7": { kind: "path", read: { en: "3875ed6d", af: "008a04be" } },
  // What closes a gap: conductors and insulators. The things to test are chosen in index.ts.
  "NST-G6-T3-02-01-Q3": { kind: "gap", read: { en: "a7ef7740", af: "5ac00fc0" } },
  "NST-G6-T3-02-01-Q4": { kind: "gap", read: { en: "3f87bd66", af: "c2750856" } },
  "NST-G6-T3-02-01-Q5": { kind: "gap", read: { en: "1bf9c8c5", af: "57605269" } },
  "NST-G6-T3-02-01-Q6": { kind: "gap", read: { en: "d93a00bb", af: "a7127206" } },
  "NST-G6-T3-02-01-Q7": { kind: "gap", read: { en: "130307ab", af: "2f03ef82" } },
  "NST-G6-T3-02-01-Q8": { kind: "gap", read: { en: "8f142ec6", af: "e3204e0b" } },
  "NST-G6-T3-02-02-Q2": { kind: "gap", read: { en: "1ed869eb", af: "e121f067" } },
  "NST-G6-T3-02-02-Q3": { kind: "gap", read: { en: "41753b60", af: "f3f73a7a" } },
  "NST-G6-T3-02-02-Q4": { kind: "gap", read: { en: "25db308a", af: "2642c192" } },
  "NST-G6-T3-02-02-Q5": { kind: "gap", read: { en: "062e30dd", af: "2b19cc98" } },
  "NST-G6-T3-02-02-Q7": { kind: "gap", read: { en: "9f811769", af: "705e8fcc" } },
  "NST-G6-T3-02-03-Q1": { kind: "gap", read: { en: "e8c2e290", af: "4580d2aa" } },
  "NST-G6-T3-02-03-Q2": { kind: "gap", read: { en: "0ec74eca", af: "52606f52" } },
  "NST-G6-T3-02-03-Q4": { kind: "gap", read: { en: "db0ca6a0", af: "1bcce27c" } },
  "NST-G6-T3-02-03-Q6": { kind: "gap", read: { en: "964f8e69", af: "b12e168a" } },
  "NST-G6-T3-02-03-Q8": { kind: "gap", read: { en: "3132045d", af: "b9ad050f" } },
  // Who gives, who passes on, who uses the energy.
  "NST-G6-T3-01-01-Q3": {
    kind: "energy",
    swap: "motor",
    last: "buzzer",
    read: { en: "e39983d5", af: "3a8c9b35" },
  },
  "NST-G6-T3-01-01-Q4": {
    kind: "energy",
    swap: "motor",
    last: "bulb",
    read: { en: "1b237bd6", af: "977cc7bd" },
  },
  "NST-G6-T3-01-02-Q1": {
    kind: "energy",
    swap: "motor",
    last: "buzzer",
    read: { en: "45ba7ff6", af: "524df487" },
  },
  "NST-G6-T3-01-02-Q3": {
    kind: "energy",
    swap: "motor",
    last: "bulb",
    read: { en: "3c631cc4", af: "b7859e1f" },
  },
  "NST-G6-T3-01-02-Q5": {
    kind: "energy",
    swap: "buzzer",
    last: "bulb",
    read: { en: "b19a53c5", af: "6dc100e4" },
  },
  "NST-G6-T3-01-02-Q6": {
    kind: "energy",
    swap: "motor",
    last: "buzzer",
    read: { en: "9660c2f8", af: "5a31fbf8" },
  },
  "NST-G6-T3-01-02-Q8": {
    kind: "energy",
    swap: "motor",
    last: "buzzer",
    read: { en: "d528c60a", af: "600c35ee" },
  },
  "NST-G6-T3-03-02-Q6": {
    kind: "energy",
    swap: "buzzer",
    last: "bulb",
    read: { en: "2c9a450d", af: "e85d99b5" },
  },
  "NST-G5-T3-02-02-Q4": {
    kind: "energy",
    swap: "motor",
    last: "buzzer",
    read: { en: "d2454a99", af: "6e9748a3" },
  },
  "NST-G5-T3-02-02-Q5": {
    kind: "energy",
    swap: "motor",
    last: "buzzer",
    read: { en: "49dac576", af: "fb58b203" },
  },
  // Blocks on a grid map.
  "SSG-G4-T2-01-04-Q1": { kind: "grid", read: { en: "f25e6aa5", af: "bfdddc6f" } },
  "SSG-G4-T2-01-04-Q3": { kind: "grid", read: { en: "19461ca3", af: "e8b92a76" } },
  "SSG-G4-T2-01-04-Q6": { kind: "grid", read: { en: "0bc0fd09", af: "a228799c" } },
  "SSG-G4-T2-01-04-Q7": { kind: "grid", read: { en: "ff8f5d37", af: "4d7c757b" } },
  "SSG-G4-T2-01-04-Q4": { kind: "grid", noAnother: true, read: { en: "00bf6450", af: "f0759f4a" } },
  "SSG-G7-T1-01-03-Q2": { kind: "grid", read: { en: "bfb947ac", af: "3c62eb61" } },
  "SSG-G7-T1-01-03-Q4": { kind: "grid", read: { en: "119953ae", af: "36d39fc9" } },
  // Directions on a map.
  "SSG-G4-T2-01-04-Q5": { kind: "compass", read: { en: "615be6e9", af: "1fbe580e" } },
  "SSG-G4-T2-01-05-Q4": { kind: "compass", read: { en: "123fe20d", af: "b73e1df5" } },
  "SSG-G4-T2-01-05-Q5": {
    kind: "compass",
    noAnother: true,
    read: { en: "8cb3acd4", af: "bec843af" },
  },
  "SSG-G4-T2-01-05-Q6": { kind: "compass", read: { en: "9421bbf8", af: "d1e9dfd5" } },
  "SSG-G4-T2-01-05-Q8": { kind: "compass", read: { en: "b4d41cd1", af: "81d7ea7a" } },
  "SSG-G5-T1-01-02-Q3": { kind: "compass", eight: true, read: { en: "9a1a0b60", af: "df2c5c5b" } },
  "SSG-G5-T1-01-02-Q7": { kind: "compass", eight: true, read: { en: "61997e1f", af: "4613c993" } },
  "SSG-G7-T1-01-02-Q2": { kind: "compass", eight: true, read: { en: "0e2de0fd", af: "173993a8" } },
  "SSG-G7-T1-01-02-Q7": { kind: "compass", eight: true, read: { en: "1f646924", af: "55036628" } },
  // Distances: 1 cm stands for so many km. `road`: a line with bends.
  "SSG-G6-T1-01-07-Q1": { kind: "scale", read: { en: "c47fe868", af: "255028e8" } },
  "SSG-G6-T1-01-07-Q8": { kind: "scale", read: { en: "9e4341a6", af: "663223ba" } },
  "SSG-G6-T1-01-08-Q1": { kind: "scale", read: { en: "a93d5bd2", af: "1c325c1b" } },
  "SSG-G6-T1-01-08-Q4": { kind: "scale", read: { en: "0e4a2c3a", af: "ad11cdb6" } },
  "SSG-G6-T1-01-08-Q5": { kind: "scale", read: { en: "37e029d6", af: "b867409f" } },
  "SSG-G7-T1-01-07-Q1": { kind: "scale", read: { en: "9d3fb105", af: "8984bf20" } },
  "SSG-G7-T1-01-07-Q4": { kind: "scale", read: { en: "b9b19b50", af: "6db6836a" } },
  "SSG-G7-T1-01-07-Q5": { kind: "scale", read: { en: "4d84b482", af: "95402555" } },
  "SSG-G7-T1-01-07-Q6": { kind: "scale", read: { en: "c30d5102", af: "2437e418" } },
  "SSG-G7-T1-01-08-Q1": { kind: "scale", road: true, read: { en: "7e3db50c", af: "ccc59208" } },
  "SSG-G7-T1-01-08-Q4": { kind: "scale", road: true, read: { en: "1d61f19e", af: "f8889ecb" } },
  "SSG-G7-T1-01-08-Q7": { kind: "scale", road: true, read: { en: "9536cf6e", af: "197a065d" } },
  "SSG-G7-T1-01-09-Q8": { kind: "scale", road: true, read: { en: "e9e96219", af: "532a2eae" } },

  // History: a line of time. `undated`: the question has cards without a year.
  "SSH-G4-T1-01-03-Q4": { kind: "timeline", read: { en: "4c3e6eb2", af: "47f65af4" } },
  "SSH-G6-T2-01-07-Q1": { kind: "timeline", read: { en: "4430854f", af: "7106f87a" } },
  "SSH-G6-T3-01-09-Q3": { kind: "timeline", read: { en: "33a8954e", af: "e8cf8727" } },
  "SSH-G7-T2-01-01-Q5": { kind: "timeline", read: { en: "741992a8", af: "f4fff06c" } },
  "SSH-G7-T4-01-01-Q1": { kind: "timeline", read: { en: "1617bba2", af: "16bf57db" } },
  "SSH-G4-T2-01-03-Q2": {
    kind: "timeline",
    undated: true,
    read: { en: "b53bf530", af: "62d79cbb" },
  },
  "SSH-G7-T1-01-03-Q8": {
    kind: "timeline",
    undated: true,
    read: { en: "29e37987", af: "bd871fea" },
  },
  "SSH-G7-T2-01-05-Q6": {
    kind: "timeline",
    undated: true,
    read: { en: "160175bb", af: "6f033cf1" },
  },
  "SSH-G7-T4-01-03-Q8": {
    kind: "timeline",
    undated: true,
    read: { en: "98a91ace", af: "185c10cc" },
  },

  // History: what a source shows and what is only a guess.
  "SSH-G4-T1-01-02-Q4": { kind: "source", read: { en: "2e51e1f7", af: "81302d07" } },
  "SSH-G4-T1-01-02-Q6": { kind: "source", read: { en: "6a015845", af: "a5d9f5fe" } },
  "SSH-G4-T1-01-03-Q6": { kind: "source", read: { en: "4f252197", af: "8d313012" } },
  "SSH-G4-T1-01-05-Q8": { kind: "source", object: true, read: { en: "26735ce1", af: "38ecf292" } },

  // History: who wrote it, and whose side is missing.
  "SSH-G4-T1-01-03-Q8": { kind: "compare", read: { en: "09c00f97", af: "e48bb6b6" } },
  "SSH-G6-T2-01-08-Q5": { kind: "compare", read: { en: "ba6288da", af: "6b850b35" } },

  // EMS: a plan that must balance, for a learner's month or for a stall.
  "EMS-G7-T2-04-01-Q2": { kind: "budget", read: { en: "5cd01143", af: "d35225ad" } },
  "EMS-G7-T2-04-01-Q3": { kind: "budget", read: { en: "4be19b04", af: "1ab2ac63" } },
  "EMS-G7-T2-04-01-Q6": { kind: "budget", read: { en: "f88b5261", af: "285675fc" } },
  "EMS-G7-T2-04-01-Q7": { kind: "budget", read: { en: "ec43600d", af: "e4008150" } },
  "EMS-G7-T2-04-02-Q7": { kind: "budget", read: { en: "8c0ad30c", af: "c52f9867" } },
  "EMS-G7-T2-02-02-Q6": { kind: "budget", stall: true, read: { en: "a2ee654f", af: "74b40936" } },
  "EMS-G7-T2-03-02-Q2": { kind: "budget", stall: true, read: { en: "6d181c6d", af: "fb293d73" } },
  "EMS-G7-T2-03-02-Q4": { kind: "budget", stall: true, read: { en: "3b63d4ad", af: "d520e16d" } },
  "EMS-G7-T2-03-02-Q5": { kind: "budget", stall: true, read: { en: "8c37965f", af: "fc009aeb" } },
  "EMS-G7-T2-03-02-Q7": { kind: "budget", stall: true, read: { en: "7b38684f", af: "16d84800" } },
  "EMS-G7-T2-04-02-Q2": { kind: "budget", stall: true, read: { en: "f95ad853", af: "79b4bbd7" } },
  "EMS-G7-T2-04-02-Q4": { kind: "budget", stall: true, read: { en: "7f11a8fd", af: "f4ed2368" } },
  "EMS-G7-T3-02-06-Q8": { kind: "budget", stall: true, read: { en: "61bb5867", af: "7a6b89b4" } },

  // Technology: where the pivot of a lever must be, and what it gains.
  "TECH-G7-T1-02-01-Q3": { kind: "lever", read: { en: "278c18a5", af: "5551da8f" } },
  "TECH-G7-T1-02-01-Q4": { kind: "lever", read: { en: "4cb08803", af: "fa7d05e9" } },
  "TECH-G7-T1-02-01-Q5": { kind: "lever", read: { en: "895a5cd9", af: "a5965465" } },
  "TECH-G7-T1-02-01-Q6": { kind: "lever", read: { en: "d583533e", af: "4fec8420" } },
  "TECH-G7-T3-04-01-Q3": { kind: "lever", read: { en: "b5c58c39", af: "d6f6b895" } },
  "TECH-G7-T3-07-01-Q5": { kind: "lever", read: { en: "d02c5149", af: "b4a0b063" } },
  // Technology: what is in the middle of a tool.
  "TECH-G7-T1-02-01-Q7": {
    kind: "leverClass",
    own: "broom",
    read: { en: "de328a3b", af: "f095fe84" },
  },
  "TECH-G7-T1-02-02-Q1": {
    kind: "leverClass",
    own: "broom",
    read: { en: "21151fa4", af: "0da3be3b" },
  },
  "TECH-G7-T1-02-02-Q2": {
    kind: "leverClass",
    own: "suitcase",
    read: { en: "73491996", af: "1b797066" },
  },
  "TECH-G7-T1-02-02-Q3": {
    kind: "leverClass",
    own: "broom",
    read: { en: "9253a05b", af: "53757b0f" },
  },
  "TECH-G7-T1-02-02-Q4": {
    kind: "leverClass",
    own: "broom",
    read: { en: "c80f9235", af: "53d1a999" },
  },
  "TECH-G7-T1-02-02-Q5": {
    kind: "leverClass",
    own: "suitcase",
    read: { en: "a53e5c74", af: "0023cd38" },
  },
  "TECH-G7-T1-02-02-Q7": {
    kind: "leverClass",
    own: "broom",
    read: { en: "b202203e", af: "c6d43231" },
  },
  "TECH-G7-T3-07-01-Q2": {
    kind: "leverClass",
    own: "broom",
    read: { en: "143229e3", af: "88101742" },
  },

  // Life and living: who eats whom, and where the energy goes.
  "NST-G5-T1-04-03-Q2": { kind: "food", read: { en: "4358f44f", af: "615f4548" } },
  "NST-G5-T1-04-03-Q3": { kind: "food", read: { en: "8d56ce8a", af: "faf0a4c3" } },
  "NST-G5-T1-04-03-Q8": { kind: "food", read: { en: "279d7b39", af: "2399a46b" } },
  "NST-G5-T1-04-04-Q4": { kind: "food", read: { en: "5169f0e7", af: "b9533763" } },
  "NST-G5-T1-04-04-Q5": { kind: "food", read: { en: "54304788", af: "06665626" } },
  "NST-G5-T1-04-04-Q6": { kind: "food", read: { en: "ec6827f2", af: "76667043" } },
  "NST-G5-T1-04-04-Q7": { kind: "food", read: { en: "98b3e949", af: "e2df70f1" } },
  "NST-G5-T1-04-05-Q1": { kind: "food", read: { en: "d58ed7a4", af: "ee9dbfc3" } },
  "NST-G5-T1-04-05-Q2": { kind: "food", read: { en: "f0179a2f", af: "a2473dfe" } },
  "NST-G5-T1-04-05-Q3": { kind: "food", read: { en: "0b81292c", af: "22757066" } },
  "NST-G5-T1-04-05-Q4": { kind: "food", read: { en: "5f3870c9", af: "9de297fe" } },
  "NST-G5-T1-04-05-Q5": { kind: "food", read: { en: "0c1aa455", af: "1fd78ef5" } },
  "NST-G5-T1-04-05-Q6": { kind: "food", read: { en: "bb37fd30", af: "26b2bf1a" } },
  "NST-G5-T1-04-05-Q7": { kind: "food", read: { en: "39afec9d", af: "10fa923d" } },
  "NST-G5-T1-04-06-Q1": { kind: "food", read: { en: "26583374", af: "1f280bfe" } },
  "NST-G5-T1-04-06-Q2": { kind: "food", read: { en: "e73053ba", af: "569aa5df" } },
  "NST-G5-T1-04-06-Q3": { kind: "food", read: { en: "6f1aa391", af: "bcf23917" } },
  "NST-G5-T1-04-06-Q5": { kind: "food", read: { en: "6ae564f5", af: "3dac8e7f" } },
  "NST-G5-T1-04-06-Q6": { kind: "food", read: { en: "f77cec9a", af: "438d1d73" } },
  "NST-G5-T1-04-06-Q7": { kind: "food", read: { en: "d70f4ec0", af: "c99f5b03" } },
  "NST-G5-T1-04-06-Q8": { kind: "food", read: { en: "a25059f6", af: "2ca16c05" } },
  "NST-G6-T1-04-04-Q4": { kind: "food", read: { en: "096c7d63", af: "01dbc3ab" } },
  "NST-G6-T1-04-04-Q5": { kind: "food", read: { en: "16f8adcf", af: "5eb873e4" } },
  "NST-G6-T1-04-04-Q6": { kind: "food", read: { en: "c0bb7696", af: "17937416" } },
  "NST-G6-T1-04-04-Q8": { kind: "food", read: { en: "17c80300", af: "6701525f" } },
  "NST-G6-T1-04-05-Q1": { kind: "food", read: { en: "f548fe8d", af: "c1bfe727" } },
};
