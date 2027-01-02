/** Share `n` over weights by largest remainder; every group gets at least 1 when n allows. */
export function shareByWeight(n: number, weights: number[]): number[] {
  if (weights.length === 0) return [];
  const total = weights.reduce((s, w) => s + w, 0);
  const counts: number[] = weights.map(() => (n >= weights.length ? 1 : 0));
  let left = n - counts.reduce((s, c) => s + c, 0);
  const target = weights.map((w) => (w / total) * n);
  for (; left > 0; left--) {
    let best = 0;
    for (let i = 1; i < weights.length; i++) {
      if (target[i] - counts[i] > target[best] - counts[best]) best = i;
    }
    counts[best]++;
  }
  return counts;
}
