import { createRequire } from "node:module";
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/**
 * MIF3.4 demonstration D3 (Grade 7 whole-number operations, draft). The script is checked by
 * operation-script.cjs, built on the D1 child-centred rules; every right answer and every number
 * a picture shows is computed there, never typed by an author. These tests recompute the answers
 * a second, independent way, and check the catalogue's teaching and independent-check rules.
 */
const require = createRequire(import.meta.url);
const script = require("../../docs/specs/master-teaching-library/mif3/operation-script.cjs");
const poses = require("../../docs/specs/master-teaching-library/mif3/teacher-poses.cjs");
const { lessons } = require("../../docs/specs/master-teaching-library/mif3/d3-operations.cjs");
const { build } = require("../../review/teaching/d3-build.cjs");
const catalogue = JSON.parse(
  readFileSync("data/curriculum/difficulties/catalogues/d3-grade7-operations.json", "utf8"),
);

type Leaf = number | string | { box: true };
type Node = { op: string; a: Leaf | Node; b: Leaf | Node; br?: boolean };
type Pic = { kind: string; [k: string]: unknown };
type Say = { en: string; af: string };
type Act = {
  kind: string;
  question?: { kind: string };
  options?: Pic[];
  offer?: Say;
  shown?: Say;
  help?: { say: Say; show: Pic; why?: Pic };
};
type Scene = { id: string; phase: string; pose: string; say: Say; show: Pic; do: Act };
type Task = {
  id: string;
  form: string;
  say: Say;
  type?: boolean;
  ask: { kind: string; of?: Node };
  show: Pic;
  options?: Pic[];
};
type Lesson = {
  lessonId: string;
  strategy: string;
  difficulty: string;
  representation: Say;
  scenes: Scene[];
  tasks: Task[];
};

const all = lessons() as Lesson[];
const byId = (id: string) => all.find((l) => l.lessonId === id)!;
const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
const problems = (l: Lesson) => (script.validateLesson(l) as string[]).join("\n");
const lines = (l: Lesson) => JSON.stringify([l.scenes, l.tasks]);
const DIFFICULTIES = ["WN-004", "WN-001", "WN-003"];

// An independent evaluator (plain numbers, rounded to hundredths), not the script's.
const isNode = (x: unknown): x is Node => Boolean(x && typeof x === "object" && "op" in x);
function ev(n: Leaf | Node, box?: number): number {
  if (isNode(n)) {
    const a = ev(n.a, box);
    const b = ev(n.b, box);
    return n.op === "+" ? a + b : n.op === "−" ? a - b : n.op === "×" ? a * b : a / b;
  }
  if (typeof n === "number") return n;
  if (typeof n === "string") return Number(n.replace(",", "."));
  return box!;
}
const h = (x: number) => Math.round(x * 100);
function valueOfPic(m: Pic): number {
  if (m.kind === "onum" && m.mixed) {
    const [w, n, d] = m.mixed as number[];
    return h(w + n / d);
  }
  if (m.kind === "onum") return h(ev(m.v as Leaf));
  if (m.kind === "expr") return h(ev(m.e as Node));
  if (m.kind === "area") return h((m.a as number) * (m.b as number[]).reduce((s, x) => s + x, 0));
  throw new Error(`no value for ${m.kind}`);
}
function expected(t: Task): number {
  const show = t.show as Pic & { e?: Node; eq?: number };
  if (t.ask.kind === "missing") {
    const fits = Array.from({ length: 1000 }, (_, k) => k).filter(
      (k) => Math.abs(ev(show.e!, k) - show.eq!) < 1e-9,
    );
    expect(fits, t.id).toHaveLength(1);
    return fits[0] * 100;
  }
  return h(ev(t.ask.of ?? show.e!));
}

