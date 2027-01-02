/**
 * The questions with a subject lesson (DRAFT), each read by hand in English and Afrikaans on 26 December
 * 2026. The `read` prints come from `scripts/review/subject-lessons.ts --print`: change one only after
 * reading the changed question next to its lesson. See index.ts.
 * 2 January 2027 (FD-0140): Afrikaans wording of some questions changed (mostly word order), read again.
 */
import type { LeverAlone } from "./lever-lessons";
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
  | { kind: "leverClass"; own: LeverAlone }
);

export const ATTACHED: Record<string, Attached> = {
  // The path of a circuit. The example is broken in another way than the child's question.
  "NST-G6-T3-01-03-Q2": {
    kind: "path",
    read: { en: "f1a045c8a0a7844d", af: "fe6e4d0dc5f478fd" },
  },
  "NST-G6-T3-01-03-Q3": {
    kind: "path",
    read: { en: "0d2b41c2cff4794a", af: "a17ffe2f48579a93" },
  },
  "NST-G6-T3-01-03-Q7": {
    kind: "path",
    read: { en: "6471c9992de71ae9", af: "fd1a04c9c50ff762" },
  },
  "NST-G6-T3-01-03-Q4": {
    kind: "path",
    noSameEnd: true,
    read: { en: "734bd4cce82942ae", af: "fd10b404767e467c" },
  },
  "NST-G6-T3-01-04-Q4": { kind: "path", read: { en: "06be4d73f4c3885a", af: "3340b2d40f5e15a5" } },
  "NST-G6-T3-01-04-Q5": { kind: "path", read: { en: "877c41fa2c43347e", af: "eba719eafe465281" } },
  "NST-G6-T3-03-02-Q7": { kind: "path", read: { en: "2494070d07162d48", af: "74f17c375654e5d3" } },
  // What closes a gap: conductors and insulators. The things to test are chosen in index.ts.
  "NST-G6-T3-02-01-Q3": { kind: "gap", read: { en: "eef41eddd5b245e8", af: "4a26db5f814d5f1a" } },
  "NST-G6-T3-02-01-Q4": { kind: "gap", read: { en: "b718670181dad8e6", af: "021362600ab962f2" } },
  "NST-G6-T3-02-01-Q5": { kind: "gap", read: { en: "4ee2f4d9de934c46", af: "9da5e11d9509989f" } },
  "NST-G6-T3-02-01-Q6": { kind: "gap", read: { en: "07bfc31b03322b3c", af: "20977bc934750982" } },
  "NST-G6-T3-02-01-Q7": { kind: "gap", read: { en: "8b696eaa1643a796", af: "d1c1f6f1860433b5" } },
  "NST-G6-T3-02-01-Q8": { kind: "gap", read: { en: "edee9b7080fb9894", af: "c1d2ace571ea5589" } },
  "NST-G6-T3-02-02-Q2": { kind: "gap", read: { en: "4eb986e536df824c", af: "216f55858404d55a" } },
  "NST-G6-T3-02-02-Q3": { kind: "gap", read: { en: "e7cf0bf9efdf0c7c", af: "e52fa0c5095884ad" } },
  "NST-G6-T3-02-02-Q4": { kind: "gap", read: { en: "d31761d5566ef5bf", af: "f1f9dacd8ec4b108" } },
  "NST-G6-T3-02-02-Q5": { kind: "gap", read: { en: "118ba14c4624e635", af: "7cb75fef0dad52b9" } },
  "NST-G6-T3-02-02-Q7": { kind: "gap", read: { en: "f91cc04ae78f2332", af: "e59c6c6bd9d81677" } },
  "NST-G6-T3-02-03-Q1": { kind: "gap", read: { en: "7cf9ebdd2cdabe8d", af: "e96d24634b473ba7" } },
  "NST-G6-T3-02-03-Q2": { kind: "gap", read: { en: "f4830af4e924ccc5", af: "d32c1113bd7f5d52" } },
  "NST-G6-T3-02-03-Q4": { kind: "gap", read: { en: "6b2454091d916287", af: "302600b8e18a5bd4" } },
  "NST-G6-T3-02-03-Q6": { kind: "gap", read: { en: "ca910aa8b47d9239", af: "c034b6edfb9959fb" } },
  "NST-G6-T3-02-03-Q8": { kind: "gap", read: { en: "44d9f35cf97d1b2f", af: "e300ede250569ce8" } },
  // Who gives, who passes on, who uses the energy.
  "NST-G6-T3-01-01-Q3": {
    kind: "energy",
    swap: "motor",
    last: "buzzer",
    read: { en: "f757a26aa5b6d8ba", af: "5fb2481623b2cfb3" },
  },
  "NST-G6-T3-01-01-Q4": {
    kind: "energy",
    swap: "motor",
    last: "bulb",
    read: { en: "569da454f5c5fe5d", af: "f45302106de29ad5" },
  },
  "NST-G6-T3-01-02-Q1": {
    kind: "energy",
    swap: "motor",
    last: "buzzer",
    read: { en: "6daf0e7886d9ef9c", af: "d00b6b8c18e82da3" },
  },
  "NST-G6-T3-01-02-Q3": {
    kind: "energy",
    swap: "motor",
    last: "bulb",
    read: { en: "bb85da678f165463", af: "b3c60db034c1f271" },
  },
  "NST-G6-T3-01-02-Q5": {
    kind: "energy",
    swap: "buzzer",
    last: "bulb",
    read: { en: "ba91e25e52fc6f78", af: "7fbb147f8e310554" },
  },
  "NST-G6-T3-01-02-Q6": {
    kind: "energy",
    swap: "motor",
    last: "buzzer",
    read: { en: "ff558c9c2d7c2d7f", af: "f077932dd969d883" },
  },
  "NST-G6-T3-01-02-Q8": {
    kind: "energy",
    swap: "motor",
    last: "buzzer",
    read: { en: "f4cf180eee47190e", af: "3badf391608d3aeb" },
  },
  "NST-G6-T3-03-02-Q6": {
    kind: "energy",
    swap: "buzzer",
    last: "bulb",
    read: { en: "9b6f82f6f3023443", af: "37ea0d0a8c9cba3a" },
  },
  "NST-G5-T3-02-02-Q4": {
    kind: "energy",
    swap: "motor",
    last: "buzzer",
    read: { en: "48b3b6f196ea52e3", af: "daa96bc814b74051" },
  },
  "NST-G5-T3-02-02-Q5": {
    kind: "energy",
    swap: "motor",
    last: "buzzer",
    read: { en: "f3f1c2f98b029abb", af: "a66bd797e8519c39" },
  },
  // Blocks on a grid map.
  "SSG-G4-T2-01-04-Q1": { kind: "grid", read: { en: "7e822998bfe3e9d9", af: "d4ade637105ce87c" } },
  "SSG-G4-T2-01-04-Q3": { kind: "grid", read: { en: "71f13bfd7b577219", af: "598c6ef027eae0c8" } },
  "SSG-G4-T2-01-04-Q6": { kind: "grid", read: { en: "952c57623af4288e", af: "dbb246a2c23436f8" } },
  "SSG-G4-T2-01-04-Q7": { kind: "grid", read: { en: "b191a9a06bdc0d69", af: "f7229c2cb9659638" } },
  "SSG-G4-T2-01-04-Q4": {
    kind: "grid",
    noAnother: true,
    read: { en: "f9c51e57e94443fa", af: "6f8e8b87e352917b" },
  },
  "SSG-G7-T1-01-03-Q2": { kind: "grid", read: { en: "a68f9aa62f09a68b", af: "d5f418affbacddf4" } },
  "SSG-G7-T1-01-03-Q4": { kind: "grid", read: { en: "fd32623b0aac3020", af: "d7ffbdac2b36be30" } },
  // Directions on a map.
  "SSG-G4-T2-01-04-Q5": {
    kind: "compass",
    read: { en: "a2f8b2b805f224fa", af: "b5fc2cd771e1a7df" },
  },
  "SSG-G4-T2-01-05-Q4": {
    kind: "compass",
    read: { en: "46566ac5e58d4138", af: "93d17b25a98ba056" },
  },
  "SSG-G4-T2-01-05-Q5": {
    kind: "compass",
    noAnother: true,
    opposite: true,
    read: { en: "7046abfe368a373c", af: "ed0df138e481cd17" },
  },
  "SSG-G4-T2-01-05-Q6": {
    kind: "compass",
    read: { en: "9ab665b5c3588c70", af: "d5be41f4751b08bc" },
  },
  "SSG-G4-T2-01-05-Q8": {
    kind: "compass",
    read: { en: "3e709ea63c90780c", af: "2253b150d085d8a8" },
  },
  "SSG-G5-T1-01-02-Q3": {
    kind: "compass",
    eight: true,
    read: { en: "0fe2bdc3a31adb27", af: "8cd93313b2274423" },
  },
  "SSG-G5-T1-01-02-Q7": {
    kind: "compass",
    eight: true,
    read: { en: "4f4f1f305d2c89b5", af: "d429ea12a1b4b318" },
  },
  "SSG-G7-T1-01-02-Q2": {
    kind: "compass",
    eight: true,
    read: { en: "dfe2b67b2a91b998", af: "8fca9c2c43de06d7" },
  },
  "SSG-G7-T1-01-02-Q7": {
    kind: "compass",
    eight: true,
    read: { en: "f53b7efd2e6de8f3", af: "061370502a700ae7" },
  },
  // Distances: 1 cm stands for so many km. `road`: a line with bends.
  "SSG-G6-T1-01-07-Q1": { kind: "scale", read: { en: "fbace59fe80f1bd9", af: "79c80298c0dffd7f" } },
  "SSG-G6-T1-01-07-Q8": { kind: "scale", read: { en: "1e77cbb605339624", af: "127d3591051981e6" } },
  "SSG-G6-T1-01-08-Q1": { kind: "scale", read: { en: "276f52fe67815941", af: "5c971c2d99450319" } },
  "SSG-G6-T1-01-08-Q4": { kind: "scale", read: { en: "bc33db4d9fd0ace2", af: "cb907ae22b8d010a" } },
  "SSG-G6-T1-01-08-Q5": { kind: "scale", read: { en: "0848d814c40f33ce", af: "1e53822535b0fb93" } },
  "SSG-G7-T1-01-07-Q1": { kind: "scale", read: { en: "e29e4092a3ed3946", af: "83e5a6107cb745e2" } },
  "SSG-G7-T1-01-07-Q4": { kind: "scale", read: { en: "45d3b09098dc22a0", af: "a13b0bedacbe18be" } },
  "SSG-G7-T1-01-07-Q5": { kind: "scale", read: { en: "07ff1ea21d729042", af: "216951de0401e060" } },
  "SSG-G7-T1-01-07-Q6": { kind: "scale", read: { en: "4a66a84ee0dd57a3", af: "91145ed7daebbfee" } },
  "SSG-G7-T1-01-08-Q1": {
    kind: "scale",
    road: true,
    read: { en: "0e046a4885ddb023", af: "b8614a9004ad0095" },
  },
  "SSG-G7-T1-01-08-Q4": {
    kind: "scale",
    road: true,
    read: { en: "ccdc7578a958311e", af: "7d0fb40d1209c350" },
  },
  "SSG-G7-T1-01-08-Q7": {
    kind: "scale",
    road: true,
    read: { en: "62e439881d1779a3", af: "a9eae38eb2d95032" },
  },
  "SSG-G7-T1-01-09-Q8": {
    kind: "scale",
    road: true,
    read: { en: "34fe2897e6404ac3", af: "b95c55e78aa6e809" },
  },

  // History: a line of time. `undated`: the question has cards without a year.
  "SSH-G4-T1-01-03-Q4": {
    kind: "timeline",
    read: { en: "82471d8b500761f2", af: "ccc656286ae4c5de" },
  },
  "SSH-G6-T2-01-07-Q1": {
    kind: "timeline",
    read: { en: "2fe7b7f95fdd583e", af: "e63992726cc8c538" },
  },
  "SSH-G6-T3-01-09-Q3": {
    kind: "timeline",
    read: { en: "dc72d1b0ecda2dbd", af: "911fde8d790b7afb" },
  },
  "SSH-G7-T2-01-01-Q5": {
    kind: "timeline",
    read: { en: "5ca1ff6dcbcb7c7f", af: "c8b96751ce6c4a2f" },
  },
  "SSH-G7-T4-01-01-Q1": {
    kind: "timeline",
    read: { en: "8b36025206c49216", af: "787afd1498724e60" },
  },
  "SSH-G4-T2-01-03-Q2": {
    kind: "timeline",
    undated: true,
    read: { en: "69ba33bf5cd4a529", af: "110a01be0a19cd02" },
  },
  "SSH-G7-T1-01-03-Q8": {
    kind: "timeline",
    undated: true,
    read: { en: "2f48bb3efb742d16", af: "c328dd30751d0ad6" },
  },
  "SSH-G7-T2-01-05-Q6": {
    kind: "timeline",
    undated: true,
    read: { en: "53a6e804000707bf", af: "5402be28bc3d9cd1" },
  },
  "SSH-G7-T4-01-03-Q8": {
    kind: "timeline",
    undated: true,
    read: { en: "603c6c24f0171b3c", af: "d4c913e2d8f9be84" },
  },

  // History: what a source shows and what is only a guess.
  "SSH-G4-T1-01-02-Q4": {
    kind: "source",
    read: { en: "226049d39d617efa", af: "aa58709d7a127396" },
  },
  "SSH-G4-T1-01-02-Q6": {
    kind: "source",
    read: { en: "83efd3bfabc69ba8", af: "0926577e2020d95f" },
  },
  "SSH-G4-T1-01-03-Q6": {
    kind: "source",
    read: { en: "cd0dc1e182cd52fe", af: "73af082dcfd598b7" },
  },
  "SSH-G4-T1-01-05-Q8": {
    kind: "source",
    object: true,
    read: { en: "819c058eae24e4a7", af: "6aa00d84d00d1be4" },
  },

  // History: who wrote it, and whose side is missing.
  "SSH-G4-T1-01-03-Q8": {
    kind: "compare",
    read: { en: "8f721ca03db8973e", af: "61c5a7ff3a2265ce" },
  },
  "SSH-G6-T2-01-08-Q5": {
    kind: "compare",
    read: { en: "ecd4cce4e7ffdf95", af: "c7ea5a538a6ed15c" },
  },

  // EMS: a plan that must balance, for a learner's month or for a stall.
  "EMS-G7-T2-04-01-Q2": {
    kind: "budget",
    read: { en: "f16ab2c20c0b6d52", af: "1f8a37dc0c90e36a" },
  },
  "EMS-G7-T2-04-01-Q3": {
    kind: "budget",
    read: { en: "2781e89df1e3fcad", af: "bb5b2ab2aff0774d" },
  },
  "EMS-G7-T2-04-01-Q6": {
    kind: "budget",
    read: { en: "6cb12e1a8fa8b491", af: "f3edebf6e94798f1" },
  },
  "EMS-G7-T2-04-01-Q7": {
    kind: "budget",
    read: { en: "003ecffccb6df8e7", af: "7dca1e8b8206f800" },
  },
  "EMS-G7-T2-04-02-Q7": {
    kind: "budget",
    read: { en: "a3d0f31f04a965e4", af: "8e0872f0e9e3ef93" },
  },
  "EMS-G7-T2-02-02-Q6": {
    kind: "budget",
    stall: true,
    read: { en: "f4d3742803795869", af: "39688d683267d856" },
  },
  "EMS-G7-T2-03-02-Q2": {
    kind: "budget",
    stall: true,
    read: { en: "d31ee97f69c7940a", af: "94c33faaebb9311d" },
  },
  "EMS-G7-T2-03-02-Q4": {
    kind: "budget",
    stall: true,
    read: { en: "7733639538017fda", af: "fe6ebfe15057179b" },
  },
  "EMS-G7-T2-03-02-Q5": {
    kind: "budget",
    stall: true,
    read: { en: "e788ba544655f3cf", af: "dd1ed610b46dedac" },
  },
  "EMS-G7-T2-03-02-Q7": {
    kind: "budget",
    stall: true,
    read: { en: "2138793f4a53e973", af: "7be85b88bf30ae4d" },
  },
  "EMS-G7-T2-04-02-Q2": {
    kind: "budget",
    stall: true,
    read: { en: "10bc17c3b7156ab7", af: "c0cedbbb36f91d1d" },
  },
  "EMS-G7-T2-04-02-Q4": {
    kind: "budget",
    stall: true,
    read: { en: "698a90056eab20be", af: "0d7678c063c04431" },
  },
  "EMS-G7-T3-02-06-Q8": {
    kind: "budget",
    stall: true,
    read: { en: "4047220e618a46b0", af: "e89a2818f0586a38" },
  },

  // Technology: where the pivot of a lever must be, and what it gains. Not on Q3 of this objective:
  // that question asks for the place of the pivot itself, which the lesson lets the child find.
  "TECH-G7-T1-02-01-Q4": {
    kind: "lever",
    read: { en: "718261de3b33b31f", af: "de075d8a2c27d1ea" },
  },
  "TECH-G7-T1-02-01-Q5": {
    kind: "lever",
    read: { en: "12ca5603e5c03e63", af: "ba805b9dde681201" },
  },
  "TECH-G7-T1-02-01-Q6": {
    kind: "lever",
    read: { en: "4a2fc40996bcfa09", af: "e1037a81276d0d59" },
  },
  "TECH-G7-T3-04-01-Q3": {
    kind: "lever",
    read: { en: "56c21482e27b084d", af: "37434f9157eac701" },
  },
  // Technology: what is in the middle of a tool.
  // Not on Q3 and Q7 of the second objective: they say what is in the middle, and the lesson says which
  // class that is. Not on Q2: it asks for mechanical advantage, which this lesson does not work out.
  "TECH-G7-T1-02-01-Q7": {
    kind: "leverClass",
    own: "broom",
    read: { en: "a79e30acb51d4623", af: "a754175973b7a1a8" },
  },
  "TECH-G7-T1-02-02-Q1": {
    kind: "leverClass",
    own: "broom",
    read: { en: "3b592d3763f39fa2", af: "a4b1c2c03aff6480" },
  },
  "TECH-G7-T1-02-02-Q4": {
    kind: "leverClass",
    own: "broom",
    read: { en: "c678f93a6c07a4d6", af: "9984c6d4aefcaffd" },
  },
  "TECH-G7-T1-02-02-Q5": {
    kind: "leverClass",
    own: "count",
    read: { en: "0727a464cca5dfcf", af: "5d14fd867c04a88c" },
  },

  // Life and living: who eats whom, and where the energy goes.
  "NST-G5-T1-04-03-Q2": { kind: "food", read: { en: "d541f5a02e5c660c", af: "1a4158fe5e120d4a" } },
  "NST-G5-T1-04-03-Q3": { kind: "food", read: { en: "1d16e9f049da319f", af: "61cee5bb8144785c" } },
  "NST-G5-T1-04-03-Q8": { kind: "food", read: { en: "0c43a06c9bcbd4a4", af: "0ab617290e676d88" } },
  "NST-G5-T1-04-04-Q4": { kind: "food", read: { en: "982428c423572f22", af: "a9b13bc14bc21c35" } },
  "NST-G5-T1-04-04-Q5": { kind: "food", read: { en: "572d40690b3edf82", af: "563fcccdfa9aad34" } },
  "NST-G5-T1-04-04-Q6": { kind: "food", read: { en: "9ffef9284e5b0377", af: "55c5a5a2b4af23a3" } },
  "NST-G5-T1-04-04-Q7": { kind: "food", read: { en: "c30158c300bac927", af: "99eb162ed093d9a4" } },
  "NST-G5-T1-04-05-Q1": { kind: "food", read: { en: "aac7f04b81b52492", af: "4163564ac5589e82" } },
  "NST-G5-T1-04-05-Q2": { kind: "food", read: { en: "cfdd79de6091703d", af: "bca82e271fe539ab" } },
  "NST-G5-T1-04-05-Q3": { kind: "food", read: { en: "0a244521a3037dd0", af: "1c51a2466923e69c" } },
  "NST-G5-T1-04-05-Q4": { kind: "food", read: { en: "214917e19a614d01", af: "4bcb4126f5117e89" } },
  "NST-G5-T1-04-05-Q5": { kind: "food", read: { en: "36af623e2fd01373", af: "7d99d9bef1b1041e" } },
  "NST-G5-T1-04-05-Q6": { kind: "food", read: { en: "24d1905cb39839b8", af: "5664892385159efe" } },
  "NST-G5-T1-04-05-Q7": { kind: "food", read: { en: "5b361956d1e9e8e7", af: "a8f02b865d44c166" } },
  "NST-G5-T1-04-06-Q1": { kind: "food", read: { en: "d3a1a8b209f361df", af: "d9c787aa013471c7" } },
  "NST-G5-T1-04-06-Q2": { kind: "food", read: { en: "529bfddb5aa64d2d", af: "8f8ac3afac0e539e" } },
  "NST-G5-T1-04-06-Q3": { kind: "food", read: { en: "21c4f9031ad4776a", af: "40d02f9a8255fe50" } },
  "NST-G5-T1-04-06-Q5": { kind: "food", read: { en: "7c8c9a0b75ea198f", af: "cba4d664f0610ef7" } },
  "NST-G5-T1-04-06-Q6": { kind: "food", read: { en: "6de5a623ecf6b629", af: "fa7cc6337a71ee6e" } },
  "NST-G5-T1-04-06-Q7": { kind: "food", read: { en: "53f92b81163d81a0", af: "35c53f00693a77c4" } },
  "NST-G5-T1-04-06-Q8": { kind: "food", read: { en: "47fee1b20bc66f89", af: "ec0da2126b66e58e" } },
  "NST-G6-T1-04-04-Q4": { kind: "food", read: { en: "e9fbf34d26841219", af: "1d04cab171360d2e" } },
  "NST-G6-T1-04-04-Q5": { kind: "food", read: { en: "0becd7582c67d412", af: "878a40f0df510fa8" } },
  "NST-G6-T1-04-04-Q6": { kind: "food", read: { en: "706fe6f23263122b", af: "20155bd194997907" } },
  "NST-G6-T1-04-04-Q8": { kind: "food", read: { en: "79a644ae61f535e9", af: "91d1706daac6666e" } },
  "NST-G6-T1-04-05-Q1": { kind: "food", read: { en: "82ba169ca559e625", af: "8f6e62e1549a76b9" } },
};
