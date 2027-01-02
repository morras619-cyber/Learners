/**
 * A number broken up by place value, with one part missing (Grades 1-6): sticks or a place value
 * table, then the number line or number cards. CAPS Foundation Phase p. 21, 62, 79 (cards, tens and
 * ones), p. 62; Intermediate Phase p. 19 (place value, expanded notation).
 */
import { ownSolutionFor } from "@/i18n/own-solution";
import { randomInt } from "../numbers";
import type { Scene, Step } from "../tutor";
import { biggest, f, jumps, lines, placeNames, say, search, sticks, tok, upTo, ownOr } from "./kit";
import type { HowTo, Setting } from "./kit";
import {
  bundles,
  chart,
  digitsOf,
  fresh,
  openJumps,
  partsOf,
  plus,
  point,
  starRows,
  words2,
  yours,
} from "./kit-2";

/** "342 = 300 + □ + 2" → { n: 342, place: 1, sentence }. */
export function readExpanded(s: Setting) {
  const sentence = s.own.prompt.split("\n").at(-1)!;
  const [left, right] = sentence.split(" = ");
  if (!right?.includes("□")) return null;
  const n = Number(left.replace(/\D/g, ""));
  const missing =
    n -
    partsOf(n)
      .filter((v) => right.split(" + ").includes(f(v)))
      .reduce((a, b) => a + b, 0);
  return missing > 0 ? { n, place: String(missing).length - 1, sentence } : null;
}

export function howToExpand(s: Setting): HowTo | null {
  const own = readExpanded(s);
  if (!own) return null;
  const w = words2(s).apart;
  const max = biggest(s.params, 99);
  const mine = Number(s.own.answer);
  const long = String(own.n).length;
  const words = (n: number) => w.parts(digitsOf(n).h, digitsOf(n).t, digitsOf(n).o);
  const out = (prompt: string, answer: string, steps: Step[], another: Step[]): HowTo => ({
    prompt,
    answer,
    steps,
    another,
  });

  if (!s.exact && long === 2 && own.place === 1 && max < 30 && mine === 10) {
    // The ten is always 10 here, so the example says "1 ten" and lets the child count the bundle.
    const n = search(() => {
      const x = randomInt(s.rng, 12, Math.min(19, max));
      return x === own.n ? null : x;
    });
    if (n === null) return null;
    const parts = w.teen(n % 10);
    return out(
      w.madeOf(f(n)),
      parts,
      [
        say(w.make(f(n), words(n)), sticks(n)),
        fresh(say(w.oneTen, sticks(10))),
        fresh(say(w.ones(f(n % 10)), sticks(n % 10))),
        say(w.teenSo(f(n), parts), sticks(n)),
        yours(w.yoursTeen),
      ],
      [
        starRows(w.stars(f(n)), n),
        starRows(w.fullRows(f(n % 10)), n, { on: "ten" }),
        starRows(w.teenSo(f(n), parts), n, { on: "all", text: f(n) }),
        yours(w.yoursStars),
      ],
    );
  }

  // Same number of digits (at most four), the same place missing.
  const digits = s.exact ? long : Math.min(4, long);
  const nearPlace =
    own.place === long - 1 ? digits - 1 : Math.min(own.place, Math.max(1, digits - 2));
  const place = s.exact ? own.place : nearPlace;
  const n = ownOr(
    s,
    () => own.n,
    () => {
      const x = Number(
        Array.from({ length: digits }, (_, i) =>
          digits > 2
            ? // Few bundles in a picture: they must fit on a small phone.
              randomInt(
                s.rng,
                i === 0 && max < 300 ? 1 : 2,
                i === 0 && max < 300 ? 1 : digits === 3 && i < 2 ? (i === 0 ? 4 : 5) : 9,
              )
            : randomInt(s.rng, i > 0 ? 3 : max < 30 ? 1 : 2, i === 0 ? 5 : 6),
        ).join(""),
      );
      const parts = partsOf(x);
      const same = parts.some((v) => partsOf(own.n).includes(v));
      const distinct = new Set(String(x)).size === digits;
      return x <= max &&
        !parts.includes(mine) &&
        distinct &&
        (!same || max < 40 || (max < 300 && x > 99))
        ? x
        : null;
    },
  );
  if (n === null) return null;
  const parts = partsOf(n);
  const missing = parts.find((v) => String(v).length - 1 === place)!;
  const seen = parts.filter((v) => v !== missing);
  const names = placeNames(s);
  const d = String(missing)[0];
  const prompt = s.m.mq.fillBox(
    `${f(n)} = ${parts.map((v) => (v === missing ? "□" : f(v))).join(" + ")}`,
  );
  const whole = `${plus(parts)} = ${f(n)}`;

  if (digits === 2) {
    const oneTen = s.exact ? ownSolutionFor(s.m).lesson.oneTen : w.oneTen;
    const [tens, ones] = parts;
    const missingTens = place === 1;
    const worth = say(
      missingTens ? w.stands(d, f(n), f(missing)) : w.standsOnes(d, names[0]),
      chart([n], place),
    );
    const stops = missingTens ? upTo(n, tens) : upTo(tens, n);
    return out(
      prompt,
      f(missing),
      [
        say(w.make(f(n), words(n)), sticks(n)),
        fresh(
          missingTens
            ? say(tens === 10 ? oneTen : w.tens(tens / 10, f(tens)), sticks(tens))
            : say(w.ones(f(ones)), sticks(ones)),
        ),
        say(w.both(whole), sticks(n)),
        worth,
        yours(w.yoursSticks),
      ],
      [
        missingTens
          ? say(w.takeOnes(f(ones), f(n)), jumps(stops, 0))
          : say(w.startTens(f(tens), f(n)), openJumps(stops, 0)),
        say(
          w.jumped(ones, missingTens ? `${f(n)} − ${f(ones)} = ${f(tens)}` : whole),
          missingTens ? jumps(stops) : openJumps(stops),
        ),
        worth,
        yours(w.yoursPart),
      ],
    );
  }

  const width = f(n).length;
  /** Number cards under each other, the ones in line. */
  const cards = (...values: number[]): Scene =>
    lines(
      ...values.map((v) => [
        tok(f(v).padStart(width, "\u2007"), v === missing || v === n ? "answer" : "plain"),
      ]),
    );
  const sum = seen.reduce((a, b) => a + b, 0);
  const each = parts.map((v) => `${String(v)[0]} ${names[String(v).length - 1]}`);
  return out(
    prompt,
    f(missing),
    [
      ...(digits === 3 ? [say(w.make(f(n), words(n)), bundles(n))] : []),
      say(w.table(f(n)), chart([n])),
      // 200 000 + 20 000 + ...: six names in one breath are too many.
      ...(digits === 3 || digits > 4
        ? []
        : [
            point(
              say(
                w.sayDigits(`${each.slice(0, -1).join(", ")} ${w.and} ${each.at(-1)}`),
                chart([n]),
              ),
              { on: "names" },
            ),
          ]),
      say(w.missing(names[place]), chart([n], place)),
      point(
        say((place > 0 ? w.value : w.valueOnes)(d, names[place], f(missing)), chart([n], place)),
        { on: "worth", text: f(missing) },
      ),
      say(w.checkAll(whole), chart([n])),
      yours(w.yoursTable),
    ],
    [
      say(w.cards, cards(...seen)),
      say(w.soFar(f(sum), names[place]), chart([sum], place)),
      say(w.need(f(n), f(missing)), cards(...seen, missing)),
      say(w.checkAll(whole), cards(n)),
      yours(w.yoursCards),
    ],
  );
}
