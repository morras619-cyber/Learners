/**
 * What must be true of every subject lesson (DRAFT): what a picture shows and what the words say are
 * worked out again here in another way, no lesson holds the child's own answer, and every question on
 * the list is the question that was read. Whether a lesson helps a child is not something a test shows.
 */
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { STAND } from "@/components/kids/HistoryPics";
import { endsOf, PLACES } from "@/components/kids/LeverPics";
import { barX } from "@/components/kids/MoneyPics";
import { ScenePic, spotOf, sizeOf } from "@/components/kids/SubjectPics";
import { askedQuestions } from "../words/bank";
import { ATTACHED } from "./attached";
import { ITEMS, works, type CircuitScene } from "./circuit";
import { asWordSteps, sceneLines } from "./in-words";
import type { Living } from "./food";
import type { LeverScene } from "./lever";
import { PARTS, POT } from "./history";
import { compassLesson } from "./map-lessons";
import { MAPS, printOf, subjectLessons } from "./index";
import { cmOf } from "./scale";
import { at, COLS, DIRS, direction, ROWS, TOWNS, type TownScene } from "./town";
import type { Lang, Scene, SubjectKind, SubjectLesson, SubjectStep } from "./types";
import { AF } from "./words-af";
import { EN } from "./words-en";

/** Where the middle of the plank rests on the pivot, in the picture. */
const GROUND_AT_PIVOT = 136 - 5 - 22;

const bank = askedQuestions(process.cwd());
const mine = bank.filter((q) => ATTACHED[q.id]);
const made = mine.map((q) => ({ q, name: `${q.id} ${q.language}`, lessons: subjectLessons(q) }));
/** Every different lesson a child can meet, once. */
const every = [
  ...new Map(
    made.flatMap(({ q, lessons }) =>
      lessons.map((l) => [JSON.stringify([q.language, l]), { lang: q.language, l }] as const),
    ),
  ).values(),
];
const of = (kind: SubjectKind) => every.filter((x) => x.l.kind === kind);
const ways = (l: SubjectLesson) => [l.steps, ...(l.another ? [l.another] : [])];
const stepsOf = (l: SubjectLesson): SubjectStep[] => ways(l).flat();
const scenes = (s: SubjectStep): Scene[] => [
  ...(s.scene ? [s.scene] : []),
  ...(s.after ? [s.after] : []),
  ...(s.do?.kind === "trace" ? s.do.frames.map((f) => f.scene) : []),
];
/** Every sentence and every button of a step. */
function said(s: SubjectStep): string[] {
  const d = s.do;
  return [
    s.ask,
    s.say,
    s.note?.always,
    s.note?.after,
    ...(d?.kind === "guess" || d?.kind === "pick"
      ? d.options.flatMap((o) => [o.text, o.reply])
      : []),
    ...(d?.kind === "spots" || d?.kind === "trace"
      ? d.spots.flatMap((x) => [x.label, x.reply])
      : []),
    ...(d?.kind === "trace" ? d.frames.map((f) => f.say) : []),
    ...(d?.kind === "walk"
      ? [...Object.values(d.at), d.edge, ...d.buttons.map((b) => b.label)]
      : []),
  ].filter((x): x is string => !!x);
}
const count = (s: string) => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const plain = (s: string) =>
  ` ${(
    s
      .toLocaleLowerCase("en")
      .replace(/(\d)\s(?=\d{3})/g, "$1")
      .match(/[\p{L}\p{N}-]+/gu) ?? []
  ).join(" ")} `;

describe("the list of questions", () => {
  it("has only questions that exist in both languages, unchanged since they were read", () => {
    const seen = Object.entries(ATTACHED).map(([id, use]) => {
      const print = (l: Lang) => printOf(bank.find((q) => q.id === id && q.language === l)!);
      return [id, { en: print("en"), af: print("af") }, use.read] as const;
    });
    for (const [id, now, read] of seen) expect(now, id).toEqual(read);
    expect(seen.length).toBe(124);
  });
  it("gives every question on it a lesson, in the question's own language", () => {
    for (const { name, lessons } of made) expect(lessons.length, name).toBeGreaterThan(0);
  });
  it("gives no lesson to a changed question or to one that is not on the list", () => {
    const q = mine[0];
    expect(subjectLessons({ ...q, prompt: `${q.prompt} ` + "Not this one." })).toEqual([]);
    expect(subjectLessons({ ...q, id: undefined })).toEqual([]);
    // Anything the lesson was read against: a text or a picture that was not there, another grade.
    for (const change of [
      { subject: "ENGHL" },
      { grade: q.grade + 1 },
      { language: q.language === "en" ? ("af" as const) : ("en" as const) },
      { format: "spell" as const },
      { options: [...q.options, "x"] },
      { right: ["x"] },
      { targets: ["x"] },
      { passage: "x" },
      { picture: "x" },
      { pictures: ["x"] },
      { hideWords: true },
    ])
      expect(subjectLessons({ ...q, ...change }), Object.keys(change)[0]).toEqual([]);
    // The order of the answers on the screen is not a change.
    expect(subjectLessons({ ...q, options: [...q.options].reverse() }).length).toBeGreaterThan(0);
    expect(subjectLessons(bank.find((x) => !ATTACHED[x.id])!)).toEqual([]);
  });
  it("never uses a block, direction or distance that is the child's own answer", () => {
    for (const { q, name, lessons } of made)
      for (const l of lessons)
        for (const a of l.answers)
          for (const r of q.right) expect(plain(r).includes(plain(a)), `${name}: ${a}`).toBe(false);
  });
  it("never says the child's own answer as it stands on the screen", () => {
    for (const { q, name, lessons } of made)
      for (const r of q.right) {
        if (q.format === "true_false" || count(r) < 3) continue;
        for (const l of lessons)
          for (const t of stepsOf(l).flatMap(said))
            expect(plain(t).includes(plain(r)), `${name}: ${t}`).toBe(false);
      }
  });
});

describe("what the review of 31 December 2026 found", () => {
  const of = (id: string) => made.filter((x) => x.q.id === id);
  it("a lesson about halfway or opposite directions never says the asked pair", () => {
    const asked: [string, string[], RegExp][] = [
      ["SSG-G5-T1-01-02-Q3", ["north-east", "noordoos"], /halfway|halfpad/],
      ["SSG-G4-T2-01-05-Q5", ["west", "wes"], /opposite|teenoorgestelde/],
    ];
    for (const [id, right, about] of asked) {
      expect(of(id).length).toBe(2);
      for (const { name, lessons } of of(id)) {
        expect(lessons.length, name).toBeGreaterThan(1);
        for (const t of lessons.flatMap((l) => stepsOf(l).flatMap(said)))
          if (about.test(t))
            for (const r of right) expect(plain(t).includes(` ${r} `), `${name}: ${t}`).toBe(false);
      }
    }
  });
  it("says producer in Grade 6 and not yet in Grade 5", () => {
    let six = 0;
    for (const { q, name, lessons } of made)
      for (const l of lessons.filter((x) => x.kind === "food")) {
        const says = /producer|produseerder/.test(stepsOf(l).flatMap(said).join(" "));
        expect(says, name).toBe(q.grade >= 6);
        if (says) six++;
      }
    expect(six).toBeGreaterThan(0);
  });
  it("a lever that helps and one that does not are both worked out as load ÷ effort", () => {
    for (const { name, lessons } of of("TECH-G7-T1-02-01-Q5"))
      for (const l of lessons) {
        const sums = [
          ...l.steps
            .map((x) => x.say ?? "")
            .join(" ")
            .matchAll(/(\d+) ÷ (\d+)/g),
        ];
        const sizes = sums.map((x) => Number(x[1]) / Number(x[2]));
        expect(sizes.some((n) => n > 1) && sizes.some((n) => n < 1), name).toBe(true);
      }
  });
});

