/**
 * QUESTION SELECTION for the Grade 6 fractions pack (I3-0c, founder approval, 10 December 2026):
 * turns one engine request ("a question of this kind, for this purpose") into a real question
 * from the app's own generators, and turns the child's answer back into what the engine reads.
 *
 * Pure: no database, no clock. The same inputs always give the same question, so a journey's
 * questions can be rebuilt. The selector only CHOOSES questions; it never decides anything about
 * the child (a finding from the adaptive follow-up work, P2: a chooser that also judges can stop
 * before the decision rule has its evidence). All conclusions stay in the engine's rules.
 *
 * Rules:
 *   1. Kinds come from the pack's versioned pool (g6-pool-3): the mix-up's check kinds, or its
 *      story ("application") kinds when the engine asks for a story. A "same as the example"
 *      question uses the example's own kind.
 *   2. Kinds are taken in turn (the least used so far first), so check blocks span several kinds
 *      of question, and the same question is never asked twice in one journey. The engine's own
 *      rule still requires 2+ kinds and 2+ days before "can do it alone" (P2: never conclude from
 *      repeated versions of essentially the same question).
 *   3. SEPARATED QUESTIONS (decision 2). Where a kind can show the journey's mix-up, only numbers
 *      that give that mix-up its OWN predicted answer are used. The generators already drop any
 *      wrong answer that two mix-ups both predict (cleanWrong, mc in src/diagnosis/generators.ts),
 *      so a wrong answer is credited to at most one mix-up, and an answer two mix-ups share counts
 *      for neither (P3: say when two explanations cannot be told apart). An answer that matches
 *      ANOTHER mix-up is recorded with that code: in this journey it is only "wrong, this mix-up
 *      not shown"; elsewhere it is a historical observation, never evidence.
 *   4. A story kind that cannot show the mix-up (version 4 used such stories when a mix-up had
 *      none of its own) is used as a story, with any numbers.
 *
 * Not used here (simulation or not approved): the adaptive follow-up chooser and its weights
 * (P2/P3), weighting taps by format or "not sure" history (P5), the pattern reader (P4). See
 * docs/review/integration/i3-0-report.md.
 */
import diagnostics from "../../../data/diagnostics/grade6_fractions.json";
import { markDx, type DxQuestion } from "@/diagnosis/generators";
import { generateAny, isAnyGeneratorKey, revealsOf } from "@/diagnosis/registry";
import type { Messages } from "@/i18n";
import { seededRng } from "@/practice/numbers";
import type { EngineAnswer, EngineRequest, Purpose } from "@/learning/engine/types";
import {
  NoFreshQuestionError,
  type CheckKinds,
  type PackQuestionKind,
} from "@/learning/engine/pack";
import { mixUpKinds } from "./grade6-fractions";

type Ask = Extract<EngineRequest, { type: "ask" }>;

/** A question already asked in this journey (for turns and "never the same question twice"). */
export type Asked = { form: string; key: string; purpose?: Purpose };

export type ChosenQuestion = {
  form: string;
  skill: string;
  category: string;
  /** Identifies this exact question (prompt and answer), to avoid repeats. */
  key: string;
  /** Whether these numbers give the journey's mix-up its own predicted answer. */
  showsMixUp: boolean;
  question: DxQuestion;
};

/** Number choices tried per kind before moving to the next kind. */
const TRIES = 400;

/** A question kind as a pack's check-up file lists it (data/diagnostics/*.json). */
export type PackItem = {
  skill: string;
  category: string;
  generator: string;
  params: Record<string, unknown>;
};

const itemFor = (k: PackQuestionKind, items: readonly PackItem[]) =>
  items.find(
    (it) => it.generator === k.form && it.skill === k.skill && it.category === k.category,
  ) ?? items.find((it) => it.generator === k.form && it.skill === k.skill);

const canShow = (form: string, code: string) =>
  isAnyGeneratorKey(form) && (revealsOf(form) as readonly string[]).includes(code);

export const questionKey = (q: DxQuestion) => `${q.type}|${q.prompt}|${q.answer}`;
/**
 * The same question as the child saw it anywhere in the app (check-up, practice, another
 * journey), from what an answer record stores: its prompt and answer. Used to avoid showing a
 * question the child has already met (I3-0 review). Prompts are in the child's language, so a
 * child who changes language could meet the same numbers again in the other language.
 */
