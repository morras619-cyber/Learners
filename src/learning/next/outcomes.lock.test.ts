/**
 * BEHAVIOUR LOCK for the improvement tracker and the four learning outcomes (founder,
 * 10 December 2026: keep them under independent tests, so teaching-engine work cannot change
 * their behaviour by accident).
 *
 * 250 made-up learning histories (fixed seeds: answers alone and with help, hints, questions seen
 * before, lessons, mix-up answers, over 14 days) are read at three moments, and every conclusion,
 * reason and history entry is compared with the recorded reference (__lock__/outcomes.txt). Any
 * change fails this test. An intended change needs a founder decision, then a deliberate
 * `npx vitest run --project unit -u`, named in the stage report.
 */
import { expect, it } from "vitest";
import { pick, randomInt, seededRng } from "@/practice/numbers";
import type { Category } from "@/diagnosis/evidence";
import type { HistoryAnswer, HistorySession, SkillHistory } from "../brain";
import { checkImprovement, learningOutcomes } from "./outcomes";

const CODE = "ADDS_TOPS_AND_BOTTOMS";
const at = (day: number, minute: number) => new Date(Date.UTC(2027, 2, 1 + day, 6, minute));

/** A made-up history of one of three shapes: improves after the lesson, stays stuck, or
 * improves and then forgets. */
function madeUp(seed: number): { h: SkillHistory; familiar: boolean[] } {
  const rng = seededRng(seed);
  const shape = pick(rng, ["improves", "stuck", "forgets"] as const);
  const lessonDay = randomInt(rng, 1, 5);
  const answers: HistoryAnswer[] = [];
  const n = randomInt(rng, 4, 16);
  for (let i = 0; i < n; i++) {
    const day = randomInt(rng, 0, 14);
    const after = day > lessonDay;
    const pRight = !after
      ? 0.3
      : shape === "stuck" || (shape === "forgets" && day > 9)
        ? 0.35
        : 0.9;
    const correct = rng() < pRight;
    answers.push({
      at: at(day, i),
      activity: pick(rng, [
        "checkup",
        "independent",
        "independent",
        "independent",
        "guided",
        "retest",
      ] as const),
      questionKey: `q${randomInt(rng, 1, 20)}`,
      form: pick(rng, ["add-sub", "add-story", "add-missing"]),
      category: pick(rng, ["conceptual", "procedural", "application"] as Category[]),
      correct,
      notSure: !correct && rng() < 0.1,
      misconception: !correct && rng() < 0.7 ? CODE : null,
      couldShow: rng() < 0.9 ? [CODE] : [],
      multipleChoice: rng() < 0.4,
      hintBefore: rng() < 0.08,
      exampleBefore: rng() < 0.04,
    });
  }
  answers.sort((a, b) => a.at.getTime() - b.at.getTime());
  const sessions: HistorySession[] = [
    {
      kind: pick(rng, ["lesson", "guided"] as const),
      startedAt: at(lessonDay, 0),
      completedAt: at(lessonDay, 0),
    },
  ];
  const familiar = answers.map((a, i) =>
    answers.slice(0, i).some((b) => b.questionKey === a.questionKey),
  );
  return { h: { answers, helpTries: [], sessions }, familiar };
}

it("reaches exactly the recorded conclusions on 250 made-up histories", async () => {
  const lines: string[] = [];
  for (let seed = 1; seed <= 250; seed++) {
    const { h, familiar } = madeUp(seed);
    const first = h.answers.find((a) => a.misconception === CODE);
    for (const day of [5, 9, 14]) {
      const now = at(day, 59);
      const o = learningOutcomes(h, familiar, now);
      lines.push(
        `#${seed} day ${day} outcomes: ` +
          Object.entries(o)
            .map(([k, c]) => `${k}=${c.status} (${c.why})`)
            .join("; "),
      );
      if (!first) continue;
      const c = checkImprovement(h, familiar, CODE, first.at, now);
      lines.push(
        `#${seed} day ${day} mix-up: ${c.mixUp}; taught ${c.taught}; improvement=${c.improvement.status} (${c.improvement.why}); independent=${c.independent.status} (${c.independent.why}); retention=${c.retention.status} (${c.retention.why}); history: ${c.history.map((e) => `${e.day} ${e.what} ${e.status}`).join(", ") || "-"}`,
      );
    }
  }
  await expect(lines.join("\n") + "\n").toMatchFileSnapshot("./__lock__/outcomes.txt");
});
