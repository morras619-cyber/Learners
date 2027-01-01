/**
 * The fourteenth set of draft lessons: names of flat shapes, patterns that grow, pie charts, scale
 * factors, days and months. Every example is worked out again here from its own question, never
 * from the lesson, and the drawings are measured.
 */
import { describe, expect, it } from "vitest";
import { messagesFor } from "@/i18n";
import { numbersIn } from "./kit";
import type { Drawn } from "./draw";
import { ROWS, both, drawings, lessons, plain, said, seen, value } from "./test-lessons";

const KINDS = ["name-shape", "geometric-pattern", "pie-chart", "enlargement", "calendar"];
const TIMES = 25;
const asked = (kind: string) => ROWS.filter((r) => r.templateKey === kind).length * 3 * TIMES * 2;

function answerOf(kind: string, prompt: string, lang: "en" | "af"): string | null {
  const p = plain(prompt);
  const n = numbersIn(p);
  const { mq } = messagesFor(lang);
  if (kind === "geometric-pattern") {
    const stage = n.at(-1)!;
    if (/dots|Kolle/.test(p)) return String(stage * (stage + 1));
    // Sides of every shape, less the side that two shapes share.
    const sides = /triangle|driehoek/.test(p) ? 3 : /square|vierkant/.test(p) ? 4 : 6;
    return String(sides * stage - (stage - 1));
  }
  if (kind === "enlargement")
    return String(/enlarged|vergroot/.test(p) ? n[0] * n[2] : n[0] / n[2]);
  if (kind === "calendar") {
    const list = [mq.days, mq.months].find((l) => l.some((x) => p.includes(x)))!;
    const at = list.findIndex((x) => p.includes(x));
    const by = n.length ? n[0] : /before|voor/.test(p) ? -1 : 1;
    return list[(at + by + list.length) % list.length];
  }
  if (kind === "name-shape") {
    const name = mq.shapeName;
    const sides = Number(/(\d) (?:straight sides|reguit sye)/.exec(p)?.[1] ?? 4);
    if (/long|lank|lang|length/.test(p)) {
      const equal = /all the same|almal ewe/.test(p);
      const right = /with 4 right|met 4 regte/.test(p);
      if (/3 straight|3 reguit/.test(p)) return name.triangle;
      // Among round, 3-sided, square and rectangle: the sides are enough.
      if (/^Which|^Watter/.test(p))
        return /same length|ewe lank/.test(p) ? name.square : name.rectangle;
      return name[equal ? (right ? "square" : "rhombus") : right ? "rectangle" : "parallelogram"];
    }
    return [name.triangle, "", name.pentagon, name.hexagon, name.heptagon, name.octagon][sides - 3];
  }
  return null; // a pie chart: read from its picture, below
}

describe.each(KINDS)("%s", (kind) => {
  it("nearly every question has a lesson with two ways, a choice and a tap", () => {
    let made = 0;
    for (const { lesson } of lessons(kind, TIMES)) {
      made++;
      for (const steps of both(lesson)) {
        const picks = steps.filter((s) => s.choose);
        expect(picks.length, said(steps)).toBeGreaterThan(0);
        for (const s of picks) {
          expect(s.choose!.options.length).toBeGreaterThan(1);
          expect(s.choose!.options.filter((o) => !o.tip)).toHaveLength(1);
        }
      }
      expect(both(lesson).some((steps) => steps.some((s) => s.tap))).toBe(true);
    }
    expect(made / asked(kind)).toBeGreaterThan(0.97);
  });

  it("the example's answer is right, is not the child's own, and both ways end on it", () => {
    for (const { own, lesson, lang } of lessons(kind, TIMES)) {
      const right = answerOf(kind, lesson.prompt, lang);
      if (right !== null) expect(plain(lesson.answer), lesson.prompt).toBe(right);
      expect(String(own.answer)).not.toBe(lesson.answer);
      for (const steps of both(lesson)) expect(said(steps)).toContain(plain(lesson.answer));
    }
  });

  it("nothing is drawn outside the picture, and no text runs into the edge", () => {
    for (const { lesson } of lessons(kind, 8))
      for (const d of drawings(both(lesson).flat()))
        for (const p of seen(d)) {
          const pts = p.is === "poly" || p.is === "arrow" ? p.pts : p.is === "path" ? [] : [p.at];
          const half = p.is === "text" ? p.t.length * (p.size ?? 24) * 0.29 : 0;
          for (const [x, y] of pts) {
            expect(x - half, JSON.stringify(p)).toBeGreaterThanOrEqual(-1);
            expect(x + half, JSON.stringify(p)).toBeLessThanOrEqual(d.w + 1);
            expect(y, JSON.stringify(p)).toBeGreaterThanOrEqual(0);
            expect(y, `${JSON.stringify(p)} ${d.h}`).toBeLessThanOrEqual(d.h);
          }
        }
  });

  it("no two words in a picture stand on top of each other", () => {
    for (const { lesson } of lessons(kind, 8))
      for (const d of drawings(both(lesson).flat())) {
        const words = seen(d).flatMap((p) => (p.is === "text" ? [p] : []));
        words.forEach((a, i) =>
          words.slice(i + 1).forEach((b) => {
            // The same word drawn again in the same place (over a coloured box).
            if (a.t === b.t && a.at.join() === b.at.join()) return;
            const wide = ((a.t.length * (a.size ?? 24) + b.t.length * (b.size ?? 24)) * 0.54) / 2;
            const high = ((a.size ?? 24) + (b.size ?? 24)) * 0.36;
            const apart =
              Math.abs(a.at[0] - b.at[0]) >= wide || Math.abs(a.at[1] - b.at[1]) >= high;
            expect(apart, `${a.t} / ${b.t} in ${lesson.prompt}`).toBe(true);
          }),
        );
      }
  });
});

