/**
 * The fixes for the independent review of rc/journeys 8d42aac (22 December 2026), one test
 * each, on every journey file: B1 no answer in a picture before answering; B2 no "1 oranges"
 * or "There are 1."; B3-B5 hints and lesson words that fit every question of the kind; B6 a
 * worked step that teaches; C3 a source document per skill; N9-N11 the content options.
 */
import { describe, expect, it } from "vitest";
import { generateAny } from "@/diagnosis/registry";
import { messagesFor } from "@/i18n";
import { seededRng } from "@/practice/numbers";
import { runJourney } from "./fingerprint";
import { breakSecond, isLessonQuestion } from "./forms";
import { JOURNEYS, journeyByKey } from "./load";
import { leakOf } from "@/practice/picture-leaks";
import { answerInPicture } from "./validate";

const FORMS = JOURNEYS.flatMap((j) => j.file.forms.map((f) => ({ j, f })));
const ask = (form: string, seed: number, lang: "en" | "af" = "en") =>
  generateAny(form, {}, seededRng(seed), messagesFor(lang));
const plain = (t: string) => t.replace(/\u00a0/g, " ");
const joined = (t: string) => t.replace(/(\d)[ \u00a0](?=\d{3})/g, "$1");
const params = (id: string) => (id.startsWith("j-") ? {} : undefined);

describe("review B1: no picture shows the answer before answering", () => {
  it("the check sees a leak (a number line ending on the answer)", () => {
    const q = {
      type: "numeric",
      prompt: "3 + 2 = □",
      answer: "5",
      wrong: {},
      hint: "",
      workedStep: "",
      visual: { kind: "numberLine", numbers: [3, 5], step: 2, forwards: true },
    } as const;
    expect(answerInPicture(q as never)).not.toBeNull();
    expect(leakOf("add-subtract-within", q as never)).not.toBeNull();
  });

  it.each(FORMS.filter(({ f }) => f.template).map(({ f }) => [f.id]))("%s", (id) => {
    for (let seed = 1; seed <= 300; seed++)
      for (const lang of ["en", "af"] as const) {
        const q = generateAny(id, params(id), seededRng(seed), messagesFor(lang));
        expect(answerInPicture(q), `${id} seed ${seed}`).toBeNull();
        const template = JOURNEYS.flatMap((j) => j.file.forms).find((x) => x.id === id)!.template!;
        expect(leakOf(template, q as never), `${id} seed ${seed}`).toBeNull();
      }
  });
});

describe("review B2: no singular number with a plural word", () => {
  const stories = FORMS.filter(
    ({ f }) => f.template === "word-problem" || f.template === "count-objects",
  );
  it.each(stories.map(({ f }) => [f.id]))("%s", (id) => {
    for (let seed = 1; seed <= 300; seed++)
      for (const lang of ["en", "af"] as const) {
        const q = ask(id, seed, lang);
        expect(q.prompt).not.toMatch(/(?<![\d ]|R)1 (?!\d{3})[a-zA-Z]/);
        expect(q.workedStep).not.toMatch(/There are 1\.|Daar is 1\./);
      }
  });
});

describe("review B3-B5: hints and words that fit every question", () => {
  it("a missing-number take-away hint does not point the wrong way", () => {
    for (const id of ["j-g1-bond5-take", "j-g2-box20-take", "j-g2-bond10-take"]) {
      const q = ask(id, 3);
      expect(q.hint).toBe("Try a number. Is the number sentence right?");
      expect(ask(id, 3, "af").hint).toBe("Probeer 'n getal. Is die getallesin reg?");
    }
  });
  it("the distributive check's hint describes the distributive property", () => {
    expect(ask("j-g5-props", 1).hint).toBe("Which one multiplies each part by the same number?");
  });
  it("Grade 5 lesson B says 'break', as lesson A and the hints do", () => {
    const b = journeyByKey("grade5-multiply-3-by-2-digit").file.lessons[1].screens[0];
    expect(b.en).toMatch(/break 234 into/);
    expect(b.af).toMatch(/breek 234 op in/);
  });
});

