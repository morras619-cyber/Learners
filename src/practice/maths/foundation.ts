/**
 * Foundation Phase templates for objectives that had no question kind yet (curriculum audit,
 * December 2026): repeated addition, repeating shape patterns, and how long something lasts
 * in hours and half hours. Code works out every answer.
 *
 *   Repeated addition: "Repeated addition, use (+, =, □)" (ATP Gr 1 T2-T4); "Add the same
 *     number repeatedly to 20/30/40/50" (ATP Gr 2). Grade 1 uses + only, never × (CAPS FP 2011
 *     PDF p48, p151).
 *   Shape patterns: "Copy, extend, describe simple patterns" (ATP Gr 1 T2-T3, Gr 3 T2);
 *     "Simple patterns in which shapes or groups of shapes are repeated in the same way"
 *     (ATP Gr 3 T1).
 *   Time: "Use clocks to calculate the length of time in hours and half hours" (ATP Gr 2-3).
 *   Collections: "Compare collection of objects according to: many, fewer; most, least; more
 *     than, less than; the same as, just as many; different" and "Order collection of objects
 *     from most to least and least to most" (ATP Gr 1, topic 5, every term).
 */
import { z } from "zod";
import { formatNumber as f, pick, randomInt, shuffle } from "../numbers";
import { choicesWith, define } from "../template-kit";
import { THINGS } from "../visuals";
import { numberList, step } from "./kit";

export const COLLECTION_ASKS = ["more", "fewer", "most", "least", "same", "order"] as const;

export const PATTERN_SHAPES = ["circle", "triangle", "square", "star"] as const;
type PatternShape = (typeof PATTERN_SHAPES)[number];
const SHAPE_PICTURE: Record<PatternShape, string> = {
  circle: "🔴",
  triangle: "🔺",
  square: "🟦",
  star: "⭐",
};

