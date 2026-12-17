/**
 * Pairwise (all-pairs) coverage, so a small population still meets every COMBINATION of two
 * settings at least once (for example: low reading with high conceptual understanding).
 *
 * Measure: for every two factors and every value of each, the pair (factor A = a, factor B = b)
 * is "covered" when at least one learner has both. Coverage = covered pairs / all pairs.
 * Testing every full combination would need 3^10 x ... millions of learners; every PAIR needs
 * only a few dozen.
 *
 * The method is a plain deterministic greedy: each new learner starts from the first pair not yet
 * covered, then takes, for each other factor, the value that covers the most new pairs.
 */
export type Factor = { name: string; values: readonly string[] };
export type Row = Record<string, string>;

const pairKey = (fa: string, a: string, fb: string, b: string) =>
  fa < fb ? `${fa}=${a}|${fb}=${b}` : `${fb}=${b}|${fa}=${a}`;

export function allPairs(factors: readonly Factor[]): Set<string> {
  const out = new Set<string>();
  for (let i = 0; i < factors.length; i++) {
    for (let j = i + 1; j < factors.length; j++) {
      for (const a of factors[i].values) {
        for (const b of factors[j].values) out.add(pairKey(factors[i].name, a, factors[j].name, b));
      }
    }
  }
  return out;
}

export function pairsOf(row: Row, factors: readonly Factor[]): string[] {
  const out: string[] = [];
  for (let i = 0; i < factors.length; i++) {
    for (let j = i + 1; j < factors.length; j++) {
      const a = factors[i].name;
      const b = factors[j].name;
      if (row[a] !== undefined && row[b] !== undefined) out.push(pairKey(a, row[a], b, row[b]));
    }
  }
  return out;
}

export function coverage(rows: readonly Row[], factors: readonly Factor[]) {
  const all = allPairs(factors);
  const covered = new Set<string>();
  for (const r of rows) for (const k of pairsOf(r, factors)) if (all.has(k)) covered.add(k);
  return { covered: covered.size, total: all.size, share: all.size ? covered.size / all.size : 1 };
}

export function pairwiseRows(factors: readonly Factor[]): Row[] {
  const uncovered = allPairs(factors);
  const rows: Row[] = [];
  while (uncovered.size) {
    // Start from the first uncovered pair (in a fixed order).
    const first = [...uncovered].sort()[0];
    const row: Row = {};
    for (const part of first.split("|")) {
      const [f, v] = part.split("=");
      row[f] = v;
    }
    for (const f of factors) {
      if (row[f.name] !== undefined) continue;
      let best = f.values[0];
      let bestGain = -1;
      for (const v of f.values) {
        const gain = factors.filter(
          (g) =>
            row[g.name] !== undefined && uncovered.has(pairKey(f.name, v, g.name, row[g.name])),
        ).length;
        if (gain > bestGain) {
          best = v;
          bestGain = gain;
        }
      }
      row[f.name] = best;
    }
    for (const k of pairsOf(row, factors)) uncovered.delete(k);
    rows.push(row);
  }
  return rows;
}
