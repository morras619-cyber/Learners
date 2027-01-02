/**
 * Number names, 0 to 999, both ways (Grades 1-3): count for small numbers, teens as one ten and
 * ones, then tens and ones, then hundreds. Second way: another picture (a number track, counting
 * on, boxes for the places). CAPS Foundation Phase p. 45, 62, 79 (number names).
 * Afrikaans says the ones first ("ses-en-veertig"); the Afrikaans words teach that order.
 */
import { randomInt } from "../numbers";
import type { Scene, Step } from "../tutor";
import type { DoStep } from "./act";
import {
  biggest,
  cap,
  f,
  line,
  lines,
  placeNames,
  say,
  search,
  sticks,
  tok,
  track,
  upTo,
  ownOr,
} from "./kit";
import type { HowTo, Setting } from "./kit";
import { blocks, bundles, chart, digitsOf, partsOf, point, starRows, words2, yours } from "./kit-2";

/** The child's number, and whether they must write it in words. */
export function readName(s: Setting): { n: number; toWords: boolean } | null {
  const q = s.m.mq;
  for (let n = 0; n <= 1000; n++) {
    if (s.own.prompt === q.nameOf(f(n))) return { n, toWords: true };
    if (s.own.prompt === q.numberFor(q.numberName(n))) return { n, toWords: false };
  }
  return null;
}

