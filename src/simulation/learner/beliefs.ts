/**
 * How a simulated learner SOLVES a task it has read, with its own beliefs. A correct belief
 * computes the real answer with the learner's own arithmetic; a mistaken belief computes what
 * that belief produces (for example "adds tops and bottoms": 1/2 + 1/3 -> 2/5).
 *
 * The mistaken beliefs are the learner's own implementations of the mix-ups named in Learners'
 * check-up file (source: data/diagnostics/grade6_fractions.json, which cites the DBE workbooks and
 * the ANA diagnostic reports). They are DECLARED MODELS, awaiting teacher review.
 */
import { add, cmp, equal, lower, q, sub, type Q } from "./arith";
import type { Belief } from "./profile";
import { labelValue, type Claim, type QuestionView, type Task } from "./reader";

/** What the learner means to answer: a value (and how it would write it) or a choice. */
export type Intent = { value: Q; write?: "improper" } | { choice: string } | null;
export type Solved = { intent: Intent; usedBelief: Belief | null };

/** Options that change how the task is carried out (working memory, misreading). */
export type SolveOptions = { stopAfterFirstStep?: boolean };

/** Mixed-number subtraction "backwards": takes the smaller part from the bigger part, whichever
 * number it belongs to (5 1/3 - 2 2/3 -> 3 1/3). Only for mixed numbers with the same bottom. */
function mixedBackwards(a: Q, b: Q): Q | null {
  if (a.d !== b.d) return null;
  const wa = Math.floor(a.n / a.d);
  const wb = Math.floor(b.n / b.d);
  const ra = a.n - wa * a.d;
  const rb = b.n - wb * b.d;
  if (ra >= rb) return null; // no borrowing needed: the belief gives the right answer
  return q((wa - wb) * a.d + (rb - ra), a.d);
}

function op(a: Q, b: Q, o: "+" | "-", tb: boolean): Q {
  // Tops and bottoms separately; a child takes the smaller from the bigger (never a negative).
  if (tb)
    return o === "+"
      ? q(a.n + b.n, a.d + b.d)
      : q(Math.abs(a.n - b.n), Math.max(1, Math.abs(a.d - b.d)));
  return o === "+" ? add(a, b) : sub(a, b);
}

/** Whole-number thinking: the fraction with the bigger numbers is bigger (bottom first). */
function wholeNumberCmp(a: Q, b: Q): number {
  return Math.sign(a.d - b.d) || Math.sign(a.n - b.n);
}

function claimTrue(c: Claim, has: (b: Belief) => boolean): { yes: boolean; used: Belief | null } {
  if (c.kind === "bigger") {
    if (has("WHOLE_NUMBER_THINKING"))
      return { yes: wholeNumberCmp(c.a, c.b) > 0, used: "WHOLE_NUMBER_THINKING" };
    return { yes: cmp(c.a, c.b) > 0, used: null };
  }
  if (c.kind === "same") {
    if (c.b.d === 100 && has("PERCENT_AS_PLAIN_NUMBER")) {
      // "1/4 is the same as 4%": reads the digits.
      return { yes: c.b.n === c.a.d || c.b.n === c.a.n, used: "PERCENT_AS_PLAIN_NUMBER" };
    }
    if (has("EQUIV_ADDS_SAME_NUMBER") && c.b.d !== 100) {
      const k = c.b.n - c.a.n;
      return { yes: k > 0 && c.b.d - c.a.d === k, used: "EQUIV_ADDS_SAME_NUMBER" };
    }
    return { yes: equal(c.a, c.b), used: null };
  }
  if (c.op === "-" && has("MIXED_SUBTRACTS_BACKWARDS")) {
    const back = mixedBackwards(c.a, c.b);
    if (back) return { yes: equal(back, c.result), used: "MIXED_SUBTRACTS_BACKWARDS" };
  }
  const tb = has("ADDS_TOPS_AND_BOTTOMS") && !c.mixed;
  return {
    yes: equal(op(c.a, c.b, c.op, tb), c.result),
    used: tb ? "ADDS_TOPS_AND_BOTTOMS" : null,
  };
}

