/**
 * The column method (CAPS and the ATP list it from Grade 5). First the parts of both numbers, then
 * the same parts in columns. Under the columns stands what the digits are worth, so a child sees
 * why a 1 goes to the next column and why a hundred can be opened.
 */
import { placesOf } from "../place-names";
import type { Scene, Step, Token, Tone } from "../tutor";
import { EMPTY_DIGIT, cap, f, line, lines, numbersIn, say, tok } from "./kit";
import type { Setting } from "./kit";

const TONES: Tone[] = ["units", "tens", "hundreds", "thousands", "thousands"];
/** Every cell is two digits wide, so the columns stay under each other. */
const cell = (t: string, tone: Tone) => tok(EMPTY_DIGIT.repeat(2 - t.length) + t, tone);
/** The widest line that still fits on a small phone. */
const FITS = 19;
/** What the digits are worth, on one line or two. Too wide even then: left out, the words say it. */
const worthLines = (value: string): Token[][] => {
  if (value.length <= FITS) return [[tok(value, "muted")]];
  const [left, right] = value.split(" = ");
  const both = [left, `= ${right}`];
  return both.every((v) => v.length <= FITS) ? both.map((v) => [tok(v, "muted")]) : [];
};
const digitsOf = (n: number, places: number) =>
  Array.from({ length: places }, (_, i) => Math.floor(n / 10 ** i) % 10);
const parts = (n: number) =>
  digitsOf(n, String(n).length)
    .map((d, i) => ({ value: d * 10 ** i, tone: TONES[i] }))
    .reverse();
const partsLine = (n: number): Token[] =>
  parts(n).flatMap((p, i) => [...(i ? [tok("+", "muted")] : []), tok(p.value, p.tone)]);

export function inColumns(
  s: Setting,
  { x, y, add, answer }: { x: number; y: number; add: boolean; answer: number },
): Step[] {
  const h = s.h.columns;
  const names = placesOf(s.m);
  const size = Math.max(...[x, y, answer].map((n) => String(n).length));
  const sizeX = String(x).length;
  const sizeY = String(y).length;
  const top = digitsOf(x, size);
  const first = [...top];
  const bottom = digitsOf(y, size);
  const result = digitsOf(answer, size);
  /** Small numbers above the columns: the new ones (adding) or the opened digits (subtracting). */
  const above: (string | null)[] = Array.from({ length: size }, () => null);
  const columns = (at: number | null, done: number, value?: string): Scene => {
    const row = (sign: string, digit: (i: number) => string): Token[] => [
      cell(sign, "muted"),
      ...Array.from({ length: size }, (_, k) => size - 1 - k).map((i) =>
        cell(digit(i), at === i ? TONES[i] : "plain"),
      ),
    ];
    return lines(
      ...(above.some((a) => a !== null) ? [row("", (i) => above[i] ?? "")] : []),
      row("", (i) => (i < sizeX ? String(first[i]) : "")),
      row(add ? "+" : "−", (i) => (i < sizeY ? String(bottom[i]) : "")),
      ...(done > 0
        ? [row("=", (i) => (i < done && i < String(answer).length ? String(result[i]) : ""))]
        : []),
      ...(value ? worthLines(value) : []),
    );
  };
  const written = columns(null, 0) as Extract<Scene, { kind: "lines" }>;
  const steps: Step[] = [
    say(h.splitWrite(f(x), f(y)), lines(partsLine(x), partsLine(y), [], ...written.lines)),
  ];
  let opened = false;
  for (let i = 0; i < size; i++) {
    const [name, one] = [names[i], h.one];
    const worth = 10 ** i;
    if (add) {
      const carried = above[i] === "1" ? 1 : 0;
      const used = [
        i < sizeX ? top[i] : null,
        i < sizeY ? bottom[i] : null,
        carried || null,
      ].filter((n): n is number => n !== null);
      const sum = used.reduce((a, b) => a + b, 0);
      const written = (k: number) =>
        used.length > 1 ? `${used.map((n) => f(n * k)).join(" + ")} = ${f(sum * k)}` : f(sum * k);
      const carries = sum >= 10 && i + 1 < size;
      if (carries) above[i + 1] = "1";
      steps.push(
        say(
          `${h.place(cap(name), written(1))} ${
            carries
              ? h.carry(String(sum % 10), name, one[i + 1], names[i + 1])
              : h.put(String(sum), name)
          }`,
          columns(i, i + 1, i > 0 ? written(worth) : undefined),
        ),
      );
      continue;
    }
    let more = "";
    if (top[i] < bottom[i]) {
      const before = top[i];
      const j = top.findIndex((d, k) => k > i && d > 0);
      const old = top.slice(i, j + 1);
      for (let k = j; k > i; k--) {
        top[k] -= 1;
        top[k - 1] += 10;
      }
      for (let k = i; k <= j; k++) above[k] = String(top[k]);
      const show = (ds: number[]) =>
        ds
          .map((d, k) => f(d * 10 ** (i + k)))
          .reverse()
          .join(" + ");
      const words = [String(before), one[i + 1], name, String(top[i])] as const;
      const said =
        j === i + 1
          ? h.open(cap(name), String(bottom[i]), ...words)
          : h.openZero(
              cap(name),
              String(bottom[i]),
              words[0],
              names[i + 1],
              one[j],
              words[1],
              words[2],
              words[3],
            );
      // Opening again says the same: then it goes together with taking away.
      if (opened) {
        const next = j === i + 1 ? null : names[i + 1];
        more = `${h.openMore(cap(name), String(bottom[i]), String(before), one[j], String(top[i]), next)} `;
      }
      // 700 + 0 + 2 = 600 + 90 + 12: still the same number.
      else steps.push(say(said, columns(i, i, `${show(old)} = ${show(top.slice(i, j + 1))}`)));
      opened = true;
    }
    const left = top[i] - bottom[i];
    if (i >= sizeY && left === 0) continue; // an emptied first place: nothing to write
    const sum = `${top[i]} − ${bottom[i]} = ${left}`;
    steps.push(
      say(
        `${more}${more ? `${sum}.` : h.place(cap(name), i < sizeY ? sum : String(left))} ${h.put(String(left), name)}`,
        columns(
          i,
          i + 1,
          i > 0 && i < sizeY
            ? `${f(top[i] * worth)} − ${f(bottom[i] * worth)} = ${f(left * worth)}`
            : undefined,
        ),
      ),
    );
  }
  // The last column finishes the sum: say the whole of it.
  const done = steps[steps.length - 1];
  const whole = `${f(x)} ${add ? "+" : "−"} ${f(y)} = ${f(answer)}`;
  steps[steps.length - 1] = say(`${done.say} ${h.so(whole)}`, done.scene);
  const own = numbersIn(s.own.prompt);
  const swaps = ownMoves(own[0], own[1], add);
  return [...steps, say(!swaps ? h.yours : add ? h.yoursAdd : h.yoursOpen, line(s.own.prompt))];
}

/** Does the child's own sum have to swap or open anything? */
function ownMoves(x: number, y: number, add: boolean): boolean {
  const size = String(Math.max(x, y)).length;
  const [a, b] = [digitsOf(x, size), digitsOf(y, size)];
  return a.some((d, i) => (add ? d + b[i] >= 10 : d < b[i]));
}
