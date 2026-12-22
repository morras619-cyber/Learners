/**
 * A fingerprint of a skill-gap pack and its content, for the D1-D3 equivalence test
 * (journeys.equivalence.test.ts): what the journey would show and decide for fixed seeds.
 *
 *   - file:      the content file as the importer reads it (skills, question kinds, lessons);
 *   - questions: every question kind's questions for 40 fixed seeds, in English and Afrikaans;
 *   - pack:      what the pack decides (blocked or not, kinds, transfer kinds, step back);
 *   - chosen:    the questions a long journey's requests get, in both languages;
 *   - journeys:  whole engine journeys (v4.4 rules) for three made-up answerers and 40 seeds,
 *                every decision and every question asked.
 *
 * Recorded once from the hand-written packs (before the data-driven loader) in
 * d-equivalence.fixture.json; the test recomputes it from the journey files. Development only.
 */
import { createHash } from "node:crypto";
import { checkDiagnosticFile } from "@/diagnosis/import";
import { generateAny } from "@/diagnosis/registry";
import { messagesFor } from "@/i18n";
import { seededRng } from "@/practice/numbers";
import { journey, newTrace } from "@/learning/engine/policy";
import type { EngineAnswer, Purpose } from "@/learning/engine/types";
import type { ChosenQuestion } from "@/learning/packs/grade6-fractions-questions";
import type { SkillGapPack } from "@/learning/packs/skill-gap-pack";

const sha = (x: unknown) => createHash("sha256").update(JSON.stringify(x)).digest("hex");

function mulberry(a: number) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Learner = (c: ChosenQuestion, rng: () => number) => string | null;
export const LEARNERS: Record<string, Learner> = {
  right: (c) => c.question.answer,
  tapper: (c, rng) =>
    c.question.type === "multiple_choice"
      ? c.question.choices[Math.floor(rng() * c.question.choices.length)].key
      : "0",
  mixed: (c, rng) => {
    const q = c.question;
    const r = rng();
    if (r < 0.1) return null;
    if (r < 0.75) return q.answer;
    return q.type === "multiple_choice" ? q.choices.find((x) => x.key !== q.answer)!.key : "0";
  },
};

/** One whole engine journey (v4.4 rules), as the D1-D3 reviews simulated it. */
export function runJourney(
  pack: SkillGapPack,
  skill: string,
  learner: Learner,
  seed: number,
  language: "en" | "af" = "en",
  stepBack = false,
) {
  const t = newTrace();
  const g = journey(null, pack.draftRules!, t, { stepBack, transferForms: [] });
  const asked: { form: string; key: string; purpose: Purpose; day: number }[] = [];
  const rng = mulberry(seed);
  let day = -1;
  let n = 0;
  /** The worked example for a "same as the example" question: a fresh practice question of the
   * skill, shown first (as sitting.ts does for the "example" help step). */
  const example = (purpose: Purpose) => {
    const ex = pack.choose({
      code: null,
      skill,
      stepBackSkill: stepBack ? pack.earlierSkill(skill) : null,
      request: { kind: "new", purpose: "practice" },
      asked,
      seed: seed * 7919 + n++,
      language,
    }) as ChosenQuestion;
    asked.push({ form: ex.form, key: ex.key, purpose, day });
    return ex.form;
  };
  let r = g.next(undefined as never);
  while (!r.done && day < 200) {
    const q = r.value;
    if (q.type === "visit") {
      day = Math.max(day + 1, q.notBefore ?? 0);
      r = g.next({ type: "visit", day });
    } else if (q.type === "session") r = g.next({ type: "session" });
    else if (q.type === "help-again") r = g.next({ type: "help-again", correct: true });
    else {
      const c = pack.choose({
        code: null,
        skill,
        stepBackSkill: stepBack ? pack.earlierSkill(skill) : null,
        request: q,
        exampleForm: q.kind === "same-as-example" ? example(q.purpose) : undefined,
        asked: asked.map((a) => (a.day === day ? a : { form: a.form, key: a.key })),
        seed: seed * 7919 + n++,
        language,
      }) as ChosenQuestion;
      asked.push({ form: c.form, key: c.key, purpose: q.purpose, day });
      const a = pack.answer(c, learner(c, rng)) as EngineAnswer;
      r = g.next({ type: "ask", answer: a });
    }
  }
  return { trace: t, asked, outcome: r.done ? r.value : null };
}

export type PackFileLike = {
  items: readonly { generator: string; params: Record<string, unknown> }[];
  skills: readonly { code: string; kind: string }[];
};

export function fingerprint(pack: SkillGapPack, rawFile: unknown) {
  const file = checkDiagnosticFile(rawFile);
  const forms = [...new Set(file.items.map((i) => i.generator))];
  const questions = forms.map((form) => {
    const it = file.items.find((i) => i.generator === form)!;
    return (["en", "af"] as const).map((lang) =>
      Array.from({ length: 40 }, (_, s) =>
        generateAny(form, it.params, seededRng(s + 1), messagesFor(lang)),
      ),
    );
  });
  const targets = file.skills.filter((s) => s.kind === "target").map((s) => s.code);
  const all = file.skills.map((s) => s.code);
  const decided = {
    key: pack.key,
    label: pack.label,
    grades: pack.grades,
    poolVersion: pack.poolVersion,
    rules: [pack.rules, pack.draftRules],
    skills: pack.skills,
    perSkill: all.map((s) => ({
      s,
      covers: pack.covers(s),
      blocked: pack.blocked(s, null),
      mixUp: pack.blocked(s, "WRONG_OPERATION"),
      gapBlocked: pack.skillGapBlocked(s),
      gap: pack.gapKinds(s),
      all: pack.skillKinds(s),
      transfer: targets.includes(s) ? pack.transferKinds(s, null) : null,
      earlier: pack.earlierSkill(s),
      earlierPrefer: all.map((p) => pack.earlierSkill(s, p)),
    })),
  };
  const want: { kind: "new" | "application"; purpose: Purpose }[] = [
    { kind: "new", purpose: "practice" },
    { kind: "new", purpose: "check" },
    { kind: "application", purpose: "check" },
    { kind: "new", purpose: "after-explain" },
    { kind: "new", purpose: "later-check" },
  ];
  const chosen = targets.flatMap((skill) =>
    (["en", "af"] as const).map((language) => {
      const asked: { form: string; key: string; purpose: Purpose }[] = [];
      for (let i = 0; i < 120; i++) {
        const request = want[i % want.length];
        const c = pack.choose({ code: null, skill, request, asked, seed: i + 1, language });
        asked.push({ form: c.form, key: c.key, purpose: request.purpose });
      }
      return asked;
    }),
  );
  const journeys = targets.flatMap((skill) =>
    Object.entries(LEARNERS).flatMap(([name, learner]) =>
      Array.from({ length: 40 }, (_, s) => {
        const { trace, asked, outcome } = runJourney(
          pack,
          skill,
          learner,
          s + 1,
          s % 2 ? "af" : "en",
        );
        return { name, decisions: trace.decisions, steps: trace.steps, outcome, asked };
      }),
    ),
  );
  return {
    file: sha(file),
    lessons: sha(file.lessons),
    questions: sha(questions),
    pack: sha(decided),
    chosen: sha(chosen),
    journeys: sha(journeys),
    counts: {
      skills: file.skills.length,
      items: file.items.length,
      lessonRows: file.lessons.length,
      journeys: journeys.length,
      decisions: journeys.reduce((n, j) => n + j.decisions.length, 0),
    },
  };
}