export function solve(
  task: Task,
  beliefs: readonly Belief[],
  view: QuestionView,
  o: SolveOptions = {},
): Solved {
  const has = (b: Belief) => beliefs.includes(b);
  const choiceFor = (val: Q): string | null =>
    view.choices?.find((c) => {
      const lv = labelValue(c.label);
      return lv !== null && equal(lv, val);
    })?.key ?? null;
  const asChoice = (val: Q, used: Belief | null): Solved => {
    if (view.kind !== "choice") return { intent: { value: val }, usedBelief: used };
    const key = choiceFor(val);
    return { intent: key ? { choice: key } : null, usedBelief: used };
  };

  switch (task.kind) {
    case "arith": {
      if (task.mixed && task.op === "-" && has("MIXED_SUBTRACTS_BACKWARDS")) {
        const back = mixedBackwards(task.a, task.b);
        if (back) return { intent: { value: back }, usedBelief: "MIXED_SUBTRACTS_BACKWARDS" };
      }
      // The tops-and-bottoms belief is modelled for plain fractions only.
      const tb = has("ADDS_TOPS_AND_BOTTOMS") && !task.mixed;
      return {
        intent: { value: lower(op(task.a, task.b, task.op, tb)) },
        usedBelief: tb ? "ADDS_TOPS_AND_BOTTOMS" : null,
      };
    }
    case "missingAddend": {
      const tb = has("ADDS_TOPS_AND_BOTTOMS");
      const val = tb
        ? q(Math.abs(task.total.n - task.a.n), Math.max(1, Math.abs(task.total.d - task.a.d)))
        : sub(task.total, task.a);
      return { intent: { value: lower(val) }, usedBelief: tb ? "ADDS_TOPS_AND_BOTTOMS" : null };
    }
    case "estimate": {
      const tb = has("ADDS_TOPS_AND_BOTTOMS");
      const val = op(task.a, task.b, task.op, tb);
      const c = cmp(val, q(1, 1));
      return {
        intent: { choice: c > 0 ? "more" : c < 0 ? "less" : "one" },
        usedBelief: tb ? "ADDS_TOPS_AND_BOTTOMS" : null,
      };
    }
    case "of": {
      const mult = has("OF_MULTIPLIES_BY_BOTTOM");
      const part = mult ? q(task.whole * task.frac.d, 1) : q(task.whole * task.frac.n, task.frac.d);
      if (task.then === "left" && !o.stopAfterFirstStep)
        return asChoice(
          lower(sub(q(task.whole, 1), part)),
          mult ? "OF_MULTIPLIES_BY_BOTTOM" : null,
        );
      return asChoice(lower(part), mult ? "OF_MULTIPLIES_BY_BOTTOM" : null);
    }
    case "ofMissingWhole":
      return {
        intent: { value: lower(q(task.part * task.frac.d, task.frac.n)) },
        usedBelief: null,
      };
    case "percentOf": {
      const plain = has("PERCENT_AS_PLAIN_NUMBER");
      const part = plain ? q(task.p, 1) : lower(q(task.p * task.whole, 100));
      const val =
        task.then === "left" && !o.stopAfterFirstStep ? lower(sub(q(task.whole, 1), part)) : part;
      return { intent: { value: val }, usedBelief: plain ? "PERCENT_AS_PLAIN_NUMBER" : null };
    }
    case "percentMissingWhole": {
      const plain = has("PERCENT_AS_PLAIN_NUMBER");
      return {
        intent: { value: plain ? q(task.part + task.p, 1) : lower(q(task.part * 100, task.p)) },
        usedBelief: plain ? "PERCENT_AS_PLAIN_NUMBER" : null,
      };
    }
    case "toPercent": {
      const plain = has("PERCENT_AS_PLAIN_NUMBER");
      const val = plain ? q(task.a.d, 1) : lower(q(task.a.n * 100, task.a.d));
      return {
        intent: { choice: String(val.n / val.d) },
        usedBelief: plain ? "PERCENT_AS_PLAIN_NUMBER" : null,
      };
    }
    case "compare": {
      // Whole-number thinking is about fraction SYMBOLS; amounts already worked out are compared as numbers.
      const wn = has("WHOLE_NUMBER_THINKING") && task.plain;
      const c = wn ? wholeNumberCmp : cmp;
      if (task.want === "sign") {
        const s = c(task.items[0].v, task.items[1].v);
        return {
          intent: { choice: s > 0 ? ">" : s < 0 ? "<" : "=" },
          usedBelief: wn ? "WHOLE_NUMBER_THINKING" : null,
        };
      }
      const sorted = [...task.items].sort((x, y) => c(y.v, x.v));
      if (sorted.length > 1 && cmp(sorted[0].v, sorted[1].v) === 0 && !wn) {
        return {
          intent: view.choices?.some((x) => x.key === "same") ? { choice: "same" } : null,
          usedBelief: null,
        };
      }
      return { intent: { choice: sorted[0].key }, usedBelief: wn ? "WHOLE_NUMBER_THINKING" : null };
    }
    case "order": {
      const wn = has("WHOLE_NUMBER_THINKING");
      const c = wn ? wholeNumberCmp : cmp;
      const ok = task.lists.find((l) => l.vs.every((x, i) => i === 0 || c(l.vs[i - 1], x) < 0));
      return {
        intent: ok ? { choice: ok.key } : null,
        usedBelief: wn ? "WHOLE_NUMBER_THINKING" : null,
      };
    }
    case "sameAs": {
      const eq = has("EQUIV_ADDS_SAME_NUMBER") && task.target.d !== 100;
      const same = (x: Q) =>
        eq
          ? x.n - task.target.n > 0 && x.n - task.target.n === x.d - task.target.d
          : equal(x, task.target);
      const pick = view.choices?.find((c) => {
        const lv = labelValue(c.label);
        return lv !== null && (task.not ? !same(lv) : same(lv));
      });
      return {
        intent: pick ? { choice: pick.key } : null,
        usedBelief: eq ? "EQUIV_ADDS_SAME_NUMBER" : null,
      };
    }
    case "equivMissing": {
      if (has("EQUIV_ADDS_SAME_NUMBER"))
        return {
          intent: { value: q(task.a.d + (task.top - task.a.n), 1) },
          usedBelief: "EQUIV_ADDS_SAME_NUMBER",
        };
      return { intent: { value: q((task.a.d * task.top) / task.a.n, 1) }, usedBelief: null };
    }
    case "equivMissingTop": {
      if (has("EQUIV_ADDS_SAME_NUMBER"))
        return {
          intent: { value: q(task.a.n + (task.bottom - task.a.d), 1) },
          usedBelief: "EQUIV_ADDS_SAME_NUMBER",
        };
      return { intent: { value: q((task.a.n * task.bottom) / task.a.d, 1) }, usedBelief: null };
    }
    case "simplify": {
      if (has("EQUIV_ADDS_SAME_NUMBER")) {
        const k = task.a.n - 1;
        return { intent: { value: q(1, task.a.d - k) }, usedBelief: "EQUIV_ADDS_SAME_NUMBER" };
      }
      return { intent: { value: lower(task.a) }, usedBelief: null };
    }
    case "noWhole":
      return { intent: { value: task.a, write: "improper" }, usedBelief: null };
    case "countUnits":
      return { intent: { value: q((task.a.n * task.unit) / task.a.d, 1) }, usedBelief: null };
    case "claim": {
      const r = claimTrue(task.claim, has);
      return { intent: { choice: r.yes ? "yes" : "no" }, usedBelief: r.used };
    }
    case "pickValue":
      return asChoice(task.target, null);
  }
}