describe("a card, a button or a reply", () => {
  /** The words of a text that carry its meaning. */
  const LITTLE =
    /^(the|a|an|of|to|in|on|at|it|its|is|are|and|or|for|from|with|that|this|by|you|they|there|be|has|have|not|no|yes|n|die|dit|sy|is|en|of|vir|van|met|wat|by|te|op|nie|het|wees|ja|nee|om|uit|hulle|daar)$/;
  const heavy = (s: string) =>
    plain(s)
      .split(" ")
      .filter((w) => w && !LITTLE.test(w));
  it("is never the right answer of the child's own question", () => {
    for (const { q, name, lessons } of made) {
      if (q.format === "true_false") continue;
      for (const l of lessons)
        for (const s of stepsOf(l)) {
          const names = scenes(s).flatMap((x) =>
            x.kind === "cards"
              ? x.cards.map((c) => c.name)
              : x.kind === "sheet"
                ? [...x.income, ...x.out].map((e) => e.name)
                : x.kind === "bar"
                  ? x.blocks.map((e) => e.name)
                  : [],
          );
          // A map lesson always offers all four directions to walk and to choose from, and the
          // tools always all three classes: there a button that is not the right one may name it.
          const act = MAPS.includes(l.kind) || l.kind === "leverClass" ? s.do : undefined;
          const wrongButtons =
            act?.kind === "pick"
              ? act.options.filter((_, k) => k !== act.right).map((o) => o.text)
              : act?.kind === "walk"
                ? act.buttons.map((b) => b.label)
                : [];
          const told = said(s).filter((t) => !wrongButtons.includes(t));
          for (const t of [...told, ...names])
            for (const r of q.right) expect(plain(t), `${name}: ${r}`).not.toBe(plain(r));
          // A card to sort may not name what an option of the question names.
          for (const n of names)
            for (const o of q.options)
              expect(
                heavy(n).filter((w) => heavy(o).includes(w)),
                `${name}: ${n} / ${o}`,
              ).toEqual([]);
        }
    }
  });
});

describe("each lesson", () => {
  it("is short enough to read and answers every tap with a reason", () => {
    for (const { l } of every)
      for (const s of stepsOf(l)) {
        for (const t of said(s)) expect(count(t), t).toBeLessThanOrEqual(16);
        const d = s.do;
        if (d?.kind === "pick")
          d.options.forEach(
            (o, i) => i !== d.right && expect(count(o.reply), o.text).toBeGreaterThan(2),
          );
        if (d?.kind === "spots")
          for (const x of d.spots)
            if (x.id !== d.right) expect(count(x.reply), x.id).toBeGreaterThan(2);
      }
  });
  it("lets the child do something in every step, then something new alone, then the own question", () => {
    for (const { l } of every) {
      for (const way of ways(l)) {
        expect(way.at(-1)!.do).toBeUndefined();
        expect(way.at(-1)!.ask).toMatch(/^(Now|Nou) /);
        for (const s of way.slice(0, -1)) {
          expect(s.do && s.scene, s.ask).toBeTruthy();
          if (s.do!.kind === "pick" || s.do!.kind === "spots") expect(s.say, s.ask).toBeTruthy();
        }
      }
      expect(l.steps.filter((s) => s.alone).length, l.kind).toBe(1);
      expect(l.steps.at(-2)!.alone, l.kind).toBe(true);
      // The second way is another thing to do, not the same steps in other words.
      if (l.another)
        for (const s of l.another)
          expect(l.steps.map((x) => x.ask).filter((a) => a === s.ask && s.do)).toEqual([]);
    }
  });
  it("has one right choice that can be tapped, and never two the same", () => {
    for (const { l } of every)
      for (const { do: d, scene } of stepsOf(l)) {
        if (d?.kind === "pick" || d?.kind === "guess")
          expect(new Set(d.options.map((o) => o.text)).size).toBe(d.options.length);
        if (d?.kind === "pick") expect(d.options[d.right]).toBeDefined();
        if (d?.kind === "spots") expect(d.spots.filter((s) => s.id === d.right).length).toBe(1);
        if (d?.kind === "spots" || d?.kind === "trace")
          for (const s of d.spots) {
            // Inside the picture, and at least 48 px on the smallest phone (296 px of picture).
            const [b, size] = [spotOf(scene!, s.id), sizeOf(scene!)];
            expect(b.x).toBeGreaterThanOrEqual(0);
            expect(b.x + b.w).toBeLessThanOrEqual(size.w + 1);
            expect((b.w * 296) / size.w, `${scene!.kind} ${s.id}`).toBeGreaterThanOrEqual(47.5);
            expect((b.h * 296) / size.w, `${scene!.kind} ${s.id}`).toBeGreaterThanOrEqual(47.5);
          }
      }
  });
  it("says in words what the picture shows, and gives a screen without pictures the same choices", () => {
    for (const { lang, l } of every)
      for (const way of ways(l)) {
        for (const s of way)
          for (const scene of scenes(s))
            for (const t of sceneLines(scene, lang)) expect(t).not.toMatch(/undefined|null|NaN/);
        if (MAPS.includes(l.kind)) continue;
        for (const s of asWordSteps(way, lang)) {
          if (!s.act || !("cards" in s.act)) continue;
          expect(s.act.cards.some((c) => c.fits)).toBe(true);
          expect(s.act.cards.length).toBeLessThanOrEqual(4);
          for (const c of s.act.cards) expect(c.reply, c.text).toBeTruthy();
        }
      }
  });
});

/** Follow the wires by hand: from + through the device and back to the other end. */
const lights = (c: CircuitScene) =>
  c.cell === "good" &&
  c.switch !== "open" &&
  !c.broken &&
  !c.sameEnd &&
  (c.test === undefined || (c.test !== "air" && ITEMS[c.test] === "metal"));

