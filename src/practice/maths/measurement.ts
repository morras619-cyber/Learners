/**
 * Measurement templates: time, calendars, units, money, length/mass/capacity stories,
 * perimeter, area and volume.
 */
import { z } from "zod";
import { formatNumber as f, pick, randomInt, shuffle } from "../numbers";
import { choicesWith, define } from "../template-kit";
import { shortDecimal, smaller, step } from "./kit";

const two = (n: number) => String(n).padStart(2, "0");
const digital = (h: number, min: number) => `${two(h)}:${two(min)}`;

/** Unit pairs: [big, small, how many small in one big]. */
const UNITS = {
  "cm-mm": ["cm", "mm", 10],
  "m-cm": ["m", "cm", 100],
  "km-m": ["km", "m", 1000],
  "kg-g": ["kg", "g", 1000],
  "l-ml": ["ℓ", "mℓ", 1000],
  "kl-l": ["kℓ", "ℓ", 1000],
} as const;
type UnitPair = keyof typeof UNITS;

const TIME_UNITS = {
  "min-s": ["minutes", "seconds", 60],
  "h-min": ["hours", "minutes", 60],
  "day-h": ["days", "hours", 24],
  "week-day": ["weeks", "days", 7],
  "year-month": ["years", "months", 12],
} as const;
type TimeUnit = keyof typeof TIME_UNITS;

