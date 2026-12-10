/**
 * Answers the app's shared teaching engine (src/learning/engine) with this simulation's made-up
 * learner, exactly as frozen version 4 (engine-v4.ts) drives it: a lesson calls explain(), a
 * guided session practise(), a question ask(), help after a wrong try helpAgain(). Used by the
 * engine's tests to show it reproduces version 4. Simulation only; the app never imports it.
 * (A new file: version 4 and the files fingerprinted for hidden set teach-4 are unchanged.)
 */
import { Run } from "./engine";
import { TeachLearner, type TeachProfile, type TeachQuestion } from "./learner";
import { checkPool } from "./questions";
import { FROZEN_V4 } from "@/learning/engine/rules";
import { drive } from "@/learning/engine/replay";
import type { EngineEvent, EngineRequest } from "@/learning/engine/types";
import type { JourneyOptions } from "@/learning/engine/policy";

/** Answers the engine's requests with the simulation's learner, exactly as version 4 does. */
export function simulate(
  p: TeachProfile,
  seed: number,
  rules = FROZEN_V4,
  gap = () => 1,
  opts: JourneyOptions = {},
) {
  const learner = new TeachLearner(p, seed);
  const r = new Run(p.id, p.code, learner, checkPool(p.code));
  let day = -1;
  let lastQ: TeachQuestion | null = null;
  const respond = (req: EngineRequest): EngineEvent => {
    switch (req.type) {
      case "visit":
        day = Math.max(day < 0 ? 0 : day + gap(), req.notBefore ?? 0);
        return { type: "visit", day };
      case "session":
        if (req.kind === "lesson") {
          r.session("lesson", req.day);
          learner.explain(req.method, req.day);
        } else {
          // Extra practice (decision D) gives help after a wrong try, like that help level.
          const support = req.kind === "guided" ? req.support : "hint-after-wrong";
          r.session("guided", req.day);
          learner.practise(support, req.day);
        }
        return { type: "session" };
      case "ask": {
        const { q, rec } = r.ask(req.day, {
          kind: req.kind,
          activity: req.activity,
          hintBefore: req.hintBefore || undefined,
          exampleBefore: req.exampleBefore || undefined,
          exampleHidden: req.exampleHidden || undefined,
        });
        lastQ = q;
        return {
          type: "ask",
          answer: {
            correct: rec.correct,
            notSure: rec.notSure,
            misconception: rec.misconception,
            form: rec.form,
            category: rec.category,
          },
        };
      }
      case "help-again":
        r.helpAgain(req.day, lastQ!);
        return { type: "help-again", correct: r.helpTries.at(-1)!.correct };
    }
  };
  const out = drive(p.code, rules, respond, undefined, opts);
  return { ...out, run: r, learner };
}