describe("circuits", () => {
  it("light exactly when nothing breaks the path", () => {
    let seen = 0;
    for (const { l } of every)
      for (const x of stepsOf(l).flatMap(scenes))
        for (const c of x.kind === "circuit" ? [x] : x.kind === "trio" ? x.items : []) {
          expect(works(c)).toBe(lights(c));
          seen++;
        }
    expect(seen).toBeGreaterThan(100);
  });
  it("say 'lights' or 'stays off' as the picture shows", () => {
    for (const { lang, l } of [...of("path"), ...of("gap")]) {
      const [on, off] = lang === "en" ? [/lights/, /stays off/] : [/brand!/, /bly af/];
      for (const s of l.steps)
        if (s.do?.kind === "guess" && s.after?.kind === "circuit")
          for (const o of s.do.options) expect(o.reply).toMatch(lights(s.after) ? on : off);
    }
  });
  it("compare every guess with what happened, and say once to use only a small cell", () => {
    for (const { lang, l } of [...of("path"), ...of("gap"), ...of("energy")]) {
      const safe = (lang === "en" ? EN : AF).gap.safe;
      expect(l.steps.filter((s) => s.note?.always === safe).length).toBe(1);
      for (const s of l.steps) {
        if (s.do?.kind !== "guess") continue;
        const right = s.do.options.filter((o) =>
          /^(You guessed it|Jy het reg geraai): /.test(o.reply),
        );
        expect(right.length, s.ask).toBe(1);
        for (const o of s.do.options)
          expect(o.reply).toMatch(
            /^(You guessed .*(it|Look): |Jy het (reg geraai|geraai .*\. Kyk): )/,
          );
        // Shown without a guess: nobody is told what they guessed.
        expect(s.say).toMatch(/^(Look|Kyk): /);
      }
    }
  });
  it("tap the place where the path stops, or the only one that lights", () => {
    for (const { l } of of("path"))
      for (const s of stepsOf(l)) {
        if (s.do?.kind !== "spots") continue;
        if (s.scene?.kind === "trio") {
          expect(s.scene.items.map(lights).filter(Boolean).length).toBe(1);
          expect(lights(s.scene.items[Number(s.do.right)])).toBe(true);
        } else if (s.scene?.kind === "circuit")
          expect(s.do.right).toBe(s.scene.switch === "open" ? "left" : s.scene.broken);
      }
  });
  it("test two metals and two other things, hard and shiny ones on both sides", () => {
    for (const { l } of of("gap")) {
      const r = l.steps.map((s) => s.scene).find((s) => s?.kind === "results");
      if (r?.kind !== "results") throw new Error("no results");
      const metal = r.items.filter((x) => ITEMS[x.item] === "metal");
      expect([metal.length, r.items.length]).toEqual([2, 4]);
      expect(r.items.some((x) => x.item === "marble" || x.item === "cup")).toBe(true);
      const fake = l.steps.at(-2)!.after as CircuitScene;
      expect(ITEMS[fake.test as keyof typeof ITEMS]).not.toBe("metal");
      const pair = l.another![0].scene;
      if (pair?.kind !== "pair") throw new Error("no pair");
      expect(pair.items.filter((x) => ITEMS[x.item] === "metal").length).toBe(1);
    }
  });
});

describe("maps", () => {
  it("every town has six places in six blocks, and the lines the lessons need", () => {
    for (const t of TOWNS) {
      expect(new Set(Object.values(t)).size).toBe(6);
      for (const b of Object.values(t)) {
        expect(at(b).c).toBeLessThan(COLS);
        expect(at(b).r).toBeLessThan(ROWS);
      }
      const main = ["N", "E", "S", "W"];
      const [a, b] = [direction(t.school, t.dam)!, direction(t.clinic, t.farm)!];
      expect(main).toContain(a);
      expect(main).toContain(b);
      expect("NS".includes(a)).not.toBe("NS".includes(b));
      expect(direction(t.shop, t.church)).toHaveLength(2);
    }
  });
  it("ask for a place only where one place lies that way, and never call a right place wrong", () => {
    let seen = 0;
    for (const lang of ["en", "af"] as const)
      for (const eight of [undefined, true] as const)
        TOWNS.forEach((layout, n) => {
          const l = compassLesson(lang, { town: n, ...(eight && { eight }) });
          for (const s of stepsOf(l)) {
            if (s.do?.kind !== "spots" || s.scene?.kind !== "town" || !s.scene.stand) continue;
            const from = at(s.scene.stand);
            const words = lang === "en" ? EN.dir : AF.dir;
            const asked = DIRS.filter((d) =>
              ` ${s.ask.toLowerCase().replace(/[^a-z-]+/g, " ")} `.includes(` ${words[d]} `),
            );
            expect(asked.length, s.ask).toBe(1);
            // How far each place is from the asked direction, in degrees; 45 or less is "that way".
            const off = (block: string) => {
              const [x, y] = [at(block).c - from.c, from.r - at(block).r];
              const angle = (Math.atan2(x, y) * 180) / Math.PI - DIRS.indexOf(asked[0]) * 45;
              return Math.abs((((angle % 360) + 540) % 360) - 180);
            };
            // Between the two main directions around a halfway one, nothing else at all.
            const that = s.do.spots.filter((x) => (eight ? off(x.id) < 44.99 : off(x.id) <= 45.01));
            expect(
              that.map((x) => x.id),
              `town ${n} ${s.ask}`,
            ).toEqual([s.do.right]);
            expect(off(s.do.right)).toBeCloseTo(0);
            expect(s.do.spots.length).toBe(Object.keys(layout).length - 1);
            for (const x of s.do.spots) {
              if (x.id === s.do.right) continue;
              const spoken = ` ${x.reply.toLowerCase().replace(/[^a-z-]+/g, " ")} `;
              expect(spoken, x.reply).not.toContain(` ${words[asked[0]]} `);
              // A direction it does name is the true one, seen on the picture.
              for (const d of DIRS)
                if (spoken.includes(` ${words[d]} `))
                  expect(direction(s.scene.stand, x.id)).toBe(d);
            }
            seen++;
          }
        });
    expect(seen).toBe(TOWNS.length * 4);
  });
  it("say the direction, block and side that a ruler on the picture gives", () => {
    const names = { en: EN, af: AF };
    let seen = 0;
    for (const { lang, l } of of("compass"))
      for (const s of stepsOf(l)) {
        const town = s.scene as TownScene;
        if (s.do?.kind !== "pick" || town.kind !== "town" || !town.walker) continue;
        // The angle on the picture, clockwise from north, against the word on the button.
        const to = town.places.map((p) => at(p.block));
        const from = at(town.walker);
        const spoken = s.do.options[s.do.right].text.toLowerCase();
        const angles = to
          .filter((p) => p.c !== from.c || p.r !== from.r)
          .map((p) => (Math.atan2(p.c - from.c, from.r - p.r) * 180) / Math.PI)
          .map((a) => (a + 360) % 360);
        const dir = DIRS.findIndex((d) => names[lang].dir[d].toLowerCase() === spoken);
        expect(dir, spoken).toBeGreaterThanOrEqual(0);
        expect(angles.some((a) => Math.abs(a - dir * 45) < 0.01)).toBe(true);
        seen++;
      }
    expect(seen).toBeGreaterThan(20);
  });
  it("find a place in the column and row where it is drawn", () => {
    for (const { l } of of("grid")) {
      const steps = stepsOf(l);
      const alone = l.steps.at(-2)!;
      if (alone.do?.kind !== "pick" || alone.scene?.kind !== "town") throw new Error("no block");
      const block = alone.do.options[alone.do.right].text;
      expect(alone.scene.places.some((p) => p.block === block && alone.ask.includes(p.name))).toBe(
        true,
      );
      for (const s of steps)
        if (s.do?.kind === "spots") expect(sizeOf(s.scene!).w).toBeGreaterThan(300);
    }
  });
});

