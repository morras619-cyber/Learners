/**
 * The draft teaching content and idea checks (Stage 49b-3). These tests check what code CAN
 * check: shape, both languages, sound maths in the generated checks, pictures that match their
 * labels, A and B drawn differently, and honest separation. Whether an explanation actually
 * teaches, and whether B is a genuinely different way in, is the teacher's judgement.
 */
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { format, resolveConfig } from "prettier";
import { describe, expect, it } from "vitest";
import { readDiagnosticFile } from "@/diagnosis/import";
import { seededRng } from "@/practice/numbers";
import { IDEAS, REASON_IDEAS } from "./fractions-ideas";
import {
  CHECK_KEYS,
  DIAGNOSTIC_CHECK_KEYS,
  IDEA_CHECKS,
  isRightAnswer,
  makeCheck,
  renderCheck,
  separationSweep,
} from "./idea-checks";
import { fill, readIdeaContent, releasable } from "./idea-content";
import { drawPicture, type IdeaPicture } from "./idea-pictures";
import { ideasReviewSheet, PICTURE_FOLDER } from "./ideas-review-sheet";
import { separates } from "./why";

const content = readIdeaContent();
const LANGS = ["en", "af"] as const;

/** The value of a maths label: "3/4", "2 1/4", "R15", "60%", "7". Null for anything else. */
function valueOf(label: string): number | null {
  let m = /^(\d+)\/(\d+)$/.exec(label);
  if (m) return Number(m[1]) / Number(m[2]);
  m = /^(\d+) (\d+)\/(\d+)$/.exec(label);
  if (m) return Number(m[1]) + Number(m[2]) / Number(m[3]);
  m = /^R?(\d+)%?$/.exec(label);
  return m ? Number(m[1]) : null;
}

