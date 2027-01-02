/**
 * Decimal fractions for the Grade 6 decimals check-up and teaching pack (D2, DRAFT). Values are
 * kept as WHOLE NUMBERS of hundredths (0,25 is 25; 4,8 is 480), so no rounding can creep in and
 * code computes every answer exactly.
 *
 * Writing uses the decimal comma, as South African schools do (CAPS). A child may type a comma
 * or a point: both are read (decision K4.1).
 */

/**
 * A value in hundredths, written with the decimal comma and as few places as it needs (or
 * exactly `places`): dec(25) is "0,25", dec(50) is "0,5", dec(50, 2) is "0,50", dec(400) is "4".
 */
export function dec(h: number, places?: 0 | 1 | 2): string {
  if (!Number.isInteger(h) || h < 0) throw new Error(`not a value in hundredths: ${h}`);
  const whole = Math.floor(h / 100);
  const part = String(h % 100).padStart(2, "0");
  const p = places ?? (h % 100 === 0 ? 0 : h % 10 === 0 ? 1 : 2);
  if (p === 0) {
    if (h % 100) throw new Error(`${h} hundredths has decimal places`);
    return String(whole);
  }
  if (p === 1 && h % 10) throw new Error(`${h} hundredths needs two places`);
  return `${whole},${p === 1 ? part[0] : part}`;
}

/**
 * A typed decimal in THOUSANDTHS, or null if it is not one: "0,45", "0.45", ",45", "1,3",
 * "1,30", "4" (a whole number). Up to three places are read, so a wrong answer such as 0,034
 * (for 34 hundredths) is marked wrong rather than refused. Spaces around it are ignored.
 */
export function parseDecimal(text: string): number | null {
  const m = /^(\d{0,4})(?:[.,](\d{1,3}))?$/.exec(text.trim().replace(/\s/g, ""));
  if (!m || (m[1] === "" && m[2] === undefined)) return null;
  return Number(m[1] || 0) * 1000 + Number((m[2] ?? "").padEnd(3, "0"));
}

/** A value in thousandths, written with the decimal comma and as few places as it needs. */
export function decFromThousandths(t: number): string {
  const whole = Math.floor(t / 1000);
  const part = String(t % 1000)
    .padStart(3, "0")
    .replace(/0+$/, "");
  return part ? `${whole},${part}` : String(whole);
}