describe("review B6: the Grade 5 worked step breaks the 2-digit number up", () => {
  it("234 × 12", () => {
    expect(plain(breakSecond("234 × 12 = □")!)).toBe(
      "234 × 12 = 234 × 10 + 234 × 2 = 2 340 + 468 = 2 808",
    );
  });
  it.each([["j-g5-mult"], ["j-g5-mult-check"]])("%s", (id) => {
    for (let seed = 1; seed <= 100; seed++) {
      const q = ask(id, seed);
      const [a, b] = joined(q.prompt).match(/\d+/g)!.map(Number);
      const tens = b - (b % 10);
      if (b % 10) expect(q.workedStep).toContain(`× ${tens} + `);
      expect(joined(q.workedStep)).toMatch(new RegExp(`= ${a * b}$`));
    }
  });
});

describe("review N9-N11: content options", () => {
  it("Grade 2 adding and taking away to 20 always cross a ten", () => {
    for (const id of ["j-g2-add20", "j-g2-sub20"])
      for (let seed = 1; seed <= 200; seed++) {
        const [, a, op, b] = /^(\d+) ([+−]) (\d+)/.exec(ask(id, seed).prompt)!;
        const [x, y] = [Number(a), Number(b)];
        expect(op === "+" ? (x % 10) + (y % 10) >= 10 : x % 10 < y % 10).toBe(true);
      }
  });
  it("Grade 5 stories multiply two numbers of 10 or more", () => {
    for (const id of ["j-g5-story", "j-g5-story-money"])
      for (let seed = 1; seed <= 200; seed++) {
        const s = joined(ask(id, seed).workedStep);
        const [, a, b] = /(\d+) × (\d+) =/.exec(s)!;
        expect(Number(a)).toBeGreaterThanOrEqual(10);
        expect(Number(b)).toBeGreaterThanOrEqual(10);
      }
  });
  it("Grade 4 place-value checks do not highlight the digit asked about", () => {
    for (const id of ["j-g4-digit", "j-g4-expand"])
      for (let seed = 1; seed <= 50; seed++)
        expect(JSON.stringify(ask(id, seed).visual ?? {})).not.toMatch(/highlightPlace/);
  });
});

describe("batch 2 (22 December 2026): review lessons applied up front", () => {
  it("Grade 7 percentage changes are worked to the new price", () => {
    for (const id of ["j-g7-pct-change", "j-g7-pct-problems"])
      for (let seed = 1; seed <= 200; seed++)
        for (const lang of ["en", "af"] as const) {
          const q = ask(id, seed, lang);
          const change = !/^(What|Wat) is/.test(q.prompt);
          expect(/[+−] [\d ]+ = [\d ]+\.$/.test(plain(q.workedStep)), q.prompt).toBe(change);
        }
  });
  it("the earlier skills of Grades 1, 3, 4 and 5 have lessons A and B, so a step back exists", () => {
    for (const key of [
      "grade1-add-subtract-to-5",
      "grade3-multiply-2-3-4-5",
      "grade4-add-subtract-4-digit",
      "grade5-multiply-3-by-2-digit",
      "grade6-add-subtract-6-digit",
      "grade7-percentages",
      "grade3-add-subtract-to-400",
      "grade4-divide-2-by-1-digit",
      "grade5-fractions-of-numbers",
      "grade7-input-output-rules",
      "grade1-add-subtract-to-15",
      "grade2-multiply-4-and-5",
      "grade4-multiply-2-by-2-digit",
    ]) {
      const j = journeyByKey(key);
      const target = j.file.skills.find((s) => s.kind === "target")!.code;
      expect(j.pack.earlierSkill(target), key).not.toBeNull();
    }
  });
});

describe("batch 3 (25 December 2026): review lessons applied up front", () => {
  const numbers = (t: string) => (joined(t).match(/\d+/g) ?? []).map(Number);
  it("Grade 7 table questions never use the lessons' own rules (+ 10 and + 15)", () => {
    for (const id of ["j-g7r-table", "j-g7r-table-far"])
      for (let seed = 1; seed <= 300; seed++) {
        const [, , add] = /(\d+) × □ \+ (\d+)/.exec(ask(id, seed).workedStep)!;
        expect(Number(add)).toBeGreaterThanOrEqual(1);
        expect(Number(add)).toBeLessThanOrEqual(9);
      }
  });
  it("Grade 4 and 5 sharing leaves nothing over, by a one-digit number", () => {
    for (const id of [
      "j-g4d-div",
      "j-g4d-div-check",
      "j-g4d-story",
      "j-g5f-div",
      "j-g5f-share-story",
    ])
      for (let seed = 1; seed <= 300; seed++) {
        const q = ask(id, seed);
        const [n, d] = numbers(q.prompt);
        expect(d, q.prompt).toBeLessThanOrEqual(9);
        expect(n / d, q.prompt).toBe(Number(q.answer));
      }
  });
  it("Grade 3 adding shows its parts, and taking away shows the check by adding back", () => {
    for (let seed = 1; seed <= 200; seed++) {
      const add = ask("j-g3b-add", seed);
      const [a, b] = numbers(add.prompt);
      expect(a + b).toBe(Number(add.answer));
      expect(add.workedStep, add.prompt).toMatch(/ \+ /);
      const sub = ask("j-g3b-sub", seed);
      const [x, y] = numbers(sub.prompt);
      expect(joined(sub.workedStep)).toContain(`Check: ${x - y} + ${y} = ${x}.`);
    }
  });
});