export const MEASUREMENT_TEMPLATES = {
  "read-clock": define({
    type: "multiple_choice",
    description:
      "Read the time on a clock face: o'clock, half past, quarter past/to, 5-minute steps or any minute.",
    params: z.object({
      kinds: z.array(z.enum(["hour", "half", "quarter", "five", "minute"])).min(1),
    }),
    easier: (p, level) => ({
      kinds:
        level === 1
          ? (["hour"] as ("hour" | "half" | "quarter" | "five" | "minute")[])
          : p.kinds.filter((k) => k !== "minute").length
            ? p.kinds.filter((k) => k !== "minute")
            : p.kinds,
    }),
    generate: ({ kinds }, rng, m) => {
      const kind = pick(rng, kinds);
      const hour = randomInt(rng, 1, 12);
      const minute =
        kind === "hour"
          ? 0
          : kind === "half"
            ? 30
            : kind === "quarter"
              ? pick(rng, [15, 45])
              : kind === "five"
                ? 5 * randomInt(rng, 1, 11)
                : randomInt(rng, 1, 59);
      // Words for o'clock / half / quarter (Foundation Phase), digital times otherwise.
      const words = kinds.every((k) => k === "hour" || k === "half" || k === "quarter");
      const say = (h: number, mi: number) =>
        words ? m.mq.clockWords(((h - 1 + 12) % 12) + 1, mi) : `${h}:${two(mi)}`;
      const answer = say(hour, minute);
      const wrong = [
        say(hour + 1, minute),
        say(hour, (minute + 30) % 60),
        // Hands mixed up (only when that is a time this question uses).
        words
          ? say(hour, minute === 0 ? 30 : 0)
          : say(minute === 0 ? 12 : Math.round(minute / 5) || 12, (hour % 12) * 5),
        say(hour - 1, minute),
      ];
      return {
        type: "multiple_choice",
        prompt: m.mq.whatTime,
        choices: choicesWith(rng, answer, wrong),
        answer,
        visual: { kind: "clock", hour, minute },
        workedStep: m.mq.clockStep(f(hour), f(minute), answer),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.shortHand),
            step(m.mq.longHand),
            step(m.mq.clockStep(f(hour), f(minute), answer)),
          ],
        },
      };
    },
  }),

  "time-24h": define({
    type: "multiple_choice",
    description: "Change between 12-hour (a.m./p.m.) and 24-hour times.",
    params: z.object({ to24: z.boolean(), from24: z.boolean() }),
    generate: ({ to24, from24 }, rng, m) => {
      const h = randomInt(rng, 0, 23);
      const mi = 5 * randomInt(rng, 0, 11);
      const h12 = h % 12 || 12;
      const am = h < 12;
      const twelve = (hh: number, isAm: boolean) => m.mq.ampm(`${hh}:${two(mi)}`, isAm);
      const toward24 = to24 && (!from24 || rng() < 0.5);
      const answer = toward24 ? digital(h, mi) : twelve(h12, am);
      const wrong = toward24
        ? [
            digital((h + 12) % 24, mi),
            digital(h12, mi === 0 ? 30 : 0),
            digital(h, (mi + 15) % 60),
            digital((h + 1) % 24, mi),
          ]
        : [twelve(h12, !am), twelve((h12 + 1) % 12 || 12, am), twelve(h % 10 || 10, am)];
      return {
        type: "multiple_choice",
        prompt: toward24 ? m.mq.to24(twelve(h12, am)) : m.mq.to12(digital(h, mi)),
        choices: choicesWith(rng, answer, wrong),
        answer,
        workedStep: m.mq.time24Step(am, digital(h, mi), twelve(h12, am)),
        facts: {
          kind: "steps",
          steps: [step(m.mq.after12), step(m.mq.time24Step(am, digital(h, mi), twelve(h12, am)))],
        },
      };
    },
  }),

  "time-interval": define({
    type: "numeric",
    description: "How many minutes from one time to another (same day, 24-hour times).",
    params: z.object({
      maxMinutes: z.number().int().min(30).max(600),
      step: z.number().int().min(1).max(30),
    }),
    easier: (p, level) => ({
      maxMinutes: Math.min(p.maxMinutes, level === 1 ? 60 : 120),
      step: Math.max(p.step, 15),
    }),
    generate: ({ maxMinutes, step: s }, rng, m) => {
      const length = s * randomInt(rng, 1, Math.floor(maxMinutes / s));
      const start =
        s * randomInt(rng, Math.floor((6 * 60) / s), Math.floor((20 * 60 - length) / s));
      const end = start + length;
      const t = (x: number) => digital(Math.floor(x / 60), x % 60);
      return {
        type: "numeric",
        prompt: m.mq.howLong(t(start), t(end)),
        answer: length,
        workedStep: m.mq.intervalStep(t(start), t(end), f(length)),
        facts: {
          kind: "steps",
          steps: [step(m.mq.countOnTime), step(m.mq.intervalStep(t(start), t(end), f(length)))],
        },
      };
    },
  }),

  "time-units": define({
    type: "numeric",
    description: "Convert between seconds, minutes, hours, days, weeks, months and years.",
    params: z.object({
      pairs: z.array(z.enum(Object.keys(TIME_UNITS) as [TimeUnit, ...TimeUnit[]])).min(1),
      maxCount: z.number().int().min(1).max(20),
    }),
    easier: (p) => ({ ...p, maxCount: Math.min(p.maxCount, 3) }),
    generate: ({ pairs, maxCount }, rng, m) => {
      const [big, small, per] = TIME_UNITS[pick(rng, pairs)];
      const k = randomInt(rng, 1, maxCount);
      return {
        type: "numeric",
        prompt: m.mq.howManyIn(m.mq.timeUnit(small), f(k), m.mq.timeUnit(big)),
        answer: k * per,
        workedStep: m.mq.unitStep(
          `1 ${m.mq.timeUnit(big)}`,
          `${f(per)} ${m.mq.timeUnit(small)}`,
          `${f(k)} × ${f(per)} = ${f(k * per)}`,
        ),
        facts: {
          kind: "steps",
          steps: [
            step(
              m.mq.unitStep(
                `1 ${m.mq.timeUnit(big)}`,
                `${f(per)} ${m.mq.timeUnit(small)}`,
                `${f(k)} × ${f(per)} = ${f(k * per)}`,
              ),
            ),
          ],
        },
      };
    },
  }),

  calendar: define({
    type: "multiple_choice",
    description: "Days of the week and months of the year: before, after, a few days later.",
    params: z.object({
      asks: z
        .array(z.enum(["dayAfter", "dayBefore", "daysLater", "monthAfter", "monthBefore"]))
        .min(1),
    }),
    generate: ({ asks }, rng, m) => {
      const ask = pick(rng, asks);
      const months = ask === "monthAfter" || ask === "monthBefore";
      const list = months ? m.mq.months : m.mq.days;
      const i = randomInt(rng, 0, list.length - 1);
      const k = ask === "daysLater" ? randomInt(rng, 2, 6) : 1;
      const j = (i + (ask.endsWith("Before") ? -k : k) + list.length) % list.length;
      const prompt =
        ask === "dayAfter"
          ? m.mq.dayAfter(list[i])
          : ask === "dayBefore"
            ? m.mq.dayBefore(list[i])
            : ask === "daysLater"
              ? m.mq.daysLater(f(k), list[i])
              : ask === "monthAfter"
                ? m.mq.monthAfter(list[i])
                : m.mq.monthBefore(list[i]);
      const wrong = [
        list[(j + 1) % list.length],
        list[(j - 1 + list.length) % list.length],
        list[i],
        list[(j + 2) % list.length],
      ];
      return {
        type: "multiple_choice",
        prompt,
        choices: choicesWith(rng, list[j], wrong),
        answer: list[j],
        workedStep: m.mq.inOrder(list.join(", ")),
        facts: {
          kind: "steps",
          steps: [step(m.mq.inOrder(list.join(", "))), step(m.mq.isAnswer(list[j]))],
        },
      };
    },
  }),

  "convert-units": define({
    type: "numeric",
    description: "Convert between units (mm, cm, m, km, g, kg, mℓ, ℓ) with whole-number answers.",
    params: z.object({
      pairs: z.array(z.enum(Object.keys(UNITS) as [UnitPair, ...UnitPair[]])).min(1),
      maxBig: z.number().int().min(1).max(1000),
      bothWays: z.boolean(),
      /**
       * ATP "limited to examples with whole numbers and fractions": sometimes the big amount
       * has a fraction part with one of these bottom numbers (2 1/2 kg = 2 500 g).
       */
      fractions: z.array(z.number().int().min(2).max(10)).optional(),
    }),
    easier: (p) => ({ ...p, maxBig: Math.min(p.maxBig, 5), bothWays: false }),
    generate: ({ pairs, maxBig, bothWays, fractions }, rng, m) => {
      const [big, small, per] = UNITS[pick(rng, pairs)];
      const bottoms = (fractions ?? []).filter((d) => per % d === 0);
      if (bottoms.length && rng() < 0.5) {
        // A whole number and a fraction of the big unit, into the small unit.
        const d = pick(rng, bottoms);
        // Simplest form only: 1/2, not 2/4.
        const tops = Array.from({ length: d - 1 }, (_, i) => i + 1).filter((t) =>
          [2, 3, 5, 7].every((q) => !(t % q === 0 && d % q === 0)),
        );
        const n = pick(rng, tops);
        const w = randomInt(rng, 0, maxBig - 1);
        const part = (per / d) * n;
        const total = w * per + part;
        const amount = w ? `${f(w)} ${n}/${d}` : `${n}/${d}`;
        const each = per / d;
        const fracWork = `${f(per)} ÷ ${d} = ${f(each)}, ${f(each)} × ${n} = ${f(part)}`;
        const work = w
          ? `${fracWork}; ${f(w)} × ${f(per)} = ${f(w * per)}; ${f(w * per)} + ${f(part)} = ${f(total)}`
          : fracWork;
        return {
          type: "numeric",
          prompt: m.mq.fillBox(`${amount} ${big} = □ ${small}`),
          answer: total,
          workedStep: m.mq.unitStep(`1 ${big}`, `${f(per)} ${small}`, work),
          facts: {
            kind: "steps",
            steps: [step(m.mq.unitStep(`1 ${big}`, `${f(per)} ${small}`, work))],
          },
        };
      }
      const k = randomInt(rng, 1, maxBig);
      const down = !bothWays || rng() < 0.5; // big -> small
      const sentence = down ? `${f(k)} ${big} = □ ${small}` : `${f(k * per)} ${small} = □ ${big}`;
      const answer = down ? k * per : k;
      return {
        type: "numeric",
        prompt: m.mq.fillBox(sentence),
        answer,
        workedStep: m.mq.unitStep(
          `1 ${big}`,
          `${f(per)} ${small}`,
          down ? `${f(k)} × ${f(per)} = ${f(k * per)}` : `${f(k * per)} ÷ ${f(per)} = ${f(k)}`,
        ),
        facts: {
          kind: "steps",
          steps: [
            step(
              m.mq.unitStep(
                `1 ${big}`,
                `${f(per)} ${small}`,
                down
                  ? `${f(k)} × ${f(per)} = ${f(k * per)}`
                  : `${f(k * per)} ÷ ${f(per)} = ${f(k)}`,
              ),
            ),
          ],
        },
      };
    },
  }),

  "convert-decimal-units": define({
    type: "multiple_choice",
    description: "Convert between units with a decimal answer (2 500 g = 2,5 kg).",
    params: z.object({
      pairs: z.array(z.enum(Object.keys(UNITS) as [UnitPair, ...UnitPair[]])).min(1),
      maxBig: z.number().int().min(1).max(100),
      /** At most this many decimal places in the answer (the ATP says 2 in Grade 6). */
      maxPlaces: z.number().int().min(1).max(3).default(3),
    }),
    easier: (p) => ({ ...p, maxBig: Math.min(p.maxBig, 9) }),
    generate: ({ pairs, maxBig, maxPlaces }, rng, m) => {
      const [big, small, per] = UNITS[pick(rng, pairs)];
      const places = Math.log10(per);
      // Steps of 10 g (for example) when only 2 decimal places of kg are allowed.
      const grain = 10 ** Math.max(0, places - maxPlaces);
      const lo = Math.ceil((per + 1) / grain);
      let units = grain * randomInt(rng, lo, Math.max(lo, (maxBig * per) / grain)); // small unit
      if (units % per === 0) units -= Math.max(grain, per / 2); // keep a decimal part
      const answer = `${shortDecimal(units, places)} ${big}`;
      const wrong = [
        shortDecimal(units * 10, places),
        shortDecimal(Math.floor(units / 10), places),
        shortDecimal(units, places + 1),
        f(units),
      ].map((x) => `${x} ${big}`);
      return {
        type: "multiple_choice",
        prompt: m.mq.convertTo(`${f(units)} ${small}`, big),
        choices: choicesWith(rng, answer, wrong),
        answer,
        workedStep: m.mq.unitStep(
          `1 ${big}`,
          `${f(per)} ${small}`,
          `${f(units)} ÷ ${f(per)} = ${shortDecimal(units, places)}`,
        ),
        facts: {
          kind: "steps",
          steps: [
            step(
              m.mq.unitStep(
                `1 ${big}`,
                `${f(per)} ${small}`,
                `${f(units)} ÷ ${f(per)} = ${shortDecimal(units, places)}`,
              ),
            ),
          ],
        },
      };
    },
  }),

  "compare-measures": define({
    type: "multiple_choice",
    description: "Which is more: two amounts written in different units (1 kg 200 g or 1 500 g)?",
    params: z.object({
      pairs: z.array(z.enum(Object.keys(UNITS) as [UnitPair, ...UnitPair[]])).min(1),
      maxBig: z.number().int().min(1).max(100),
    }),
    easier: (p) => ({ ...p, maxBig: Math.min(p.maxBig, 3) }),
    generate: ({ pairs, maxBig }, rng, m) => {
      const pair = pick(rng, pairs);
      const [big, small, per] = UNITS[pair];
      const whole = randomInt(rng, 1, maxBig);
      const part = randomInt(rng, 1, per - 1);
      const a = whole * per + part; // shown as "1 kg 200 g"
      let b = a;
      while (b === a) b = randomInt(rng, Math.max(1, a - per), a + per); // in the small unit
      const textA = `${f(whole)} ${big} ${f(part)} ${small}`;
      const textB = `${f(b)} ${small}`;
      const answer = a > b ? textA : textB;
      const kind =
        pair === "kg-g" ? "mass" : pair === "l-ml" || pair === "kl-l" ? "capacity" : "length";
      return {
        type: "multiple_choice",
        prompt: m.mq.whichMore(kind),
        choices: [textA, textB],
        answer,
        workedStep: m.mq.sameUnitStep(textA, `${f(a)} ${small}`, answer),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.sameUnit(small), `1 ${big} = ${f(per)} ${small}`),
            step(m.mq.sameUnitStep(textA, `${f(a)} ${small}`, answer)),
          ],
        },
      };
    },
  }),

  "longest-shortest": define({
    type: "multiple_choice",
    description: "Compare lengths drawn as bars: which is the longest / shortest?",
    params: z.object({ count: z.number().int().min(2).max(5) }),
    easier: (p, level) => ({ count: Math.min(p.count, level + 1) }),
    generate: ({ count }, rng, m) => {
      const labels = ["A", "B", "C", "D", "E"].slice(0, count);
      const lengths = shuffle(rng, [2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, count);
      const longest = rng() < 0.5;
      const target = longest ? Math.max(...lengths) : Math.min(...lengths);
      const answer = labels[lengths.indexOf(target)];
      return {
        type: "multiple_choice",
        prompt: longest ? m.mq.whichLongest : m.mq.whichShortest,
        choices: labels,
        answer,
        visual: { kind: "bars", bars: labels.map((label, i) => ({ label, length: lengths[i] })) },
        workedStep: m.mq.barStep(longest, answer),
        facts: {
          kind: "steps",
          steps: [step(m.mq.sameStart), step(m.mq.barStep(longest, answer))],
        },
      };
    },
  }),

  "measure-story": define({
    type: "numeric",
    description: "A story sum with lengths, masses or capacities in one unit.",
    params: z.object({
      kinds: z.array(z.enum(["length", "mass", "capacity"])).min(1),
      ops: z.array(z.enum(["+", "−", "×", "÷"])).min(1),
      max: z.number().int().min(10),
    }),
    easier: (p, level) => ({ ...p, max: smaller(p.max, level, 20) }),
    generate: ({ kinds, ops, max }, rng, m) => {
      const kind = pick(rng, kinds);
      const op = pick(rng, ops);
      const unit =
        kind === "length"
          ? pick(rng, ["cm", "m"])
          : kind === "mass"
            ? pick(rng, ["g", "kg"])
            : pick(rng, ["mℓ", "ℓ"]);
      // x and y are the two numbers in the story; answer = x op y.
      let x: number, y: number, answer: number;
      if (op === "+" || op === "−") {
        const total = randomInt(rng, 3, max);
        const part = randomInt(rng, 1, total - 1);
        [x, y, answer] = op === "+" ? [total - part, part, total] : [total, part, total - part];
      } else {
        const groups = randomInt(rng, 2, 10);
        const each = randomInt(rng, 2, Math.max(2, Math.floor(max / groups)));
        [x, y, answer] = op === "×" ? [groups, each, groups * each] : [groups * each, groups, each];
      }
      const sum = `${f(x)} ${op} ${f(y)} = ${f(answer)}`;
      const prompt = m.mq.measureStory(kind, op, f(x), f(y), unit);
      return {
        type: "numeric",
        prompt,
        answer,
        workedStep: m.mq.storyStep(sum),
        facts: {
          kind: "steps",
          steps: [step(m.mq.whatHappens(op)), step(m.mq.storyStep(sum), sum)],
        },
      };
    },
  }),

  money: define({
    type: "numeric",
    description: "Money: add up prices, or work out change.",
    params: z.object({ max: z.number().int().min(5), change: z.boolean() }),
    easier: (p, level) => ({ max: smaller(p.max, level, 10), change: level === 2 && p.change }),
    generate: ({ max, change }, rng, m) => {
      const [thing1, thing2] = shuffle(rng, m.mq.shopThings);
      const a = randomInt(rng, 1, Math.max(1, Math.floor(max / 2)));
      const b = randomInt(rng, 1, Math.max(1, Math.floor(max / 2)));
      if (!change) {
        return {
          type: "numeric",
          prompt: m.mq.totalCost(thing1, f(a), thing2, f(b)),
          answer: a + b,
          workedStep: m.mq.storyStep(`R${f(a)} + R${f(b)} = R${f(a + b)}`),
          facts: {
            kind: "steps",
            steps: [step(m.mq.addPrices, `R${f(a)} + R${f(b)} = R${f(a + b)}`)],
          },
        };
      }
      const paid = [5, 10, 20, 50, 100, 200, 500, 1000].find((n) => n > a + b) ?? a + b + 10;
      return {
        type: "numeric",
        prompt: m.mq.change(thing1, f(a), thing2, f(b), f(paid)),
        answer: paid - a - b,
        workedStep: m.mq.changeStep(f(a + b), f(paid), f(paid - a - b)),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.addPrices, `R${f(a)} + R${f(b)} = R${f(a + b)}`),
            step(
              m.mq.changeStep(f(a + b), f(paid), f(paid - a - b)),
              `R${f(paid)} − R${f(a + b)} = R${f(paid - a - b)}`,
            ),
          ],
        },
      };
    },
  }),

  perimeter: define({
    type: "numeric",
    description: "Perimeter of a square, rectangle, triangle or other polygon with sides given.",
    params: z.object({
      shapes: z.array(z.enum(["square", "rectangle", "triangle", "pentagon", "hexagon"])).min(1),
      max: z.number().int().min(3).max(1000),
    }),
    easier: (p, level) => ({ ...p, max: smaller(p.max, level, 10) }),
    generate: ({ shapes, max }, rng, m) => {
      const shape = pick(rng, shapes);
      const n = () => randomInt(rng, 1, max);
      let sides: number[];
      if (shape === "square") sides = Array(4).fill(n());
      else if (shape === "rectangle") {
        const [l, b] = [n(), n()];
        sides = [l, b, l, b];
      } else if (shape === "triangle") {
        // Any two sides longer than the third.
        const a = n();
        const b = n();
        const c = randomInt(rng, Math.abs(a - b) + 1, a + b - 1);
        sides = [a, b, c];
      } else sides = Array(shape === "pentagon" ? 5 : 6).fill(n());
      const total = sides.reduce((s, x) => s + x, 0);
      const name =
        shape === "pentagon" || shape === "hexagon"
          ? shape
          : shape === "triangle"
            ? "scaleneTriangle"
            : shape;
      return {
        type: "numeric",
        prompt: m.mq.perimeterOf("cm"),
        answer: total,
        visual: { kind: "shape", shape: name, sideLabels: sides.map((s) => `${f(s)} cm`) },
        workedStep: m.mq.perimeterStep(`${sides.map(f).join(" + ")} = ${f(total)}`),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.perimeterMeaning),
            step(m.mq.perimeterStep(`${sides.map(f).join(" + ")} = ${f(total)}`)),
          ],
        },
      };
    },
  }),

  "area-count": define({
    type: "numeric",
    description: "Area by counting the coloured squares on a grid.",
    params: z.object({ maxSide: z.number().int().min(2).max(10) }),
    easier: (p) => ({ maxSide: Math.min(p.maxSide, 4) }),
    generate: ({ maxSide }, rng, m) => {
      const width = randomInt(rng, 2, maxSide);
      const height = randomInt(rng, 2, maxSide);
      const all: [number, number][] = [];
      for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) all.push([x, y]);
      // A rectangle, or an L-shape with a corner cut out.
      const cut = rng() < 0.5 && width > 2 && height > 2;
      const cells = cut ? all.filter(([x, y]) => !(x >= width - 1 && y < height - 1)) : all;
      return {
        type: "numeric",
        prompt: m.mq.areaSquares,
        answer: cells.length,
        visual: { kind: "grid", width, height, cells },
        workedStep: m.mq.areaCountStep(f(cells.length)),
        facts: {
          kind: "steps",
          steps: [
            step(cut ? m.mq.countRows : m.mq.rowsTimes(f(height), f(width))),
            step(m.mq.areaCountStep(f(cells.length))),
          ],
        },
      };
    },
  }),

  "area-formula": define({
    type: "numeric",
    description: "Area of a square, rectangle or triangle from its measurements.",
    params: z.object({
      shapes: z.array(z.enum(["square", "rectangle", "triangle"])).min(1),
      max: z.number().int().min(2).max(100),
    }),
    easier: (p, level) => ({ ...p, max: smaller(p.max, level, 10) }),
    generate: ({ shapes, max }, rng, m) => {
      const shape = pick(rng, shapes);
      const l = randomInt(rng, 2, max);
      let b = shape === "square" ? l : randomInt(rng, 2, max);
      if (shape === "triangle" && (l * b) % 2) b = b === max ? b - 1 : b + 1;
      const area = shape === "triangle" ? (l * b) / 2 : l * b;
      const work =
        shape === "triangle"
          ? `½ × ${f(l)} × ${f(b)} = ${f(area)}`
          : `${f(l)} × ${f(b)} = ${f(area)}`;
      return {
        type: "numeric",
        prompt:
          shape === "triangle"
            ? m.mq.triangleArea(f(l), f(b))
            : m.mq.rectangleArea(shape === "square", f(l), f(b)),
        answer: area,
        visual: {
          kind: "shape",
          shape: shape === "triangle" ? "rightTriangle" : shape,
          sideLabels:
            shape === "triangle" ? [`${f(l)} cm`, `${f(b)} cm`] : [`${f(l)} cm`, `${f(b)} cm`],
        },
        workedStep: m.mq.areaStep(work),
        facts: {
          kind: "steps",
          steps: [
            step(shape === "triangle" ? m.mq.triangleRule : m.mq.rectangleRule),
            step(m.mq.areaStep(work), work),
          ],
        },
      };
    },
  }),

  volume: define({
    type: "numeric",
    description: "Volume of a box: count the cubes, or length × width × height.",
    params: z.object({ max: z.number().int().min(2).max(50), cubes: z.boolean() }),
    easier: (p) => ({ max: Math.min(p.max, 4), cubes: p.cubes }),
    generate: ({ max, cubes }, rng, m) => {
      const top = cubes ? Math.min(max, 5) : max;
      const [l, w, h] = [randomInt(rng, 1, top), randomInt(rng, 1, top), randomInt(rng, 1, top)];
      const v = l * w * h;
      const work = `${f(l)} × ${f(w)} × ${f(h)} = ${f(v)}`;
      return {
        type: "numeric",
        prompt: cubes ? m.mq.volumeCubes : m.mq.volumeBox(f(l), f(w), f(h)),
        answer: v,
        visual: { kind: "cuboid", l, w, h, cubes },
        workedStep: m.mq.volumeStep(work),
        facts: { kind: "steps", steps: [step(m.mq.volumeRule), step(m.mq.volumeStep(work), work)] },
      };
    },
  }),

  "surface-area": define({
    type: "numeric",
    description: "Surface area of a cube or a rectangular prism.",
    params: z.object({ max: z.number().int().min(2).max(30) }),
    easier: (p) => ({ max: Math.min(p.max, 5) }),
    generate: ({ max }, rng, m) => {
      const cube = rng() < 0.4;
      const l = randomInt(rng, 1, max);
      const [w, h] = cube ? [l, l] : [randomInt(rng, 1, max), randomInt(rng, 1, max)];
      const sa = 2 * (l * w + l * h + w * h);
      const work = `2 × (${f(l)} × ${f(w)} + ${f(l)} × ${f(h)} + ${f(w)} × ${f(h)}) = ${f(sa)}`;
      return {
        type: "numeric",
        prompt: m.mq.surfaceArea(f(l), f(w), f(h)),
        answer: sa,
        visual: { kind: "cuboid", l, w, h },
        workedStep: m.mq.areaStep(work),
        facts: { kind: "steps", steps: [step(m.mq.sixFaces), step(m.mq.areaStep(work), work)] },
      };
    },
  }),
} as const;