type Point = [number, number];
const polys = (d: Drawn, ink: string) =>
  seen(d).flatMap((p) => (p.is === "poly" && p.ink === ink ? [p.pts as Point[]] : []));
const lengths = (pts: Point[]) =>
  pts.map((p, i) => {
    const q = pts[(i + 1) % pts.length];
    return Math.hypot(q[0] - p[0], q[1] - p[1]);
  });
const rightAngles = (pts: Point[]) =>
  pts.filter((p, i) => {
    const [a, b] = [pts[(i + pts.length - 1) % pts.length], pts[(i + 1) % pts.length]];
    const dot = (a[0] - p[0]) * (b[0] - p[0]) + (a[1] - p[1]) * (b[1] - p[1]);
    return Math.abs(dot) < 30;
  }).length;

describe("the lesson fits the child's own question", () => {
  it("days for days, months for months, the same direction", () => {
    for (const { own, lesson, lang } of lessons("calendar", TIMES)) {
      const { mq } = messagesFor(lang);
      const bare = (t: string) =>
        [...mq.days, ...mq.months].reduce((x, w) => x.replace(w, "_"), plain(t)).replace(/\d/, "#");
      expect(bare(lesson.prompt)).toBe(bare(own.prompt));
    }
  });
  it("bigger for bigger, smaller for smaller, and only scale factors of the objective", () => {
    for (const { own, lesson } of lessons("enlargement", TIMES)) {
      const small = (t: string) => /reduced|verklein/.test(t);
      expect(small(lesson.prompt)).toBe(small(own.prompt));
      const [l, b, k] = numbersIn(lesson.prompt);
      expect([2, 3, 4]).toContain(k);
      expect(l).toBeGreaterThan(b);
      if (small(lesson.prompt)) for (const side of [l, b]) expect(side % k).toBe(0);
    }
  });
  it("another pattern than the child's: never their own shape", () => {
    for (const { own, lesson } of lessons("geometric-pattern", TIMES)) {
      if (own.visual?.kind !== "stickPattern") throw new Error("no pattern");
      const pattern = own.visual.pattern;
      expect(/dots|kolle/i.test(lesson.prompt)).toBe(pattern === "dotSquares");
      if (pattern === "squares") expect(lesson.prompt).not.toMatch(/square|vierkant/);
      if (pattern === "triangles") expect(lesson.prompt).not.toMatch(/triangle|driehoek/);
    }
  });
  it("names with every shape that is shown, so the child's own is not pointed out", () => {
    for (const { lesson } of lessons("name-shape", TIMES)) {
      if (!lesson.steps.some((s) => s.choose?.spots)) continue;
      const last = drawings(lesson.steps).at(-1)!;
      const words = seen(last).filter((p) => p.is === "text");
      expect(words).toHaveLength(last.spots!.length);
    }
  });
});

