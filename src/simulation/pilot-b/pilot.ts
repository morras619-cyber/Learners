/**
 * PILOT B, IN SIMULATION ONLY (specification, section 5): made-up children practise the plurals of
 * Grade 3 Afrikaans as a second language, and their answers go through the one evidence contract.
 * It tests that the contract also works where nothing is a number. Nothing in the app reads this
 * (question 609), and it is never proof that a child learns.
 *
 * The days below are only as much of an app as the test needs: one short round a day, an explanation
 * when it stays hard, and the other one when it is still hard after that. They are no new rule.
 */
import { readFileSync } from "node:fs";
import { z } from "zod";
import { RULES } from "@/diagnosis/evidence";
import type { EvidenceAnswer } from "@/evidence/child";
import {
  classifyEvidence,
  isOwn,
  mayCountFor,
  type AnswerFact,
  type Teaching,
} from "@/evidence/classes";
import { doubted } from "@/evidence/doubted-questions";
import { mixUpsSchema } from "@/evidence/mix-up";
import {
  laterCheckFor,
  newQuestions,
  practisedSkill,
  practisedSkillSchema,
  type LaterCheck,
  type SkillConclusion,
} from "@/evidence/practised-skill";
import { SHORT_SESSION_LENGTH } from "@/practice/session";
import { markAnswer } from "@/questions/formats";
import { hashSeed, simRng } from "../learner/rng";
import { answerOf, answersOn, type PluralCase, type PluralQuestion } from "./child";

export const REVIEW_FILE = "docs/review/uei3/pilot-b-afrikaans-plurals.json";
export const QUESTION_FILE = "data/questions/afrfal/grade3.json";

const text = z.string().min(1);
export const reviewSchema = z.strictObject({
  note: text,
  skill: practisedSkillSchema,
  leftOut: z.record(text, text),
  /** The only things this pilot may say. */
  maySay: z.strictObject({ still_hard: text, not_known: text }),
  teaching: z.array(z.strictObject({ id: text, lesson: text, file: text })).length(2),
  mixUps: mixUpsSchema,
});
const json = (file: string) => JSON.parse(readFileSync(file, "utf8")) as unknown;
export const REVIEW = reviewSchema.parse(json(REVIEW_FILE));
export const QUESTIONS: ReadonlyMap<string, PluralQuestion> = new Map(
  (json(QUESTION_FILE) as { questions: PluralQuestion[] }).questions.map((q) => [q.id, q]),
);
const objectiveOf = new Map(
  Object.entries(REVIEW.skill.objectives).flatMap(([o, ids]) => ids.map((id) => [id, o] as const)),
);

export type PilotDay = {
  day: number;
  asked: string[];
  right: number;
  /** The explanation given before the round. */
  taught: string | null;
  laterCheck: LaterCheck | null;
  /** Another question of the same kind, shown after a second wrong answer: then it is met too. */
  twins: string[];
  says: SkillConclusion;
  words: string;
};
export type PilotResult = {
  days: PilotDay[];
  evidence: EvidenceAnswer[];
  /** Everyday practice never shows that something was remembered. */
  remembered: "not_known";
  /**
   * How often the child's own wrong answers were ones that a mix-up of the review file would give.
   * For comparing with the made-up truth only: hypotheses, never a conclusion and never words.
   */
  hypotheses: Record<string, number>;
};

const at = (day: number, minute: number) => new Date(Date.UTC(2027, 1, 1 + day, 13, minute));