describe("scale", () => {
  it("one centimetre is as long on every map, and an unknown distance is not drawn to length", () => {
    const wide = new Set<number>();
    for (const { l } of of("scale"))
      for (const s of stepsOf(l))
        if (s.do?.kind === "trace" && s.scene?.kind === "scale" && !s.scene.strip)
          for (const x of s.do.spots) {
            const box = spotOf(s.scene, x.id);
            if (s.scene.stretches.length === 1) wide.add(Math.round(box.w * 10));
          }
    expect(wide.size).toBe(1);
    for (const lang of ["en", "af"] as const) {
      const draw = (cm: number) =>
        renderToStaticMarkup(
          createElement(ScenePic, {
            lang,
            scene: {
              kind: "scale",
              stretches: [cm],
              per: 40,
              unit: "km",
              names: ["A", "B"],
              real: 160,
            },
          }),
        );
      expect(draw(3)).toBe(draw(5));
    }
  });
  it("Grade 7 also reads the scale as a ratio in words, 1 cm : 40 km; Grade 6 does not", () => {
    for (const { q, lessons } of made)
      for (const l of lessons)
        if (l.kind === "scale")
          expect(l.steps.some((s) => /1 cm : \d+ km/.test(s.note?.always ?? ""))).toBe(
            q.id!.includes("-G7-"),
          );
  });
  const km = (s: string) => Number(/([\d  ]+) km/.exec(s)?.[1].replace(/\D/g, ""));
  it("every number of kilometres is the centimetres times the scale", () => {
    let seen = 0;
    for (const { l } of of("scale"))
      for (const s of stepsOf(l)) {
        if (s.scene?.kind !== "scale") continue;
        const { per } = s.scene;
        if (s.do?.kind === "trace" && !s.scene.strip)
          s.do.frames.forEach((f, i) => expect(km(f.say)).toBe((i + 1) * per));
        if (s.alone && s.do?.kind === "pick") {
          expect(km(s.do.options[s.do.right].text)).toBe(cmOf(s.scene) * per);
          seen++;
        }
        if (s.scene.real !== undefined && s.do?.kind === "pick")
          expect(parseInt(s.do.options[s.do.right].text) * per).toBe(s.scene.real);
        if (s.scene.bar !== undefined && s.do?.kind === "spots") {
          expect(Number(s.do.right)).toBe(cmOf(s.scene));
          expect(cmOf(s.scene)).toBeLessThanOrEqual(s.scene.bar);
        }
      }
    expect(seen).toBeGreaterThan(5);
  });
});

/** Every step with a choice, of every lesson a child can meet. */
const choices = every.flatMap(({ lang, l }) =>
  stepsOf(l).flatMap((s) => (s.do && s.do.kind !== "guess" ? [{ lang, l, s, d: s.do }] : [])),
);

describe("a wrong choice", () => {
  it("never gets a reply that calls it right, repeats it or gives the right one away", () => {
    for (const { s, d } of choices) {
      if (d.kind !== "pick" && d.kind !== "spots") continue;
      const all =
        d.kind === "pick"
          ? d.options.map((o, i) => ({ text: o.text, reply: o.reply, right: i === d.right }))
          : d.spots.map((x) => ({ text: x.label, reply: x.reply, right: x.id === d.right }));
      const right = all.filter((x) => x.right);
      expect(right.length, s.ask).toBe(1);
      for (const x of all.filter((y) => !y.right)) {
        expect(x.reply, s.ask).not.toMatch(/^(Yes|Right|Correct|Ja|Reg)\b/);
        expect(x.reply, s.ask).not.toBe(s.say);
        if (count(right[0].text) > 2)
          expect(plain(x.reply).includes(plain(right[0].text)), x.reply).toBe(false);
      }
    }
  });
});

describe("history", () => {
  const years = (s: string) => (s.match(/\b1[789]\d\d\b|\b2000\b/g) ?? []).map(Number);
  const time = (s?: Scene) => (s?.kind === "time" ? s : undefined);

  it("a year has one place on the line, and a wrong place is told which way to go", () => {
    let seen = 0;
    for (const { d, s } of choices) {
      const line = time(s.scene);
      if (!line || d.kind !== "spots") continue;
      const card = line.cards![0];
      const edges = line.bare
        ? [line.from, ...line.events.map((e) => e.year), line.from + 5 * line.step]
        : [0, 1, 2, 3, 4, 5].map((i) => line.from + i * line.step);
      expect([...edges].sort((a, b) => a - b)).toEqual(edges);
      expect(d.spots.length).toBe(edges.length - 1);
      const holds = d.spots.filter((_, i) => edges[i] < card.year && card.year < edges[i + 1]);
      expect(holds.map((x) => x.id)).toEqual([d.right]);
      d.spots.forEach((x, i) => {
        // The box lies over the years it stands for.
        const box = spotOf(line, x.id);
        const at = (y: number) => 26 + ((y - line.from) / (5 * line.step)) * 292;
        expect(box.x).toBeCloseTo(at(edges[i]));
        expect(box.x + box.w).toBeCloseTo(at(edges[i + 1]));
        if (x.id === d.right) return;
        const late = card.year >= edges[i + 1];
        expect(x.reply).toMatch(late ? /later\.$/ : /earlier\.$|vroeër\.$/);
        expect(years(x.reply)).toEqual([late ? edges[i + 1] : edges[i], card.year]);
      });
      const after = time(s.after)!;
      expect(after.events.some((e) => e.key === card.key && e.year === card.year)).toBe(true);
      expect(after.lit![0] < card.year && card.year < after.lit![1]).toBe(true);
      seen++;
    }
    expect(seen).toBeGreaterThanOrEqual(16);
  });
  it("the cards go from the smallest year to the greatest", () => {
    let seen = 0;
    for (const { d, s } of choices) {
      const line = time(s.scene);
      if (!line || d.kind !== "trace") continue;
      const tapped = d.frames.map((f) => line.cards!.find((c) => c.key === f.tap)!.year);
      expect(tapped).toEqual(line.cards!.map((c) => c.year).sort((a, b) => a - b));
      d.frames.forEach((f, i) => {
        expect(years(f.say)[0]).toBe(tapped[i]);
        expect(time(f.scene)!.events.length).toBe(i + 2);
      });
      seen++;
    }
    expect(seen).toBeGreaterThanOrEqual(8);
  });
  it("the widest space is the longest time, and every number of years is right", () => {
    let seen = 0;
    for (const { d, s } of choices) {
      const line = time(s.scene);
      if (!line || line.loose || d.kind !== "pick") continue;
      const e = [...line.events].sort((a, b) => a.year - b.year);
      const gaps = e.slice(1).map((b, i) => ({ years: b.year - e[i].year, a: e[i], b }));
      const top = Math.max(...gaps.map((g) => g.years));
      expect(gaps.filter((g) => g.years === top).length).toBe(1);
      for (const [i, o] of d.options.entries()) {
        const g = gaps.find(
          (x) =>
            plain(o.text).includes(plain(line.names[x.a.key])) &&
            plain(o.text).includes(plain(line.names[x.b.key])),
        )!;
        expect(g.years === top).toBe(i === d.right);
        if (i === d.right) expect(s.say).toContain(` ${g.years} `);
        else expect(o.reply).toContain(` ${g.years} `);
      }
      seen++;
    }
    expect(seen).toBeGreaterThanOrEqual(6);
  });
  it("the pictures of the street only gain buildings, and the question about them has one answer", () => {
    let seen = 0;
    for (const { l } of of("timeline")) {
      const [order, when] = l.another!;
      if (order.scene?.kind !== "street" || order.do?.kind !== "trace") throw new Error("street");
      const has = (letter: string) =>
        (order.scene as { items: { letter: string; has: string[] }[] }).items.find(
          (x) => x.letter === letter,
        )!.has;
      const taps = order.do.frames.map((f) => f.tap);
      expect(taps.map((t) => has(t).length)).toEqual([1, 2, 3]);
      for (const i of [1, 2])
        expect(has(taps[i])).toEqual(expect.arrayContaining(has(taps[i - 1])));
      // Every building has its own place in the street.
      const stands = has(taps[2]).map((k) => STAND[k as keyof typeof STAND].join());
      expect(new Set(stands).size).toBe(3);
      if (when.do?.kind !== "pick" || when.scene?.kind !== "street") throw new Error("when");
      const names = when.scene.names;
      const asked = has(taps[2]).find((k) => when.ask.includes(names[k as keyof typeof names]))!;
      const first = taps.findIndex((t) => has(t).includes(asked));
      when.do.options.forEach((o, i) => {
        const letters = o.text.match(/\b[ABC]\b/g)!;
        const fits =
          letters.length === 1
            ? first === 0
            : taps[first - 1] === letters[0] && taps[first] === letters[1];
        expect(fits, o.text).toBe(i === (when.do as { right: number }).right);
        if (fits) return;
        const shown = has(/\b[ABC]\b/.exec(o.reply)![0]).includes(asked);
        expect(o.reply).toMatch(shown ? /already|reeds/ : /not there yet|nog nie/);
      });
      seen++;
    }
    expect(seen).toBeGreaterThanOrEqual(8);
  });
  it("only one part of the drawing or the pot gives the answer that is asked for", () => {
    expect(Object.values(PARTS).filter((x) => x === "when").length).toBe(1);
    expect(Object.values(PARTS).filter((x) => x === "water").length).toBe(1);
    expect(Object.values(POT).filter((x) => x === "soot").length).toBe(1);
    for (const { l } of of("source")) {
      const spots = stepsOf(l).flatMap((s) => (s.do?.kind === "spots" ? [s.do] : []));
      expect(spots.map((d) => d.right).sort()).toEqual(["bottom", "date", "pump"]);
      for (const d of spots) expect(d.spots.find((s) => s.id === d.right)!.reply).toBe("");
    }
  });
  it("every made-up town, drawing, pot and letter is called made up on its own screen", () => {
    for (const { l } of [...of("timeline"), ...of("source"), ...of("compare")])
      for (const way of ways(l)) {
        const made = (s: SubjectStep) =>
          /made[- ]up|uitgedi?nk/i.test([s.ask, s.note?.always].join(" "));
        if (way[0].scene?.kind !== "sign") expect(made(way[0]), way[0].ask).toBe(true);
        // On every screen that shows it, not only on the first; a sign is no source.
        for (const s of way)
          if (s.scene && s.scene.kind !== "sign") expect(made(s), s.ask).toBe(true);
      }
  });
  it("the letters say what the lesson says of them", () => {
    // Read by hand: what is in the letter, and what is nowhere in it.
    const IN = {
      en: [/new market is bad/, /Nobody buys from me/, /new market is good/, /I sell/],
      af: [/nuwe mark is sleg/, /Niemand koop meer by my/, /nuwe mark is goed/, /Ek verkoop/],
    };
    const OUT = { en: /far|walk|dirt|clean|bought/, af: /\bver\b|loop|vuil|skoon|gekoop/ };
    for (const lang of ["en", "af"] as const) {
      const [a, b] = (lang === "en" ? EN : AF).compare.letters;
      expect(a.text).toMatch(IN[lang][0]);
      expect(a.text).toMatch(IN[lang][1]);
      expect(b.text).toMatch(IN[lang][2]);
      expect(b.text).toMatch(IN[lang][3]);
      expect(a.text + b.text).not.toMatch(OUT[lang]);
      const page = (lang === "en" ? EN : AF).source.diary.text;
      expect(page).toMatch(lang === "en" ? /new lamp in our street/ : /nuwe lamp in ons straat/);
      expect(page).not.toMatch(lang === "en" ? /every|\bI\b/i : /elke|\bek\b/i);
    }
  });
  it("no year of a child's question is a year of its example", () => {
    for (const { q, lessons, name } of made)
      for (const l of lessons)
        if (l.kind === "timeline")
          for (const y of years([q.prompt, ...q.options].join(" ")))
            for (const s of stepsOf(l).flatMap(scenes))
              if (s.kind === "time")
                expect(
                  [...s.events, ...(s.cards ?? [])].map((e) => e.year),
                  name,
                ).not.toContain(y);
  });
});