describe("batch 3 audit (25 December 2026)", () => {
  const nums = (t: string) => (joined(t).match(/\d+/g) ?? []).map(Number);
  const each = (id: string, check: (q: ReturnType<typeof ask>, lang: "en" | "af") => void) => {
    for (let seed = 1; seed <= 1500; seed++)
      for (const lang of ["en", "af"] as const) check(ask(id, seed, lang), lang);
  };

  it("1. Grade 5: a child who only divides by the denominator is never counted as able", () => {
    const j = journeyByKey("grade5-fractions-of-numbers");
    const divideOnly = (c: { question: ReturnType<typeof ask>; form: string }) => {
      const q = c.question;
      const step = /^(\d+) ÷ (\d+) = (\d+), (?:and|en) /.exec(joined(q.workedStep));
      return step && q.type === "numeric" ? step[3] : q.answer; // right everywhere else
    };
    for (let seed = 1; seed <= 400; seed++) {
      const { trace } = runJourney(
        j.pack,
        "FRA5-OFNUM",
        divideOnly as never,
        seed,
        seed % 2 ? "af" : "en",
        true,
      );
      const kinds = trace.decisions.map((d) => d.kind as string);
      expect(kinds).not.toContain("independent-confirmed");
      expect(kinds.filter((k) => k.startsWith("remembered"))).toEqual([]);
      expect(kinds).not.toContain("explanation-worked");
    }
  }, 120_000);
  it("1. Grade 5: every fraction question needs more than one part, stories too", () => {
    for (const id of ["j-g5f-of", "j-g5f-words", "j-g5f-check", "j-g5f-story", "j-g5f-story-money"])
      each(id, (q) => {
        const [n, d, one, , k, ans] = nums(q.workedStep);
        expect([one * d, one * k, String(ans)]).toEqual([n, ans, q.answer]);
        expect(k, q.prompt).toBeGreaterThanOrEqual(2);
        expect(d, q.prompt).toBeGreaterThanOrEqual(3);
        if (id !== "j-g5f-words") expect(q.prompt).toContain(`${k}/${d}`);
        expect(joined(q.prompt)).toMatch(new RegExp(`(?<!\\d)${n}(?!\\d)`));
        expect(q.prompt).not.toMatch(/[{}]/);
      });
  });
  it("2. Grade 7 Afrikaans says insetwaarde and uitsetwaarde", () => {
    const { file } = journeyByKey("grade7-input-output-rules");
    const words = [
      ...file.skills.map((s) => s.childNameAf),
      ...file.lessons.flatMap((l) => l.screens.map((s) => s.af)),
    ].join(" ");
    expect(words).toMatch(/insetwaarde/);
    expect(words).not.toMatch(/invoer|uitvoer/i);
  });
  it("3. Grade 4: inverse questions divide 10 or more; no '1 groups of'", () => {
    each("j-g4d-inverse", (q) => {
      const [, n, d] = /^(\d+) ÷ (\d+) = □$/.exec(q.prompt)!;
      expect(Number(n)).toBeGreaterThanOrEqual(10);
      expect(Number(n) / Number(d)).toBe(Number(q.answer));
    });
    for (const id of ["j-g4d-inverse", "j-g4d-facts", "j-g5f-facts"])
      each(id, (q) => expect(q.workedStep).not.toMatch(/\b1 (groups|groepe)\b/));
  });
  it("4. Grade 7: no question a lesson answers", () => {
    const { file } = journeyByKey("grade7-input-output-rules");
    expect(isLessonQuestion("If x = 4, what is 3x + 10?", file.lessonQuestions!)).toBe(true);
    expect(isLessonQuestion("If x = 4, what is 3x + 11?", file.lessonQuestions!)).toBe(false);
    expect(isLessonQuestion("As x = 4, wat is 3x + 10?", file.lessonQuestions!)).toBe(true);
    each("j-g7r-formula", (q) => expect(q.prompt).not.toMatch(/3x \+ 10\?|2x \+ 15\?/));
    each("j-g7r-next", (q) => expect(q.prompt).not.toContain("7, 11, 15, 19, □"));
    const said = file.lessons.flatMap((l) => l.screens.map((s) => s.en)).join(" ");
    expect(said).not.toMatch(/× 6 = 30/);
  });
  it("re-check: Grade 4 and 5 sharing stories divide 10 or more, with an answer of 2 or more", () => {
    for (const id of ["j-g4d-story", "j-g4d-story-money", "j-g4d-measure", "j-g5f-share-story"])
      each(id, (q) => {
        const [n, d, ans] = nums(q.workedStep);
        expect(n, q.prompt).toBeGreaterThanOrEqual(10);
        expect(ans, q.prompt).toBeGreaterThanOrEqual(2);
        expect([n / d, String(ans)]).toEqual([ans, q.answer]);
      });
  });
  it("re-check: no question on a result the lessons show", () => {
    each("j-g3b-tens-ones", (q) => expect(q.prompt).not.toMatch(/\b(25|27|28|42|43|78) =/));
    each("j-g3b-change", (q) => {
      const [a, b, paid] = nums(q.prompt);
      expect(a + b, q.prompt).toBeGreaterThan(99);
      expect(paid).toBe(200);
    });
    each("j-g3b-change", (q, lang) => {
      const [a, b, paid] = nums(q.prompt);
      expect(Math.min(a, b), q.prompt).toBeGreaterThanOrEqual(40);
      expect(q.prompt).not.toMatch(/pen|ruler|apple|juice|pie|appel|sappie|liniaal|pastei/);
      expect(joined(q.workedStep)).toBe(
        `R${a} + R${b} = R${a + b}. R${paid} − R${a + b} = R${q.answer} ${lang === "en" ? "change" : "kleingeld"}.`,
      );
      expect(paid - a - b).toBe(Number(q.answer));
    });
    each("j-g4d-div-check", (q) => expect(Number(q.answer)).toBeGreaterThanOrEqual(10));
    for (const id of ["j-g5f-of", "j-g5f-words", "j-g5f-check", "j-g5f-story", "j-g5f-story-money"])
      each(id, (q) => expect(nums(q.workedStep)[2], q.prompt).toBeGreaterThanOrEqual(2));
    each("j-g7r-times-table", (q) => {
      const v = q.visual as unknown as { columns: string[][] };
      expect(v.columns[0]).not.toEqual(["1", "6"]);
    });
    const tables = new Set<string>();
    each("j-g7r-times-table", (q) => void tables.add(q.workedStep.replace(/^.*?(?=\d)/, "")));
    expect(tables.size).toBeGreaterThanOrEqual(2 * 35); // English and Afrikaans
    for (const id of ["j-g7r-table", "j-g7r-table-far", "j-g7r-times-table"])
      expect(ask(id, 1, "af").hint).toMatch(/Invoer is die insetwaarde, uitvoer die uitsetwaarde/);
  });
  it("5. Grade 7: both lessons show × then + and + then ×, and patterns going up and down", () => {
    const { file } = journeyByKey("grade7-input-output-rules");
    for (const l of file.lessons) {
      const said = l.screens.map((s) => s.en).join(" ");
      if (l.skill === "FUN7-RULE") {
        expect(said).toMatch(/flow diagram/);
        expect(said).toMatch(l.explanation === 1 ? /4 × 5 = 20.*4 \+ 3 = 7/ : /8 \+ 2 = 10.*8 × 6/);
      } else expect(said).toMatch(l.explanation === 1 ? /22 − 6 = 16/ : /90 − 4 × 8 = 58/);
    }
  });
  it("6. Grade 3: adding and taking away to 400 always has a number past 99", () => {
    for (const id of ["j-g3b-add", "j-g3b-sub", "j-g3b-box", "j-g3b-story", "j-g3b-story-money"])
      each(id, (q) => {
        const all = [...nums(q.prompt), Number(q.answer)];
        expect(Math.max(...all), q.prompt).toBeGreaterThan(99);
        expect(Math.max(...all), q.prompt).toBeLessThanOrEqual(400);
      });
  });
  it("7. Grade 3: change questions never pay with R500", () => {
    each("j-g3b-change", (q) => expect(Math.max(...nums(q.prompt))).toBeLessThanOrEqual(200));
  });
});