export const FOUNDATION_TEMPLATES = {
  "repeated-addition": define({
    type: "numeric",
    description: "Add the same number again and again (2 + 2 + 2 = □), with a picture of groups.",
    params: z.object({
      /** The numbers that are added again and again. */
      sizes: numberList,
      /** The biggest total. */
      maxTotal: z.number().int().min(4),
      /** At most this many groups (short sums for young children). */
      maxGroups: z.number().int().min(2).max(10).default(5),
    }),
    easier: (p, level) => ({
      ...p,
      maxGroups: Math.min(p.maxGroups, level === 1 ? 3 : 4),
    }),
    generate: ({ sizes, maxTotal, maxGroups }, rng, m) => {
      const fits = sizes.filter((s) => 2 * s <= maxTotal);
      const size = fits.length ? pick(rng, fits) : Math.max(1, Math.floor(maxTotal / 2));
      const groups = randomInt(
        rng,
        2,
        Math.max(2, Math.min(maxGroups, Math.floor(maxTotal / size))),
      );
      const total = size * groups;
      const sum = Array.from({ length: groups }, () => f(size)).join(" + ");
      const counting = Array.from({ length: groups }, (_, i) => f(size * (i + 1))).join(", ");
      return {
        type: "numeric",
        prompt: `${sum} = □`,
        answer: total,
        // No dots before answering: counting them gives the total (picture-leaks.test.ts).
        workedStep: m.mq.groupsMake(f(groups), f(size), f(total)),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.countInGroupsOf(f(size)), counting),
            step(m.mq.groupsMake(f(groups), f(size), f(total)), `${sum} = ${f(total)}`),
          ],
        },
      };
    },
  }),

  "shape-pattern": define({
    type: "multiple_choice",
    description: "What comes next in a repeating pattern of shapes?",
    params: z.object({
      /** How many shapes make the part that repeats (2: AB, 3: ABC or ABB). */
      lengths: z.array(z.number().int().min(2).max(4)).min(1),
    }),
    easier: (p) => ({ lengths: [Math.min(...p.lengths)] }),
    generate: ({ lengths }, rng, m) => {
      const length = pick(rng, lengths);
      const shapes = shuffle(rng, [...PATTERN_SHAPES]);
      // The repeating part: AB, ABC, ABB or ABCD, never all one shape.
      const unit: PatternShape[] =
        length === 2
          ? [shapes[0], shapes[1]]
          : length === 3
            ? rng() < 0.5
              ? [shapes[0], shapes[1], shapes[2]]
              : [shapes[0], shapes[1], shapes[1]]
            : [shapes[0], shapes[1], shapes[2], shapes[3]];
      const shown = randomInt(rng, 2 * length, 2 * length + length - 1);
      const row = Array.from({ length: shown }, (_, i) => unit[i % length]);
      const next = unit[shown % length];
      const say = (s: PatternShape) => `${SHAPE_PICTURE[s]} ${m.mq.patternShape[s]}`;
      const used = [...new Set(unit)];
      const others = PATTERN_SHAPES.filter((s) => !used.includes(s));
      const answer = say(next);
      const repeatPart = unit.map((s) => SHAPE_PICTURE[s]).join(" ");
      return {
        type: "multiple_choice",
        prompt: m.mq.whatComesNext(`${row.map((s) => SHAPE_PICTURE[s]).join(" ")} ?`),
        choices: choicesWith(rng, answer, [...used, ...others].map(say), 3),
        answer,
        workedStep: m.mq.patternRepeats(repeatPart, answer),
        facts: {
          kind: "steps",
          steps: [step(m.mq.findRepeat, repeatPart), step(m.mq.patternRepeats(repeatPart, answer))],
        },
      };
    },
  }),

  "time-passed": define({
    type: "multiple_choice",
    description: "How long from one time to another, in hours and half hours (clock words).",
    params: z.object({
      /** Allow half hours (start or length). */
      halves: z.boolean(),
      /** Longest length, in hours. */
      maxHours: z.number().int().min(1).max(6).default(4),
    }),
    easier: (p) => ({ ...p, halves: false, maxHours: Math.min(p.maxHours, 3) }),
    generate: ({ halves, maxHours }, rng, m) => {
      const startHour = randomInt(rng, 1, 12);
      const startMin = halves && rng() < 0.5 ? 30 : 0;
      // Length in half hours: whole hours, or with half an hour more.
      const halfHours = halves ? randomInt(rng, 1, 2 * maxHours) : 2 * randomInt(rng, 1, maxHours);
      const endTotal = startHour * 60 + startMin + halfHours * 30;
      const endHour = Math.floor(endTotal / 60);
      const endMin = endTotal % 60;
      const length = (h: number) => m.mq.hoursLong(Math.floor(h / 2), h % 2 === 1);
      const answer = length(halfHours);
      const wrong = [halfHours + 2, halfHours - 2, halfHours + 1, halfHours - 1, halfHours + 4]
        .filter((h) => h > 0 && (halves || h % 2 === 0))
        .map(length);
      const start = m.mq.clockWords(startHour, startMin);
      const end = m.mq.clockWords(endHour, endMin);
      const hops = Array.from({ length: Math.floor(halfHours / 2) + 1 }, (_, i) =>
        m.mq.clockWords(startHour + i, startMin),
      ).join(" → ");
      return {
        type: "multiple_choice",
        prompt: m.mq.howLongParty(start, end),
        choices: choicesWith(rng, answer, wrong),
        answer,
        visual: { kind: "clock", hour: startHour, minute: startMin },
        workedStep: m.mq.timePassedStep(start, end, answer),
        facts: {
          kind: "steps",
          steps: [
            step(m.mq.countWholeHours, hops),
            ...(halfHours % 2 === 1 ? [step(m.mq.addHalfHour)] : []),
            step(m.mq.timePassedStep(start, end, answer)),
          ],
        },
      };
    },
  }),
  "compare-collections": define({
    type: "multiple_choice",
    description:
      "Grade 1: rows of pictures; who has more, fewer, the most, the least or just as many, or put them in order.",
    params: z.object({
      asks: z.array(z.enum(COLLECTION_ASKS)).min(1),
      /** The biggest row. */
      max: z.number().int().min(4).max(20),
    }),
    easier: (p, level) => ({ ...p, max: Math.min(p.max, level === 1 ? 5 : 10) }),
    generate: ({ asks, max }, rng, m) => {
      const ask = pick(rng, asks);
      const rows = ask === "more" || ask === "fewer" ? 2 : 3;
      const names = shuffle(rng, [...m.mq.names]).slice(0, rows);
      // Different counts (so "most" has one answer); for "same", two rows match.
      const counts = shuffle(
        rng,
        Array.from({ length: max }, (_, i) => i + 1),
      ).slice(0, rows);
      if (ask === "same") counts[1] = counts[0];
      const thing = pick(rng, THINGS);
      const people = names.map((name, i) => ({ name, count: counts[i] }));
      const byMost = [...people].sort((a, b) => b.count - a.count);
      let answer: string;
      let wrong: string[];
      if (ask === "same") {
        answer = m.mq.twoNames(names[0], names[1]);
        wrong = [m.mq.twoNames(names[0], names[2]), m.mq.twoNames(names[1], names[2])];
      } else if (ask === "order") {
        const mostFirst = rng() < 0.5;
        const order = mostFirst ? byMost : [...byMost].reverse();
        answer = order.map((p) => p.name).join(", ");
        wrong = [
          [order[1], order[0], order[2]],
          [order[0], order[2], order[1]],
          [...order].reverse(),
        ].map((o) => o.map((p) => p.name).join(", "));
        return {
          type: "multiple_choice",
          prompt: m.mq.orderCollections(mostFirst),
          choices: choicesWith(rng, answer, wrong),
          answer,
          visual: {
            kind: "pictograph",
            rows: people.map((p) => ({ label: p.name, count: p.count })),
            per: 1,
            thing,
          },
          workedStep: m.mq.collectionsStep(
            people.map((p) => `${p.name} ${f(p.count)}`).join(", "),
            answer,
          ),
          facts: {
            kind: "steps",
            steps: [
              step(
                m.mq.collectionsStep(
                  people.map((p) => `${p.name} ${f(p.count)}`).join(", "),
                  answer,
                ),
              ),
            ],
          },
        };
      } else {
        const top = ask === "more" || ask === "most" ? byMost[0] : byMost[byMost.length - 1];
        answer = top.name;
        wrong = names.filter((n) => n !== answer);
      }
      const counted = people.map((p) => `${p.name} ${f(p.count)}`).join(", ");
      return {
        type: "multiple_choice",
        prompt: m.mq.whoHas[ask as Exclude<typeof ask, "order">],
        choices: choicesWith(rng, answer, wrong),
        answer,
        visual: {
          kind: "pictograph",
          rows: people.map((p) => ({ label: p.name, count: p.count })),
          per: 1,
          thing,
        },
        workedStep: m.mq.collectionsStep(counted, answer),
        facts: { kind: "steps", steps: [step(m.mq.collectionsStep(counted, answer))] },
      };
    },
  }),
};