describe("a plan that must balance", () => {
  /** Every amount in a text, in the order it stands there. */
  const amounts = (s: string) => (s.match(/\bR(\d+)/g) ?? []).map((x) => Number(x.slice(1)));
  const add = (list: { amount: number }[]) => {
    let n = 0;
    for (const e of list) n += e.amount;
    return n;
  };
  /** What a result says, as a number: too little is below nothing. */
  const worth = (s: string) => {
    const [n] = amounts(s);
    if (/too little|te min/.test(s)) return -n;
    if (/left over|bly oor/.test(s)) return n;
    expect(s).toMatch(/^(Just enough|Net genoeg)$/);
    return 0;
  };
  const plans = () =>
    of("budget").map(({ lang, l }) => {
      const pickOf = (s: SubjectStep) => {
        if (s.do?.kind !== "pick") throw new Error(s.ask);
        return s.do;
      };
      const sheetOf = (s?: Scene) => {
        if (s?.kind !== "sheet") throw new Error("sheet");
        return s;
      };
      return { lang, l, pickOf, sheetOf };
    });

  /** Read by hand: these, and only these, bring money in. */
  const COMES = ["carWash", "dogs", "eggs", "garden", "gift", "customers", "buyers"];

  it("has a plan of a learner and of a stall, twice, in both languages", () => {
    expect(of("budget").length).toBe(8);
  });
  it("one card comes in; every other card is one of the things that must be paid", () => {
    for (const { l, sheetOf } of plans()) {
      const [sort] = l.steps;
      if (sort.scene?.kind !== "cards" || sort.do?.kind !== "spots") throw new Error("cards");
      const after = sheetOf(sort.after);
      expect(after.income.map((e) => e.id)).toEqual([sort.do.right]);
      expect(sort.scene.cards.map((e) => e.id).sort()).toEqual(
        [...after.income, ...after.out].map((e) => e.id).sort(),
      );
      expect(COMES).toContain(sort.do.right);
      for (const e of after.out) expect(COMES).not.toContain(e.id);
      expect(new Set(after.out.map((e) => e.amount)).size).toBe(4);
    }
  });
  it("the total is right and the other two answers are the mistakes their replies name", () => {
    for (const { l, pickOf, sheetOf } of plans()) {
      const s = l.steps[1];
      const [d, plan] = [pickOf(s), sheetOf(s.scene)];
      const total = add(plan.out);
      d.options.forEach((o, i) => {
        const [n] = amounts(o.text);
        expect(n === total).toBe(i === d.right);
        if (i === d.right) return;
        const left = plan.out.find((e) => n + e.amount === total);
        if (left) expect(o.reply).toContain(left.name);
        else expect(n).toBe(add(plan.income));
      });
      const [parts, end] = s.say!.split(" = ");
      expect(parts.match(/\d+/g)!.map(Number)).toEqual(plan.out.map((e) => e.amount));
      expect(amounts(end)).toEqual([total]);
      // The total that is asked for is not on the picture yet.
      expect(plan.totals).toBe("in");
    }
  });
  it("too little, left over or just enough: only one is what the two totals say", () => {
    for (const { l, pickOf, sheetOf } of plans()) {
      const s = l.steps[2];
      const [d, plan] = [pickOf(s), sheetOf(s.scene)];
      const [comes, goes] = [add(plan.income), add(plan.out)];
      expect(goes).toBeGreaterThan(comes);
      d.options.forEach((o, i) => {
        expect(worth(o.text) === comes - goes, o.text).toBe(i === d.right);
        for (const n of amounts(o.reply)) expect([comes, goes]).toContain(n);
      });
      expect(s.say).toContain(`${goes} − ${comes} = ${goes - comes}`);
    }
  });
  it("only one change is enough, and the reply to a smaller one says what is still short", () => {
    for (const { l, pickOf, sheetOf } of plans()) {
      const s = l.steps[3];
      const [d, plan] = [pickOf(s), sheetOf(s.scene)];
      const short = add(plan.out) - add(plan.income);
      expect(s.ask).toContain(plan.out[0].name);
      d.options.forEach((o, i) => {
        const [n] = amounts(o.text);
        const item = plan.out.find((e) => o.text.endsWith(`: ${e.name}`));
        // Without an amount the whole line goes; with one, only that much of it. Money that is only
        // written down changes nothing.
        const saved = !item ? 0 : (n ?? item.amount);
        if (item) expect(saved).toBeLessThanOrEqual(item.amount);
        expect(saved >= short, o.text).toBe(i === d.right);
        if (i === d.right) {
          expect(item!.id).not.toBe(plan.out[0].id);
          expect(sheetOf(s.after).cut).toBe(item!.id);
          expect(amounts(s.say!)).toEqual([saved - short]);
        } else if (item) expect(amounts(o.reply)).toEqual([short - saved]);
        else expect(n).toBe(short);
      });
    }
  });
  it("the plan to do alone is new, shows no total, and has one right result", () => {
    const signs = new Set<number>();
    for (const { l, pickOf, sheetOf } of plans()) {
      const s = l.steps[4];
      const [d, plan] = [pickOf(s), sheetOf(s.scene)];
      const [comes, goes] = [add(plan.income), add(plan.out)];
      expect(s.alone).toBe(true);
      expect(plan.totals).toBe("none");
      signs.add(Math.sign(comes - goes));
      d.options.forEach((o, i) => {
        const n = worth(o.text);
        expect(n === comes - goes, o.text).toBe(i === d.right);
        if (i === d.right || n === goes - comes) return;
        const forgotten = plan.out.find((e) => comes - (goes - e.amount) === n)!;
        expect(o.reply).toContain(forgotten.name);
      });
      expect(amounts(s.say!)).toEqual([comes, goes]);
    }
    // Sometimes left over, sometimes too little.
    expect([...signs].sort()).toEqual([-1, 1]);
  });
  it("one block sticks out past the income; the empty piece is what is left", () => {
    for (const { l } of plans()) {
      const [mix, out, empty] = l.another!;
      if (mix.scene?.kind !== "cards" || mix.do?.kind !== "spots") throw new Error("mix");
      const comes = mix.scene.cards.filter((c) => COMES.includes(c.id));
      expect(comes.map((c) => c.id)).toEqual([mix.do.right]);
      if (out.scene?.kind !== "bar" || out.do?.kind !== "spots") throw new Error("bar");
      if (empty.scene?.kind !== "bar" || empty.do?.kind !== "pick") throw new Error("empty");
      expect(
        mix.scene.cards
          .filter((c) => c !== comes[0])
          .map((c) => c.id)
          .sort(),
      ).toEqual(out.scene.blocks.map((b) => b.id).sort());
      expect(comes[0].amount).toBeLessThan(out.scene.income);
      const line = barX(out.scene, out.scene.income);
      const past = out.scene.blocks.filter((b) => {
        const box = spotOf(out.scene!, b.id);
        return box.x + box.w > line + 0.5;
      });
      expect(past.map((b) => b.id)).toEqual([out.do.right]);
      // It starts before the line: "past the income" is a part of it, not all of it.
      expect(spotOf(out.scene, past[0].id).x).toBeLessThan(line);
      expect(amounts(out.say!)).toEqual([out.scene.income, add(out.scene.blocks)]);
      const free = empty.scene.income - add(empty.scene.blocks);
      expect(free).toBeGreaterThan(0);
      expect(empty.scene.free).toBe("ask");
      expect(amounts(empty.say!)).toEqual([free]);
      expect(empty.ask).toContain(out.scene.blocks[2].name);
      expect(empty.ask).toContain(empty.scene.blocks[2].name);
      expect(empty.scene.income).toBe(out.scene.income);
      expect(empty.do.options[empty.do.right].text).toMatch(/left over|oorbly/);
    }
  });
  it("profit and loss are said of a stall only", () => {
    for (const { q, lessons } of made)
      for (const l of lessons)
        if (l.kind === "budget") {
          const text = stepsOf(l).flatMap(said).join(" ");
          const use = ATTACHED[q.id] as { stall?: true };
          expect(/profit|loss|wins|verlies/.test(text), q.id).toBe(!!use.stall);
        }
  });
  it("names nothing that the child's own question asks about", () => {
    for (const { q, name, lessons } of made)
      for (const l of lessons)
        if (l.kind === "budget")
          for (const s of stepsOf(l).flatMap(scenes)) {
            const named =
              s.kind === "sheet" ? [...s.income, ...s.out] : s.kind === "bar" ? s.blocks : [];
            for (const o of q.options)
              for (const e of named) expect(plain(o), name).not.toBe(plain(e.name));
          }
  });
});

