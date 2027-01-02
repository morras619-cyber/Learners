/**
 * MIF2 r2: DEVELOPMENT check of the language contrast reader (not validation). Simulated
 * learners with one known language profile answer two contrast sets on two days; a few answers
 * are flipped at random (a slip rate) to see how the reading degrades. Deterministic (seeded).
 * Usage: npx tsx --tsconfig tsconfig.json scripts/review/difficulty-contrast-dev.ts
 * These learners were written by the same author as the reader, so agreement here shows the
 * decision table is implemented as designed; it says nothing about real children.
 */
import {
  readContrasts,
  readContrastFile,
  WRONG_OPERATION,
  type ContrastAnswer,
  type Representation,
} from "@/teaching/difficulty/r2/contrast";

const sets = readContrastFile().sets;
type Profile = { name: string; expected: string | null; answer: (r: Representation) => string };
const R = "correct";
const profiles: Profile[] = [
  { name: "no difficulty", expected: null, answer: () => R },
  { name: "the mathematics", expected: null, answer: () => "other-wrong" },
  {
    name: "reading comprehension",
    expected: "reading comprehension",
    answer: (r) => (r === "written" ? "other-wrong" : R),
  },
  {
    name: "mathematical vocabulary",
    expected: "mathematical vocabulary",
    answer: (r) => (r === "written" || r === "read-aloud" ? WRONG_OPERATION : R),
  },
  {
    name: "language of the story",
    expected: "language of the story",
    answer: (r) => (r === "numeric" || r === "visual" ? R : "other-wrong"),
  },
  {
    name: "operation selection",
    expected: "operation selection",
    answer: (r) => (r === "numeric" ? R : WRONG_OPERATION),
  },
];
let seed = 20261220;
const rand = () => (seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31;
const ORDER: Representation[] = ["numeric", "written", "read-aloud", "everyday", "visual"];

function run(p: Profile, slip: number, setIds: string[]) {
  const answers: ContrastAnswer[] = [];
  let i = 0;
  setIds.forEach((set, d) => {
    for (const r of ORDER) {
      let resp = p.answer(r);
      if (rand() < slip) resp = resp === R ? "other-wrong" : R;
      answers.push({
        at: new Date(Date.UTC(2026, 10, 1 + d, 7, 0, i++)),
        set,
        representation: r,
        response: resp,
        facts: { attempt: "first" },
      });
    }
  });
  return readContrasts(answers, sets);
}

for (const slip of [0, 0.05, 0.1]) {
  console.log(`\n--- slip rate ${slip} (200 learners per profile, sets in random pairs) ---`);
  for (const p of profiles) {
    const tally = new Map<string, number>();
    for (let k = 0; k < 200; k++) {
      const a = sets[Math.floor(rand() * sets.length)].id;
      let b = a;
      while (b === a) b = sets[Math.floor(rand() * sets.length)].id;
      const r = run(p, slip, [a, b]);
      const key = r.explanation ? `${r.explanation} (${r.stage})` : "no conclusion";
      tally.set(key, (tally.get(key) ?? 0) + 1);
    }
    const right = [...tally]
      .filter(([key]) => (p.expected ? key === `${p.expected} (likely)` : key === "no conclusion"))
      .reduce((a, [, v]) => a + v, 0);
    const wrongLikely = [...tally]
      .filter(([key]) => key.endsWith("(likely)") && !key.startsWith(p.expected ?? "~"))
      .reduce((a, [, v]) => a + v, 0);
    console.log(
      `${p.name}: as designed ${right}/200; a different explanation at likely ${wrongLikely}/200;`,
      [...tally]
        .sort((x, y) => y[1] - x[1])
        .map(([key, v]) => `${key} ${v}`)
        .join("; "),
    );
  }
}