describe("D3 operations script", () => {
  it("has nine lessons (first way, different way, general) for three difficulties, each passing every rule", () => {
    expect(all.map((l) => l.lessonId)).toEqual(
      DIFFICULTIES.flatMap((d) => ["A", "B", "G"].map((k) => `LESSON-${d}-${k}`)),
    );
    for (const l of all) expect(script.validateLesson(l), l.lessonId).toEqual([]);
  });

  it("goes show, then together, then try, in every lesson", () => {
    for (const l of all)
      expect(l.scenes.map((s) => s.phase).join(" "), l.lessonId).toMatch(
        /^(show )+(together )+try( try)*$/,
      );
  });

  it("follows the teacher-pose rules, with no pose on your own", () => {
    for (const l of all) {
      expect(poses.checkPoses(l), l.lessonId).toEqual([]);
      for (const s of l.scenes.filter((x) => ["work", "shade"].includes(x.do.kind)))
        expect(["pointing", "encouraging"], s.id).toContain(s.pose);
      for (const t of l.tasks) expect("pose" in t, t.id).toBe(false);
    }
  });

  it("explanation B differs from A in representation and strategy, not only in wording", () => {
    // A's concrete picture (packets, rectangle, shared money) never appears in B, and the child
    // does something different with a different picture.
    const signature: Record<string, string> = {
      "WN-004": "packets",
      "WN-001": "area",
      "WN-003": "share",
    };
    const kindsIn = (l: Lesson) =>
      new Set(
        l.scenes.flatMap((s) => [
          s.show.kind,
          ...(s.do.options ?? []).map((o) => o.kind),
          ...(s.do.help ? [s.do.help.show.kind, s.do.help.why!.kind] : []),
        ]),
      );
    const doingKinds = (l: Lesson) =>
      new Set(
        l.scenes
          .filter((s) => ["work", "shade"].includes(s.do.kind))
          .map((s) => `${s.do.kind}:${s.show.kind}${s.show.rows ? ":rows" : ""}`),
      );
    for (const d of DIFFICULTIES) {
      const A = byId(`LESSON-${d}-A`);
      const B = byId(`LESSON-${d}-B`);
      expect(A.strategy).not.toBe(B.strategy);
      expect(kindsIn(A).has(signature[d]), d).toBe(true);
      expect(kindsIn(B).has(signature[d]), d).toBe(false);
      const a = doingKinds(A);
      for (const k of doingKinds(B)) expect(a.has(k), `${d} ${k}`).toBe(false);
      expect(A.representation.en).not.toBe(B.representation.en);
    }
  });

  it("uses the decimal comma, a space between thousands, and never a decimal point", () => {
    for (const l of all) expect(lines(l), l.lessonId).not.toMatch(/\d\.\d/);
    expect(script.fmt(722200)).toBe("7 222");
    expect(script.fmt(575)).toBe("5,75");
    expect(script.fmt(470)).toBe("4,7");
    expect(script.fmt(450, 2)).toBe("4,50");
    expect(script.parseOps("7 222")).toBe(722200);
    expect(script.parseOps("6,75")).toBe(675);
    expect(script.parseOps(",5")).toBe(50);
    expect(script.parseOps("4,125")).toBeNull();
    expect(script.parseOps("4.75")).toBeNull();
  });

  it("keeps instructions short for the Senior band and every line within the hard ceiling", () => {
    // Senior band (standards 1.1): formal terms with their meaning; the Grade 1-3 six-word
    // guideline is flexible. Instructions stay at ten words or fewer; the checker refuses more
    // than 14 words or two sentences anywhere (validateLesson).
    for (const l of all)
      for (const s of l.scenes.filter((x) => x.do.kind !== "finish"))
        for (const lang of ["en", "af"] as const)
          expect(
            (script.words(s.say[lang]) as string[]).length,
            `${s.id} ${lang}: ${s.say[lang]}`,
          ).toBeLessThanOrEqual(10);
  });

  it("says the same numbers in English and Afrikaans on every line", () => {
    const nums = (t: string) => (t.match(/\d+(,\d+)?/g) ?? []).sort().join(" ");
    const pairs = (node: unknown, out: Say[] = []): Say[] => {
      if (node && typeof node === "object") {
        const o = node as Record<string, unknown>;
        if (typeof o.en === "string" && typeof o.af === "string") out.push(o as Say);
        else Object.values(o).forEach((v) => pairs(v, out));
      }
      return out;
    };
    for (const l of all)
      for (const p of pairs([l.scenes, l.tasks, l.representation]))
        expect(nums(p.af), p.en).toBe(nums(p.en));
  });

  it("explains why after a second miss, with a picture that demonstrates it", () => {
    for (const l of all)
      for (const s of l.scenes.filter((x) => x.do.kind === "ask")) {
        const why = s.do.help!.why!;
        expect(Boolean(why.count || why.anim), `${l.lessonId} ${s.id}`).toBe(true);
      }
  });

  it("lets the learner work it out in every lesson, with help offered, never forced", () => {
    for (const l of all) {
      const acts = l.scenes.filter((s) => ["work", "shade"].includes(s.do.kind));
      expect(acts.length, l.lessonId).toBeGreaterThan(0);
      for (const s of acts) {
        expect(s.do.offer?.en, s.id).toMatch(/hand/);
        expect(s.do.shown?.en, s.id).toMatch(/^Watch/);
        expect(script.cues(s.show), s.id).toBe(false);
      }
    }
    const player = readFileSync("review/teaching/D1Child.js", "utf8");
    expect(player).toMatch(/OFFER_AFTER_MS/);
    expect(player).toMatch(/shownByWraggies: `part/);
  });

  it("never puts the right answer in the same place every time", () => {
    for (const l of all) {
      const guided = l.scenes
        .filter((s) => s.do.kind === "ask")
        .map((s) => script.answerOf(s.do.question, s.show, s.do.options));
      if (guided.length > 1) expect(new Set(guided).size, l.lessonId).toBeGreaterThan(1);
    }
  });
});

describe("D3 answers", () => {
  it("computes every answer on your own, and a second, independent way agrees", () => {
    let n = 0;
    for (const l of all)
      for (const t of l.tasks) {
        const a = script.taskAnswer(t);
        if (t.type) expect(a, t.id).toBe(expected(t));
        else if (t.ask.kind === "closest") {
          const exact = h(ev((t.show as Pic & { e: Node }).e));
          const near = t
            .options!.map((o) => Math.abs(Math.log(valueOfPic(o) / exact)))
            .reduce((best, x, i, xs) => (x < xs[best] ? i : best), 0);
          expect(a, t.id).toBe(near);
        } else expect(valueOfPic(t.options![a]), t.id).toBe(expected(t));
        n++;
      }
    expect(n).toBe(44);
  });

  it("computes every guided answer from the picture, and a second way agrees", () => {
    for (const l of all)
      for (const s of l.scenes.filter((x) => x.do.kind === "ask")) {
        const a = script.answerOf(s.do.question, s.show, s.do.options);
        const right = s.do.options![a];
        if (s.do.question!.kind === "first") expect(script.text(right.e)).toBe("6 × 7");
        else if (s.do.question!.kind === "row") expect(valueOfPic(right)).toBe(639000);
        else if (s.do.question!.kind === "closest") expect(valueOfPic(right) > 0).toBe(true);
        else if (s.show.kind === "expr" || s.do.question!.kind === "same")
          expect(valueOfPic(right), s.id).toBe(h(ev((s.show as Pic & { e: Node }).e)));
        else expect(valueOfPic(right), s.id).toBe(script.valueOf(s.show));
      }
  });

  it("matches answers worked out by hand", () => {
    const task = (id: string) => all.flatMap((l) => l.tasks).find((t) => t.id === id)!;
    const typed: Record<string, number> = {
      "ops.later.box32": 9,
      "ops.later.v27": 22,
      "ops.later.v55": 50,
      "ops.later.box30": 7,
      "ops.later.v36": 19,
      "ops.story.taxi": 75,
      "ops.later.v75": 11,
      "ops.later.v43": 47,
      "ops.story.hall": 94,
      "mult.later.a312": 6552,
      "mult.later.a426": 14910,
      "mult.later.a207": 9522,
      "mult.later.a163": 8476,
      "mult.story.printer": 3240,
      "mult.story.pencils": 3744,
      "mult.story.bus": 6500,
      "rem.later.w19": 4.75,
      "rem.later.t47": 4.7,
      "rem.story.rope": 6.75,
      "rem.later.w70": 8.75,
      "rem.later.w66": 8.25,
      "rem.later.w14": 1.75,
      "rem.story.ribbon": 5.25,
    };
    for (const [id, v] of Object.entries(typed)) expect(script.taskAnswer(task(id)), id).toBe(h(v));
  });

  it("reproduces the catalogue's response patterns for each difficulty", () => {
    const pattern = (id: string) =>
      catalogue.difficulties.find((d: { id: string }) => d.id === id).responsePatterns[0]
        .typicalAnswer as string;
    const p = (of: Node) => [...script.predictionsOf({ kind: "value", of }, { kind: "facts" })];
    const fmtOf = (of: Node, label: string) =>
      script.fmt(p(of).find(([, l]: [number, string]) => l === label)![0]);
    expect(fmtOf({ op: "+", a: 18, b: { op: "×", a: 6, b: 4 } }, "WN-004")).toBe(pattern("WN-004"));
    expect(pattern("WN-001")).toContain(fmtOf({ op: "×", a: 314, b: 23 }, "WN-001"));
    expect(fmtOf({ op: "÷", a: 23, b: 4 }, "WN-003")).toBe(pattern("WN-003"));
  });
});

describe("D3 independent check (later questions)", () => {
  it("has no help, no cue and no answer on the screen", () => {
    for (const l of all)
      for (const t of l.tasks) {
        expect(script.cues(t.show), t.id).toBe(false);
        for (const o of t.options ?? []) expect(script.cues(o), t.id).toBe(false);
        const a = script.taskAnswer(t);
        const shown = t.type ? script.fmt(a) : JSON.stringify(t.options![a]);
        if (t.type)
          for (const lang of ["en", "af"] as const)
            expect(` ${t.say[lang]} `, `${t.id} says the answer`).not.toMatch(
              new RegExp(`[^\\d,]${shown.replace(" ", "\\s")}[^\\d,]`),
            );
      }
  });

  it("asks only new calculations: never one from its own teaching or the catalogue's diagnostic items", () => {
    const diagnostic = new Set<string>();
    for (const d of catalogue.difficulties)
      for (const q of d.questions ?? [])
        for (const m of (q.en as string).matchAll(/\d[\d ]*(?:\s[+−×÷]\s\d+)+/g))
          diagnostic.add(m[0].replace(/\s+/g, " ").trim());
    expect(diagnostic.has("18 + 6 × 4")).toBe(true);
    expect(diagnostic.has("314 × 23")).toBe(true);
    for (const l of all)
      for (const t of l.tasks) {
        const src = script.sourceOf(t.ask, t.show);
        expect(diagnostic.has(script.text(src)), t.id).toBe(false);
      }
    // The checker refuses a later question that repeats a taught calculation.
    const again = clone(byId("LESSON-WN-004-A"));
    (again.tasks[2].show as Pic).e = { op: "+", a: 9, b: { op: "×", a: 5, b: 8 } };
    expect(problems(again)).toMatch(/was taught in this lesson/);
  });

  it("mixes forms, with at least 3 typed answers and a story the learner sets up alone", () => {
    for (const l of all) {
      expect(new Set(l.tasks.map((t) => t.form)).size, l.lessonId).toBeGreaterThanOrEqual(3);
      expect(l.tasks.filter((t) => t.type).length, l.lessonId).toBeGreaterThanOrEqual(3);
      const story = l.tasks.filter((t) => t.form === "story");
      expect(story.length, l.lessonId).toBe(1);
      // A story with its facts only: the calculation is never on the screen, and the story is not
      // one of the lesson's teaching pictures.
      for (const t of story) {
        expect(t.show.kind, t.id).toBe("facts");
        expect(t.ask.of, t.id).toBeTruthy();
        const taught = new Set(l.scenes.map((s) => s.show.kind));
        expect(taught.has("facts"), t.id).toBe(false);
      }
    }
  });

  it("labels nothing transfer unless its calculation shape is taught in no lesson of the difficulty", () => {
    // Decision 273: transfer is a genuinely new mathematical application, not a new question ID.
    // The D3 stories repeat taught shapes (n + n × n, n × n, n ÷ n), so they are "story".
    expect(all.flatMap((l) => l.tasks).filter((t) => t.form === "transfer")).toEqual([]);
    expect(script.crossLessonProblems(all)).toEqual([]);
    const taught = (d: string) =>
      new Set(
        all
          .filter((l) => l.difficulty === d)
          .flatMap((l) => l.scenes)
          .filter((s) => s.show.kind === "expr" && s.show.e)
          .map((s) => script.shapeOf(s.show.e)),
      );
    expect(taught("WN-004").has(script.shapeOf(byId("LESSON-WN-004-A").tasks.at(-1)!.ask.of))).toBe(
      true,
    );
    // Mislabelling a story as transfer is refused, in every difficulty.
    for (const d of DIFFICULTIES) {
      const copy = clone(all);
      copy.find((l) => l.difficulty === d)!.tasks.find((t) => t.form === "story")!.form =
        "transfer";
      expect((script.crossLessonProblems(copy) as string[]).join("\n"), d).toMatch(
        /labelled transfer, but its shape/,
      );
    }
  });

  it("never repeats a calculation or an answer value across the lessons of a difficulty", () => {
    expect(script.crossLessonProblems(all)).toEqual([]);
    // 22 ÷ 8 and 11 ÷ 4 are both 2,75: one would repeat the other's answer.
    const copy = clone(all);
    const w = copy
      .find((l) => l.lessonId === "LESSON-WN-003-A")!
      .tasks.find((t) => t.id === "rem.later.w70")!;
    (w.show as Pic).e = { op: "÷", a: 22, b: 8 };
    expect((script.crossLessonProblems(copy) as string[]).join("\n")).toMatch(
      /2,75 is also an answer/,
    );
    // A calculation from another lesson's teaching is refused too.
    const taught = clone(all);
    const v = taught
      .find((l) => l.lessonId === "LESSON-WN-004-G")!
      .tasks.find((t) => t.id === "ops.later.v75")!;
    (v.show as Pic).e = { op: "+", a: 18, b: { op: "×", a: 6, b: 4 } };
    expect((script.crossLessonProblems(taught) as string[]).join("\n")).toMatch(
      /is taught in a WN-004 lesson/,
    );
  });

  it('"the same as": bracket presence or position alone never identifies the answer', () => {
    const has = (n: unknown): boolean =>
      isNode(n) && ((Boolean(n.br) && ["×", "÷"].includes(n.op)) || has(n.a) || has(n.b));
    const mulDivBracketed = (o: Pic) => has(o.e);
    const items = all.flatMap((l) => [
      ...l.tasks.filter((t) => t.ask.kind === "same").map((t) => t.options!),
      ...l.scenes.filter((s) => s.do.question?.kind === "same").map((s) => s.do.options!),
    ]);
    expect(items.length).toBeGreaterThanOrEqual(4);
    for (const options of items) {
      expect(options.length).toBe(3);
      expect(options.every((o) => JSON.stringify(o.e).includes('"br":true'))).toBe(true);
      expect(options.filter((o) => mulDivBracketed(o)).length).toBeGreaterThanOrEqual(2);
    }
    const two = clone(byId("LESSON-WN-004-A"));
    const same = two.tasks.find((t) => t.ask.kind === "same")!;
    same.options = same.options!.filter(
      (o) => !JSON.stringify(o.e).startsWith('{"op":"+","a":{"op":"×"'),
    );
    expect(problems(two)).toMatch(/alone pick out the answer/);
  });

  it("follows the catalogue's independent check for each difficulty", () => {
    for (const l of all) {
      const srcs = l.tasks
        .filter((t) => t.ask.kind !== "missing")
        .map((t) => script.sourceOf(t.ask, t.show));
      if (l.difficulty === "WN-004") {
        // One where left to right is right, so a swing to the opposite rule is seen.
        expect(
          srcs.some((s: Node) => script.l2r(s) === script.evalH(s)),
          l.lessonId,
        ).toBe(true);
        expect(
          l.tasks.some((t) => ["same", "missing"].includes(t.ask.kind)),
          l.lessonId,
        ).toBe(true);
      }
      if (l.difficulty === "WN-001")
        expect(
          srcs.some((s: Node) => script.easyFacts(s)),
          l.lessonId,
        ).toBe(true);
      if (l.difficulty === "WN-003")
        expect(
          srcs.some((s: Node) => s.op === "÷" && s.b === 10),
          l.lessonId,
        ).toBe(true);
    }
  });

  it("names which catalogue pattern a wrong answer fits, for the reviewer only", () => {
    const task = (id: string) => all.flatMap((l) => l.tasks).find((t) => t.id === id)!;
    expect(script.mixUpsOf(task("ops.story.taxi"))).toEqual({ "17100": "WN-004" });
    expect(script.mixUpsOf(task("ops.later.v27"))).toEqual({ "1400": "add-first" });
    expect(script.mixUpsOf(task("mult.later.a312"))).toEqual({ "93600": "WN-001" });
    expect(script.mixUpsOf(task("rem.later.w19"))).toEqual({
      "430": "WN-003",
      "400": "truncation",
    });
    // A division by 10: the remainder really is the tenths digit, so nothing is predicted.
    expect(script.mixUpsOf(task("rem.later.t47"))).toEqual({ "400": "truncation" });
  });
});

describe("D3 numbers stay within the catalogue's numeric policy", () => {
  const leaves = (n: Leaf | Node): number[] =>
    isNode(n) ? [...leaves(n.a), ...leaves(n.b)] : typeof n === "object" ? [] : [ev(n)];
  const exprs = (l: Lesson) =>
    [
      ...l.scenes.flatMap((s) => [s.show, ...(s.do.options ?? [])]),
      ...l.tasks.map((t) => t.show),
    ].flatMap((m) => (m.kind === "expr" ? ((m.rows as Node[]) ?? [m.e as Node]) : []));
  it("WN-004: whole numbers below 100", () => {
    for (const l of all.filter((x) => x.difficulty === "WN-004"))
      for (const e of exprs(l))
        for (const v of leaves(e))
          expect(Number.isInteger(v) && v < 100, script.text(e)).toBe(true);
  });
  it("WN-001: 3-digit by 2-digit on your own", () => {
    for (const l of all.filter((x) => x.difficulty === "WN-001"))
      for (const t of l.tasks) {
        const s = script.sourceOf(t.ask, t.show) as Node;
        const [a, b] = [ev(s.a), ev(s.b)].sort((x, y) => y - x);
        expect(a >= 100 && a <= 999 && b >= 10 && b <= 99, t.id).toBe(true);
      }
  });
  it("WN-003: a whole number below 100 by 2, 4, 5, 8 or 10, at most two decimal places", () => {
    for (const l of all.filter((x) => x.difficulty === "WN-003"))
      for (const e of exprs(l))
        for (const d of [e, ...[]].filter((x) => x.op === "÷")) {
          expect(Number.isInteger(ev(d.a)) && ev(d.a) < 100, script.text(e)).toBe(true);
          expect([2, 4, 5, 8, 10], script.text(e)).toContain(ev(d.b));
          expect(Number.isInteger(h(ev(d))) && Math.abs(h(ev(d)) - ev(d) * 100) < 1e-6).toBe(true);
        }
  });
  it("refuses a number outside the policy", () => {
    const big = clone(byId("LESSON-WN-004-A"));
    big.scenes[3].show = {
      kind: "expr",
      e: { op: "+", a: 180, b: { op: "×", a: 6, b: 4 } },
      sum: true,
    };
    expect(problems(big)).toMatch(/below 100/);
    const div = clone(byId("LESSON-WN-003-A"));
    (div.tasks[0].show as Pic).e = { op: "÷", a: 19, b: 3 };
    expect(problems(div)).not.toBe("");
  });
});

describe("D3 checker refuses bad lessons", () => {
  it("refuses two right options, a hidden grouping, a cue on your own, a decimal point and a step backwards", () => {
    const two = clone(byId("LESSON-WN-004-A"));
    const ask = two.scenes.find((s) => s.do.kind === "ask" && s.do.question!.kind === "value")!;
    const right = script.answerOf(ask.do.question, ask.show, ask.do.options);
    ask.do.options!.push(clone(ask.do.options![right]));
    expect(problems(two)).not.toBe("");

    // (18 + 6) × 4 written without its brackets would show 18 + 6 × 4 with the value 96.
    const hidden = clone(byId("LESSON-WN-004-A"));
    hidden.scenes[5].show = { kind: "expr", e: { op: "×", a: { op: "+", a: 18, b: 6 }, b: 4 } };
    expect(problems(hidden)).toMatch(/without the brackets/);

    const cue = clone(byId("LESSON-WN-001-A"));
    cue.tasks[0].show = { ...cue.tasks[0].show, sum: true };
    expect(problems(cue)).toMatch(/on your own/);

    const point = clone(byId("LESSON-WN-003-A"));
    point.scenes[0].say.en = "R23.50 is shared.";
    expect(problems(point)).toMatch(/decimal point/);

    const back = clone(byId("LESSON-WN-001-B"));
    back.scenes.at(-2)!.phase = "show";
    expect(problems(back)).toMatch(/goes back/);

    const story = clone(byId("LESSON-WN-003-A"));
    story.tasks.at(-1)!.ask.of = { op: "÷", a: 28, b: 4 };
    expect(problems(story)).toMatch(/exactly the facts shown/);
  });
});

describe("D3 review data", () => {
  type Built = {
    en: {
      scenes: { id: string; kind: string; parts: number | null; show: Pic }[];
      tasks: { id: string; answer: number; pad: string | null; mixUps: object; show: Pic }[];
    };
    af: Built["en"];
    lessonId: string;
  };
  const data = build() as { lessons: Built[]; revision: string };

  it("builds the same scenes and answers in both languages", () => {
    expect(data.revision).toMatch(/^d3-/);
    for (const l of data.lessons) {
      expect(l.af.scenes.map((s) => s.id)).toEqual(l.en.scenes.map((s) => s.id));
      expect(l.af.tasks.map((t) => t.answer)).toEqual(l.en.tasks.map((t) => t.answer));
    }
  });

  it("carries every number a picture shows, computed by the script", () => {
    const scene = (lesson: string, id: string) =>
      data.lessons.find((l) => l.lessonId === lesson)!.en.scenes.find((s) => s.id === id)!;
    expect(scene("LESSON-WN-001-A", "row2").show.calc).toMatchObject({
      rows: ["942", "6280"],
      total: "7222",
    });
    expect(scene("LESSON-WN-003-A", "cents-share").show.calc).toMatchObject({
      leftCents: "300 c",
      cents: "75 c",
      each: "R5,75",
    });
    expect(scene("LESSON-WN-004-A", "packets").show.calc).toMatchObject({
      groupTotal: "R24",
      total: "R42",
    });
    const work = data.lessons.flatMap((l) => l.en.scenes).filter((s) => s.kind === "work");
    for (const s of work)
      expect(s.parts, s.id).toBe((s.show.calc as { parts: string[] }).parts.length);
    // The renderer only lays numbers out: it never multiplies, divides or adds the model's numbers.
    const pictures = readFileSync("review/teaching/OperationPictures.js", "utf8");
    expect(pictures).not.toMatch(/m\.(a|b|total|by|each|loose|groups)\s*[*/%+-]/);
    expect(pictures).toMatch(/calc/);
  });

  it("reads typed answers the same way as the script, one pad per lesson", () => {
    for (const l of data.lessons) {
      const pads = new Set(l.en.tasks.filter((t) => t.pad).map((t) => t.pad));
      expect(pads.size, l.lessonId).toBe(1);
      expect([...pads][0]).toBe(l.lessonId.includes("WN-003") ? "decimal" : "whole");
    }
    const pictures = readFileSync("review/teaching/OperationPictures.js", "utf8");
    const reader = /export function parseOps[\s\S]*?\n}\n/.exec(pictures)![0];
    const shared = /function parseOps[\s\S]*?\n}\n/.exec(
      readFileSync("docs/specs/master-teaching-library/mif3/operation-script.cjs", "utf8"),
    )![0];
    expect(reader.replace("export ", "")).toBe(shared);
  });

  it("is copied only into the temporary review project, never into a learner build", () => {
    const prepare = readFileSync("review/teaching/prepare.sh", "utf8");
    expect(prepare).toMatch(/d3-build\.cjs/);
    // OperationPictures.js is in the copied list, so mtl-boundary.test.ts checks it too.
    const copied = /cp "\$here"\/\{([^}]+)\}/.exec(prepare)![1].split(",");
    expect(copied).toContain("OperationPictures.js");
    expect(copied).not.toContain("d3-build.cjs");
    const text = readFileSync("review/teaching/OperationPictures.js", "utf8");
    expect(text).not.toMatch(/master-teaching-library|require\(["'][./]*(docs|scripts|src)\//);
    for (const f of ["src", "mobile"]) {
      const out = execSync(
        `grep -rlE --exclude="*.test.ts" "OperationPictures|d3-operations|operation-script|d3\\.json|d3-build" ${f} || true`,
      )
        .toString()
        .trim();
      expect(out, f).toBe("");
    }
  });

  it("opens from the review menu with ?d3=1 and the D2 review screen", () => {
    const index = readFileSync("review/teaching/index.js", "utf8");
    expect(index).toMatch(/d3: q\.get\("d3"\) === "1"/);
    expect(index).toMatch(/testID="open-d3"/);
    expect(index).toMatch(/D3 · draft/);
    const review = readFileSync("review/teaching/D1Review.js", "utf8");
    expect(review).toMatch(/d3: \{\s+data: require\("\.\/d3\.json"\)/);
  });
});
