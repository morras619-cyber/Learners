/**
 * Open question 452: can a made-up child who misses ONE kind of question every time still be called
 * able in a teaching journey? Counts it for every journey with the real engine. Reads only.
 * Run: npx tsx --tsconfig tsconfig.json scripts/review/journey-blind-spot.ts
 */
import { runJourney } from "@/learning/journeys/fingerprint";
import { JOURNEYS } from "@/learning/journeys/load";
import type { ChosenQuestion } from "@/learning/packs/grade6-fractions-questions";

const RUNS = 200;
type Miss = (c: ChosenQuestion, rng: () => number) => boolean;

/** A wrong answer of the right shape: the last number is one more. */
function wrong(q: ChosenQuestion["question"]) {
  if (q.type === "multiple_choice") return q.choices.find((x) => x.key !== q.answer)!.key;
  const a = q.answer.replace(/(\d)[ \u00a0](?=\d{3})/g, "$1");
  return a.replace(/\d+(?!.*\d)/, (n) => String(Number(n) + 1));
}

function count(j: (typeof JOURNEYS)[number], miss: Miss) {
  const skill = j.file.skills.find((s) => s.kind === "target")!.code;
  const back = !!j.pack.earlierSkill(skill);
  let able = 0;
  let again = 0;
  for (let seed = 1; seed <= RUNS; seed++) {
    const missed: boolean[] = [];
    const learner = (c: ChosenQuestion, rng: () => number) => {
      missed.push(miss(c, rng));
      return missed.at(-1) ? wrong(c.question) : c.question.answer;
    };
    const { trace, asked } = runJourney(j.pack, skill, learner, seed, seed % 2 ? "af" : "en", back);
    if (!trace.decisions.some((d) => d.kind === "independent-confirmed")) continue;
    able++;
    const days = new Map<string, Set<number>>();
    asked.forEach((a, i) => {
      if (missed[i]) days.set(a.form, (days.get(a.form) ?? new Set()).add(a.day));
    });
    if ([...days.values()].some((d) => d.size >= 2)) again++;
  }
  return { able, again };
}

for (const j of JOURNEYS) {
  const skill = j.file.skills.find((s) => s.kind === "target")!.code;
  const { asked } = runJourney(
    j.pack,
    skill,
    (c) => c.question.answer,
    1,
    "en",
    !!j.pack.earlierSkill(skill),
  );
  const kinds = [...new Set(asked.map((a) => a.form))];
  const all = kinds.map((k) => count(j, (c) => c.form === k));
  const slips = count(j, (_, rng) => rng() < 0.05);
  console.log(
    [
      j.file.pack.key,
      `${all.filter((x) => x.able > RUNS / 2).length} of ${kinds.length} kinds`,
      `able ${all.reduce((n, x) => n + x.able, 0)}`,
      `same kind missed on two days ${all.reduce((n, x) => n + x.again, 0)}`,
      `careful child, 1 slip in 20: able ${slips.able}, looked at again ${slips.again}`,
    ].join(" | "),
  );
}
