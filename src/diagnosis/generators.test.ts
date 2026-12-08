import { describe, expect, it } from "vitest";
import { af } from "@/i18n/af";
import { en } from "@/i18n/en";
import { seededRng } from "@/practice/numbers";
import {
  forTests,
  GENERATORS,
  generateDx,
  isGeneratorKey,
  markDx,
  type DxQuestion,
} from "./generators";
import { formatFraction, parseFraction, improper, sameValue } from "./fractions";
import { readDiagnosticFile } from "./import";

const file = readDiagnosticFile("data/diagnostics/grade6_fractions.json");

/** English words that must never show up in an Afrikaans question. */
const ENGLISH = /\b(the|which|what|bigger|same|right|fraction|answer|how|many|cake|rope)\b/i;

const keysOf = (q: DxQuestion) => (q.type === "multiple_choice" ? q.choices.map((c) => c.key) : []);

describe("check-up questions (every question kind in the content file)", () => {
  for (const item of file.items) {
    it(`${item.skill} ${item.category} ${item.generator}`, () => {
      expect(isGeneratorKey(item.generator)).toBe(true);
      const reveals: readonly string[] =
        GENERATORS[item.generator as keyof typeof GENERATORS].reveals;
      for (let seed = 1; seed <= 200; seed++) {
        const q = generateDx(item.generator, item.params, seededRng(seed), en);
        const a = generateDx(item.generator, item.params, seededRng(seed), af);

        // The right answer is marked right.
        const right = markDx(q, q.answer);
        expect(right.ok && right.correct, `${q.prompt} -> ${q.answer}`).toBe(true);

        // Every predicted wrong answer is marked wrong, with the misconception it points to.
        for (const [answer, code] of Object.entries(q.wrong)) {
          if (!code) continue;
          const r = markDx(q, answer);
          expect(r.ok && !r.correct, `${q.prompt}: ${answer} must be wrong`).toBe(true);
          expect(r.ok && r.misconception).toBe(code);
          expect(reveals).toContain(code);
        }

        if (q.type === "multiple_choice") {
          const keys = keysOf(q);
          expect(new Set(keys).size, q.prompt).toBe(keys.length);
          expect(keys.length).toBeGreaterThanOrEqual(2);
          expect(keys.length).toBeLessThanOrEqual(4);
          expect(keys).toContain(q.answer);
          for (const k of Object.keys(q.wrong)) expect(keys).toContain(k);
          // Every option is visible text.
          for (const c of q.choices) expect(c.label.trim().length).toBeGreaterThan(0);
        } else if (q.type === "numeric") {
          expect(Number(q.answer)).toBeGreaterThan(0);
          expect(Number.isInteger(Number(q.answer))).toBe(true);
        } else {
          const f = parseFraction(q.answer)!;
          expect(f).not.toBeNull();
          expect(improper(f).n).toBeGreaterThan(0);
          // The same amount written another way is also right (e.g. 1/2 as 2/4), except
          // where the question asks for one way of writing it ("simplest form").
          const { n, d } = improper(f);
          const doubled = markDx(q, formatFraction({ w: 0, n: n * 2, d: d * 2 }));
          expect(doubled.ok && doubled.correct).toBe(q.form !== "exact");
          // Wrong fractions are never the same amount as the answer.
          for (const k of Object.keys(q.wrong)) {
            const g = improper(parseFraction(k)!);
            expect(g.n * d === n * g.d, `${q.prompt}: ${k}`).toBe(false);
          }
        }

        // The language never changes the numbers, the answer or the diagnosis.
        expect(a.type).toBe(q.type);
        expect(a.answer).toBe(q.answer);
        expect(keysOf(a)).toEqual(keysOf(q));
        expect(a.wrong).toEqual(q.wrong);
        expect(a.prompt, a.prompt).not.toMatch(ENGLISH);
        expect(a.workedStep, a.workedStep).not.toMatch(ENGLISH);
      }
    });
  }

  it("every generator is used by the content file", () => {
    const used = new Set(file.items.map((i) => i.generator));
    for (const key of Object.keys(GENERATORS)) expect(used, key).toContain(key);
  });

  it("claims are sometimes true, so 'No' is not always the answer", () => {
    const item = file.items.find((i) => i.generator === "claim")!;
    const answers = new Set(
      Array.from(
        { length: 40 },
        (_, s) => generateDx("claim", item.params, seededRng(s), en).answer,
      ),
    );
    expect(answers).toEqual(new Set(["yes", "no"]));
  });

  it("refuses bad settings", () => {
    expect(() =>
      generateDx("add-sub", { pairs: [[3, 4]], ops: ["+"] }, seededRng(1), en),
    ).toThrow();
    expect(() => generateDx("nope", {}, seededRng(1), en)).toThrow();
  });
});

