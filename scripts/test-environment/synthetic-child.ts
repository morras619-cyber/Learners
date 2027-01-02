/**
 * A made-up child for the guided Grade 6 fractions journey (P0.1/P0.2, founder 19 December 2026).
 * Every day the tutor (src/learning/tutor.ts) names the next activity and the child does it
 * through the same server functions the phone's routes call: check-up, lesson, planned step,
 * teaching sitting (with its teaching scenes), practice. Used by the 30-day walk-through
 * (src/learning/guided-journey.db.test.ts) and by the temporary test environment, which plays
 * a made-up child's first days so the phone opens where "another way" begins.
 *
 * Made-up children only: nothing here is evidence that the app helps real children learn.
 */
import type { Db } from "@/db/client";
import {
  completeLesson,
  dxView,
  startCheckup,
  submitDx,
  submitDxHelp,
  type Learner,
} from "@/diagnosis/checkup";
import { startPlannedStep } from "@/diagnosis/report";
import type { DxQuestion } from "@/diagnosis/generators";
import { checkupFocus, tutorNextStep, type TutorStep } from "@/learning/tutor";
import {
  finishJourneyLesson,
  journeyEarlyHelp,
  parentHeadsUps,
  sittingView,
  startExtraPractice,
  startSkillSitting,
  submitJourneyAnswer,
  submitJourneyHelp,
  submitSceneAction,
} from "@/learning/engine/sitting";
import { allScenes } from "@/teaching/scenes";

function must(ok: unknown, what: string): asserts ok {
  if (!ok) throw new Error(what);
}

