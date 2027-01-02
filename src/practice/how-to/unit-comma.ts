/**
 * Draft lesson: a small unit written in a bigger one, with a comma (2 500 g = 2,5 kg; Grade 6).
 * CAPS Intermediate Phase p. 31 ("conversions should include fraction and decimal forms").
 * First way: fill whole boxes and then tenths of the last one, so that the comma means something.
 * Second way: divide, digits moving in a place value table. AI-written, AI-checked only.
 */
import { ownSolutionFor } from "@/i18n/own-solution";
import { shortDecimal } from "../maths/kit";
import { formatNumber as f, randomInt } from "../numbers";
import { box, drawn, open, text, upToLit, type Part } from "./draw";
import { search, upTo, type HowTo, type Setting, ownOr } from "./kit";
import { ask, askEither, show } from "./kit-3";
import { words4 } from "./kit-4";
import { stepOn } from "./kit-6";
import { words8 } from "./kit-8";

const PER: Record<string, number> = {
  "mm cm": 10,
  "cm m": 100,
  "m km": 1000,
  "g kg": 1000,
  "mℓ ℓ": 1000,
  "ℓ kℓ": 1000,
};

export function howToUnitComma(s: Setting): HowTo | null {
  const w = words8(s).unit;
  const own = /([\d ]+) (\S+) in (\S+)\.$/.exec(s.own.prompt.replace(/\u00a0/g, " "));
  const [small, big] = own ? [own[2], own[3]] : ["", ""];
  const per = PER[`${small} ${big}`];
  if (!own || !per) return null;
  const places = Math.log10(per);
  // One digit after the comma or two, as in the child's own question.
  const long = (/,(\d+)/.exec(s.own.answer)?.[1].length ?? 1) > 1;
  const tenth = per / 10;
  // 1 060 g is 1,06 kg, not 1,6: a rest that does not fill one tenth gets an example like it.
  const none = long && /,0/.test(s.own.answer);
  const mine = Number(own[1].replace(/ /g, ""));
  const ownSize = () =>
    mine > per && mine % per > 0 && mine % (long ? tenth / 10 : tenth) === 0 ? mine : null;
  // The table has names up to the thousands.
  if (s.exact && !words4(s).decimals.heads[String(mine).length + 3]) return null;
  const n = ownOr(s, ownSize, () => {
    const x =
      randomInt(s.rng, 1, 3) * per +
      (none ? 0 : randomInt(s.rng, 2, 9) * tenth) +
      (long ? (randomInt(s.rng, none ? 4 : 1, 9) * tenth) / 10 : 0);
    return x === mine ? null : x;
  });
  if (!n) return null;
  const own1 = ownSolutionFor(s.m).lesson;
  const whole = Math.floor(n / per);
  const rest = n % per;
  const full = Math.floor(rest / tenth);
  const more = rest % tenth;
  const units = (x: number) => `${f(x)} ${small}`;
  const bigs = (x: number, p = places) => `${shortDecimal(x, p)} ${big}`;
  const answer = bigs(n);
  const hundredths = f(more / (tenth / 10));

  // Boxes of 1 kg; the last one has ten equal parts.
  const count = whole + 1;
  const wide = Math.min(92, 324 / count - 8);
  const left = 170 - (count * (wide + 8) - 8) / 2;
  const x = (i: number) => left + i * (wide + 8);
  const [top, tall] = [30, 100];
  const slot = tall / 10;
  const level = (rest / tenth) * slot;
  const parts: Part[] = [
    ...upTo(0, whole - 1).flatMap((i) => [
      box("pale", x(i), top, wide, tall),
      box("a", x(i), top, wide, tall, { from: i + 1 }),
    ]),
    box("pale", x(whole), top, wide, tall),
    box("b", x(whole), top + tall - level, wide, level, { from: whole + 1 }),
    ...upTo(1, 9).map((k) =>
      open("thin", [
        [x(whole), top + k * slot],
        [x(whole) + wide, top + k * slot],
      ]),
    ),
    ...upTo(0, whole).flatMap((i) => [
      text([x(i) + wide / 2, 14], `1 ${big}`, 18, { ink: "soft" }),
      ...(i < whole
        ? [text([x(i) + wide / 2, 148], units(per), 17, { from: i + 1 })]
        : [
            text([x(i) + wide / 2, 148], units(rest), 17, { from: whole + 1, ink: "lit" as const }),
          ]),
    ]),
  ];
  const boxes = drawn(162, w.altBoxes(big), parts, {
    taps: upTo(0, whole).map((i) => [x(i) + wide / 2, top + tall / 2]),
  });
  const on = stepOn(boxes);
  const dec = bigs(rest);
  const between = [whole, whole + 1].map((k) => `${f(k)} ${big}`);

  // The table: the comma stands still, the digits move.
  const digits = [...String(n)].map(Number);
  const hi = digits.length - 1;
  const cols = upTo(0, hi + places).map((i) => hi - i);
  const cell = Math.min(48, 324 / cols.length);
  const start = 170 - (cell * cols.length) / 2;
  const at = (p: number) => start + (hi - p + 0.5) * cell;
  const comma = start + (hi + 1) * cell;
  const heads = words4(s).decimals.heads;
  // A zero at the very end, after the comma, adds nothing.
  const loose = /0*$/.exec(String(n))![0].length;
  const table = drawn(
    172,
    w.altTable(f(n)),
    [
      ...cols.flatMap((p) => [
        box("pale", at(p) - cell / 2, 30, cell, 134),
        text([at(p), 14], heads[p + 4], 18, { ink: "soft" }),
      ]),
      open("line", [
        [start, 97],
        [start + cell * cols.length, 97],
      ]),
      text([comma, 136], ",", 34),
      ...digits.map((d, i) => text([at(hi - i), 62], String(d), 29)),
      ...upTo(0, places).flatMap((k) =>
        digits.map((d, i) =>
          text([at(hi - i - k), 131], String(d), 29, {
            from: k,
            to: k,
            ink: k ? "lit" : "soft",
          }),
        ),
      ),
      // Read without the zeros at the end.
      ...digits
        .slice(0, digits.length - loose)
        .map((d, i) =>
          text([at(hi - i - places), 131], String(d), 29, { from: places + 1, ink: "good" }),
        ),
    ],
    { taps: upTo(0, places).map((k) => [at(hi - k), 131]) },
  );
  const move = stepOn(table);
  return {
    prompt: s.m.mq.convertTo(units(n), big),
    answer,
    // More than four boxes get too small to read.
    steps:
      whole > 3
        ? []
        : [
            on(
              s.exact
                ? `${own1.rewrite(units(n), big)} ${w.start(big, units(per))}`
                : w.start(big, units(per)),
              0,
            ),
            on(w.whole(f(whole), big, units(whole * per), units(rest)), whole, { tap: w.tapFill }),
            on(
              none
                ? w.noTenth(units(rest), hundredths, big, dec)
                : more
                  ? w.tenthsMore(f(full), bigs(full * tenth), units(more), hundredths, big, dec)
                  : w.tenths(units(tenth), f(full), dec),
              whole + 1,
              {
                before: upToLit(boxes, whole),
                ...ask(
                  s.rng,
                  w.askPart(units(rest), big),
                  dec,
                  none
                    ? [
                        [
                          bigs(rest, places - 1),
                          w.fullParts(f(rest / (tenth / 10)), units(rest * 10)),
                        ],
                        [bigs(rest, places - 2), w.tooMuch(big)],
                      ]
                    : [
                        [bigs(rest, places - 1), w.tooMuch(big)],
                        [bigs(rest, places + 1), w.tooLittle(units(tenth))],
                      ],
                ),
              },
            ),
            on(w.together(`${f(whole)} ${big} + ${dec} = ${answer}`, big), whole + 1),
            show(w.yours),
          ],
    another: [
      move(w.table(units(per), big, f(per)), 0),
      // Why to the right: a bigger unit, so fewer of them.
      move(s.exact ? `${w.fewerTip} ${w.worthLess.replace(/^\p{L}+\. /u, "")}` : w.worthLess, 0, {
        ...askEither(w.askMore(big), [w.more, w.fewer], 1, w.fewerTip),
      }),
      move(w.moved(f(per), w.places(places)), places, { tap: w.tapMove }),
      move(
        `${loose ? `${w.dropZero} ` : ""}${w.reads(answer, between[0], between[1])}`,
        places + 1,
      ),
      show(w.yoursTable),
    ],
  };
}