describe("the content file", () => {
  it("is a draft: nothing is released until a teacher approves it", () => {
    expect(content.status).toBe("draft");
    expect(releasable(content)).toBe(false);
    expect(releasable({ ...content, status: "approved" })).toBe(true);
  });

  it("has every idea once, in order, with child wording in English and Afrikaans", () => {
    expect(content.ideas.map((i) => i.code)).toEqual([...IDEAS]);
    for (const i of content.ideas)
      for (const l of LANGS) expect(i.child[l].length, `${i.code} ${l}`).toBeGreaterThan(20);
  });

  it("every screen has words in both languages, and the Afrikaans is not a copy of the English", () => {
    for (const i of content.ideas)
      for (const e of [i.A, i.B])
        for (const s of e.screens) {
          expect(s.text.en.length).toBeGreaterThan(10);
          expect(s.text.af, `${i.code}: ${s.text.en}`).not.toBe(s.text.en);
        }
  });

  it("explanation B never uses the same kind of picture as A (a different way of seeing it)", () => {
    for (const i of content.ideas) {
      const a = new Set(i.A.screens.map((s) => s.picture.kind));
      const b = new Set(i.B.screens.map((s) => s.picture.kind));
      expect(
        [...a].filter((k) => b.has(k)),
        i.code,
      ).toEqual([]);
      expect(i.A.approach.en).not.toBe(i.B.approach.en);
      // The teacher is told plainly whether B is only a new picture or a new way of working.
      expect(i.B.differs.note.length, i.code).toBeGreaterThan(40);
    }
  });

  it("founder review fixes stay fixed", () => {
    const idea = (c: string) => content.ideas.find((i) => i.code === c)!;
    const words = (c: string, e: "A" | "B") =>
      idea(c)
        [e].screens.map((s) => `${s.text.en} ${s.text.af}`)
        .join(" ");
    // I1 shows a fraction bigger than one whole: 5/4 = 1 1/4, in both explanations.
    for (const e of ["A", "B"] as const) expect(words("I1", e)).toContain("5/4 = 1 1/4");
    // I6 never teaches "make the bottom number 100" as if it always works.
    expect(words("I6", "A")).not.toMatch(/make the bottom number 100/i);
    expect(words("I6", "A")).toContain("1/3");
    // I3 B is about fraction units, not apples.
    expect(words("I3", "B")).not.toMatch(/apple|appel/i);
    // Revision 2. I4 teaches wholes and parts with regrouping, never a conversion rule (CAPS p. 227).
    for (const e of ["A", "B"] as const)
      expect(words("I4", e)).not.toMatch(/improper|onegte|9\/4/i);
    expect(words("I4", "A")).toContain("1 3/4 + 1 2/4");
    // I5 shows an answer that is not a whole number, in both explanations (CAPS pp. 226-227).
    for (const e of ["A", "B"] as const) expect(words("I5", e)).toContain("1/4 of 18 = 4 1/2");
    expect(idea("I5").child.en).toMatch(/whole number.*mixed number.*fraction/);
    // I6: the shortcut, not the per cent, fails for 1/3.
    expect(words("I6", "A")).toMatch(/1\/3 can still be written as a per cent/);
    // I7 B says what 2/3 and 3/2 compare, and why neither answers the question.
    expect(words("I7", "B")).toMatch(/2\/3 compares the red marbles with the blue/);
    // I8 B works from the whole and its parts, not from words like "away".
    expect(words("I8", "B")).not.toMatch(/taken away|weggeneem/i);
    expect(words("I8", "B")).toMatch(/what is the whole, what are the parts/);
    // Curriculum corrections (CAPS review A6): no coin is "1/4 of the coins"; 25c is 1/4 of R1
    // because R1 shared into 4 equal parts is 25c each.
    expect(words("I6", "B")).toContain("R1 is 100c. Share it into 4 equal parts");
    expect(words("I6", "B")).toContain("Deel dit in 4 gelyke dele");
    // Afrikaans uses the KABV terms: ekwivalent (not gelykwaardig), agtstes (not agstes).
    const allAf = content.ideas
      .flatMap((i) => [...i.A.screens, ...i.B.screens].map((s) => s.text.af))
      .join(" ");
    expect(allAf).not.toMatch(/gelykwaardig|\bagste/i);
    // Every idea is covered by a curriculum source with pages.
    for (const i of content.ideas)
      expect(
        content.sources.some((x) => x.usedFor.includes(i.code)),
        i.code,
      ).toBe(true);
  });
});

