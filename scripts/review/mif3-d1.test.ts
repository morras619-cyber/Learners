import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/**
 * MIF3.2R demonstration D1 (Grade 2 place value), child-centred redesign. The lesson script is
 * checked by child-script.cjs (one idea, one short sentence, one picture per screen; show,
 * together, try); every right answer is computed from the pictures, never typed by an author.
 */
const require = createRequire(import.meta.url);
const script = require("../../docs/specs/master-teaching-library/mif3/child-script.cjs");
const { lessons } = require("../../docs/specs/master-teaching-library/mif3/d1-place-value.cjs");
const { build } = require("../../review/teaching/d1-build.cjs");

type Pic = { kind: string; [k: string]: unknown };
type Say = { en: string; af: string };
type Act = { kind: string; question?: unknown; options?: Pic[] };
type Scene = { id: string; phase: string; say: Say; show: Pic; do: Act };
type Task = { id: string; ask: unknown; show: Pic; options: Pic[] };
type Lesson = { lessonId: string; scenes: Scene[]; tasks: Task[] };

const all = lessons() as Lesson[];
const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
const problems = (l: Lesson) => (script.validateLesson(l) as string[]).join("\n");

describe("D1 child-centred script", () => {
  it("has three lessons, each passing every child-centred rule", () => {
    expect(all.map((l) => l.lessonId)).toEqual([
      "LESSON-PV-001-A",
      "LESSON-PV-001-B",
      "LESSON-CNT-001-A",
    ]);
    for (const l of all) expect(script.validateLesson(l), l.lessonId).toEqual([]);
  });

  it("teaches in the founder's order: ten blocks become a ten, four tens make 40, six more, then the digits", () => {
    const ids = all[0].scenes.map((s) => s.id);
    const at = (id: string) => ids.indexOf(id);
    expect(at("one-ten")).toBeGreaterThan(-1);
    expect(at("one-ten")).toBeLessThan(at("forty"));
    expect(at("forty")).toBeLessThan(at("six-more"));
    expect(at("six-more")).toBeLessThan(at("the-4"));
    expect(all[0].scenes[at("one-ten")].show).toMatchObject({
      kind: "blocks",
      tens: 1,
      loose: 0,
      anim: "bundle",
    });
  });

  it("goes show, then together, then try, in every lesson", () => {
    for (const l of all) {
      const phases = l.scenes.map((s) => s.phase).join(" ");
      expect(phases, l.lessonId).toMatch(/^(show )+(together )+try( try)*$/);
    }
  });

  it("keeps every line short in English and Afrikaans", () => {
    for (const l of all)
      for (const s of l.scenes)
        for (const lang of ["en", "af"] as const) {
          const text = s.say[lang];
          const n = (script.words(text) as string[]).length;
          expect(n, `${s.id} ${lang}: ${text}`).toBeLessThanOrEqual(script.MAX_WORDS);
        }
  });

  it("says the same numbers in English and Afrikaans", () => {
    const nums = (t: string) => (t.match(/\d+/g) ?? []).sort().join(",");
    for (const l of all)
      for (const s of l.scenes)
        expect(nums(s.say.af), `${l.lessonId} ${s.id}`).toBe(nums(s.say.en));
  });

  it("computes each right answer from the pictures: exactly one option is right", () => {
    for (const l of all)
      for (const t of l.tasks) {
        const i = script.answerOf(t.ask, t.show, t.options);
        expect(script.valueOf(t.options[i]), t.id).toBe(script.targetOf(t.ask, t.show));
      }
  });

  it("finds the face-value mix-up option on 'what does the tens digit mean' questions only", () => {
    const q = { kind: "digit", number: 38, place: "tens" };
    const options = [
      { kind: "blocks", tens: 0, loose: 3 },
      { kind: "blocks", tens: 3, loose: 0 },
    ];
    expect(script.answerOf(q, { kind: "digits", digits: "38" }, options)).toBe(1);
    expect(script.faceValueOf(q, options)).toBe(0);
    expect(script.faceValueOf({ kind: "howMany" }, options)).toBeNull();
  });

  it("refuses two right options, a long sentence, a number over 50 and a step backwards", () => {
    const two = clone(all[0]);
    const ask = two.scenes.find((s) => s.do.kind === "ask")!;
    const right = script.answerOf(ask.do.question, ask.show, ask.do.options);
    ask.do.options!.push(clone(ask.do.options![right]));
    expect(problems(two)).not.toBe("");

    const long = clone(all[0]);
    long.scenes[0].say.en = "Let us now count all of these lovely blocks very slowly together.";
    expect(problems(long)).not.toBe("");

    const big = clone(all[0]);
    big.scenes[0].show = { kind: "blocks", tens: 6, loose: 0 };
    expect(problems(big)).not.toBe("");

    const back = clone(all[0]);
    back.scenes.at(-2)!.phase = "show";
    expect(problems(back)).toMatch(/goes back/);
  });
});

describe("D1 review data", () => {
  type Built = {
    en: { scenes: { id: string }[]; tasks: { id: string; answer: number }[] };
    af: Built["en"];
  };
  const data = build() as { lessons: Built[] };
  it("builds the same scenes and answers in both languages", () => {
    for (const l of data.lessons) {
      expect(l.af.scenes.map((s) => s.id)).toEqual(l.en.scenes.map((s) => s.id));
      expect(l.af.tasks.map((t) => t.answer)).toEqual(l.en.tasks.map((t) => t.answer));
    }
  });
  it("keeps the later question keys the Brain and the journeys use", () => {
    const keys = data.lessons.flatMap((l) => l.en.tasks.map((t) => t.id));
    expect(keys).toEqual(
      expect.arrayContaining(["pv2.later.38", "pv2.transfer.29s", "cnt.later.8"]),
    );
    expect(new Set(keys).size).toBe(keys.length);
  });
  it("leaves the approved renderer unchanged", () => {
    for (const name of ["TeachingScene.js", "Models.js", "envelope.cjs", "transitions.cjs"]) {
      const text = readFileSync(`review/teaching/${name}`, "utf8");
      expect(text, name).not.toMatch(/tensOnes|jumpLine|MIF3/);
    }
  });
});