export function seeded(seed: number) {
  let s = seed % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export type Item = {
  skillCode: string;
  q: DxQuestion;
  /** Teaching-sitting items only: the plan's purpose and the help planned before it. */
  purpose?: string;
  hintBefore?: boolean;
  exampleShown?: boolean;
};
/**
 * The driver's "I'm not sure" (a code-free answer that is not right): used when a multiple-choice
 * question has no wrong choice free of a mix-up code (`codeFree`).
 */
const NOT_SURE = "\u0000not-sure";
/**
 * A made-up child. `gap` holds the mix-ups they bring, each with what must each have been taught
 * before it goes away: skill codes (a lesson finished) or teaching-scene difficulty IDs (that
 * scene done); null: it never goes away on the app's teaching alone. Right answers elsewhere.
 */
export type Profile = {
  name: string;
  gap: Record<string, string[] | null>;
  /**
   * Skills the child gets wrong with NO mix-up behind it (a plain skill gap, never fixed): the
   * wrong answer is one no mix-up code names. Engine regression standard, 23 December 2026.
   */
  noCode?: string[];
  /**
   * Skills on which the child, even once its mix-up is gone, is still wrong straight after an
   * explanation ("after-explain" questions), then right with the planned help (taking a hint
   * when one is offered) and then alone. Engine regression standard, 23 December 2026 (F1, round
   * 4): helped answers in a journey that later claims "can do it alone".
   */
  helpFirst?: string[];
  /**
   * A child who changes over time (A-B51-4 learner types, 25 December 2026): decides one answer
   * from what the child has met so far. Returns "right", "plain" (wrong with no mix-up behind
   * it), a mix-up code (shown where the question can show it, otherwise right), or null to
   * answer as the rest of the profile says.
   */
  behave?: (x: { item: Item; skill: string | undefined; now: Date; day: number }) => string | null;
  /** Takes the hint whenever the plan offers one before a question. */
  takesHints?: boolean;
};
export type Child = Profile & {
  learner: Learner;
  taught: Set<string>;
  headsUp: Set<string>;
  /** Journeys whose heads-up already mentions the new pictures. */
  newPictures: Set<string>;
  /** Journeys whose note is now the progress note (better with help, not yet alone). */
  withHelp: Set<string>;
  log: string[];
  /** The parent's account: when given, the heads-up is read as the parent's page reads it. */
  parentId?: string;
};

/** Keys that would give a question's answer away if a screen showed them before answering. */
const ANSWER_KEYS = /"(answer|correctAnswer|correct|wrong|workedStep|mark|facts)":/;

/**
 * The driver for made-up children, on the given database, counting days from `start`. Check-ups
 * and planned steps show draft content unless `allowDraftContent: false` (the engine regression
 * standard runs with drafts off, as a paying family would see it).
 */
export function syntheticChildren(db: Db, start: Date, o: { allowDraftContent?: boolean } = {}) {
  const day = (d: number, hour = 0) =>
    new Date(start.getTime() + d * 86_400_000 + hour * 3_600_000);
  const allowDraftContent = o.allowDraftContent ?? true;
  const opts = (now: Date) => ({ allowDraftContent, now, rng: seeded(now.getTime()) });
  /** `sittingSkill`: a teaching sitting's skill (journey plan items carry no skill code). */
  function answerFor(c: Child, item: Item, now: Date, sittingSkill?: string): string {
    const said = c.behave?.({
      item,
      skill: item.skillCode ?? sittingSkill,
      now,
      day: Math.floor((now.getTime() - start.getTime()) / 86_400_000) + 1,
    });
    if (said === "right") return item.q.answer;
    if (said === "plain") return codeFree(item.q);
    if (said) return Object.entries(item.q.wrong).find(([, m]) => m === said)?.[0] ?? item.q.answer;
    if (c.noCode?.includes(item.skillCode)) return codeFree(item.q);
    const skill = item.skillCode ?? sittingSkill;
    if (skill && c.helpFirst?.includes(skill) && item.purpose === "after-explain")
      return codeFree(item.q);
    for (const [code, needs] of Object.entries(c.gap)) {
      if (needs && needs.every((k) => c.taught.has(k))) continue;
      const wrong = Object.entries(item.q.wrong).find(([, m]) => m === code)?.[0];
      if (wrong) return wrong;
    }
    return item.q.answer;
  }

  /** A wrong answer that no mix-up code names. */
  function codeFree(q: DxQuestion): string {
    const coded = (k: string) => !!(q.wrong as Record<string, string | undefined>)[k];
    if (q.type === "multiple_choice") {
      const keys = q.choices.map((x) => x.key).filter((k) => k !== q.answer);
      // Every wrong choice names a mix-up: no code-free wrong answer exists, so "I'm not sure"
      // (round 4, F2: a plain skill gap must really show in the check-up's evidence).
      return keys.find((k) => !coded(k)) ?? NOT_SURE;
    }
    const tries =
      q.type === "numeric"
        ? [1, 2, 3, 5, 7].map((d) => String(Number(q.answer) + d))
        : ["1/97", "1/89", "1/83"];
    return tries.find((t) => t !== q.answer && !coded(t)) ?? tries[0];
  }

  async function planItem(sessionId: string, index: number): Promise<Item> {
    const s = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
    return (s.plan as unknown as { items: Item[] }).items[index];
  }

  /** A check-up or planned step session, answered to the end. Returns right/total. */
  async function dxSession(c: Child, sessionId: string, now: Date) {
    let right = 0;
    let total = 0;
    for (let guard = 0; guard < 200; guard++) {
      const v = (await dxView(db, c.learner.id, sessionId))!;
      if (v.completed) return `${right}/${total}`;
      // No answer before answering: the screen's question never carries its answer.
      must(!ANSWER_KEYS.test(JSON.stringify(v.current ?? {})), "a question showed its answer");
      if (v.help) {
        await submitDxHelp(
          db,
          c.learner.id,
          { sessionId, index: v.index, step: v.help.step, gaveUp: true },
          opts(now),
        );
        continue;
      }
      const item = await planItem(sessionId, v.index);
      const answer = answerFor(c, item, now);
      total++;
      if (answer === item.q.answer) right++;
      const r = await submitDx(
        db,
        c.learner.id,
        answer === NOT_SURE
          ? { sessionId, index: v.index, answer: "", notSure: true }
          : { sessionId, index: v.index, answer },
        opts(now),
      );
      must(r.ok, "the server refused a made-up answer");
    }
    throw new Error("session did not end");
  }

  const stillMixedUp = (c: Child) =>
    Object.values(c.gap).some((needs) => !needs || !needs.every((k) => c.taught.has(k)));

  /**
   * A teaching scene to its end, as the phone does it: the server sends one frame, the child acts
   * on it. A child who still has a mix-up taps a choice the scene did not expect (the scene's own
   * coaching branch); otherwise the expected one. Returns the scene's difficulty ID.
   */
  async function scene(c: Child, sessionId: string, now: Date) {
    let id = "";
    for (let guard = 0; guard < 60; guard++) {
      const v = (await sittingView(db, c.learner.id, sessionId))!;
      if (!v.scene) return id;
      const f = v.scene.frame as {
        struggleId: string;
        frameId: string;
        action: { kind: string; choices?: { id: string }[] };
      };
      must(
        !/"(onCorrect|onOther|correctOptionId|route|correct)":/.test(JSON.stringify(v.scene)),
        "a scene frame gave its route or answer away",
      );
      id = f.struggleId;
      let choiceId: string | null = null;
      if (f.action.kind === "choose") {
        const route = allScenes().find((l) => l.difficultyId === id)!.frames[f.frameId].route;
        const correct = route.kind === "choice" ? route.correct : "";
        const ids = f.action.choices!.map((x) => x.id);
        choiceId = stillMixedUp(c) ? (ids.find((x) => x !== correct) ?? correct) : correct;
      }
      const r = await submitSceneAction(
        db,
        c.learner,
        { sessionId, frameId: f.frameId, choiceId },
        now,
      );
      must(r.ok, "the server refused a made-up answer");
      if (r.ok && r.done) {
        c.taught.add(id);
        return id;
      }
    }
    throw new Error("scene did not end");
  }

  /** A teaching sitting (or extra practice) to the end. */
  async function sitting(c: Child, sessionId: string, code: string, now: Date) {
    let right = 0;
    let total = 0;
    const scenes: string[] = [];
    for (let guard = 0; guard < 300; guard++) {
      const v = (await sittingView(db, c.learner.id, sessionId))!;
      if (v.completed) return { score: `${right}/${total}`, end: v.end, scenes };
      // No answer before answering: the screen's question never carries its answer.
      must(!ANSWER_KEYS.test(JSON.stringify(v.current ?? {})), "a question showed its answer");
      if (v.scene) {
        const why = v.scene.why;
        scenes.push(`${await scene(c, sessionId, now)} ${why}`);
        if (why === "lesson") c.taught.add(code);
        continue;
      }
      if (v.lesson) {
        c.taught.add(code);
        must(
          await finishJourneyLesson(db, c.learner, sessionId, v.lesson, now),
          "lesson not finished",
        );
        continue;
      }
      if (v.help) {
        await submitJourneyHelp(
          db,
          c.learner,
          { sessionId, index: v.index, step: v.help.step, gaveUp: true },
          now,
        );
        continue;
      }
      const item = await planItem(sessionId, v.index);
      const answer = answerFor(c, item, now, code);
      total++;
      if (answer === item.q.answer) right++;
      const r = await submitJourneyAnswer(
        db,
        c.learner,
        answer === NOT_SURE
          ? { sessionId, index: v.index, answer: "", notSure: true }
          : {
              sessionId,
              index: v.index,
              answer,
              // A helpFirst child takes the hint when the plan offers one.
              ...((c.takesHints || c.helpFirst?.includes(item.skillCode ?? code)) && item.hintBefore
                ? { hintShown: true }
                : {}),
            },
        now,
      );
      must(r.ok, "the server refused a made-up answer");
    }
    throw new Error("sitting did not end");
  }

  const skillCode = async (id: string) =>
    (await db.diagnosticSkill.findUniqueOrThrow({ where: { id } })).code;

  /** Do what the tutor names, as the phone does. Returns a line for the log, or null at rest. */
  async function act(c: Child, step: TutorStep, now: Date): Promise<string | null> {
    switch (step.kind) {
      case "none":
      case "rest":
        return null;
      case "checkup": {
        // As the routes do: the check-up looks back when the tutor would.
        const focus = await checkupFocus(db, c.learner, step.topicId, opts(now));
        const r = await startCheckup(db, c.learner, step.topicId, { ...opts(now), focus });
        if (!r.ok) return `check-up refused: ${r.reason}`;
        const on = focus.length ? ` ${(await Promise.all(focus.map(skillCode))).join("+")}` : "";
        return `check-up (${step.why}${on}) ${await dxSession(c, r.sessionId, now)}`;
      }
      case "step": {
        const code = await skillCode(step.skillId);
        const r = await startPlannedStep(
          db,
          c.learner,
          step.topicId,
          step.skillId,
          step.step,
          opts(now),
        );
        if (!r.ok) return `${step.step} ${code} refused: ${r.reason}`;
        if (r.kind === "lesson") {
          c.taught.add(code);
          await completeLesson(db, c.learner, step.skillId, {
            ...opts(now),
            explanation: r.explanation,
          });
          return `lesson ${code} (explanation ${r.explanation}, ${step.why})`;
        }
        return `${step.step} ${code} ${await dxSession(c, r.sessionId, now)}`;
      }
      case "journey":
      case "practice": {
        const code = await skillCode(step.skillId);
        const r =
          step.kind === "journey"
            ? await startSkillSitting(db, c.learner, step.skillId, now)
            : await startExtraPractice(db, c.learner, step.skillId, now);
        if (!r.ok) return `${step.kind} ${code} refused: ${r.reason}`;
        const s = await sitting(c, r.sessionId, code, now);
        const end = s.end?.finished ? ` -> ${s.end.finished}` : "";
        const shown = s.scenes.length ? ` [scene ${s.scenes.join(", ")}]` : "";
        let note = "";
        if (step.kind === "journey") {
          const plan = (await db.practiceSession.findUniqueOrThrow({ where: { id: r.sessionId } }))
            .plan as { journeyId: string };
          const heads = c.parentId
            ? (await parentHeadsUps(db, c.parentId, c.learner.id)).find(
                (h) => h.journeyId === plan.journeyId,
              )
            : undefined;
          const shown = c.parentId
            ? !!heads
            : !!(await journeyEarlyHelp(db, c.learner.id, plan.journeyId))?.parentHeadsUp;
          if (shown && !c.headsUp.has(plan.journeyId)) {
            c.headsUp.add(plan.journeyId);
            note = " (parent heads-up)";
          } else if (!shown && c.headsUp.has(plan.journeyId)) {
            c.headsUp.delete(plan.journeyId);
            note = " (parent heads-up withdrawn)";
          }
          // Better with help, not yet alone: the heads-up becomes the progress note (and back).
          const progress = heads?.note === "progress-with-help";
          if (progress && !c.withHelp.has(plan.journeyId)) {
            c.withHelp.add(plan.journeyId);
            note += " (parent note: better with help)";
          } else if (!progress && heads && c.withHelp.has(plan.journeyId)) {
            c.withHelp.delete(plan.journeyId);
            note += " (parent note: heads-up again)";
          } else if (!heads) c.withHelp.delete(plan.journeyId);
          // The note mentions the new pictures only once the child has finished that scene.
          if (heads?.anotherWay && !c.newPictures.has(plan.journeyId)) {
            c.newPictures.add(plan.journeyId);
            note += " (heads-up: new pictures)";
          }
        }
        return `${step.kind === "journey" ? `teaching (${step.why})` : "practice"} ${code} ${s.score}${shown}${end}${note}`;
      }
    }
  }

  /** Up to `days` days, at most five activities a day (a child stops before that). */
  async function live(c: Child, days: number) {
    for (let d = 0; d < days; d++) {
      for (let k = 0; k < 3; k++) {
        const now = day(d, k);
        const step = await tutorNextStep(db, c.learner, opts(now));
        const line = await act(c, step, now);
        if (line === null) {
          c.log.push(`day ${d + 1}: rest${step.kind === "rest" ? ` (${step.why})` : ""}`);
          break;
        }
        c.log.push(`day ${d + 1}: ${line}`);
        if (/refused/.test(line)) break;
      }
    }
    return c.log;
  }

  return { day, opts, act, live, sitting, scene, dxSession, planItem };
}