describe("batch 4 (26 December 2026): review lessons applied up front", () => {
  const nums = (t: string) => (joined(t).match(/\d+/g) ?? []).map(Number);
  const each = (id: string, check: (q: ReturnType<typeof ask>) => void) => {
    for (let seed = 1; seed <= 600; seed++)
      for (const lang of ["en", "af"] as const) check(ask(id, seed, lang));
  };
  /** Every decision of 200 whole journeys for a made-up child who answers with one habit. */
  const decisions = (key: string, skill: string, answer: (q: ReturnType<typeof ask>) => string) => {
    const kinds = new Set<string>();
    for (let seed = 1; seed <= 200; seed++) {
      const { trace } = runJourney(
        journeyByKey(key).pack,
        skill,
        ((c: { question: ReturnType<typeof ask> }) => answer(c.question)) as never,
        seed,
        seed % 2 ? "af" : "en",
        true,
      );
      for (const d of trace.decisions) kinds.add(d.kind);
    }
    return [...kinds];
  };

  it("every number stays inside the skill's own range", () => {
    for (const key of [
      "grade1-add-subtract-to-15",
      "grade2-multiply-4-and-5",
      "grade4-multiply-2-by-2-digit",
    ]) {
      const { file } = journeyByKey(key);
      for (const f of file.forms) {
        const max = file.skills.find((s) => s.code === f.skill)!.range!.max;
        each(f.id, (q) => {
          for (const n of [...nums(q.prompt), Number(q.answer)])
            if (!Number.isNaN(n)) expect(n, `${f.id}: ${q.prompt}`).toBeLessThanOrEqual(max);
        });
      }
    }
  });
  it("Grade 2 asks mostly × 4 in two kinds and × 5 in the other two, never '1 groups of'", () => {
    for (const [id, table, other] of [
      ["j-g2m-times4", 4, 5],
      ["j-g2m-story-money", 4, 2],
      ["j-g2m-times5", 5, 4],
      ["j-g2m-story", 5, 2],
    ] as const) {
      let main = 0;
      each(id, (q) => {
        const b = Number(/× (\d+) = /.exec(`${q.prompt} ${q.workedStep}`)![1]);
        expect([table, other], q.prompt).toContain(b);
        if (b === table) main++;
      });
      expect(main / 1200, id).toBeGreaterThan(0.7);
    }
    for (const id of ["j-g2m-times4", "j-g2m-times5", "j-g4m-facts"])
      each(id, (q) => expect(q.workedStep).not.toMatch(/\b1 (groups|groepe)\b/));
  });
  it("Grade 4: only tens × tens and ones × ones is never counted as able", () => {
    const partsOnly = (q: ReturnType<typeof ask>) => {
      const [a, b] = nums(q.prompt);
      if (!(a >= 10 && b >= 10 && a * b === Number(q.answer))) return q.answer;
      return String((a - (a % 10)) * (b - (b % 10)) + (a % 10) * (b % 10));
    };
    const kinds = decisions("grade4-multiply-2-by-2-digit", "MUL4-2BY2", partsOnly);
    expect(kinds).toContain("switched-method");
    for (const k of ["independent-confirmed", "explanation-worked", "remembered"])
      expect(kinds).not.toContain(k);
  }, 120_000);
  /** The numbers and sign of a plain sum or, for a story, of its worked step. */
  const sumOf = (q: ReturnType<typeof ask>) => {
    if (q.prompt.includes("□") && !/ = □$/.test(q.prompt)) return null;
    const m = /(\d+) ([+−×]) (\d+) = /.exec(joined(`${q.prompt} ${q.workedStep}`));
    return m && { a: Number(m[1]), op: m[2], b: Number(m[3]), story: !q.prompt.includes("□") };
  };
  // One wrong habit, right everywhere else (review of batch 4): it must never look like one slip.
  it.each<[string, string, string, (q: ReturnType<typeof ask>) => string]>([
    ...(
      [
        ["always wrong in plain + (9 + 4 -> 14)", "+", (_a, _b, right) => right + 1],
        ["subtracts in plain + (9 + 4 -> 5)", "+", (a, b) => Math.abs(a - b)],
        ["always wrong in plain − (12 − 5 -> 8)", "−", (_a, _b, right) => right + 1],
        ["adds in plain − (12 − 5 -> 17)", "−", (a, b) => a + b],
      ] as [string, string, (a: number, b: number, right: number) => number][]
    ).map(([name, op, says]): [string, string, string, (q: ReturnType<typeof ask>) => string] => [
      `Grade 1: ${name}`,
      "grade1-add-subtract-to-15",
      "ADD1-TO15",
      (q) => {
        const s = sumOf(q);
        return s?.op === op && !s.story ? String(says(s.a, s.b, Number(q.answer))) : q.answer;
      },
    ]),
    [
      "Grade 1: adds in every story (has 7, gives 2 away -> 9)",
      "grade1-add-subtract-to-15",
      "ADD1-TO15",
      (q) => {
        const s = sumOf(q);
        return s?.story ? String(s.a + s.b) : q.answer;
      },
    ],
    [
      "Grade 2: reads × as + in plain sums (7 × 5 -> 12)",
      "grade2-multiply-4-and-5",
      "MUL2-BY4AND5",
      (q) => {
        const s = sumOf(q);
        return s?.op === "×" && !s.story ? String(s.a + s.b) : q.answer;
      },
    ],
  ])(
    "never counted as able. %s",
    (_, key, skill, answer) => {
      let wrong = 0;
      const kinds = decisions(key, skill, (q) => {
        const a = answer(q);
        if (a !== q.answer) wrong++;
        return a;
      });
      expect(wrong).toBeGreaterThan(100); // the made-up child really has the habit
      for (const k of ["independent-confirmed", "remembered"]) expect(kinds).not.toContain(k);
    },
    240_000,
  );
  it.each([4, 5])(
    "Grade 2: one group short in × %s only is rarely counted as able (honest limit, in teacherReview)",
    (n) => {
      // 400 journeys on 26 December 2026: 8 for × 4, 2 for × 5 (301 for × 4 before the review).
      let able = 0;
      for (let seed = 1; seed <= 100; seed++) {
        const { trace } = runJourney(
          journeyByKey("grade2-multiply-4-and-5").pack,
          "MUL2-BY4AND5",
          ((c: { question: ReturnType<typeof ask> }) => {
            const s = sumOf(c.question);
            return s?.op === "×" && s.b === n ? String((s.a - 1) * n) : c.question.answer;
          }) as never,
          seed,
          seed % 2 ? "af" : "en",
          true,
        );
        if (trace.decisions.some((d) => d.kind === "independent-confirmed")) able++;
      }
      expect(able).toBeLessThanOrEqual(4);
    },
    240_000,
  );
  it("Grade 1: the target asks no box sums and no adding stories (left out of the claim)", () => {
    const { file } = journeyByKey("grade1-add-subtract-to-15");
    for (const f of file.forms.filter((x) => x.skill === "ADD1-TO15"))
      each(f.id, (q) => {
        if (q.prompt.includes("□")) expect(q.prompt).toMatch(/^\d+ [+−] \d+ = □$/);
        else expect(sumOf(q)?.op, q.prompt).toBe("−");
      });
  });
  it("a child who answers right is counted as able in every journey (Grades 1, 2 and 4)", () => {
    for (const [key, skill] of [
      ["grade1-add-subtract-to-15", "ADD1-TO15"],
      ["grade2-multiply-4-and-5", "MUL2-BY4AND5"],
      ["grade4-multiply-2-by-2-digit", "MUL4-2BY2"],
    ])
      for (let seed = 1; seed <= 100; seed++) {
        const j = journeyByKey(key).pack;
        const right = (c: { question: ReturnType<typeof ask> }) => c.question.answer;
        const { trace } = runJourney(j, skill, right as never, seed, seed % 2 ? "af" : "en", true);
        expect(trace.decisions.map((d) => d.kind)).toContain("independent-confirmed");
      }
  }, 120_000);
});

describe("batch 2 review B1: no broken words in any journey question", () => {
  // The journeys' own kinds (templates and j- generators); D1-D3 check-up kinds are frozen.
  it.each(FORMS.filter(({ f }) => f.template || f.id.startsWith("j-")).map(({ f }) => [f.id]))(
    "%s",
    (id) => {
      for (let seed = 1; seed <= 300; seed++)
        for (const lang of ["en", "af"] as const) {
          const q = ask(id, seed, lang);
          const choices = q.type === "multiple_choice" ? q.choices.map((c) => c.label) : [];
          expect([q.prompt, q.workedStep, q.hint, ...choices].join(" | ")).not.toMatch(
            /undefined|NaN|\bnull\b|\[object/,
          );
        }
    },
  );
});