export function runPilotB(c: PluralCase, seed = 1): PilotResult {
  const facts: (Omit<EvidenceAnswer, "how"> & { given: string })[] = [];
  const lessons: { way: string; day: number }[] = [];
  const teaching: Teaching[] = [];
  const shown = new Set<string>();
  const evidence = () => {
    const how = classifyEvidence(facts, teaching);
    return facts.map((f) => ({ ...f, how: how.get(f.id)! }));
  };
  const helps = { "first-explanation": 0, "second-explanation": 1, never: -1, "not-needed": -1 };
  const about = { objectiveIds: Object.keys(REVIEW.skill.objectives), skillId: null };

  const days = c.days.map((day, round): PilotDay => {
    const before = evidence();
    const hard = practisedSkill(before, REVIEW.skill).says === "still_hard";
    const last = lessons.at(-1);
    const wrongSince = before.some(
      (a) => last && a.at > at(last.day, 0) && isOwn(a.how) && !a.correct,
    );
    const next = hard && (!last || wrongSince) ? REVIEW.teaching.at(lessons.length) : undefined;
    const due =
      !hard && !!last && day - c.days[round - 1] >= RULES.retention.earliestDays
        ? laterCheckFor(REVIEW.skill, shown)
        : null;
    if (next) {
      lessons.push({ way: next.id, day });
      const t = at(day, 0);
      teaching.push({ ...about, session: `lesson ${day}`, index: -1, from: t, to: t });
    }

    const fresh = newQuestions(REVIEW.skill, shown);
    const again = [...objectiveOf.keys()].filter((id) => shown.has(id));
    const asked =
      due && "ask" in due ? due.ask : [...fresh, ...again].slice(0, SHORT_SESSION_LENGTH);
    const helpful = lessons[helps[c.truth.learns]];
    const way = answersOn(c, day, helpful?.day ?? null);
    let right = 0;
    const twins: string[] = [];
    /** The answer the child gives, marked by the app's own marking. */
    const answer = (id: string, attempt: "first" | "again" | "twin") => {
      const q = QUESTIONS.get(id)!;
      const rng = simRng(hashSeed(seed, c.id, day, id, ...(attempt === "first" ? [] : [attempt])));
      const marked = markAnswer(
        {
          format: q.format,
          keys: q.format === "true_false" ? ["true", "false"] : Object.keys(q.af.options!),
          targets: q.af.targets && Object.keys(q.af.targets),
          answer: q.answer,
        },
        answerOf(q, way, rng),
      );
      if (marked.status === "unmarkable") throw new Error(`${c.id}: no answer to ${id}`);
      return marked;
    };
    asked.forEach((id, index) => {
      const marked = answer(id, "first");
      const seenBefore = shown.has(id);
      const helped = c.usesHelp === "always";
      const fact: AnswerFact = {
        id: `${day}:${index}`,
        at: at(day, index + 1),
        session: `round ${day}`,
        index,
        objectiveId: objectiveOf.get(id)!,
        skillId: null,
        correct: marked.status === "right",
        base: helped || seenBefore ? "supported" : "own",
      };
      const tries: EvidenceAnswer["tries"] = [];
      facts.push({
        ...fact,
        given: marked.given,
        kind: "practice",
        topicId: REVIEW.skill.skill,
        subject: REVIEW.skill.subject,
        question: id,
        skillCode: null,
        unaided: !helped,
        traced: true,
        withdrawn: false,
        mixUpOut: doubted(id),
        level: null,
        tries,
        seenBefore,
        laterCheck: false,
      });
      shown.add(id);
      if (fact.correct) {
        right++;
        return;
      }
      // A wrong answer is always explained, as in the app. A child who takes the help tries again, and
      // after a second wrong answer gets a twin. Those tries are never answers of their own.
      let until = fact.at;
      const tryAgain = (again: string, step: "again" | "twin") => {
        until = new Date(+until + 15_000);
        const ok = answer(again, step).status === "right";
        tries.push({ at: until, correct: ok });
        return ok;
      };
      if (c.usesHelp === "when-wrong" && !tryAgain(id, "again")) {
        const twin = REVIEW.skill.objectives[fact.objectiveId!].find(
          (other) => !asked.includes(other) && !shown.has(other),
        );
        if (twin) {
          tryAgain(twin, "twin");
          twins.push(twin);
          shown.add(twin);
        }
      }
      teaching.push({
        objectiveIds: [fact.objectiveId!],
        skillId: null,
        session: fact.session,
        index,
        from: fact.at,
        to: until,
        help: true,
      });
    });
    const says = practisedSkill(evidence(), REVIEW.skill);
    return {
      day,
      asked,
      right,
      taught: next?.id ?? null,
      laterCheck: due,
      twins,
      says,
      words: REVIEW.maySay[says.says],
    };
  });

  const all = evidence();
  const wrong = all.filter((a) => !a.correct && mayCountFor(a).alone === "yes");
  const given = new Map(facts.map((f) => [f.id, f.given.split(",")]));
  return {
    days,
    evidence: all,
    remembered: "not_known",
    hypotheses: Object.fromEntries(
      REVIEW.mixUps.map((m) => [
        m.id,
        wrong.filter((a) =>
          m.shownBy.some((s) => s.question === a.question && given.get(a.id)!.includes(s.answer)),
        ).length,
      ]),
    ),
  };
}
