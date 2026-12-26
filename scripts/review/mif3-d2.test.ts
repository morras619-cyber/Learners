import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { d2FormOf } from "@/teaching/mif3/d2-journeys";

/**
 * MIF3.3 demonstration D2 (Grade 6 decimal fractions, draft). The script is checked by
 * decimal-script.cjs, built on the D1 child-centred rules; every right answer is computed from
 * the pictures (values in hundredths), never typed by an author.
 */
const require = createRequire(import.meta.url);
const script = require("../../docs/specs/master-teaching-library/mif3/decimal-script.cjs");
const { lessons } = require("../../docs/specs/master-teaching-library/mif3/d2-decimals.cjs");
const { build } = require("../../review/teaching/d2-build.cjs");
const audio = require("../../review/teaching/audio-manifest.cjs");

type Pic = { kind: string; [k: string]: unknown };
type Say = { en: string; af: string };
type Act = {
  kind: string;
  question?: { kind: string };
  options?: Pic[];
  target?: number;
  offer?: Say;
  shown?: Say;
  help?: { say: Say; show: Pic; why?: Pic };
};
type Scene = { id: string; phase: string; say: Say; show: Pic; do: Act };
type Task = {
  id: string;
  form: string;
  type?: boolean;
  ask: { kind: string };
  show: Pic;
  options?: Pic[];
};
type Lesson = { lessonId: string; scenes: Scene[]; tasks: Task[] };

const all = lessons() as Lesson[];
const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
const problems = (l: Lesson) => (script.validateLesson(l) as string[]).join("\n");
const lines = (l: Lesson) => JSON.stringify([l.scenes, l.tasks]);