export function howToNames(s: Setting): HowTo | null {
  const own = readName(s);
  if (!own || own.n >= 1000) return null;
  const w = words2(s).name;
  const place = words2(s).apart;
  const name = (n: number) => s.m.mq.numberName(n);
  const max = Math.min(999, biggest(s.params, 10));
  const { toWords } = own;
  const parts = (n: number) => place.parts(digitsOf(n).h, digitsOf(n).t, digitsOf(n).o);
  const pickN = (ok: (n: number) => boolean, from: number, to: number) =>
    ownOr(
      s,
      () => own.n,
      () => {
        const n = randomInt(s.rng, from, Math.min(max, to));
        return n !== own.n && ok(n) ? n : null;
      },
    );
  const out = (n: number, steps: Step[], another: Step[]): HowTo => ({
    prompt: toWords ? s.m.mq.nameOf(f(n)) : s.m.mq.numberFor(name(n)),
    answer: toWords ? name(n) : f(n),
    steps,
    another,
  });
  const word = (n: number): Scene => line(name(n));
  /** The word, with the piece in it that the step talks about. */
  const wordAt = (text: string, n: number, piece: string, last = true): DoStep => {
    const from = last ? name(n).lastIndexOf(piece) : 0;
    return from < 0
      ? say(text, word(n))
      : point(say(text, word(n)), { on: "piece", from, to: from + piece.length });
  };
  /** Five and teen do not make "fiveteen". (Eighteen only drops a t: you cannot hear it.) */
  const changes = (o: number, n: number) =>
    name(n) !== `${name(o)}${w.teen}`.replace("tt", "t") && o !== 8;

  if (own.n <= 10) {
    // Counting past the child's own number on a track would show it: stay below it.
    const n = toWords || own.n === 0 ? pickN(() => true, 3, 9) : pickN(() => true, 2, own.n - 1);
    if (n === null) return null;
    if (!toWords)
      return out(
        n,
        [
          say(w.read(name(n)), word(n)),
          starRows(w.putOut(name(n)), n, { on: "count" }),
          starRows(w.countThem(f(n), name(n)), n, { on: "all", text: f(n) }),
          yours(w.yoursWord),
        ],
        [
          say(w.read(name(n)), word(n)),
          say(w.point(name(n)), track(upTo(1, n))),
          say(w.pointed(f(n)), track(upTo(1, n), [n])),
          yours(w.yoursPoint),
        ],
      );
    return out(
      n,
      [
        starRows(w.countOut, n),
        starRows(w.last(name(n), f(n)), n, { on: "count" }),
        yours(w.yoursCount),
      ],
      // The word for 1 does not start with the sound you hear, so the letters do not help there.
      own.n === 1
        ? []
        : [
            wordAt(w.letter(f(n), name(n), name(n)[0]), n, name(n)[0], false),
            wordAt(w.ending(name(n), name(n).at(-1)!), n, name(n).at(-1)!),
            yours(w.yoursLetter),
          ],
    );
  }

  if (own.n < 20) {
    const n = pickN((x) => x % 10 !== own.n % 10, 13, 19);
    if (n === null) return null;
    const o = n % 10;
    const special = own.n < 13;
    const byParts = toWords
      ? [
          say(w.see(f(n), parts(n)), sticks(n)),
          say((changes(o, n) ? w.teenChanges : w.teenSay)(name(o), name(n)), word(n)),
          wordAt(w.teenEnd, n, w.teen),
          yours(special ? w.yoursSpecial : w.yoursTeenSay),
        ]
      : [
          say(w.teenFrom(name(n), name(o)), word(n)),
          say(w.teenMake(o), sticks(n)),
          say(w.teenWrite(f(n)), chart([n])),
          wordAt(w.teenEnd, n, w.teen),
          yours(special ? w.yoursSpecial : w.yoursTeen),
        ];
    const byCounting = [
      say(w.onFromTen, sticks(10)),
      say(w.onTo(o, name(n), f(n)), sticks(n)),
      yours(w.yoursOn),
    ];
    // Eleven and twelve have their own names: counting on comes first.
    return special ? out(n, byCounting, byParts) : out(n, byParts, byCounting);
  }

  if (own.n < 100) {
    const round = own.n % 10 === 0;
    const n = pickN(
      (x) =>
        (x % 10 === 0) === round &&
        (round || (x % 10 >= 2 && x % 10 <= 5 && x % 11 !== 0 && x % 10 !== own.n % 10)) &&
        Math.floor(x / 10) !== Math.floor(own.n / 10),
      20,
      59,
    );
    if (n === null) return null;
    const { t: k, o: r } = digitsOf(n);
    const [t, o] = [name(k * 10), name(r)];
    const written = say(round ? w.writeZero(f(n)) : w.write(f(n)), chart([n]));
    const counting = [
      say(
        w.tensUp(
          t,
          upTo(1, k)
            .map((x) => name(x * 10))
            .join(", "),
        ),
        round ? blocks(10, k) : sticks(k * 10),
      ),
      ...(round
        ? [say(w.stopTens(f(n)), sticks(n))]
        : [
            say(
              w.onesUp(
                name(n),
                upTo(1, r)
                  .map((x) => name(k * 10 + x))
                  .join(", "),
              ),
              sticks(n),
            ),
          ]),
      ...(toWords ? [] : [written]),
      yours(w.yoursTensUp),
    ];
    if (toWords)
      return out(
        n,
        [
          say(w.see(f(n), parts(n)), sticks(n)),
          point(say(round ? w.sayTens(k, t) : w.say(k, t, r, o), sticks(n)), {
            on: "called",
            names: round ? [t] : [t, o],
          }),
          ...(round ? [] : [say(w.join(name(n)), word(n))]),
          say(w.readBack(k), chart([n], 1)),
          yours(w.yoursSay),
        ],
        counting,
      );
    return out(
      n,
      [
        say(round ? w.onlyTens(t) : w.split(t, o), word(n)),
        say(round ? w.worthTens(cap(t), k) : w.worth(cap(t), k, o, r), sticks(n)),
        written,
        round
          ? say(w.noZeroLost(f(k)), chart([n], 0))
          : say(w.notThis(f(r * 10 + k), f(r), f(k)), chart([n], 1)),
        yours(w.yoursSplit),
      ],
      counting,
    );
  }

  // Hundreds: the same places empty as in the child's number, and a teen stays a teen.
  const shape = (x: number) => {
    const { t, o } = digitsOf(x);
    return `${t === 0 ? 0 : t === 1 ? 1 : 2}${o === 0 ? 0 : 1}`;
  };
  const n =
    pickN(
      (x) =>
        shape(x) === shape(own.n) &&
        digitsOf(x).h !== digitsOf(own.n).h &&
        x % 100 !== own.n % 100 &&
        x % 10 !== 1 &&
        x % 100 < 60,
      100,
      499,
    ) ?? pickN((x) => shape(x) === shape(own.n), 100, 999);
  if (n === null) return null;
  const { h, t, o } = digitsOf(n);
  const rest = n % 100;
  const hundreds = name(h * 100);
  const names = placeNames(s).map(cap);
  if (toWords)
    return out(
      n,
      [
        say(w.hundredSay(f(h), hundreds), chart([n], 2)),
        say(rest ? w.restSay(f(rest), name(rest)) : w.restNone, chart([n], rest ? 1 : 0)),
        say(w.all(name(n)), word(n)),
        yours(w.yoursHundredSay),
      ],
      [
        say(w.sticks(parts(n)), bundles(n)),
        point(say(w.bigBundles(hundreds), bundles(h * 100)), {
          on: "called",
          names: [hundreds],
        }),
        say(rest ? w.smallRest(name(rest)) : w.noSmall, bundles(rest || n)),
        say(w.all(name(n)), word(n)),
        yours(w.yoursPicture),
      ],
    );
  const width = 3;
  const cards = lines(...partsOf(n).map((v) => [tok(f(v).padStart(width, "\u2007"))]));
  /** Three boxes, filled from the left. */
  const boxes = (filled: number): Scene =>
    lines(
      [h, t, o].map((d, i) => tok(i < filled ? f(d) : "□", i === filled - 1 ? "answer" : "plain")),
    );
  const boxStep = (at: number, d: number, said: string) =>
    say(said === "" ? w.boxNone(names[2 - at]) : w.box(names[2 - at], said, f(d)), boxes(at + 1));
  const teen = t === 1 ? name(rest) : null;
  return out(
    n,
    [
      wordAt(w.hundred(hundreds, f(h * 100)), n, hundreds, false),
      rest ? wordAt(w.rest(name(rest), f(rest)), n, name(rest)) : say(w.noRest, word(n)),
      ...(rest
        ? [
            say(
              w.stack(
                partsOf(n)
                  .map(f)
                  .join(", ")
                  .replace(/, (\d+)$/, ` ${place.and} $1`),
                f(n),
              ),
              cards,
            ),
          ]
        : []),
      ...(rest === 0
        ? [say(w.allThere(f(n)), chart([n]))]
        : t === 0
          ? [say(w.noTensWord(f(n)), chart([n], 1))]
          : o === 0
            ? [say(w.noOnesWord(f(n)), chart([n], 0))]
            : []),
      yours(w.yoursHundred),
    ],
    [
      say(w.boxes, boxes(0)),
      boxStep(0, h, hundreds),
      boxStep(1, t, t === 0 ? "" : (teen ?? name(t * 10))),
      boxStep(2, o, o === 0 ? "" : (teen ?? name(o))),
      yours(w.yoursBox),
    ],
  );
}