describe("the pictures show what is said", () => {
  it("a pattern: as many sticks or dots as the numbers say", () => {
    for (const { lesson } of lessons("geometric-pattern", TIMES)) {
      const first = drawings(lesson.steps)[0];
      const stage = numbersIn(lesson.prompt).at(-1)!;
      if (/dots|Kolle/.test(lesson.prompt)) {
        const dots = (lit: number) => seen({ ...first, lit }).filter((p) => p.is === "circle");
        expect(dots(0)).toHaveLength(2 + 6 + 12);
        expect(dots(2)).toHaveLength(value(lesson.answer));
        continue;
      }
      // Every stick once: the lines of a drawing, cut in single sides, none of them twice.
      const sides = (d: Drawn, inks: string[]) =>
        inks
          .flatMap((ink) => polys(d, ink))
          .flatMap((pts) =>
            pts.slice(1).map((q, i) =>
              [pts[i], q]
                .map(([x, y]) => `${Math.round(x)},${Math.round(y)}`)
                .sort()
                .join(" "),
            ),
          );
      const k = (value(lesson.answer) - 1) / stage;
      const three = sides({ ...first, lit: 0 }, ["line"]);
      expect(new Set(three).size).toBe(three.length);
      expect(three).toHaveLength(6 * k + 3);
      const row = sides({ ...drawings(lesson.another)[0], lit: 1 }, ["band", "ring", "outline"]);
      expect(new Set(row).size).toBe(row.length);
      expect(row).toHaveLength(value(lesson.answer));
    }
  });

  it("a pie chart: the parts of the picture give the answer", () => {
    for (const { lesson, lang } of lessons("pie-chart", TIMES)) {
      const total = numbersIn(plain(lesson.prompt))[0];
      const pie = { ...drawings(lesson.steps)[0], lit: 1 };
      const inks = ["a", "b", "c"];
      const parts = inks.map(
        (ink) => seen(pie).filter((p) => p.is === "path" && p.ink === ink).length,
      );
      const all = parts.reduce((a, b) => a + b);
      expect(total % all).toBe(0);
      expect(new Set(parts.filter(Boolean)).size).toBeGreaterThan(1);
      const which = (
        lang === "en" ? ["Walking", "Taxi", "Bus"] : ["Stap", "Taxi", "Bus"]
      ).findIndex((x) => plain(lesson.prompt).includes(`"${x}"`));
      expect(value(lesson.answer)).toBe((total / all) * parts[which]);
      // Before the cut: whole colours, each just as large as its parts together.
      const sweep = seen({ ...pie, lit: 0 }).filter((p) => p.is === "path");
      expect(sweep).toHaveLength(parts.filter(Boolean).length);
      // Said again in the other way: the sum of the colours is the total.
      expect(said(lesson.another)).toContain(`= ${total}`);
    }
  });

  it("a scale factor: both rectangles have the sides they say, and the same shape", () => {
    for (const { lesson } of lessons("enlargement", TIMES)) {
      const d = { ...drawings(lesson.steps)[0], lit: 2 };
      const [l, b] = numbersIn(lesson.prompt);
      const [before, after] = ["pale", "shape"].map((ink) => lengths(polys(d, ink)[0]));
      expect(before[0] / before[1]).toBeCloseTo(l / b, 5);
      expect(after[0] / after[1]).toBeCloseTo(l / b, 5);
      expect(after[0] / before[0]).toBeCloseTo(value(lesson.answer) / l, 5);
    }
  });

  it("shapes: as many sides and right angles as the lesson says", () => {
    for (const { lesson, lang } of lessons("name-shape", TIMES)) {
      const name = messagesFor(lang).mq.shapeName;
      const shape = polys({ ...drawings(lesson.another)[0], lit: 0 }, "shape")[0];
      const turned = drawings(lesson.another).at(-1)!;
      for (const pts of [shape, ...polys(turned, "shape")]) {
        const is = lesson.answer;
        const sides = pts.length;
        const long = lengths(pts);
        const equal = Math.max(...long) - Math.min(...long) < 4;
        if (is === name.triangle) expect(sides).toBe(3);
        else if (is === name.square) {
          expect(sides).toBe(4);
          expect(equal).toBe(true);
          expect(rightAngles(pts)).toBe(4);
        } else if (is === name.rectangle) {
          expect(equal).toBe(false);
          expect(rightAngles(pts)).toBe(4);
        } else if (is === name.rhombus) {
          expect(equal).toBe(true);
          expect(rightAngles(pts)).toBe(0);
        } else if (is === name.parallelogram) {
          expect(equal).toBe(false);
          expect(rightAngles(pts)).toBe(0);
        } else expect(sides).toBe(numbersIn(lesson.prompt)[0]);
        // No corner points inwards: a shape a child knows.
        const turns = pts.map((p, i) => {
          const [q, r] = [pts[(i + 1) % sides], pts[(i + 2) % sides]];
          return Math.sign((q[0] - p[0]) * (r[1] - q[1]) - (q[1] - p[1]) * (r[0] - q[0]));
        });
        expect(new Set(turns).size).toBe(1);
      }
    }
  });

  it("days later: one number on every jump, and the last one on the answer", () => {
    for (const { lesson, lang } of lessons("calendar", TIMES)) {
      const [k] = numbersIn(lesson.prompt);
      if (!k) continue;
      const d = drawings(lesson.steps).at(-1)!;
      const jumps = seen(d).flatMap((p) => (p.is === "count" ? [p] : []));
      expect(jumps.map((p) => p.t)).toEqual(Array.from({ length: k }, (_, i) => String(i + 1)));
      const day = seen(d).filter(
        (p) =>
          p.is === "text" && p.t === lesson.answer && Math.abs(p.at[1] - jumps.at(-1)!.at[1]) < 2,
      );
      expect(day.length, lang).toBeGreaterThan(0);
    }
  });
});