describe("D2 decimal script", () => {
  it("has three lessons (grid, zoom in on the line, step back), each passing every rule", () => {
    expect(all.map((l) => l.lessonId)).toEqual([
      "LESSON-DEC-001-A",
      "LESSON-DEC-001-B",
      "LESSON-PV-001-C",
    ]);
    for (const l of all) expect(script.validateLesson(l), l.lessonId).toEqual([]);
  });

  it("goes show, then together, then try, in every lesson", () => {
    for (const l of all)
      expect(l.scenes.map((s) => s.phase).join(" "), l.lessonId).toMatch(
        /^(show )+(together )+try( try)*$/,
      );
  });

  it("uses the decimal comma in both languages and never a decimal point", () => {
    for (const l of all) {
      expect(lines(l), l.lessonId).not.toMatch(/\d\.\d/);
      expect(lines(l), l.lessonId).toMatch(/0,\d/);
    }
  });

  it("stays inside Grade 6 scope: two decimal places, nothing above 1", () => {
    for (const l of all) expect(lines(l), l.lessonId).not.toMatch(/0,\d{3}|thousandth|duisendste/);
    expect(script.dec(25)).toBe("0,25");
    expect(script.dec(50)).toBe("0,5");
    expect(script.dec(7)).toBe("0,07");
    expect(script.parseDec("0,35")).toBe(35);
    expect(script.parseDec(",4")).toBe(40);
    expect(script.parseDec("0,012")).toBeNull();
    expect(script.parseDec("35")).toBeNull();
  });

  it("keeps each screen's instruction within the six-word guideline", () => {
    // Six words is a flexible guideline (founder). The closing line is not an instruction, so it
    // may be longer, within the checker's hard ceiling (validateLesson).
    for (const l of all)
      for (const s of l.scenes.filter((x) => x.do.kind !== "finish"))
        for (const lang of ["en", "af"] as const)
          expect(
            (script.words(s.say[lang]) as string[]).length,
            `${s.id} ${lang}: ${s.say[lang]}`,
          ).toBeLessThanOrEqual(script.MAX_WORDS + 1);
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
      for (const p of pairs([l.scenes, l.tasks])) expect(nums(p.af), p.en).toBe(nums(p.en));
  });

  it("explains why after a second miss, with a picture that demonstrates it", () => {
    for (const l of all)
      for (const s of l.scenes.filter((x) => x.do.kind === "ask")) {
        const why = s.do.help!.why!;
        expect(Boolean(why.count || why.anim), `${l.lessonId} ${s.id}`).toBe(true);
      }
  });

  it("lets the learner act on the model in every lesson, with help offered, never forced", () => {
    for (const l of all) {
      const acts = l.scenes.filter((s) => ["shade", "place"].includes(s.do.kind));
      expect(acts.length, l.lessonId).toBeGreaterThan(0);
      for (const s of acts) {
        expect(s.do.offer?.en, s.id).toMatch(/hand/);
        expect(s.do.shown?.en, s.id).toMatch(/^Watch/);
      }
    }
    const player = readFileSync("review/teaching/D1Child.js", "utf8");
    expect(player).toMatch(/OFFER_AFTER_MS/);
    expect(player).toMatch(/shownByWraggies: `column/);
    expect(player).toMatch(/shownByWraggies: `step/);
  });

  it("never teaches a new shortcut: some guided and try questions have the longer number bigger", () => {
    // "More digits does not mean bigger" must not become "fewer digits means bigger" (DEC-002).
    for (const l of all.slice(0, 2)) {
      const asks = l.scenes.filter((s) => s.do.question?.kind === "bigger");
      const mix = asks.map((s) => script.mixUpsOf(s.do.question, s.do.options));
      expect(
        mix.some((m: { longer: number | null }) => m.longer != null),
        l.lessonId,
      ).toBe(true);
      expect(
        mix.some((m: { shorter: number | null }) => m.shorter != null),
        l.lessonId,
      ).toBe(true);
    }
  });

  it("builds later questions so neither 'pick the longer' nor 'pick the shorter' passes", () => {
    for (const l of all.slice(0, 2)) {
      const compares = l.tasks.filter((t) => !t.type && t.ask.kind === "bigger");
      const mix = compares.map((t) => script.mixUpsOf(t.ask, t.options));
      expect(
        mix.some((m: { longer: number | null }) => m.longer != null),
        l.lessonId,
      ).toBe(true);
      expect(
        mix.some((m: { shorter: number | null }) => m.shorter != null),
        l.lessonId,
      ).toBe(true);
    }
    const only = clone(all[0]);
    only.tasks = only.tasks.filter((t) => !t.id.includes("c45v3"));
    expect(problems(only)).toMatch(/pick the shorter/);
  });

  it("never puts the right answer in the same place every time (auditor F1)", () => {
    // "Always tap the second card" must not pass, in the guided questions or later ones.
    for (const l of all) {
      const later = l.tasks.filter((t) => !t.type).map((t) => script.taskAnswer(t));
      const guided = l.scenes
        .filter((s) => s.do.kind === "ask")
        .map((s) => script.answerOf(s.do.question, s.show, s.do.options));
      for (const places of [later, guided])
        if (places.length > 1) expect(new Set(places).size, l.lessonId).toBeGreaterThan(1);
    }
  });

  it("mixes forms in the later questions, with typed answers, so one right choice proves nothing", () => {
    for (const l of all) {
      expect(new Set(l.tasks.map((t) => t.form)).size, l.lessonId).toBeGreaterThanOrEqual(2);
      expect(
        l.tasks.some((t) => t.type),
        l.lessonId,
      ).toBe(true);
      expect(
        l.tasks.some((t) => t.form === "transfer"),
        l.lessonId,
      ).toBe(true);
      for (const t of l.tasks) expect(d2FormOf(t.id), t.id).toBe(t.form);
    }
  });

  it("computes each right answer from the pictures", () => {
    for (const l of all)
      for (const t of l.tasks) {
        const a = script.taskAnswer(t);
        if (t.type) {
          expect(Number.isInteger(a) && a > 0 && a <= 100, t.id).toBe(true);
          continue;
        }
        expect(script.valueOf(t.options![a]), t.id).toBe(script.targetOf(t.ask, t.show, t.options));
      }
    // Spot checks against values worked out by hand.
    const task = (id: string) => all.flatMap((l) => l.tasks).find((t) => t.id === id)!;
    expect(script.taskAnswer(task("dec.later.h38"))).toBe(38);
    expect(script.taskAnswer(task("dec.later.w12"))).toBe(12);
    expect(script.zeroSlipOf(task("dec.later.w12"))).toBe("0,012");
    expect(
      script.valueOf(task("dec.later.c3v25").options![script.taskAnswer(task("dec.later.c3v25"))]),
    ).toBe(30);
  });

  it("refuses two right options, a long sentence, three places, a decimal point and a step backwards", () => {
    const two = clone(all[0]);
    const ask = two.scenes.find((s) => s.do.kind === "ask")!;
    const right = script.answerOf(ask.do.question, ask.show, ask.do.options);
    ask.do.options!.push(clone(ask.do.options![right]));
    expect(problems(two)).not.toBe("");

    const long = clone(all[0]);
    long.scenes[0].say.en =
      "Let us now look very carefully at every single one of these hundred small squares together.";
    expect(problems(long)).not.toBe("");

    const tiny = clone(all[0]);
    tiny.scenes[0].show = { kind: "grid", h: 125 };
    expect(problems(tiny)).not.toBe("");

    const point = clone(all[0]);
    point.scenes[0].say.en = "This is 0.5 of the square.";
    expect(problems(point)).toMatch(/decimal point/);

    const back = clone(all[0]);
    back.scenes.at(-2)!.phase = "show";
    expect(problems(back)).toMatch(/goes back/);
  });

  it("keeps the magnified view honest: it shows one tenth and holds the dot it explains", () => {
    const bad = clone(all[1]);
    const s = bad.scenes.find(
      (x) => x.show.kind === "dline" && x.show.zoom != null && (x.show.marks as number[]).length,
    )!;
    s.show = { ...s.show, zoom: 9 };
    expect(problems(bad)).toMatch(/magnified/);
  });
});

