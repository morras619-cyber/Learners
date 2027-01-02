/**
 * MTL-owned fraction reader (WUI5, founder 17 December 2026).
 *
 * Copied from the EI3 marking prototype on `wraggies-first-day-diagnostic`
 * (`scripts/review/ei3-investigative-marking.ts`), with `0n`-style literals written as `BigInt(0)` for this
 * repository's ES2017 target, so the Master Teaching Library no longer
 * depends on the EI3 experiments. It only reads a typed answer as a fraction. It is not a
 * marking system: live marking stays in `src/questions` and the marking lock.
 *
 * Strict unsigned Grade 6 response grammar. No decimal/percent conversion, expression
 * evaluation, coercion, negative values or denominator zero. Bounded before BigInt parsing.
 * Mixed form permits a zero whole part and a proper fractional part only.
 * A slash may have horizontal spaces; line breaks/control characters are invalid.
 */
export function parseDraftFraction(raw: string): { n: bigint; d: bigint } | null {
  if (typeof raw !== "string" || raw.length > 64 || /[\r\n\t\u0000-\u001f\u007f]/.test(raw))
    return null;
  const t = raw.trim().replace(/[\u00a0\u202f]/g, " ");
  let m = /^([0-9]{1,9})$/.exec(t);
  if (m) return { n: BigInt(m[1]), d: BigInt(1) };
  m = /^([0-9]{1,9}) *\/ *([0-9]{1,9})$/.exec(t);
  if (m) {
    const d = BigInt(m[2]);
    return d === BigInt(0) ? null : { n: BigInt(m[1]), d };
  }
  m = /^([0-9]{1,9}) +([0-9]{1,9}) *\/ *([0-9]{1,9})$/.exec(t);
  if (m) {
    const w = BigInt(m[1]),
      n = BigInt(m[2]),
      d = BigInt(m[3]);
    return d === BigInt(0) || n >= d ? null : { n: w * d + n, d };
  }
  return null;
}
