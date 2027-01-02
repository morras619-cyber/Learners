/**
 * The simulated learner's OWN fraction arithmetic. Deliberately written separately from Learners'
 * fraction code (src/diagnosis/fractions.ts), so the learner never borrows the system's answers.
 */
export type Q = { n: number; d: number }; // a value as an (unsimplified) fraction

const g = (a: number, b: number): number => (b === 0 ? Math.abs(a) : g(b, a % b));

export const q = (n: number, d: number): Q => ({ n, d });
export const add = (a: Q, b: Q): Q => ({ n: a.n * b.d + b.n * a.d, d: a.d * b.d });
export const sub = (a: Q, b: Q): Q => ({ n: a.n * b.d - b.n * a.d, d: a.d * b.d });
export const times = (a: Q, k: number): Q => ({ n: a.n * k, d: a.d });
export const lower = (a: Q): Q => {
  const k = g(a.n, a.d) || 1;
  return { n: a.n / k, d: a.d / k };
};
export const equal = (a: Q, b: Q) => a.n * b.d === b.n * a.d;
export const cmp = (a: Q, b: Q) => Math.sign(a.n * b.d - b.n * a.d);
export const isWhole = (a: Q) => a.n % a.d === 0;

/** Read "3/4", "1 1/4", "5" or "7%" as a value; null if it is not one. */
export function readValue(text: string): Q | null {
  const t = text.trim();
  let m = /^(\d+) (\d+)\/(\d+)$/.exec(t);
  if (m) return { n: +m[1] * +m[3] + +m[2], d: +m[3] };
  m = /^(\d+)\/(\d+)$/.exec(t);
  if (m) return { n: +m[1], d: +m[2] };
  m = /^(\d+)%?$/.exec(t);
  if (m) return { n: +m[1], d: 1 };
  return null;
}

/** Write a value the usual way: simplest, wholes apart (1 1/4), whole numbers plain. */
export function writeUsual(a: Q): string {
  const s = lower(a);
  if (s.d === 1) return String(s.n);
  const w = Math.floor(s.n / s.d);
  const r = s.n - w * s.d;
  return w ? `${w} ${r}/${s.d}` : `${r}/${s.d}`;
}

/** The same value written in other valid ways (for learners who write unusual but right forms). */
export function otherForms(a: Q): string[] {
  const s = lower(a);
  const forms = new Set<string>();
  if (s.d !== 1) {
    forms.add(`${s.n * 2}/${s.d * 2}`); // unsimplified
    if (s.n > s.d) forms.add(`${s.n}/${s.d}`); // improper instead of mixed
    const w = Math.floor(s.n / s.d);
    const r = s.n - w * s.d;
    if (w && r) forms.add(`${w} ${r * 2}/${s.d * 2}`); // mixed, part unsimplified
  } else {
    forms.add(`${s.n * 2}/2`); // a whole number as a fraction
  }
  forms.delete(writeUsual(a));
  return [...forms];
}
