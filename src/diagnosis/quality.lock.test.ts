/**
 * BEHAVIOUR LOCK for the question-quality check (founder, 10 December 2026: "keep the
 * question-quality assessment and improvement tracker under independent tests as their own
 * components. We don't want future teaching-engine work accidentally changing their behaviour.")
 *
 * Every app question kind, made with 5 fixed number choices, is judged, and the result is
 * compared with the recorded reference (__lock__/quality.txt). ANY change in a rating, a reason
 * or a suggestion fails this test. If a change is intended, it needs a founder decision; then
 * update the reference on purpose with `npx vitest run --project unit -u` and say so in the
 * stage report.
 */
import { expect, it } from "vitest";
import diagnostics from "../../data/diagnostics/grade6_fractions.json";
import { messagesFor } from "@/i18n";
import { seededRng } from "@/practice/numbers";
import { GENERATORS, generateDx, isGeneratorKey } from "./generators";
import { assessQuestion, fromDxQuestion } from "./quality";

it("judges every app question kind exactly as recorded", async () => {
  const m = messagesFor("en");
  const lines: string[] = [];
  for (const it of diagnostics.items) {
    if (!isGeneratorKey(it.generator)) continue;
    for (let s = 0; s < 5; s++) {
      const q = generateDx(it.generator, it.params, seededRng(500 + s), m);
      const r = assessQuestion(
        fromDxQuestion(it.generator, it.skill, q, GENERATORS[it.generator].reveals),
      );
      lines.push(
        [
          `${it.skill} ${it.generator} #${s}`,
          `practice=${r.practice.rating}${r.practice.problems.length ? ` (${r.practice.problems.join("; ")})` : ""}`,
          `evidence=${r.admit.evidence}`,
          `hidden=${r.diagnostic.hidden.join(",") || "-"}`,
          ...r.diagnostic.predictions.map(
            (p) =>
              `  ${p.shown} ${p.misconception}: ${p.rating}; guess ${p.guess.reach} ${p.guess.chance} (${p.guess.how}); copy ${p.copy.reach}; slip ${p.slip.reach} (${p.slip.how}); other ${p.otherMixUps.reach}; format ${p.format.enough}; better: ${p.better.join(" | ")}`,
          ),
        ].join("\n"),
      );
    }
  }
  await expect(lines.join("\n") + "\n").toMatchFileSnapshot("./__lock__/quality.txt");
});
