/**
 * How a simulated learner ANSWERS a question it is shown. Every rule here is a DECLARED
 * ASSUMPTION (listed in RULES with a plain reason), awaiting teacher validation. None is a fact
 * about children, and none is copied from Learners' own rules.
 *
 * The learner sees only what a child would see (prompt, kind, choices) and, after answering,
 * only what Learners shows a child (the right answer, in practice; nothing in a check-up).
 * It never sees the answer key or the list of predicted mistakes.
 *
 * Every answer carries `why`: the TRUE reasons behind it (misread, slip, belief...). Learners
 * never sees `why`; the evaluator uses it to ask "could Learners have told these apart?".
 */
import gradeContexts from "../../../data/simulation/grade-contexts.json";
import { equal, otherForms, q, writeUsual, type Q } from "./arith";
import { solve, type Intent } from "./beliefs";
import { BELIEF_SKILL, skillTruth, type Belief, type Level, type Profile } from "./profile";
import { readTask, readingLoad, type QuestionView, type Task } from "./reader";
import { chance, hashSeed, pickOne, simRng, type SimRng } from "./rng";

/** The declared behaviour rules. Changing one changes every result: record why in the report. */
export const RULES = {
  /** Over the words a learner reads comfortably: chance of misreading = 0.15 + over/capacity (max 0.6). */
  misread: { base: 0.15, max: 0.6 },
  /** An unknown subject word in the question: chance of not understanding it. */
  unknownWord: 0.7,
  /** Bare symbols only (no story, few words): extra error = grade's symbolExtraError x abstractFactor. */
  symbolWordsUpTo: 9,
  /** Two-step questions: chance of stopping after the first step, by working memory. */
  stopsEarly: { low: 0.5, mid: 0.08, high: 0 } as Record<Level, number>,
  /** "Ayanda says ... Is that right?": chance of answering the opposite of what it thinks. */
  claimFlip: { low: 0.35, mid: 0.05, high: 0 } as Record<Level, number>,
  /** Slips (knows it, gets it wrong), by procedural fluency; careless adds more. */
  slip: { low: 0.2, mid: 0.05, high: 0.02 } as Record<Level, number>,
  carelessExtra: 0.12,
  /** New-context questions (stories, application): chance of not seeing how to use what it knows. */
  noTransfer: { low: 0.5, mid: 0.12, high: 0 } as Record<Level, number>,
  /** Knows the steps but not why: chance of not knowing a "why" question (conceptual, claims). */
  procedureOnlyConceptual: 0.55,
  /** Working alone: chance of tapping "not sure" even when it would have known, by independence. */
  unsureAlone: { low: 0.35, mid: 0.04, high: 0 } as Record<Level, number>,
  /** Writing down: chance of a transcription mistake (top and bottom swapped), by written expression. */
  writeSwap: { low: 0.08, mid: 0.01, high: 0 } as Record<Level, number>,
  /** Writing down: chance of a valid but unusual form (6/8 for 3/4), by written expression. */
  writeOtherForm: { low: 0.25, mid: 0.05, high: 0 } as Record<Level, number>,
  /** A memoriser who has seen this exact question and its answer gives that answer. */
  memoryRecall: 0.95,
  // A memoriser on a NEW question manages only plain calculations it practised (procedural).
  /** A hint in "practise with hints" halves reading, vocabulary and transfer trouble. */
  hintHelps: 0.5,
} as const;

type GradeContext = (typeof gradeContexts.grades)[number];

export function gradeContext(grade: number): GradeContext {
  const g = gradeContexts.grades.find((x) => x.grade === grade);
  if (!g) throw new Error(`No grade context for grade ${grade}`);
  return g;
}

/** Words in the question this learner does not know yet (grade + its own vocabulary level). */
export function unknownWords(p: Profile, prompt: string): string[] {
  const knowsUpTo = p.grade + gradeContexts.levels.vocabularyGradeShift[p.dims.vocabulary];
  const text = prompt.toLowerCase();
  return gradeContexts.vocabulary.terms
    .filter((t) => t.grade > knowsUpTo && text.includes(t.term))
    .map((t) => t.term);
}

/** How many words this learner reads comfortably (grade + its own reading level). */
export function readingCapacity(p: Profile): number {
  return (
    gradeContext(p.grade).comfortableWords * gradeContexts.levels.readingCapacity[p.dims.reading]
  );
}

export type Why =
  | "knew"
  | "belief"
  | "slip"
  | "misread"
  | "unknown_word"
  | "symbols"
  | "stopped_early"
  | "claim_flipped"
  | "no_transfer"
  | "did_not_know"
  | "unsure_alone"
  | "guessed"
  | "remembered"
  | "forgot"
  | "swapped_when_writing"
  | "other_form"
  | "not_modelled";