describe("D2 review data", () => {
  type Built = {
    en: { scenes: { id: string }[]; tasks: { id: string; answer: number; pad: string | null }[] };
    af: Built["en"];
  };
  const data = build() as { lessons: Built[] };
  it("builds the same scenes and answers in both languages", () => {
    for (const l of data.lessons) {
      expect(l.af.scenes.map((s) => s.id)).toEqual(l.en.scenes.map((s) => s.id));
      expect(l.af.tasks.map((t) => t.answer)).toEqual(l.en.tasks.map((t) => t.answer));
    }
  });
  it("types a written decimal on a pad with a comma key, and whole numbers of hundredths on the number pad", () => {
    const tasks = data.lessons.flatMap((l) => l.en.tasks);
    expect(tasks.find((t) => t.id === "dec.later.w12")!.pad).toBe("decimal");
    expect(tasks.find((t) => t.id === "dec.later.h38")!.pad).toBe("whole");
    expect(new Set(tasks.map((t) => t.id)).size).toBe(tasks.length);
  });
  it("is copied only into the temporary review project, never into a learner build", () => {
    const prepare = readFileSync("review/teaching/prepare.sh", "utf8");
    expect(prepare).toMatch(/d2-build\.cjs/);
    for (const f of ["src", "mobile"]) {
      const out = require("node:child_process")
        .execSync(
          `grep -rlE --exclude="*.test.ts" "from .*DecimalPictures|require\\(.*(d2-decimals|d2\\.json)" ${f} || true`,
        )
        .toString()
        .trim();
      expect(out, f).toBe("");
    }
  });
});

describe("D2 read-aloud manifest", () => {
  const m = audio.build("d2");
  it("lists every line in both languages, decimals kept whole for the voice", () => {
    expect(m.summary.clipsByLocale.en).toBe(m.summary.clipsByLocale.af);
    const e = m.entries.find((x: { text: string }) => x.text.startsWith("0,25 is 2 tenths"));
    expect(e.numbers).toEqual(["0,25", "2", "5"]);
  });
  it("is versioned by the D2 script revision", () => {
    for (const e of m.entries) expect(e.revision).toMatch(/^d2-/);
  });
});
