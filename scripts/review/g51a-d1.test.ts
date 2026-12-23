// G5.1A (founder, 21 December 2026): child interaction and engagement in the D1 lessons. The
// child counts, groups and builds numbers alongside the teacher instead of watching pictures and
// pressing Next. Checks the lesson shape, the new doing screens and their rules, the approved
// decisions (ones-digit questions, shuffled answer order, simpler help wording, no tick in the
// later questions, neutral teacher size, number-line label size, no review bar on child
// screens) and the door kept for Astra's approved motion assets.
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, "../..");
const read = (f: string) => readFileSync(path.join(ROOT, f), "utf8");
const script = require("../../docs/specs/master-teaching-library/mif3/child-script.cjs");
const { lessons } = require("../../docs/specs/master-teaching-library/mif3/d1-place-value.cjs");
const { build } = require("../../review/teaching/d1-build.cjs");
const P = require("../../review/teaching/g5-pictures.cjs");
const PE = require("../../review/teaching/presentation-events.cjs");
const G = require("../../review/teaching/g2-scene.json");

type Loose = ReturnType<typeof JSON.parse>;
const all = lessons() as Loose[];
const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x));
const problems = (l: Loose) => (script.validateLesson(l) as string[]).join(" | ");
const DOING = script.DOING as string[];

describe("G5.1A: the child is doing, not watching", () => {
  it("most lesson screens ask the child to act; watch-only screens are rare", () => {
    for (const l of all) {
      const teach = l.scenes.filter((s: Loose) => s.do.kind !== "finish");
      const watch = teach.filter((s: Loose) => s.do.kind === "next");
      const acts = teach.filter((s: Loose) => DOING.includes(s.do.kind) || s.do.kind === "ask");
      expect(watch.length, l.lessonId).toBeLessThanOrEqual(2);
      expect(acts.length / teach.length, l.lessonId).toBeGreaterThanOrEqual(0.7);
    }
    // The place-value lessons have no watch-only screen at all.
    for (const l of all.slice(0, 2))
      expect(
        l.scenes.filter((s: Loose) => s.do.kind === "next"),
        l.lessonId,
      ).toEqual([]);
  });

  it("fewer screens than G5.1 (16 and 15), each with one idea and one action", () => {
    expect(all.map((l) => l.scenes.length)).toEqual([10, 10, 8]);
    for (const l of all)
      for (const s of l.scenes) {
        // One action per screen: the kind decides it, and only "build" has keys.
        expect(["next", "finish", "ask", ...DOING]).toContain(s.do.kind);
        expect(script.words(s.say.en).length, s.id).toBeLessThanOrEqual(script.MAX_WORDS);
      }
  });

  it("no screen repeats the one before it (same picture, nothing new to do)", () => {
    for (const l of all)
      l.scenes.slice(1).forEach((s: Loose, n: number) => {
        const before = l.scenes[n];
        const same =
          JSON.stringify(before.show) === JSON.stringify(s.show) &&
          before.do.kind === "next" &&
          s.do.kind === "next";
        expect(same, `${l.lessonId} ${s.id}`).toBe(false);
      });
  });

  it("show, together and try are different kinds of work", () => {
    for (const l of all.slice(0, 2)) {
      const kinds = (ph: string) =>
        new Set(l.scenes.filter((s: Loose) => s.phase === ph).map((s: Loose) => s.do.kind));
      // I show you: the child taps and Wraggies counts or explains.
      expect(
        [...kinds("show")].every((k: Loose) => ["tapCount", "makeTens", "tapDigits"].includes(k)),
      ).toBe(true);
      // You try: the child builds the number or chooses, with no counting done for them.
      expect(kinds("try").has("build")).toBe(true);
    }
    // Each part carries its own sign on the board, and the later questions their own.
    for (const ph of ["show", "together", "try"]) expect(P.phaseSign("lesson", ph)).toBeTruthy();
    expect(P.phaseSign("later", "try")).toBe(P.PHASE_SIGNS.alone);
    expect(new Set(Object.values(P.PHASE_SIGNS).map((x: Loose) => x.icon)).size).toBe(4);
  });
});

