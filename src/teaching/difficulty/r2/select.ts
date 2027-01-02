/**
 * MIF2 r2: choosing the MOST INFORMATIVE next diagnostic question. Inactive: no app code calls it.
 *
 * Each explanation still open (the difficulty, its unseparated rivals, a one-off slip, guessing,
 * the language of the question) predicts what the child would answer on a question. A question
 * is informative when those predictions differ: whatever the child answers, fewer explanations
 * remain. The score is the expected information gain with every open explanation equally likely
 * (no prior is claimed): a prediction of "any answer" spreads over every possible outcome.
 * Ties go to a constructed question, then low reading load, then one not asked yet, then the
 * taxonomy's order. A question that cannot change the picture (gain 0) is never proposed.
 */

/** What one explanation predicts on one question: a set of outcomes, or any outcome. */
export type Outcomes = readonly string[] | "any";

export type Candidate = {
  id: string;
  form: "tap" | "constructed";
  languageLoad: "low" | "high";
};

export type Hypothesis<P> = { id: string; predict: (p: P) => Outcomes };

/** Shannon entropy in bits of a distribution given by weights. */
function entropy(ws: readonly number[]): number {
  const total = ws.reduce((a, b) => a + b, 0);
  if (total <= 0) return 0;
  return -ws.filter((w) => w > 0).reduce((a, w) => a + (w / total) * Math.log2(w / total), 0);
}

/** Expected information gain (bits) about which hypothesis holds, from asking `p`. */
export function informationGain<P>(p: P, hypotheses: readonly Hypothesis<P>[]): number {
  if (hypotheses.length < 2) return 0;
  const preds = hypotheses.map((h) => h.predict(p));
  const space = [...new Set(preds.flatMap((x) => (x === "any" ? [] : [...x])).concat("__other__"))];
  // likelihood[h][o]: uniform over the outcomes h predicts.
  const like = preds.map((x) => {
    const allowed = x === "any" ? space : x.length ? x : space;
    return space.map((o) => (allowed.includes(o) ? 1 / allowed.length : 0));
  });
  const prior = 1 / hypotheses.length;
  let expected = 0;
  for (let o = 0; o < space.length; o++) {
    const joint = like.map((l) => l[o] * prior);
    const po = joint.reduce((a, b) => a + b, 0);
    if (po > 0) expected += po * entropy(joint);
  }
  return entropy(hypotheses.map(() => 1)) - expected;
}

/** The candidate with the highest gain (ties as described above), or null if none gains. */
export function mostInformative<P extends Candidate>(
  candidates: readonly P[],
  hypotheses: readonly Hypothesis<P>[],
  askedProbeIds: ReadonlySet<string> = new Set(),
): { id: string; gain: number } | null {
  let best: { id: string; gain: number; tie: number } | null = null;
  for (const p of candidates) {
    const gain = informationGain(p, hypotheses);
    if (gain <= 1e-9) continue;
    const tie =
      (p.form === "constructed" ? 4 : 0) +
      (p.languageLoad === "low" ? 2 : 0) +
      (askedProbeIds.has(p.id) ? 0 : 1);
    if (!best || gain > best.gain + 1e-9 || (Math.abs(gain - best.gain) <= 1e-9 && tie > best.tie))
      best = { id: p.id, gain, tie };
  }
  return best ? { id: best.id, gain: best.gain } : null;
}