export type Response = {
  /** What the learner types or taps. null = taps "not sure". */
  raw: string | null;
  why: Why[];
  /** The belief it used, if any. */
  belief: Belief | null;
};

export type AnswerContext = {
  skill: string;
  category: "conceptual" | "procedural" | "application" | "misconception_check";
  day: number;
  activity: "checkup" | "guided" | "independent" | "retest";
  /** A hint was shown before answering (practise with hints). */
  hint: boolean;
  /** A different number for each attempt at the same question. */
  attempt: number;
};

const viewKey = (v: QuestionView) => JSON.stringify([v.prompt, v.choices ?? null]);
const TWO_STEP = new Set<Task["kind"]>(["of", "percentOf"]);

export class SimLearner {
  readonly profile: Profile;
  private beliefs: Set<Belief>;
  /** What the memoriser has seen answered: question -> answer. */
  private memory = new Map<string, string>();
  /** The last day each skill was practised (for forgetting). */
  private lastPractised = new Map<string, number>();
  /** Skills forgotten: stay forgotten until taught again (help on that skill). */
  private forgotten = new Set<string>();

  constructor(profile: Profile) {
    this.profile = profile;
    this.beliefs = new Set(profile.beliefs);
  }

  /** Beliefs still held (help can remove one: see afterHelp). */
  heldBeliefs(): Belief[] {
    return [...this.beliefs];
  }

  answer(view: QuestionView, ctx: AnswerContext): Response {
    const p = this.profile;
    const rng = simRng(hashSeed(p.id, viewKey(view), ctx.day, ctx.activity, ctx.attempt));
    const why: Why[] = [];
    const out = (raw: string | null, belief: Belief | null = null): Response => ({
      raw,
      why,
      belief,
    });
    const independentWork = ctx.activity !== "guided";
    const ease = ctx.hint ? RULES.hintHelps : 1;

    // Forgetting: too long since this skill was last practised.
    const last = this.lastPractised.get(ctx.skill);
    if (p.forgetsAfterDays !== null && last !== undefined && ctx.day - last > p.forgetsAfterDays) {
      this.forgotten.add(ctx.skill);
    }
    const forgot = this.forgotten.has(ctx.skill);
    this.lastPractised.set(ctx.skill, ctx.day);

    // A memoriser recalls a question it has seen answered.
    const remembered = this.memory.get(viewKey(view));
    if (p.memoriser && remembered !== undefined && chance(rng, RULES.memoryRecall)) {
      why.push("remembered");
      return out(remembered);
    }

    const task = readTask(view);
    if (!task) {
      why.push("not_modelled");
      return this.notKnowing(view, rng, why);
    }

    // What the learner truly is on this skill (the evaluator's ground truth, same function).
    const truth = skillTruth({ ...p, beliefs: [...this.beliefs] }, ctx.skill);
    let state = truth.state;
    if (forgot && state !== "gap") {
      why.push("forgot");
      state = "gap";
    }
    if (p.memoriser && state !== "gap" && ctx.category !== "procedural") state = "gap";
    if (state === "gap") {
      why.push("did_not_know");
      return this.notKnowing(view, rng, why);
    }
    if (
      state === "procedure" &&
      (ctx.category === "conceptual" || ctx.category === "misconception_check")
    ) {
      if (chance(rng, RULES.procedureOnlyConceptual)) {
        why.push("did_not_know");
        return this.notKnowing(view, rng, why);
      }
    }

    // Reading the question.
    const load = readingLoad(view);
    const cap = readingCapacity(p);
    if (load.words > cap) {
      const pMis =
        Math.min(RULES.misread.max, RULES.misread.base + (load.words - cap) / cap) * ease;
      if (chance(rng, pMis)) {
        why.push("misread");
        if (task.kind === "arith" && task.story) {
          // Misreading a story often means doing the other operation.
          const flipped: Task = { ...task, op: task.op === "+" ? "-" : "+" };
          const r = solve(flipped, [...this.beliefs], view);
          if (r.intent && "value" in r.intent && r.intent.value.n >= 0)
            return out(this.write(view, r.intent, rng, why));
        }
        return this.notKnowing(view, rng, why);
      }
    }
    const unknown = unknownWords(p, view.prompt);
    if (unknown.length && chance(rng, RULES.unknownWord * ease)) {
      why.push("unknown_word");
      return this.notKnowing(view, rng, why);
    }

    // Using knowledge in a new context.
    if (
      (ctx.category === "application" || load.story) &&
      chance(rng, RULES.noTransfer[p.dims.transfer] * ease)
    ) {
      why.push("no_transfer");
      return this.notKnowing(view, rng, why);
    }

    // Working alone without the confidence to commit.
    if (independentWork && chance(rng, RULES.unsureAlone[p.dims.independence])) {
      why.push("unsure_alone");
      return out(null);
    }

    const stop = TWO_STEP.has(task.kind) && chance(rng, RULES.stopsEarly[p.dims.workingMemory]);
    if (stop) why.push("stopped_early");
    const solved = solve(task, [...this.beliefs], view, { stopAfterFirstStep: stop });
    if (!solved.intent) {
      why.push("did_not_know");
      return this.notKnowing(view, rng, why);
    }
    let intent = solved.intent;
    if (solved.usedBelief) why.push("belief");
    else if (!stop) why.push("knew");

    if (
      task.kind === "claim" &&
      "choice" in intent &&
      chance(rng, RULES.claimFlip[p.dims.verbalReasoning])
    ) {
      why.push("claim_flipped");
      intent = { choice: intent.choice === "yes" ? "no" : "yes" };
    }

    // Slips: from fluency, carelessness, and bare symbols for a learner who finds them hard.
    const slip = RULES.slip[p.dims.procedural] + (p.careless ? RULES.carelessExtra : 0);
    if (!load.story && load.words <= RULES.symbolWordsUpTo) {
      const extra =
        gradeContext(p.grade).symbolExtraError *
        gradeContexts.levels.abstractFactor[p.dims.abstract];
      if (chance(rng, extra)) {
        why.push("symbols");
        intent = this.slipped(view, intent, rng);
      }
    }
    if (!why.includes("symbols") && chance(rng, slip)) {
      why.push("slip");
      intent = this.slipped(view, intent, rng);
    }
    return out(this.write(view, intent, rng, why), solved.usedBelief);
  }

