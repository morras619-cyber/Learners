/**
 * PHASE 3, PRIORITY 3 (Grade 6 fractions milestone), system side: RIVAL PREDICTIONS.
 * Simulation only.
 *
 * What would each mix-up answer to a given confirmation question? Each confirmation question
 * records the answer its OWN mix-up predicts. To tell several mix-ups apart, the system also needs
 * what every OTHER mix-up would answer to the same question:
 *   - when two mix-ups predict the same answer, that answer cannot tell them apart;
 *   - when an answer matches another mix-up's prediction (and not the one being asked about), it is
 *     an observation of that other mix-up (never a conclusion);
 *   - when every answer that supports mix-up A is also what mix-up B predicts, the system cannot
 *     tell A from B with these questions, and says so.
 *
 * Each rule below is the system's own model of a mix-up, written from its description in
 * data/diagnostics/grade6_fractions.json, applied to the question forms in the confirmation bank.
 * A question form a rule does not cover gives no prediction for that mix-up (unknown, not "no").
 * DESIGN ASSUMPTIONS about how each mix-up shows, not facts about children.
 *
 * Boundary: the system side never imports the learner side.
 */
import { parseFraction, improper } from "@/diagnosis/fractions";

type R = { n: number; d: number };
const g = (a: number, b: number): number => (b === 0 ? Math.abs(a) : g(b, a % b));
function show(n: number, d: number): string {
  if (d < 0) return show(-n, -d);
  const k = g(n, d) || 1;
  const [a, b] = [n / k, d / k];
  if (b === 1) return String(a);
  const w = Math.trunc(a / b);
  const rest = Math.abs(a - w * b);
  return w ? `${w} ${rest}/${b}` : `${a}/${b}`;
}
const fr = (s: string): R => {
  const [n, d] = s.split("/").map(Number);
  return { n, d };
};

type Rule = (prompt: string) => string | null;

const ADD = /^(\d+\/\d+) \+ (\d+\/\d+) = \?$/;
const SUB = /^(\d+\/\d+) - (\d+\/\d+) = \?$/;
const MISSING_PART = /^What is missing\? (\d+\/\d+) \+ \? = (\d+\/\d+)$/;
const ORDER_FRACTIONS = /^Write these fractions in order from smallest to biggest: (.+)\.$/;
const BIGGER = /^Write the bigger fraction: (\d+\/\d+) or (\d+\/\d+)\.$/;
const OF = /(\d+)\/(\d+) of (\d+)\?$/;
const OF_STORY = /R(\d+) and spends (\d+)\/(\d+) of it/;
const MISSING_BOTTOM = /^Fill in the missing bottom number: (\d+)\/(\d+) = (\d+)\/\?$/;
const MISSING_TOP = /^Fill in the missing top number: (\d+)\/(\d+) = \?\/(\d+)$/;
const SIMPLIFY = /^Write (\d+)\/(\d+) in its simplest form\.$/;
const PERCENT_OF = /^What is (\d+)% of (\d+)\?$/;
const TO_PERCENT = /^(\d+)\/(\d+) is the same as what percentage\?$/;
const ORDER_AMOUNTS = /^Write these amounts in order from smallest to biggest: (.+)\.$/;
const MIXED = /(\d+) (\d+)\/(\d+)(?: km)? .*?(\d+) (\d+)\/(\d+)/;

/** "Adds tops and bottoms": a/b + c/d = (a+c)/(b+d); also when taking away. */
const addsTopsAndBottoms: Rule = (p) => {
  let m = ADD.exec(p);
  if (m) {
    const [a, b] = [fr(m[1]), fr(m[2])];
    return show(a.n + b.n, a.d + b.d);
  }
  m = SUB.exec(p);
  if (m) {
    const [a, b] = [fr(m[1]), fr(m[2])];
    return a.d === b.d ? null : show(a.n - b.n, Math.abs(a.d - b.d));
  }
  m = MISSING_PART.exec(p);
  if (m) {
    const [a, c] = [fr(m[1]), fr(m[2])];
    return c.d === a.d ? null : show(c.n - a.n, c.d - a.d);
  }
  return null;
};