export const seenKey = (prompt: string, answer: string) => `${prompt}|${answer}`;

/** The kinds to use for a request, in the order they should be tried (least used first). */
export function kindsFor(
  code: string | null,
  req: Pick<Ask, "kind">,
  asked: readonly Asked[],
  exampleForm?: string,
  /** The kinds to choose from (default: the mix-up's). Skill-gap, earlier-skill and transfer
   * questions pass their own (grade6-fractions.ts poolFor). */
  given?: CheckKinds,
): PackQuestionKind[] {
  const pool = given ?? mixUpKinds(code ?? "");
  if (req.kind === "same-as-example") {
    const k = [...pool.kinds, ...pool.application].find((x) => x.form === exampleForm);
    if (!k) throw new Error(`no kind ${exampleForm ?? "(none)"} for a same-as-example question`);
    // The example's own kind first. Only when it has no fresh question left (a long journey can
    // use them all: found by the guided walk-through, P0.1) another kind of the same mix-up.
    return [k, ...pool.kinds.filter((x) => x !== k)];
  }
  const xs = req.kind === "application" ? pool.application : pool.kinds;
  const used = (k: PackQuestionKind) => asked.filter((a) => a.form === k.form).length;
  // Stable: least used first, then the pool's own order.
  return xs
    .map((k, i) => ({ k, i }))
    .sort((a, b) => used(a.k) - used(b.k) || a.i - b.i)
    .map((x) => x.k);
}

/**
 * The question for one engine request. `seed` makes it reproducible (the app derives it from the
 * journey and the answer's position). Throws only if no kind can give a fresh question, which the
 * pack's tests show never happens for a mix-up that is not blocked.
 */
export function chooseQuestion(input: {
  /** The journey's mix-up, or null (a skill-gap journey: no mix-up is looked for). */
  code: string | null;
  /** The kinds to choose from (default: the mix-up's). */
  pool?: CheckKinds;
  request: Pick<Ask, "kind" | "purpose">;
  asked: readonly Asked[];
  exampleForm?: string;
  seed: number;
  messages: Messages;
  /** Questions the child already met elsewhere (seenKey). Never chosen again. */
  avoid?: ReadonlySet<string>;
  /** Question kinds the child may not see now: never chosen. */
  without?: ReadonlySet<string>;
  /** The pack's question kinds (default: the Grade 6 fractions file's). */
  items?: readonly PackItem[];
}): ChosenQuestion {
  const { code, asked, seed, messages } = input;
  const seen = new Set(asked.map((a) => a.key));
  const avoid = input.avoid ?? new Set<string>();
  for (const k of kindsFor(code, input.request, asked, input.exampleForm, input.pool)) {
    if (input.without?.has(k.form)) continue;
    const item = itemFor(k, input.items ?? diagnostics.items);
    if (!item || !isAnyGeneratorKey(item.generator)) continue;
    const mustShow = code !== null && canShow(item.generator, code);
    for (let t = 0; t < TRIES; t++) {
      const q = generateAny(item.generator, item.params, seededRng(seed * 1009 + t), messages);
      const key = questionKey(q);
      if (seen.has(key) || avoid.has(seenKey(q.prompt, q.answer))) continue;
      const showsMixUp = code !== null && Object.values(q.wrong).includes(code as never);
      if (mustShow && !showsMixUp) continue;
      return {
        form: k.form,
        skill: k.skill,
        category: item.category,
        key,
        showsMixUp,
        question: q,
      };
    }
  }
  throw new NoFreshQuestionError(
    `no fresh question for ${code ?? "the skill"} (${input.request.kind})`,
  );
}

/**
 * The child's first try, as the engine reads it. `raw` null means "I'm not sure yet". Returns
 * null for an answer that cannot be marked (the screen asks again; nothing is recorded).
 */
export function engineAnswer(chosen: ChosenQuestion, raw: string | null): EngineAnswer | null {
  const base = { form: chosen.form, category: chosen.category };
  if (raw === null) return { ...base, correct: false, notSure: true, misconception: null };
  const m = markDx(chosen.question, raw);
  if (!m.ok) return null;
  return { ...base, correct: m.correct, notSure: false, misconception: m.misconception };
}
