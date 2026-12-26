/**
 * The worked example for × and ÷ with 10, 20, 300 or 1 000 in it. Breaking 300 up by place value
 * says nothing ("300 = 300"), so the tens, hundreds or thousands are taken out first.
 */
import type { RoundWords as Words } from "@/i18n/homework-round";
import type { Messages } from "@/i18n/en";
import { formatNumber as f } from "@/practice/numbers";
import type { Step, Token } from "@/practice/tutor";

/** 300 is 3 and 2 zeros, 100 is 1 and 2 zeros; 45 and 3 are themselves. */
export function apart(n: number): { digit: number; zeros: number } {
  const zeros = String(n).length - 1;
  return zeros > 0 && n % 10 ** zeros === 0
    ? { digit: n / 10 ** zeros, zeros }
    : { digit: n, zeros: 0 };
}

/** "3 × 10 = 30", with the last number as the answer or not. */
const line = (text: string, last?: "answer" | "tens"): Token[] =>
  text.split(" ").map((t, i, all) => ({
    text: t.replace(/_/g, "\u00a0"),
    ...(/[+−×÷=✓]/.test(t) ? { tone: "muted" as const } : {}),
    ...(last && i === all.length - 1 ? { tone: last } : {}),
  }));
const n_ = (n: number) => f(n).replace(/\u00a0/g, "_");
const step = (say: string, ...lines: Token[][]): Step => ({ say, scene: { kind: "lines", lines } });

/** Null: nothing round in it, or a times table; the usual example is right then. */
export function roundTimes(a: number, b: number, k: Words): Step[] | null {
  const [x, y] = [apart(a), apart(b)];
  const zeros = x.zeros + y.zeros;
  if (zeros === 0 || (a <= 10 && b <= 10)) return null;
  const small = x.digit * y.digit;
  const ten = 10 ** zeros;
  const steps: Step[] = [];
  const split = [
    [a, x],
    [b, y],
  ] as const;
  const taken = split
    .filter(([, p]) => p.zeros > 0 && p.digit > 1)
    .map(([n, p]) => `${n_(n)} = ${p.digit} × ${n_(10 ** p.zeros)}`);
  if (taken.length) steps.push(step(k.takeOut, ...taken.map((t) => line(t))));
  if (x.digit > 1 && y.digit > 1)
    steps.push(step(k.smallFirst, line(`${n_(x.digit)} × ${n_(y.digit)} = ${n_(small)}`, "tens")));
  const end = line(`${n_(small)} × ${n_(ten)} = ${n_(a * b)}`, "answer");
  steps.push(
    step(k.thenTimes(f(ten), zeros), line(`${n_(small)} × ${n_(ten)}`)),
    step(k.fill(zeros), end),
  );
  if (taken.length)
    steps.push(
      step(k.product(f(a), f(b), f(a * b)), line(`${n_(a)} × ${n_(b)} = ${n_(a * b)}`, "answer")),
    );
  else steps.unshift(step(k.places, line(`${n_(a)} × ${n_(b)} = ?`)));
  steps[steps.length - 1].mood = "happy";
  return steps;
}

export function roundShare(n: number, d: number, k: Words, m: Messages): Step[] | null {
  const q = n / d;
  const by = apart(d);
  const out = apart(q);
  const check: Step = {
    ...step(m.tutor.checkTimes(f(d), f(q), f(n)), line(`${n_(d)} × ${n_(q)} = ${n_(n)} ✓`)),
    mood: "happy",
  };
  if (by.zeros && n % 10 ** by.zeros === 0 && q > 10) {
    const ten = 10 ** by.zeros;
    const less = n / ten;
    return [
      ...(by.digit > 1
        ? [step(k.shareInTwo(f(ten), f(by.digit)), line(`${n_(d)} = ${n_(ten)} × ${by.digit}`))]
        : [step(k.places, line(`${n_(n)} ÷ ${n_(d)} = ?`))]),
      step(
        k.thenShare(f(ten), by.zeros),
        line(`${n_(n)} ÷ ${n_(ten)} = ${n_(less)}`, by.digit > 1 ? "tens" : "answer"),
      ),
      ...(by.digit > 1
        ? [step(k.nowShare(f(by.digit)), line(`${n_(less)} ÷ ${by.digit} = ${n_(q)}`, "answer"))]
        : []),
      check,
    ];
  }
  if (!out.zeros) return null;
  const many = n / 10 ** out.zeros;
  return [
    step(
      k.isMany(f(n), f(many), many, out.zeros),
      line(`${n_(n)} = ${n_(many)} × ${n_(10 ** out.zeros)}`),
    ),
    step(k.shareMany(f(d), out.zeros), line(`${n_(many)} ÷ ${n_(d)} = ${out.digit}`, "tens")),
    step(
      k.isMany(f(q), f(out.digit), out.digit, out.zeros),
      line(`${out.digit} × ${n_(10 ** out.zeros)} = ${n_(q)}`, "answer"),
    ),
    check,
  ];
}