/** "Whole-number thinking": the fraction with the bigger numbers is bigger (bottom first). */
const wholeNumberThinking: Rule = (p) => {
  const wn = (x: R, y: R) => x.d - y.d || x.n - y.n;
  let m = ORDER_FRACTIONS.exec(p);
  if (m) {
    const items = m[1].split(", ");
    return [...items].sort((x, y) => wn(fr(x), fr(y))).join(", ");
  }
  m = BIGGER.exec(p);
  if (m) return wn(fr(m[1]), fr(m[2])) > 0 ? m[1] : m[2];
  return null;
};

/** "'Of' multiplies by the bottom": n/d of W = W x d. */
const ofMultipliesByBottom: Rule = (p) => {
  let m = OF.exec(p);
  if (m) return String(Number(m[3]) * Number(m[2]));
  m = OF_STORY.exec(p);
  if (m) return String(Number(m[1]) * Number(m[3]));
  return null;
};

/** "Equivalent fractions add the same number" to top and bottom. */
const equivAddsSameNumber: Rule = (p) => {
  let m = MISSING_BOTTOM.exec(p);
  if (m) return String(Number(m[2]) + (Number(m[3]) - Number(m[1])));
  m = MISSING_TOP.exec(p);
  if (m) return String(Number(m[1]) + (Number(m[3]) - Number(m[2])));
  m = SIMPLIFY.exec(p);
  if (m) {
    const [n, d] = [Number(m[1]), Number(m[2])];
    return show(1, d - (n - 1));
  }
  return null;
};

/** "A percentage is a plain number": p% of W = p; n/d as a percentage = d; amounts ordered by p. */
const percentAsPlainNumber: Rule = (p) => {
  let m = PERCENT_OF.exec(p);
  if (m) return m[1];
  m = TO_PERCENT.exec(p);
  if (m) return m[2];
  m = ORDER_AMOUNTS.exec(p);
  if (m) {
    const items = m[1].split(", ");
    const pc = (s: string) => Number(s.split("%")[0]);
    return [...items].sort((x, y) => pc(x) - pc(y)).join(", ");
  }
  return null;
};

/** "Subtracts mixed numbers backwards": takes the smaller fraction part from the bigger one. */
const mixedSubtractsBackwards: Rule = (p) => {
  if (!p.includes(" - ") && !p.includes("further")) return null;
  const m = MIXED.exec(p);
  if (!m) return null;
  const [w1, n1, d1, w2, n2, d2] = m.slice(1).map(Number);
  if (d1 !== d2) return null;
  return show((w1 - w2) * d1 + Math.abs(n1 - n2), d1);
};

export const RIVAL_RULES: Record<string, Rule> = {
  ADDS_TOPS_AND_BOTTOMS: addsTopsAndBottoms,
  WHOLE_NUMBER_THINKING: wholeNumberThinking,
  OF_MULTIPLIES_BY_BOTTOM: ofMultipliesByBottom,
  EQUIV_ADDS_SAME_NUMBER: equivAddsSameNumber,
  PERCENT_AS_PLAIN_NUMBER: percentAsPlainNumber,
  // The app's second percentage code: in these questions it predicts the same answers (whether
  // the two codes are one idea or two is open teacher question 87).
  PERCENT_FROM_DIGITS: percentAsPlainNumber,
  MIXED_SUBTRACTS_BACKWARDS: mixedSubtractsBackwards,
};

const norm = (s: string) => s.replace(/\s+/g, " ").replace(/ ?, ?/g, ", ").trim();
function same(a: string, b: string): boolean {
  if (a.includes(",") || b.includes(",")) return norm(a) === norm(b);
  const fa = parseFraction(a);
  const fb = parseFraction(b);
  if (!fa || !fb) return norm(a) === norm(b);
  const x = improper(fa);
  const y = improper(fb);
  return x.n * y.d === y.n * x.d;
}

/** What each mix-up predicts for this prompt (only the mix-ups whose rule covers it). */
export function rivalPredictions(prompt: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [code, rule] of Object.entries(RIVAL_RULES)) {
    const v = rule(prompt);
    if (v !== null) out[code] = v;
  }
  return out;
}

/** The mix-ups (other than `except`) whose prediction for this prompt is this answer. */
export function rivalsMatching(prompt: string, raw: string, except: string[] = []): string[] {
  return Object.entries(rivalPredictions(prompt))
    .filter(([code, v]) => !except.includes(code) && same(v, raw))
    .map(([code]) => code);
}