it("Afrikaans dates: 4de, 8ste, 9de", () => {
  const all = [...lessons("calendar", TIMES)]
    .filter((x) => x.lang === "af")
    .map((x) => said(x.lesson.another))
    .join("\n");
  expect(all).toMatch(/\b8ste\b/);
  expect(all).not.toMatch(/\b8de\b|\b(?:[4-79]|1\d)ste\b/);
});

it("an octagon, a hexagon", () => {
  const all = [...lessons("name-shape", TIMES)]
    .filter((x) => x.lang === "en")
    .flatMap((x) => both(x.lesson).flat())
    .flatMap((s) => [s.say, ...(s.choose?.options ?? []).map((o) => o.tip ?? "")])
    .join(" ");
  expect(all).toMatch(/\ban octagon\b/);
  expect(all).not.toMatch(/\ba [aeiou]/i);
});

describe("every choice is worked out again: one is right, the others are really wrong", () => {
  type Met = Parameters<typeof both>[0];
  /** "12 ÷ 3", "6 × 3 + 1", "18 cm" */
  const worth = (t: string) =>
    Number(
      new Function(
        `return ${plain(t).replace(/ cm$/, "").replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-")}`,
      )(),
    );
  const options = (kind: string, asks: RegExp, right: (x: { lesson: Met }) => number) => {
    let met = 0;
    for (const { lesson } of lessons(kind, TIMES))
      for (const way of both(lesson))
        for (const step of way) {
          const c = step.choose;
          if (!c || !asks.test(c.question)) continue;
          met++;
          const is = right({ lesson });
          c.options.forEach((o, i) =>
            expect(worth(o.text) === is, `${lesson.prompt} ${c.question} ${o.text}`).toBe(
              i === c.right,
            ),
          );
        }
    expect(met).toBeGreaterThan(50);
  };
  const scaled = ({ lesson }: { lesson: Met }) => value(lesson.answer);

  it("scale factors: the sum for the side, and the long side", () => {
    options("enlargement", /./, scaled);
  });
  it("patterns: the new sticks, the sum for the stage, the next step", () => {
    options("geometric-pattern", /^The next|^Die volgende/, ({ lesson }) => {
      const stage = numbersIn(lesson.prompt).at(-1)!;
      return (value(lesson.answer) - 1) / stage;
    });
    options("geometric-pattern", /^Which sum|^Watter som/, scaled);
    options("geometric-pattern", /stage 3 to|stap 3 na/, () => 4 * 5 - 3 * 4);
  });
  it("pie charts: one part, and all the parts together", () => {
    const parts = (lesson: Met) =>
      seen({ ...drawings(lesson.steps)[0], lit: 1 }).filter((p) => p.is === "count").length;
    const total = (lesson: Met) => numbersIn(plain(lesson.prompt))[0];
    options("pie-chart", /one part is|een deel is/, ({ lesson }) => total(lesson) / parts(lesson));
    options("pie-chart", /all the colours|al die kleure/, ({ lesson }) => total(lesson));
  });
});