describe("levers", () => {
  const levers = () => of("lever");
  const kinds = () => of("leverClass");
  /** The turning effect on each side, worked out apart from the lesson. */
  const enough = (load: number, a: number, effort: number, b: number) => effort * b >= load * a;
  const lever = (x?: Scene) => {
    if (x?.kind !== "lever") throw new Error("lever");
    return x;
  };
  const numberIn = (t: string) => Number(/\d+/.exec(t)![0]);

  it("the plank stays down, hangs level or goes up as the two turning effects say", () => {
    const seen = { down: 0, level: 0, pushed: 0 };
    for (const { l } of levers())
      for (const x of stepsOf(l).flatMap(scenes)) {
        if (x.kind !== "lever" || x.pivot === undefined) continue;
        const e = endsOf(x);
        const [ofLoad, ofEffort] = [x.load * x.pivot, x.effort * (8 - x.pivot)];
        const line = sceneLines(x, "en").join(" ");
        if (x.moved) {
          // Somebody pushes: the end of the effort is down, the load is up.
          expect(e.load).toBeLessThan(e.effort);
          seen.pushed++;
        } else if (x.tried && ofLoad === ofEffort) {
          expect(e.load).toBeCloseTo(e.effort, 9);
          expect(line).toMatch(/level/);
          expect(line).not.toMatch(/in the air|on the ground/);
          seen.level++;
        } else {
          // No lesson lets go of an effort that is more than enough.
          if (x.tried) expect(ofEffort).toBeLessThan(ofLoad);
          expect(e.load).toBeGreaterThan(e.effort);
          expect(line).toMatch(/on the ground/);
          seen.down++;
        }
        // The plank is straight and lies on the pivot.
        const at = e.load + ((e.effort - e.load) * x.pivot) / 8;
        expect(at).toBeCloseTo(GROUND_AT_PIVOT, 5);
      }
    expect(Math.min(...Object.values(seen))).toBeGreaterThan(0);
  });
  it.each([
    // load, its marks from the pivot, effort: too little, balance, more than enough.
    [6, 2, 1, "down"],
    [6, 2, 2, "level"],
    [6, 2, 3, "up"],
    [12, 2, 3, "down"],
    [12, 2, 4, "level"],
    [12, 2, 5, "up"],
    [2, 6, 5, "down"],
    [2, 6, 6, "level"],
    [2, 6, 7, "up"],
  ] as const)("load %i at %i marks with effort %i: %s", (load, pivot, effort, what) => {
    const x: LeverScene = {
      kind: "lever",
      names: EN.lever.names,
      load,
      effort,
      pivot,
      tried: true,
    };
    const { load: a, effort: b } = endsOf(x);
    expect(Math.abs(a - b) < 1e-9 ? "level" : a < b ? "up" : "down").toBe(what);
    // Before the bricks are let go, nothing has moved.
    const before = endsOf({ ...x, tried: undefined });
    expect(before.load).toBeGreaterThan(before.effort);
  });
  it("in words, the second way says where the pivot is, never which end moves further", () => {
    for (const { lang, l } of levers())
      for (const s of l.another!.filter((x) => x.do)) {
        const lines = sceneLines(lever(s.scene), lang).join(" ");
        const at = lever(s.scene).pivot!;
        expect(lines).toContain(String(at));
        expect(lines).toContain(String(8 - at));
        expect(lines).not.toMatch(/3 times|3 keer|arrow|pyl|short|long|kort|\blank|went up|gestyg/);
        // The replies work without the picture too.
        for (const o of (s.do as { options: { reply: string }[] }).options)
          expect(o.reply).not.toMatch(/arrow|pyl/);
      }
  });
  it("the first try and its two replies say what the picture then shows", () => {
    for (const { lang, l } of levers()) {
      const s = l.steps[0];
      const x = lever(s.after);
      const lifted = endsOf(x).load < endsOf(x).effort;
      if (s.do?.kind !== "guess") throw new Error("guess");
      const says = lang === "en" ? /: it (lifts|stays down)/ : /: dit (gaan op|bly onder)/;
      for (const [i, o] of s.do.options.entries()) {
        expect(says.exec(o.reply)![1]).toMatch(lifted ? /lifts|gaan op/ : /stays down|bly onder/);
        expect(/^(You guessed it|Jy het reg geraai)/.test(o.reply)).toBe((i === 0) === lifted);
      }
      // "The short side" of the effort is the short one.
      expect(8 - x.pivot!).toBeLessThan(x.pivot!);
    }
  });
  it("only one place of the pivot is good enough for the same effort", () => {
    for (const { l } of levers()) {
      const s = l.steps[1];
      const x = lever(s.scene);
      if (s.do?.kind !== "spots") throw new Error("spots");
      const right = s.do.right;
      for (const p of s.do.spots) {
        const a = Number(p.id);
        expect(enough(x.load, a, x.effort, 8 - a), p.id).toBe(p.id === right);
        expect((p.label.match(/\d+/g) ?? []).map(Number)).toEqual([a, 8 - a]);
        if (p.id !== right) expect(/equally long|ewe lank/.test(p.reply)).toBe(a === 4);
        if (a > 4) expect(p.reply).toMatch(/short side|kort kant/);
      }
      expect(lever(s.after).pivot).toBe(Number(right));
    }
  });
  it("load ÷ effort, and the effort for the pivot on the other side, have one right answer", () => {
    for (const { l } of levers()) {
      const [, , divide, turn] = l.steps;
      if (divide.do?.kind !== "pick" || turn.do?.kind !== "pick") throw new Error("pick");
      const x = lever(divide.scene);
      const right = divide.do.right;
      divide.do.options.forEach((o, i) =>
        expect(Number(o.text) === x.load / x.effort, o.text).toBe(i === right),
      );
      expect(divide.say).toContain(`${x.load} ÷ ${x.effort} = ${x.load / x.effort}`);
      const y = lever(turn.scene);
      const good = turn.do.right;
      turn.do.options.forEach((o, i) => {
        const n = numberIn(o.text);
        expect(enough(y.load, y.pivot!, n, 8 - y.pivot!), o.text).toBe(i === good);
        // "Enough only if both sides are equally long" is said of the same weight only.
        if (i !== good) expect(/equally long|ewe lank/.test(o.reply)).toBe(n === y.load);
      });
      expect(numberIn(turn.do.options[good].text)).toBeGreaterThan(y.load);
      // The picture does not show the effort that is asked for.
      expect(y.effort).toBe(0);
    }
  });
  it("one of the three levers to compare needs the smallest effort, and not always the same one", () => {
    const at = new Set<string>();
    for (const { l } of levers()) {
      const s = l.steps[4];
      if (s.scene?.kind !== "levers" || s.do?.kind !== "spots") throw new Error("levers");
      const { items, load } = s.scene;
      const need = items.map((x) => (load * x.pivot) / (8 - x.pivot));
      const best = need.filter((n) => n === Math.min(...need));
      expect(best).toHaveLength(1);
      expect(s.do.right).toBe(String(need.indexOf(best[0])));
      expect(items.some((x) => x.mirrored)).toBe(true);
      at.add(s.do.right);
      s.do.spots.forEach((p, i) => {
        if (p.id !== (s.do as { right: string }).right)
          expect(/equally long|ewe lank/.test(p.reply)).toBe(items[i].pivot === 4);
      });
    }
    expect(at.size).toBeGreaterThan(1);
  });
  it("both ends move as far in the picture as the numbers say", () => {
    for (const { l } of levers())
      for (const s of l.another!.filter((x) => x.do)) {
        const x = lever(s.after);
        const [now, before] = [endsOf(x), endsOf({ ...x, tried: undefined })];
        const [down, rise] = [now.effort - before.effort, before.load - now.load];
        const [cm, up] = [numberIn(x.moved!.effort), numberIn(x.moved!.load)];
        expect(rise / down).toBeCloseTo(up / cm, 5);
        expect(lever(s.scene).moved!.load).toBe("?");
        if (s.do?.kind !== "pick") throw new Error("pick");
        const right = s.do.right;
        s.do.options.forEach((o, i) => {
          const n = numberIn(o.text);
          const ok = /^(More|Meer)/.test(o.text)
            ? up > n
            : /^(Less|Minder)/.test(o.text)
              ? up < n
              : up === n;
          expect(ok, o.text).toBe(i === right);
        });
      }
  });
  it("the part in the middle of a drawn tool decides its class", () => {
    const CLASS = { pivot: /^(First|Eerste)/, load: /^(Second|Tweede)/, effort: /^(Third|Derde)/ };
    const PART = { pivot: /pivot|spil/, load: /load|las/, effort: /effort|krag/ };
    let seen = 0;
    for (const { l } of kinds())
      for (const s of l.steps) {
        if (s.scene?.kind !== "tool") continue;
        const places = Object.entries(PLACES[s.scene.tool]).sort((a, b) => a[1].x - b[1].x);
        const middle = places[1][0] as keyof typeof CLASS;
        expect(s.scene.named).toEqual([]);
        if (s.do?.kind === "trace") {
          expect(s.do.frames.map((f) => f.tap)).toEqual(["pivot", "load", "effort"]);
          expect(middle).toBe("pivot");
          continue;
        }
        if (s.do?.kind !== "pick") throw new Error("pick");
        const right = s.do.right;
        const list = s.do.options.some((o) => /class|klas/i.test(o.text)) ? CLASS : PART;
        s.do.options.forEach((o, i) => expect(list[middle].test(o.text)).toBe(i === right));
        seen++;
      }
    expect(seen).toBeGreaterThan(5);
  });
  it("numbers two classes only, next to a question with the names of the classes as options", () => {
    const own = made.filter(({ q }) => q.id === "TECH-G7-T1-02-02-Q5");
    expect(own).toHaveLength(2);
    for (const { lessons } of own) {
      expect(lessons).toHaveLength(1);
      const text = JSON.stringify(lessons);
      expect(text).toMatch(/class 2|klas 2/);
      expect(text).not.toMatch(
        /(first|second|third)-class|(eerste|tweede|derde)klas|(class|klas) 3/i,
      );
    }
  });
  it("on the stick you build, one effort is the smallest that lifts", () => {
    for (const { l } of kinds()) {
      const [build, ...force] = l.another!.filter((s) => s.do);
      if (build.after?.kind !== "build" || build.do?.kind !== "spots") throw new Error("build");
      expect(build.do.right).toBe("1");
      expect(build.after.places[1]).toBe("effort");
      for (const s of force) {
        if (s.scene?.kind !== "build" || s.do?.kind !== "pick") throw new Error("force");
        const { places, load } = s.scene;
        expect(places[0]).toBe("pivot");
        const lifting = s.do.options
          .map((o) => numberIn(o.text))
          .filter((n) => enough(load!, places.indexOf("load"), n, places.indexOf("effort")));
        const { right, options } = s.do;
        options.forEach((o, i) => {
          const n = numberIn(o.text);
          expect(n === Math.min(...lifting), o.text).toBe(i === right);
          if (i !== right)
            expect(/^(Not enough|Nie genoeg)/.test(o.reply)).toBe(!lifting.includes(n));
        });
        expect(s.scene.effort).toBeUndefined();
      }
    }
  });
  it("never lets the child do a tool, or answer with a class, from the own question", () => {
    for (const { q, name, lessons } of made)
      for (const l of lessons) {
        if (l.kind !== "leverClass") continue;
        const alone = l.steps.find((s) => s.alone)!;
        if (alone.do?.kind !== "pick") throw new Error("pick");
        const text = alone.do.options[alone.do.right].text;
        for (const r of q.right) expect(plain(r), name).not.toBe(plain(text));
        expect(plain([q.prompt, ...q.options].join(" "))).not.toMatch(
          / (crowbar|garlic|tongs|broom|suitcase|koevoet|knoffel\S*|braaitang|besem|tas) /,
        );
      }
  });
});

