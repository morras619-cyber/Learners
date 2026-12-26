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
);

export const ATTACHED: Record<string, Attached> = {
  // The path of a circuit. The example is broken in another way than the child's question.
  "NST-G6-T3-01-03-Q2": {
    kind: "path",
    broken: "switch",
    read: { en: "2e694a85", af: "09de0275" },
  },
  "NST-G6-T3-01-03-Q3": {
    kind: "path",
    broken: "switch",
    read: { en: "b240574b", af: "2ab64af6" },
  },
  "NST-G6-T3-01-03-Q7": {
    kind: "path",
    broken: "switch",
    read: { en: "dece0067", af: "c85d71e9" },
  },
  "NST-G6-T3-01-03-Q4": {
    kind: "path",
    broken: "switch",
    noSameEnd: true,
    read: { en: "a3d97988", af: "4fcb33b1" },
  },
  "NST-G6-T3-01-04-Q1": { kind: "path", broken: "wire", read: { en: "733b7bcd", af: "33fae025" } },
  "NST-G6-T3-01-04-Q2": { kind: "path", broken: "wire", read: { en: "a49ab2eb", af: "1d32dc0b" } },
  "NST-G6-T3-01-04-Q3": { kind: "path", broken: "wire", read: { en: "67e51d73", af: "2872ae30" } },
  "NST-G6-T3-01-04-Q4": { kind: "path", broken: "wire", read: { en: "118ee22b", af: "36109f0c" } },
  "NST-G6-T3-01-04-Q5": { kind: "path", broken: "wire", read: { en: "4a0ce33e", af: "24b96ed2" } },
  "NST-G6-T3-01-04-Q7": { kind: "path", broken: "wire", read: { en: "f5812fb3", af: "33f8b03b" } },
  "NST-G6-T3-01-04-Q8": { kind: "path", broken: "wire", read: { en: "e845a427", af: "5c8f7a90" } },
  "NST-G6-T3-03-02-Q7": { kind: "path", broken: "wire", read: { en: "3875ed6d", af: "008a04be" } },
  "NST-G5-T3-02-03-Q2": {
    kind: "path",
    broken: "switch",
    read: { en: "72f50afc", af: "ceb9f933" },
  },
  "NST-G5-T3-02-03-Q3": {
    kind: "path",
    broken: "switch",
    read: { en: "0871ee90", af: "08055271" },
  },
  "NST-G5-T3-02-03-Q5": {
    kind: "path",
    broken: "switch",
    read: { en: "d252f38c", af: "305966ef" },
  },
  "NST-G5-T3-02-03-Q7": {
    kind: "path",
    broken: "switch",
    read: { en: "9237caab", af: "78ba1193" },
  },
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
  "NST-G6-T3-01-02-Q7": {
    kind: "energy",
    swap: "motor",
    last: "bulb",
    read: { en: "7a5c0364", af: "1110762b" },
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
  "NST-G5-T3-02-02-Q7": {
    kind: "energy",
    swap: "motor",
    last: "bulb",
    read: { en: "117db010", af: "e7b2df68" },
  },
  // Blocks on a grid map.
  "SSG-G4-T2-01-04-Q1": { kind: "grid", read: { en: "f25e6aa5", af: "bfdddc6f" } },
  "SSG-G4-T2-01-04-Q3": { kind: "grid", read: { en: "19461ca3", af: "e8b92a76" } },
  "SSG-G4-T2-01-04-Q6": { kind: "grid", read: { en: "0bc0fd09", af: "a228799c" } },
  "SSG-G4-T2-01-04-Q7": { kind: "grid", read: { en: "ff8f5d37", af: "4d7c757b" } },
  "SSG-G4-T2-01-04-Q8": { kind: "grid", read: { en: "7b7eedad", af: "511dbfc4" } },
  "SSG-G4-T2-01-04-Q4": { kind: "grid", noAnother: true, read: { en: "00bf6450", af: "f0759f4a" } },
  "SSG-G7-T1-01-03-Q2": { kind: "grid", read: { en: "bfb947ac", af: "3c62eb61" } },
  "SSG-G7-T1-01-03-Q4": { kind: "grid", read: { en: "119953ae", af: "36d39fc9" } },
  "SSG-G7-T1-01-03-Q7": { kind: "grid", read: { en: "e9b80cd9", af: "418dc75e" } },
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
  "SSG-G5-T1-01-02-Q4": { kind: "compass", eight: true, read: { en: "62fcfe2c", af: "21e568a1" } },
  "SSG-G5-T1-01-02-Q5": { kind: "compass", eight: true, read: { en: "497a9861", af: "f609b969" } },
  "SSG-G5-T1-01-02-Q7": { kind: "compass", eight: true, read: { en: "61997e1f", af: "4613c993" } },
  "SSG-G7-T1-01-02-Q2": { kind: "compass", eight: true, read: { en: "0e2de0fd", af: "173993a8" } },
  "SSG-G7-T1-01-02-Q7": { kind: "compass", eight: true, read: { en: "1f646924", af: "55036628" } },
  // Distances: 1 cm stands for so many km. `road`: a line with bends.
  "SSG-G6-T1-01-07-Q1": { kind: "scale", read: { en: "c47fe868", af: "255028e8" } },
  "SSG-G6-T1-01-07-Q6": { kind: "scale", read: { en: "6eb6633d", af: "294502c3" } },
  "SSG-G6-T1-01-07-Q8": { kind: "scale", read: { en: "9e4341a6", af: "663223ba" } },
  "SSG-G6-T1-01-08-Q1": { kind: "scale", read: { en: "a93d5bd2", af: "1c325c1b" } },
  "SSG-G6-T1-01-08-Q3": { kind: "scale", read: { en: "8bfb01da", af: "69785ddd" } },
  "SSG-G6-T1-01-08-Q4": { kind: "scale", read: { en: "0e4a2c3a", af: "ad11cdb6" } },
  "SSG-G6-T1-01-08-Q5": { kind: "scale", read: { en: "37e029d6", af: "b867409f" } },
  "SSG-G6-T1-01-08-Q6": { kind: "scale", read: { en: "c2d9902f", af: "974bd3c2" } },
  "SSG-G6-T1-01-08-Q8": { kind: "scale", read: { en: "5f07973d", af: "45c4d2a0" } },
  "SSG-G7-T1-01-07-Q1": { kind: "scale", read: { en: "9d3fb105", af: "8984bf20" } },
  "SSG-G7-T1-01-07-Q4": { kind: "scale", read: { en: "b9b19b50", af: "6db6836a" } },
  "SSG-G7-T1-01-07-Q5": { kind: "scale", read: { en: "4d84b482", af: "95402555" } },
  "SSG-G7-T1-01-07-Q6": { kind: "scale", read: { en: "c30d5102", af: "2437e418" } },
  "SSG-G7-T1-01-07-Q7": { kind: "scale", read: { en: "574fc2e7", af: "e0fab484" } },
  "SSG-G7-T1-01-08-Q1": { kind: "scale", road: true, read: { en: "7e3db50c", af: "ccc59208" } },
  "SSG-G7-T1-01-08-Q4": { kind: "scale", road: true, read: { en: "1d61f19e", af: "f8889ecb" } },
  "SSG-G7-T1-01-08-Q5": { kind: "scale", road: true, read: { en: "fafeea1d", af: "3510cb02" } },
  "SSG-G7-T1-01-08-Q7": { kind: "scale", road: true, read: { en: "9536cf6e", af: "197a065d" } },
  "SSG-G7-T1-01-09-Q3": { kind: "scale", road: true, read: { en: "2b40be6e", af: "38528fd4" } },
  "SSG-G7-T1-01-09-Q5": { kind: "scale", road: true, read: { en: "b2d06b52", af: "1e90da43" } },
  "SSG-G7-T1-01-09-Q7": { kind: "scale", road: true, read: { en: "e8cca9b2", af: "cf737a3f" } },
  "SSG-G7-T1-01-09-Q8": { kind: "scale", road: true, read: { en: "e9e96219", af: "532a2eae" } },
};
