import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { d1FormOf } from "@/teaching/mif3/d1-journeys";

/**
 * MIF3.2R demonstration D1 (Grade 2 place value), child-centred redesign. The lesson script is
 * checked by child-script.cjs (one idea, one short sentence, one picture per screen; show,
 * together, try); every right answer is computed from the pictures, never typed by an author.
 */
const require = createRequire(import.meta.url);
const script = require("../../docs/specs/master-teaching-library/mif3/child-script.cjs");
const { lessons } = require("../../docs/specs/master-teaching-library/mif3/d1-place-value.cjs");
const { build } = require("../../review/teaching/d1-build.cjs");
const audio = require("../../review/teaching/audio-manifest.cjs");

type Pic = { kind: string; [k: string]: unknown };
type Say = { en: string; af: string };
type Act = {
  kind: string;
  question?: unknown;
  options?: Pic[];
  offer?: Say;
  shown?: Say;
  help?: { say: Say; show: Pic; why?: Pic };
};
type Scene = { id: string; phase: string; say: Say; show: Pic; do: Act };
type Task = { id: string; form: string; type?: boolean; ask: unknown; show: Pic; options?: Pic[] };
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
    expect(at("six-more")).toBeLessThan(at("digits-46"));
    // G5.1A: the child makes the ten from ten loose blocks (it was a picture to watch).
    const oneTen = all[0].scenes[at("one-ten")];
    expect(oneTen.do.kind).toBe("makeTens");
    expect(oneTen.show).toMatchObject({ kind: "blocks", tens: 0, loose: 10 });
  });

  it("goes show, then together, then try, in every lesson", () => {
    for (const l of all) {
      const phases = l.scenes.map((s) => s.phase).join(" ");
      expect(phases, l.lessonId).toMatch(/^(show )+(together )+try( try)*$/);
    }
  });

  it("keeps each screen's instruction within the six-word guideline in English and Afrikaans", () => {
    // Six words is a flexible guideline (founder): explanations may be longer, up to the hard
    // ceiling the checker enforces; the instruction on each screen stays short.
    for (const l of all)
      for (const s of l.scenes)
        for (const lang of ["en", "af"] as const) {
          const text = s.say[lang];
          const n = (script.words(text) as string[]).length;
          expect(n, `${s.id} ${lang}: ${text}`).toBeLessThanOrEqual(script.MAX_WORDS);
        }
    expect(script.HARD_MAX_WORDS).toBeGreaterThan(script.MAX_WORDS);
  });

  it("explains why after a second miss, with a picture that demonstrates it", () => {
    for (const l of all)
      for (const s of l.scenes.filter((x) => x.do.kind === "ask")) {
        const why = s.do.help!.why!;
        expect(why, `${l.lessonId} ${s.id}`).toBeTruthy();
        expect(Boolean(why.count || why.anim), `${s.id} why demonstrates`).toBe(true);
      }
  });

  it("offers help on the doing screens instead of acting for the child", () => {
    const doing = all.flatMap((l) =>
      l.scenes.filter((s) => (script.DOING as string[]).includes(s.do.kind)),
    );
    // G5.1A: the child acts on most screens now (16 doing screens, up from 2).
    expect(doing.length).toBeGreaterThanOrEqual(12);
    for (const s of doing) {
      // Founder-approved wording: one action ("Tap the blocks."); the hand is offered separately.
      expect(s.do.offer?.en, s.id).not.toMatch(/hand|, or /);
      expect(s.do.offer?.af, s.id).not.toMatch(/hand|, of /);
      expect(s.do.shown?.en, s.id).toMatch(/^Watch/);
      expect(s.do.shown?.af, s.id).toMatch(/^Kyk/);
    }
    const player = readFileSync("review/teaching/D1Child.js", "utf8");
    // No timer may make a ten or touch a block by itself: the pause only offers the hand.
    expect(player).not.toMatch(
      /tapPileRef|setTimeout\(\(\) => (tapPile|tapCount|tapDigit|buildDo|tapCube)/,
    );
    expect(player).toMatch(/OFFER_AFTER_MS/);
    expect(player).toMatch(/shownByWraggies/);
  });

  it("uses natural Foundation Phase Afrikaans: 'staan vir' and 'tel in tiene'", () => {
    const af = JSON.stringify(all.map((l) => [l.scenes, l.tasks])).replace(/"en":"[^"]*"/g, "");
    expect(af).not.toMatch(/beteken/);
    expect(af).not.toMatch(/Spring saam met my in tiene/);
    expect(af).toMatch(/staan vir 4 tiene/);
    expect(af).toMatch(/Tel saam met my in tiene/);
  });

  it("mixes forms in the later questions, with typed answers, so one right choice proves nothing", () => {
    for (const l of all) {
      const forms = new Set(l.tasks.map((t) => t.form));
      expect(forms.size, l.lessonId).toBeGreaterThanOrEqual(script.MIN_FORMS);
      expect(
        l.tasks.some((t) => t.type),
        l.lessonId,
      ).toBe(true);
      // The journeys read the same forms from the question keys.
      for (const t of l.tasks) expect(d1FormOf(t.id), t.id).toBe(t.form);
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
        if (t.type) {
          expect(script.taskAnswer(t), t.id).toBe(script.valueOf(t.show));
          continue;
        }
        const i = script.answerOf(t.ask, t.show, t.options);
        expect(script.valueOf(t.options![i]), t.id).toBe(script.targetOf(t.ask, t.show));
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
    long.scenes[0].say.en =
      "Let us now count all of these lovely orange blocks very slowly and carefully together, one by one.";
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

describe("read-aloud manifest: every line tied to its exact text and version (founder)", () => {
  type Entry = {
    key: string;
    locale: string;
    text: string;
    textHash: string;
    revision: string;
    clip: string;
  };
  const m = audio.build() as {
    revision: string;
    entries: Entry[];
    summary: { lines: number; clips: number };
  };

  it("lists every scene and question line in English and Afrikaans", () => {
    for (const l of all) {
      for (const s of l.scenes)
        for (const locale of ["en", "af"]) {
          const e = m.entries.find(
            (x) => x.key === `${l.lessonId}/scene:${s.id}/say` && x.locale === locale,
          );
          expect(e?.text, `${s.id} ${locale}`).toBe(s.say[locale as "en" | "af"]);
        }
    }
    expect(
      m.entries.every((e) => e.revision === m.revision && e.textHash === audio.sha(e.text)),
    ).toBe(true);
    expect(m.summary.clips).toBeLessThanOrEqual(m.summary.lines);
  });

  it("is stable, and reuses one clip for the same sentence", () => {
    expect(audio.build()).toEqual(m);
    const same = m.entries.filter(
      (e) => e.text === "Well done! You worked hard." && e.locale === "en",
    );
    expect(same.length).toBe(2);
    expect(new Set(same.map((e) => e.clip)).size).toBe(1);
  });

  it("never plays a clip for changed wording, or one not yet approved", () => {
    const e = m.entries[0];
    const ok = { [e.clip]: { textHash: e.textHash, approved: true } };
    expect(audio.playableClip(e, ok)).toBeTruthy();
    expect(
      audio.playableClip(e, { [e.clip]: { textHash: e.textHash, approved: false } }),
    ).toBeNull();
    const changed = { ...e, text: e.text + " now", textHash: audio.sha(e.text + " now") };
    expect(audio.clipId(changed.locale, changed.text)).not.toBe(e.clip);
    expect(audio.playableClip({ ...changed, clip: e.clip }, ok)).toBeNull();
    expect(audio.playableClip(e, {})).toBeNull();
  });
});