describe("G5.1A doing screens: rules checked by child-script.cjs", () => {
  const A = all[0];
  const find = (l: Loose, id: string) => l.scenes.find((s: Loose) => s.id === id);

  it("tap to count: something to count, the right number when done, the same number after", () => {
    expect(script.countTotal({ kind: "blocks", tens: 4, loose: 6, count: "on" })).toBe(6);
    expect(script.countTotal({ kind: "line", end: 30, big: 2, small: 8, count: "all" })).toBe(10);
    const wrong = clone(A);
    find(wrong, "forty").do.done.en = "4 tens make 50.";
    expect(problems(wrong)).toMatch(/done must name 40/);
    const after = clone(A);
    find(after, "forty").do.after.tens = 3;
    expect(problems(after)).toMatch(/must still show 40/);
    const nothing = clone(A);
    find(nothing, "forty").show.count = undefined;
    expect(problems(nothing)).toMatch(/needs something to count/);
  });

  it("tap the digits: each line names its digit and value", () => {
    const bad = clone(A);
    find(bad, "digits-46").do.tens.en = "The 4 stands for 4 tens.";
    expect(problems(bad)).toMatch(/tens line must name 4 and 40/);
    const one = clone(A);
    find(one, "digits-46").show.digits = "4";
    expect(problems(one)).toMatch(/two-digit number/);
  });

  it("build: starts empty, the number to build is on the board, within range", () => {
    const full = clone(A);
    find(full, "try-35").show.tens = 1;
    expect(problems(full)).toMatch(/starts from an empty picture/);
    const far = clone(all[1]);
    find(far, "try-24").do.target = 40;
    find(far, "try-24").show.digits = "40";
    expect(problems(far)).toMatch(/past the end of the line/);
  });

  it("every building step stays in range, and help always reaches the number", () => {
    const starts = [
      { kind: "blocks", tens: 0, loose: 0 },
      { kind: "line", end: 30, big: 0, small: 0 },
    ];
    for (const start of starts) {
      const max = start.kind === "line" ? 30 : 50;
      for (let target = 1; target <= max; target++) {
        // From an over-built picture too: Wraggies takes away before adding.
        for (const from of [start, { ...start, ...P.buildStep(start, "ten") }]) {
          let m: Loose = from;
          for (let n = 0; n < 20; n++) {
            const step = P.buildHelpStep(m, target);
            if (!step) break;
            m = P.buildStep(m, step);
            expect(m, `${target} ${step}`).toBeTruthy();
          }
          const p = P.parts(m);
          expect(p.tens * 10 + p.ones, `${start.kind} ${target}`).toBe(target);
          expect(p.ones).toBeLessThanOrEqual(9);
        }
      }
    }
    expect(P.buildStep({ kind: "blocks", tens: 5, loose: 0 }, "one")).toBeNull();
    expect(P.buildStep({ kind: "blocks", tens: 0, loose: 9 }, "one")).toBeNull();
    expect(P.buildStep({ kind: "blocks", tens: 0, loose: 0 }, "lessOne")).toBeNull();
    expect(P.buildStep({ kind: "line", end: 30, big: 3, small: 0 }, "ten")).toBeNull();
  });

  it("a jump counted on the line from 0 travels; the ones after it wait", () => {
    const m = { kind: "line", end: 30, big: 2, small: 8 };
    expect(P.lineProgress(m, { mode: "all", total: 10 }, 3, 0.5)).toEqual([
      1, 1, 0.5, 0, 0, 0, 0, 0, 0, 0,
    ]);
  });

  it("the review data carries what each doing screen needs", () => {
    const [Ad] = build().lessons;
    const by = (id: string) => Ad.en.scenes.find((s: Loose) => s.id === id);
    expect(by("forty")).toMatchObject({ kind: "tapCount", total: 4, done: "4 tens make 40." });
    expect(by("digits-46")).toMatchObject({
      kind: "tapDigits",
      tens: "The 4 stands for 4 tens: 40.",
    });
    expect(by("try-35")).toMatchObject({ kind: "build", target: 35 });
    expect(Ad.af.scenes.find((s: Loose) => s.id === "try-35").over).toBe("Te veel. Haal een weg.");
  });
});