describe("marking", () => {
  const q: DxQuestion = {
    type: "fraction",
    prompt: "1/2 + 1/4 = ?",
    answer: "3/4",
    allowWhole: true,
    wrong: { "2/6": "ADDS_TOPS_AND_BOTTOMS", "2/4": "NO_COMMON_DENOMINATOR" },
    hint: "",
    workedStep: "",
  };

  it("finds the classic 'add tops and bottoms' mistake, also when simplified", () => {
    expect(markDx(q, "2/6")).toEqual({
      ok: true,
      answerGiven: "2/6",
      correct: false,
      misconception: "ADDS_TOPS_AND_BOTTOMS",
    });
    expect(markDx(q, "1/3")).toMatchObject({
      correct: false,
      misconception: "ADDS_TOPS_AND_BOTTOMS",
    });
    expect(markDx(q, "2/4")).toMatchObject({ misconception: "NO_COMMON_DENOMINATOR" });
  });

  it("accepts the same amount written differently, and never guesses why an answer is wrong", () => {
    expect(markDx(q, "6/8")).toMatchObject({ correct: true, misconception: null });
    expect(markDx(q, " 0 3/4 ")).toMatchObject({ correct: true });
    expect(markDx(q, "5/7")).toMatchObject({ correct: false, misconception: null });
  });

  it("refuses anything that is not a fraction or a number", () => {
    expect(markDx(q, "3/0")).toEqual({ ok: false, reason: "not_a_fraction" });
    expect(markDx(q, "three")).toEqual({ ok: false, reason: "not_a_fraction" });
    expect(markDx({ ...q, type: "numeric", answer: "5" }, "5/1")).toEqual({
      ok: false,
      reason: "not_a_number",
    });
    expect(
      markDx(
        { ...q, type: "multiple_choice", choices: [{ key: "a", label: "A" }], answer: "a" },
        "b",
      ),
    ).toEqual({ ok: false, reason: "bad_choice" });
  });
});

describe("an answer two mix-ups both predict proves neither (Stage 49, decision 1)", () => {
  const { cleanWrong, cleanNumbers, mc } = forTests;
  const f = (s: string) => parseFraction(s)!;

  it("numbers: a clash gives no mix-up; agreeing entries and others are kept", () => {
    const out = cleanNumbers(6, [
      [8, "EQUIV_ADDS_SAME_NUMBER"],
      [8, "WHOLE_NUMBER_THINKING"],
      [9, "WHOLE_NUMBER_THINKING"],
      [9, "WHOLE_NUMBER_THINKING"],
    ]);
    expect(out).toEqual({ 9: "WHOLE_NUMBER_THINKING" });
  });

  it("fractions: the same amount written two ways counts as the same answer", () => {
    const out = cleanWrong(f("1/2"), [
      [f("2/6"), "ADDS_TOPS_AND_BOTTOMS"],
      [f("1/3"), "WHOLE_NUMBER_THINKING"],
      [f("3/4"), "ADDS_TOPS_AND_BOTTOMS"],
    ]);
    expect(out).toEqual({ "3/4": "ADDS_TOPS_AND_BOTTOMS" });
    // Marking 1/3 or 2/6 then finds no mix-up: the general hint, nothing stored.
    const q = {
      type: "fraction",
      prompt: "p",
      answer: "1/2",
      allowWhole: false,
      hint: "h",
      workedStep: "w",
      wrong: out,
    } as unknown as DxQuestion;
    for (const a of ["1/3", "2/6"]) {
      const r = markDx(q, a);
      expect(r.ok && r.misconception).toBeNull();
    }
    const r = markDx(q, "3/4");
    expect(r.ok && r.misconception).toBe("ADDS_TOPS_AND_BOTTOMS");
  });

  it("multiple choice: a clashing option stays a choice, with no mix-up", () => {
    const out = mc(seededRng(1), { key: "a", label: "1/2" }, [
      { choice: { key: "b", label: "1/3" }, code: "ADDS_TOPS_AND_BOTTOMS" },
      { choice: { key: "b", label: "1/3" }, code: "WHOLE_NUMBER_THINKING" },
      { choice: { key: "c", label: "3/4" }, code: "ADDS_TOPS_AND_BOTTOMS" },
    ]);
    expect(out.choices.map((c) => c.key).sort()).toEqual(["a", "b", "c"]);
    expect(out.wrong).toEqual({ c: "ADDS_TOPS_AND_BOTTOMS" });
  });

  it("no question made by any generator has two mix-ups for the same amount", () => {
    for (const item of file.items) {
      for (let seed = 1; seed <= 200; seed++) {
        const q = generateDx(item.generator, item.params, seededRng(seed), en);
        if (q.type !== "fraction") continue;
        const entries = Object.entries(q.wrong).filter(([, c]) => c);
        for (const [k1, c1] of entries) {
          for (const [k2, c2] of entries) {
            if (c1 === c2) continue;
            const same = sameValue(parseFraction(k1)!, parseFraction(k2)!);
            expect(same, `${q.prompt}: ${k1} (${c1}) and ${k2} (${c2})`).toBe(false);
          }
        }
      }
    }
  });
});