describe("food chains", () => {
  /** Read by hand: who eats whom in the example, eater first. */
  const TRUE = [
    "aphid eats rose",
    "spider eats aphid",
    "caneRat eats reed",
    "python eats caneRat",
    "snail eats lettuce",
    "duck eats snail",
    "caracal eats duck",
  ];
  const chains = () => of("food");
  const food = (x?: Scene) => {
    if (x?.kind !== "food") throw new Error("food");
    return x;
  };
  const isChain = (xs: string[]) =>
    xs.length > 1 && xs.slice(1).every((x, i) => TRUE.includes(`${x} eats ${xs[i]}`));

  it("every arrow in every picture goes from the food to the one that eats it", () => {
    let seen = 0;
    for (const { l } of chains())
      for (const x of stepsOf(l).flatMap(scenes)) {
        if (x.kind !== "food" || x.chain.length < 2) continue;
        expect(isChain(x.chain), x.chain.join()).toBe(true);
        // It starts with one that eats nothing.
        expect(TRUE.some((t) => t.startsWith(`${x.chain[0]} eats`))).toBe(false);
        if (x.gone) expect(x.chain).toContain(x.gone);
        seen++;
      }
    expect(seen).toBeGreaterThan(20);
  });
  it("is built in the only right order, from loose cards that are not in that order", () => {
    for (const { l } of chains())
      for (const s of [l.steps[0], l.steps[4]]) {
        if (s.do?.kind !== "trace") throw new Error("trace");
        const taps = s.do.frames.map((f) => f.tap);
        expect(isChain(taps)).toBe(true);
        const loose = food(s.scene).loose;
        expect([...loose].sort()).toEqual([...taps].sort());
        expect(loose).not.toEqual(taps);
        expect(loose[0]).not.toBe(taps[0]);
        s.do.frames.forEach((f, i) => expect(food(f.scene).chain).toEqual(taps.slice(0, i + 1)));
        // Up to four in a chain, as the plan for Grade 5 says.
        expect(taps.length).toBeLessThanOrEqual(4);
      }
  });
  it("the eater gets the energy, and an arrow is read as eating", () => {
    for (const { l } of chains()) {
      const [, gets, read, source] = l.steps;
      const names = food(gets.scene).names;
      const chain = food(gets.scene).chain.map((x) => names[x]);
      expect(food(gets.scene).arrows).toBeUndefined();
      if (gets.do?.kind !== "pick" || read.do?.kind !== "pick") throw new Error("pick");
      const [g, r] = [gets.do, read.do];
      g.options.forEach((o, i) =>
        expect(plain(o.text).endsWith(plain(chain[2]))).toBe(i === g.right),
      );
      expect(read.ask).toContain(`${chain[0]} → ${chain[1]}`);
      r.options.forEach((o, i) => {
        const says = plain(o.text);
        const order = says.indexOf(plain(chain[1])) < says.lastIndexOf(plain(chain[0]));
        expect(/ (eats|eet) /.test(says) && order, o.text).toBe(i === r.right);
      });
      if (source.do?.kind !== "spots") throw new Error("spots");
      expect(source.do.right).toBe(food(source.scene).chain[0]);
    }
  });
  it("one written chain fits the two sentences, and only what loses its food goes hungry", () => {
    for (const { l } of chains()) {
      const [tell, lose, start] = l.another!;
      if (tell.do?.kind !== "pick" || lose.do?.kind !== "pick" || start.do?.kind !== "pick")
        throw new Error("pick");
      const [t, a, b] = [tell.do, lose.do, start.do];
      const { names, chain } = food(tell.after);
      const id = (name: string) => Object.keys(names).find((k) => names[k as Living] === name)!;
      t.options.forEach((o, i) =>
        expect(isChain(o.text.split(" → ").map(id)), o.text).toBe(i === t.right),
      );
      // Who has no food left when one is gone, step by step.
      const hungry = (gone: string) => {
        const out = [gone];
        for (const x of chain)
          if (TRUE.some((s) => out.some((g) => s === `${x} eats ${g}`))) out.push(x);
        return out.slice(1).map((x) => names[x as Living]);
      };
      expect(hungry(food(lose.scene).gone!)).toEqual([names[chain[2]]]);
      a.options.forEach((o, i) =>
        expect(plain(o.text).endsWith(plain(names[chain[2]]))).toBe(i === a.right),
      );
      expect(hungry(food(start.scene).gone!)).toEqual([names[chain[1]], names[chain[2]]]);
      b.options.forEach((o, i) => expect(/^(Both|Altwee)/.test(o.text)).toBe(i === b.right));
    }
  });
  it("uses no living thing that the child's own question names", () => {
    for (const { q, name, lessons } of made)
      for (const l of lessons)
        if (l.kind === "food")
          for (const s of stepsOf(l).flatMap(scenes))
            for (const x of [...food(s).chain, ...food(s).loose])
              if (x)
                expect(plain([q.prompt, ...q.options].join(" ")), name).not.toContain(
                  plain(food(s).names[x]),
                );
  });
  it("does not say 'a plant' as the start: some questions ask exactly that", () => {
    for (const { l } of chains())
      for (const t of stepsOf(l).flatMap(said)) expect(t).not.toMatch(/\bplant(s|e)?\b/i);
  });
});

it("the two languages have the same words to fill in, and Afrikaans has no English in it", () => {
  const shape = (x: unknown): unknown =>
    x && typeof x === "object"
      ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, shape(v)]))
      : typeof x;
  expect(shape(AF)).toEqual(shape(EN));
  for (const { lang, l } of every)
    if (lang === "af")
      for (const t of stepsOf(l).flatMap(said))
        expect(t).not.toMatch(/\b(the|and|you|your|bulb|cell|wire|map|north|south|east|does)\b/i);
});