describe("G5.1A player: the child sets the pace, and help is only offered", () => {
  const player = read("review/teaching/D1Child.js");
  it("counts, digits and building move only when the child (or the help hand) taps", () => {
    expect(player).not.toMatch(/setTimeout\(\(\) => (tapCount|tapDigit|buildDo)/);
    // A tap-to-count picture never counts by itself.
    expect(player).toMatch(/if \(manual\) return undefined;/);
    // What the help hand does is logged as shown by Wraggies.
    for (const what of ["count ${k}", "digit ${place}", "shownByWraggies: step"])
      expect(player).toContain(what);
    expect(player).toMatch(/"tapCount", "tapDigits", "build"/);
  });

  it("a number built with Wraggies' help is recorded as helped, and not celebrated as the child's", () => {
    // Review finding (G5.1A): the record of a finished build says whether Wraggies made any step,
    // and the celebrating "right" frame needs the child to have put the last piece in.
    expect(player).toMatch(/const helped = st\.helped \|\| byWraggies;/);
    expect(player).toContain("note({ id: scene.id, built: true, helped });");
    expect(player).toContain('...(done && !byWraggies ? { mode: "right" } : {}),');
    expect(player).toMatch(/helped: false,/);
    // Help alone reaches every target, so a fully helped build is possible and must be marked.
    for (const target of [24, 35]) {
      let m = { kind: "blocks", tens: 0, loose: 0 };
      for (let i = 0; i < 20 && m.tens * 10 + m.loose !== target; i++)
        m = P.buildStep(m, P.buildHelpStep(m, target));
      expect(m.tens * 10 + m.loose).toBe(target);
    }
  });
  it("touch targets: digits, building keys and the picture are at least 48 px", () => {
    const pics = read("review/teaching/G4Pictures.js");
    expect(pics).toMatch(/minWidth: 48, minHeight: 48/);
    expect(player).toMatch(/buildKey: \{ minWidth: 64, height: 60/);
  });
});

describe("G5.1A approved decisions", () => {
  it("later meaning questions ask about the ones digit too, so the rods are not always right", () => {
    for (const l of all.slice(0, 2)) {
      const meaning = l.tasks.filter((t: Loose) => t.form === "meaning");
      const rightIsRods = meaning.map(
        (t: Loose) => t.options[script.answerOf(t.ask, t.show, t.options)].tens > 0,
      );
      expect(rightIsRods, l.lessonId).toContain(true);
      expect(rightIsRods, l.lessonId).toContain(false);
    }
    const keys = all.flatMap((l) => l.tasks.map((t: Loose) => t.id));
    expect(keys).toEqual(expect.arrayContaining(["pv2.later.24.ones", "pv2.later.43.ones"]));
  });

  it("answer cards are shuffled, the same all through one attempt, and marked by the authored option", () => {
    for (const n of [2, 3]) {
      const seen = new Set<string>();
      for (let k = 0; k < 60; k++) {
        const o = P.shuffleOrder(n, `attempt-${k}:q`);
        expect([...o].sort()).toEqual([...Array(n).keys()]);
        expect(P.shuffleOrder(n, `attempt-${k}:q`)).toEqual(o);
        seen.add(o.join());
      }
      // Every order turns up.
      expect(seen.size).toBe(n === 2 ? 2 : 6);
    }
    const player = read("review/teaching/D1Child.js");
    expect(player).toMatch(
      /P\.shuffleOrder\(scene\.options\.length, `\$\{attempt\}:\$\{scene\.id\}`\)/,
    );
    expect(player).toMatch(/const k = P\.optionAt\(order, place\);/);
    // Run the mapping: for every later question and many attempts, only the place showing the
    // authored right option chooses it, so marking is exactly as before shuffling.
    for (const l of build().lessons)
      for (const t of l.en.tasks.filter((x: Loose) => x.options))
        for (let a = 0; a < 40; a++) {
          const order = P.shuffleOrder(t.options.length, `attempt-${a}:${t.id}`);
          const right = t.answer;
          const places = [...order.keys()].filter((p) => P.optionAt(order, p) === right);
          expect(places).toHaveLength(1);
          expect(order[places[0]]).toBe(right);
        }
    expect(P.optionAt(null, 1)).toBe(1);
    expect(player).toMatch(/shown: order,/);
    // The attempt is fixed once per sitting.
    expect(player).toMatch(/const \[attempt\] = useState\(/);
  });

  it("no tick or other sign of 'right' in the later questions", () => {
    const player = read("review/teaching/D1Child.js");
    expect(player).not.toMatch(/checkmark/);
    const pose = P.teacherPose("later", "thanks", "celebrating", { right: "celebrating" });
    expect(pose).toBeNull();
  });

  it("the neutral teacher is drawn at the poses' head size", () => {
    const scene = read("review/teaching/G2Scene.js");
    const m = scene.match(/export const NEUTRAL = \{ left: ([\d.]+), w: ([\d.]+), h: ([\d.]+) \}/);
    expect(m).toBeTruthy();
    expect(Number(m![2])).toBeGreaterThanOrEqual(0.9);
    expect(Number(m![1]) * 2 + Number(m![2])).toBeCloseTo(1, 5);
  });

  it("number-line answer cards use labels of at least 16 px wherever the board allows", () => {
    const opts = [
      { kind: "line", end: 50, big: 3, small: 0 },
      { kind: "line", end: 50, big: 0, small: 3 },
    ];
    for (const [name, v] of Object.entries<Loose>(G.views)) {
      const I = { w: v.slate.w - v.frame.l - v.frame.r, h: v.slate.h - v.frame.t - v.frame.b };
      const B = P.boardLayout(I, {
        kind: "ask",
        options: opts,
        model: { kind: "digits", digits: "30" },
      });
      const a = P.answerSize(opts, B.room);
      expect(a.fontPx, name).toBeGreaterThanOrEqual(16);
      // Still to scale: G4.2 reports any label that does not fit, and there are none.
      for (const o of opts)
        expect(
          P.lineScene(o, { x: 0, y: 0, w: a.w, h: a.h }, { fontPx: a.fontPx }).problems,
        ).toEqual([]);
    }
  });

  it("the review bar is hidden while a D1 child screen is showing", () => {
    const index = read("review/teaching/index.js");
    expect(index).toMatch(/\{!\(d1 && childScreen\) && \(/);
    const review = read("review/teaching/D1Review.js");
    expect(review).toMatch(/onChildScreen\?\.\(child\)/);
  });
});

describe("G5.1A door for Astra's motion assets", () => {
  const asset = (more: Loose = {}) => ({
    teacher: "lion",
    event: "pointing",
    source: 7,
    approved: true,
    ...more,
  });
  it("only approved, bundled assets for this teacher and event play", () => {
    expect(PE.REGISTRY).toEqual([]);
    const r = (a: Loose, more: Loose = {}) =>
      PE.resolve({ pose: "pointing", mode: "lesson", teacher: "lion", registry: [a], ...more })
        .asset;
    expect(r(asset())).toBeTruthy();
    expect(r(asset({ approved: false }))).toBeNull();
    expect(r(asset({ teacher: "owl" }))).toBeNull();
    expect(r(asset({ event: "celebrating" }))).toBeNull();
    expect(r(asset({ source: "https://example.org/lion.webp" }))).toBeNull();
    expect(r(asset(), { reducedMotion: true })).toBeNull();
    expect(PE.resolve({ pose: null, mode: "lesson", teacher: "lion" }).event).toBe("neutral");
  });

  it("on your own: always neutral, whatever is asked, and only an assessment-safe asset", () => {
    for (const pose of [...PE.EVENTS, null, "waving"]) {
      const r = PE.resolve({
        pose,
        mode: "later",
        teacher: "lion",
        registry: [asset({ event: pose })],
      });
      expect(r.event).toBe("neutral");
      expect(r.asset).toBeNull();
    }
    const safe = asset({ event: "neutral", assessmentSafe: true });
    expect(
      PE.resolve({ pose: "celebrating", mode: "later", teacher: "lion", registry: [safe] }).asset,
    ).toBe(safe);
    expect(
      PE.resolve({
        pose: null,
        mode: "later",
        teacher: "lion",
        registry: [asset({ event: "neutral" })],
      }).asset,
    ).toBeNull();
  });

  it("the player asks only through this door, and the scene makes no animation of its own", () => {
    const player = read("review/teaching/D1Child.js");
    expect(player).toMatch(/PE\.resolve\(\{ pose, mode, teacher, reducedMotion: !motion \}\)/);
    const scene = read("review/teaching/G2Scene.js");
    expect(scene).not.toMatch(/Animated|setTimeout|requestAnimationFrame/);
    expect(read("review/teaching/prepare.sh")).toMatch(/presentation-events\.cjs/);
  });
});