describe("pictures", () => {
  const all: { where: string; p: IdeaPicture }[] = content.ideas.flatMap((i) =>
    (["A", "B"] as const).flatMap((e) =>
      i[e].screens.map((s, n) => ({ where: `${i.code} ${e}${n + 1}`, p: s.picture })),
    ),
  );

  it("every picture draws, in both languages, with nothing missing", () => {
    for (const { where, p } of all)
      for (const l of LANGS) {
        const svg = drawPicture(p, l);
        expect(svg, where).toMatch(/^<svg [^>]*viewBox="0 0 320 \d+(\.\d+)?"/);
        expect(svg, where).not.toMatch(/NaN|undefined|null|\[object/);
      }
  });

  it("a fraction label matches what the picture shows", () => {
    for (const { where, p } of all) {
      const rows = p.kind === "strips" ? p.rows : p.kind === "pizzas" ? p.pizzas : [];
      for (const r of rows) {
        expect(r.n, where).toBeLessThanOrEqual(r.d);
        const v = typeof r.label === "string" ? valueOf(r.label) : null;
        if (v !== null && r.label !== "1") expect(r.n / r.d, `${where} ${r.label}`).toBeCloseTo(v);
      }
      if (p.kind === "numberLine")
        for (const pt of p.points) {
          const label = typeof pt.label === "string" ? pt.label : "";
          const v = valueOf(label) ?? valueOf(label.split(" = ")[0]);
          if (v !== null) expect(pt.at[0] / pt.at[1], `${where} ${label}`).toBeCloseTo(v);
          expect(pt.at[0] / pt.at[1]).toBeLessThanOrEqual(p.max);
        }
      if (p.kind === "groups") expect(p.take, where).toBeLessThanOrEqual(p.groups);
      if (p.kind === "hundredGrid" && p.block) expect(p.shaded, where).toBeLessThanOrEqual(25);
    }
  });
});

/** The right answer, worked out separately from the generators. */
const TRUTH: Record<string, (v: Record<string, number>) => string> = {
  I1_name_shaded: (v) => `${v.n}/${v.d}`,
  I1_unit_compare: (v) => `1/${Math.min(v.a, v.b)}`,
  I1_same_bottom_add: (v) => `${v.a + v.b}/${v.d}`,
  I2_strip_equiv: (v) => `${(v.a * v.kb) / v.b}`,
  I2_numberline_same: () => "", // checked by value below
  I3_add_different: () => "",
  I3_which_change: () => "w:change",
  I4_mixed_picture: (v) => `${v.w} ${v.n}/${v.d}`,
  I4_add_mixed: () => "",
  I4_subtract_mixed: () => "",
  I5_mixed_answer: () => "",
  I5_share_groups: (v) => `${(v.a * v.N) / v.d}`,
  I5_bar_amount: (v) => `R${(v.a * v.N) / v.d}`,
  I6_fraction_to_percent: (v) => `${(100 * v.n) / v.d}%`,
  I6_percent_of: (v) => `R${(v.p * v.N) / 100}`,
  I7_marbles: (v) => `${v.r}/${v.r + v.b}`,
  I7_slices_story: (v) => `${v.a}/${v.a + v.b}`,
  I8_left_over: (v) => `${v.N - (v.a * v.N) / v.d}`,
  I8_which_sum: (v) => `${v.a}/${v.d} − ${v.b}/${v.d}`,
};
const VALUE: Record<string, (v: Record<string, number>) => number> = {
  I2_numberline_same: (v) => v.a / v.b,
  I3_add_different: (v) => v.a / v.b + v.c / v.kb,
  I4_add_mixed: (v) => v.a + v.b / v.d + v.c + v.e / v.d,
  I4_subtract_mixed: (v) => v.a + v.b / v.d - (v.c + v.e / v.d),
  I5_mixed_answer: (v) => (v.a * v.N) / v.d,
};

describe("idea checks", () => {
  it("every check in the content file has a generator, and every generator has words", () => {
    expect(content.checks.map((c) => c.key).sort()).toEqual([...CHECK_KEYS].sort());
    for (const c of content.checks) expect(IDEA_CHECKS[c.key].idea).toBe(c.idea);
  });

  it("at least two kinds of check for every idea, at least one with a picture or story", () => {
    for (const idea of IDEAS) {
      const kinds = CHECK_KEYS.filter((k) => IDEA_CHECKS[k].idea === idea);
      expect(kinds.length, idea).toBeGreaterThanOrEqual(2);
      expect(
        kinds.some((k) => IDEA_CHECKS[k].shown !== "numbers"),
        idea,
      ).toBe(true);
    }
  });

  it("200 sets each: the right answer is right, appears once, and no wrong choice equals it", () => {
    for (const key of CHECK_KEYS) {
      const rng = seededRng(key.length * 31);
      for (let i = 0; i < 200; i++) {
        const m = makeCheck(key, rng);
        const ids = m.question.choices.map((c) => c.id);
        expect(new Set(ids).size, key).toBe(ids.length);
        expect(
          ids.filter((id) => id === m.correct),
          key,
        ).toHaveLength(1);
        const v = m.question.vars;
        if (VALUE[key]) expect(valueOf(m.correct), key).toBeCloseTo(VALUE[key](v));
        else expect(m.correct, `${key} ${JSON.stringify(v)}`).toBe(TRUTH[key](v));
        const right = valueOf(m.correct);
        for (const id of ids)
          if (id !== m.correct && right !== null && valueOf(id) !== null)
            expect(Math.abs(valueOf(id)! - right), `${key} ${id}`).toBeGreaterThan(1e-9);
        for (const p of m.predicted) expect(ids, key).toContain(p.answer);
      }
    }
  });

  it("the words fill in completely in both languages", () => {
    for (const key of CHECK_KEYS) {
      const rng = seededRng(5);
      for (let i = 0; i < 50; i++) {
        const m = makeCheck(key, rng);
        for (const l of LANGS) {
          const r = renderCheck(m, content, l);
          expect(r.prompt, key).not.toMatch(/[{}]/);
          for (const c of r.choices) expect(c.label, key).not.toMatch(/[{}]|undefined/);
          if (m.question.picture)
            expect(drawPicture(m.question.picture, l), key).not.toMatch(/NaN|undefined/);
        }
      }
    }
  });

  it("every check can show a gap in its own idea in nearly every set of numbers", () => {
    for (const row of separationSweep((k) => seededRng(k.length)))
      expect(row.single.find((s) => s.idea === row.idea)!.sets, row.key).toBeGreaterThanOrEqual(
        0.8 * row.of,
      );
  });

  it("honest limits: some ideas no check can tell apart yet (listed for the teacher)", () => {
    const rows = separationSweep((k) => seededRng(k.length * 7));
    const best = (a: string, b: string) =>
      Math.max(
        0,
        ...rows.flatMap((r) =>
          r.pairs
            .filter((p) => (p.a === a && p.b === b) || (p.a === b && p.b === a))
            .map((p) => p.sets),
        ),
      );
    expect(best("I3", "I7")).toBe(0);
    expect(best("I1", "I6")).toBe(0);
    expect(best("I1", "I3")).toBe(200);
    // Founder review: I3_which_change cannot tell I2 from I3 (changing the pieces needs
    // equivalence itself), so no check claims to separate them until a teacher validates one.
    expect(best("I2", "I3")).toBe(0);
    // When two mix-ups would give the same answer, the numbers are thrown away, never used.
    const m = {
      question: null,
      correct: "2",
      predicted: [
        { idea: "I5" as const, answer: "4" },
        { idea: "I8" as const, answer: "4" },
      ],
    };
    expect(separates(m, ["I5", "I8"])).toBe(false);
  });

  it("no check ever predicts the right answer by accident, or two mix-ups giving one answer", () => {
    for (const key of CHECK_KEYS) {
      const rng = seededRng(key.length * 13);
      for (let i = 0; i < 200; i++) {
        const made = makeCheck(key, rng);
        const answers = made.predicted
          .filter((p) => p.answer !== made.correct)
          .map((p) => p.answer);
        expect(new Set(answers).size, key).toBe(answers.length);
        for (const p of made.predicted)
          if (p.answer === made.correct)
            expect(key === "I1_same_bottom_add" && p.idea === "I3", `${key} ${p.idea}`).toBe(true);
      }
    }
  });

  it("unsimplified equal answers are right (CAPS Grade 6 p. 227)", () => {
    const check = { correct: "4 1/2" };
    for (const a of ["4 1/2", "4 2/4", "4 4/8", "9/2", "18/4"])
      expect(isRightAnswer(check, a), a).toBe(true);
    for (const a of ["4", "4 1/4", "5 1/2", "1 2/4"])
      expect(isRightAnswer(check, a), a).toBe(false);
    expect(isRightAnswer({ correct: "6 2/5" }, "5 7/5")).toBe(true);
    expect(isRightAnswer({ correct: "R15" }, "R15")).toBe(true);
    expect(isRightAnswer({ correct: "w:change" }, "w:nothing")).toBe(false);
    // In every generated check, only the right choice has the right value: an unsimplified
    // right answer can never be shown as a wrong choice.
    for (const key of CHECK_KEYS) {
      const rng = seededRng(key.length * 17);
      for (let i = 0; i < 200; i++) {
        const made = makeCheck(key, rng);
        for (const c of made.question.choices)
          expect(isRightAnswer(made, c.id), `${key} ${c.id}`).toBe(c.id === made.correct);
      }
    }
  });

  it("I4 checks need regrouping and never ask for a conversion to an improper fraction", () => {
    expect(CHECK_KEYS).not.toContain("I4_to_improper");
    const words = content.checks
      .filter((c) => c.idea === "I4")
      .map((c) => `${c.prompt.en} ${c.prompt.af}`)
      .join(" ");
    expect(words).not.toMatch(/improper|onegte/i);
    for (const key of ["I4_add_mixed", "I4_subtract_mixed"]) {
      const rng = seededRng(key.length * 5);
      for (let i = 0; i < 200; i++) {
        const v = makeCheck(key, rng).question.vars;
        if (key === "I4_add_mixed")
          expect(v.b + v.e, key).toBeGreaterThan(v.d); // parts > a whole
        else expect(v.e, key).toBeGreaterThan(v.b); // a whole must be broken into parts
      }
    }
  });

  it("I5_mixed_answer: always a fraction or mixed-number answer, and review only", () => {
    const rng = seededRng(18);
    for (let i = 0; i < 200; i++) {
      const made = makeCheck("I5_mixed_answer", rng);
      expect(Number.isInteger(valueOf(made.correct)), made.correct).toBe(false);
    }
    expect(IDEA_CHECKS.I5_mixed_answer.reviewOnly).toBe(true);
    expect(DIAGNOSTIC_CHECK_KEYS).not.toContain("I5_mixed_answer");
    expect(DIAGNOSTIC_CHECK_KEYS).toContain("I5_share_groups");
  });

  it("I8_left_over: the amount given away is never the amount left", () => {
    const rng = seededRng(49);
    for (let i = 0; i < 300; i++) {
      const made = makeCheck("I8_left_over", rng);
      const { N: total, a, d } = made.question.vars as { N: number; a: number; d: number };
      expect((a * total) / d).not.toBe(total - (a * total) / d);
    }
  });
});

describe("reasons and messages", () => {
  it("every reason choice has words in both languages; every check's kind has choices", () => {
    for (const code of Object.keys(REASON_IDEAS))
      for (const l of LANGS)
        expect(content.reasons.words[code as keyof typeof REASON_IDEAS]?.[l], code).toBeTruthy();
    for (const key of CHECK_KEYS)
      expect(content.reasons.forKind[IDEA_CHECKS[key].reasonKind], key).toBeDefined();
    for (const list of Object.values(content.reasons.forKind)) {
      expect(list).toContain("guessed");
      expect(list).toContain("another_way");
    }
  });

  it("no reason or message judges the child", () => {
    const words = [
      ...Object.values(content.reasons.words),
      ...Object.values(content.messages),
      content.reasons.title,
      content.reasons.intro,
    ];
    for (const w of words)
      expect(w.en.toLowerCase()).not.toMatch(/wrong|mistake|bad|careless|failed|silly|incorrect/);
    for (const w of words) expect(w.af.toLowerCase()).not.toMatch(/verkeerd|fout|sleg|dom/);
  });

  it("fill never leaves a blank", () => {
    expect(fill("{a}/{b}", { a: 1, b: 2 })).toBe("1/2");
    expect(() => fill("{a}/{b}", { a: 1 })).toThrow();
  });
});

describe("the review sheet", () => {
  it("docs/review/stage-49b-content.md and its pictures are up to date (npm run review:ideas)", async () => {
    const path = "docs/review/stage-49b-content.md";
    const names = Object.fromEntries(
      readDiagnosticFile("data/diagnostics/grade6_fractions.json").misconceptions.map((m) => [
        m.code,
        m.name,
      ]),
    );
    const sheet = ideasReviewSheet(content, "data/diagnostics/grade6_fractions_ideas.json", names);
    const made = await format(sheet.markdown, {
      ...((await resolveConfig(path)) ?? {}),
      filepath: path,
    });
    expect(readFileSync(path, "utf8")).toBe(made);
    const folder = join("docs/review", PICTURE_FOLDER);
    expect(readdirSync(folder).sort()).toEqual([...sheet.pictures.keys()].sort());
    for (const [name, svg] of sheet.pictures)
      expect(readFileSync(join(folder, name), "utf8"), name).toBe(svg);
  });
});