  /** After Learners shows the right answer (practice and help; never in a check-up). */
  sawAnswer(view: QuestionView, correctRaw: string) {
    if (this.profile.memoriser) this.memory.set(viewKey(view), correctRaw);
  }

  /** After help on a skill (a hint and a try again). A learner that learns from help drops the
   * mistaken belief behind that skill (declared rule). */
  afterHelp(skill: string) {
    this.forgotten.delete(skill); // being taught again brings it back
    if (!this.profile.learnsFromHelp) return;
    for (const b of [...this.beliefs]) if (BELIEF_SKILL[b] === skill) this.beliefs.delete(b);
  }

  private notKnowing(view: QuestionView, rng: SimRng, why: Why[]): Response {
    if (!this.profile.guesser) return { raw: null, why, belief: null };
    why.push("guessed");
    if (view.kind === "choice" && view.choices?.length)
      return { raw: pickOne(rng, view.choices).key, why, belief: null };
    // A guess from the numbers in the question.
    const nums = view.prompt.match(/\d+/g)?.map(Number) ?? [1];
    const a = pickOne(rng, nums);
    const b = pickOne(rng, nums);
    if (view.kind === "number") return { raw: String(a + b), why, belief: null };
    return { raw: `${Math.min(a, b) || 1}/${Math.max(a, b) + 1}`, why, belief: null };
  }

  /** A slip: a nearby wrong value, or another choice. */
  private slipped(
    view: QuestionView,
    intent: NonNullable<Intent>,
    rng: SimRng,
  ): NonNullable<Intent> {
    if ("choice" in intent) {
      const others = (view.choices ?? []).filter((c) => c.key !== intent.choice);
      return others.length ? { choice: pickOne(rng, others).key } : intent;
    }
    const v = intent.value;
    const off: Q =
      v.d === 1 ? q(v.n > 1 && chance(rng, 0.5) ? v.n - 1 : v.n + 1, 1) : q(v.n + 1, v.d);
    return { ...intent, value: equal(off, v) ? q(v.n + 2, v.d) : off };
  }

  /** Writing the answer down. */
  private write(view: QuestionView, intent: Intent, rng: SimRng, why: Why[]): string | null {
    if (!intent) return null;
    if ("choice" in intent) return intent.choice;
    const v = intent.value;
    if (view.kind === "number") return String(Math.max(0, Math.round(v.n / v.d)));
    const w = this.profile.dims.writtenExpression;
    let text = intent.write === "improper" ? `${v.n}/${v.d}` : writeUsual(v);
    const isSimplest = /simplest form/.test(view.prompt);
    if (intent.write !== "improper" && !isSimplest) {
      const alt = otherForms(v);
      if (alt.length && (this.profile.altForms || chance(rng, RULES.writeOtherForm[w]))) {
        why.push("other_form");
        text = pickOne(rng, alt);
      }
    }
    if (chance(rng, RULES.writeSwap[w])) {
      const m = /^(\d+)\/(\d+)$/.exec(text);
      if (m && m[1] !== m[2]) {
        why.push("swapped_when_writing");
        text = `${m[2]}/${m[1]}`;
      }
    }
    return text;
  }
}
