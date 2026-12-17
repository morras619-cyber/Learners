/**
 * Tap questions (Stage 25a): every format marks right only for its key, wrong for every other
 * markable answer, and refuses anything it cannot read. Every real question file passes the
 * checks, and its words follow the child-screen rules.
 */
import { readFileSync } from "node:fs";
import { format, resolveConfig } from "prettier";
import { describe, expect, it } from "vitest";
import { questionFiles } from "@/db/seed";
import {
  answerInWords,
  fileProblems,
  markAnswer,
  markKey,
  questionProblems,
  rightAnswer,
  wrongAnswer,
  type MarkKey,
  type QuestionDef,
  type QuestionFile,
} from "./formats";
import {
  fromStored,
  parseQuestionFile,
  readQuestionFile,
  QuestionImportError,
  storedContent,
} from "./import";
import { PICTURES, PICTURES_AF, pictureName } from "./pictures";
import { clipId, clipUrl, readWithChildNote } from "./read-aloud";
import { questionSheet, sheetPath } from "./review-sheet";

const block = (options?: Record<string, string>, extra: object = {}) => ({
  prompt: "A question for testing?",
  ...(options && { options }),
  hint: "A hint here.",
  why: "Because it is so.",
  ...extra,
});
const both = (options?: Record<string, string>, extra: object = {}) => ({
  en: block(options, extra),
  af: block(
    options && Object.fromEntries(Object.entries(options).map(([k, v]) => [k, `af ${v}`])),
    extra,
  ),
});
const ABC = { a: "one", b: "two", c: "three" };
const ABCD = { ...ABC, d: "four" };

const QUESTIONS: Record<string, QuestionDef> = {
  choose_one: {
    id: "T-1",
    objective: "X",
    format: "choose_one",
    ...both(ABC),
    answer: "b",
    mixUps: { a: "SOME_MIX_UP" },
  },
  choose_all: {
    id: "T-2",
    objective: "X",
    format: "choose_all",
    ...both(ABCD),
    answer: ["a", "c"],
  },
  best_explanation: {
    id: "T-3",
    objective: "X",
    format: "best_explanation",
    ...both(ABC),
    answer: "a",
    mixUps: { b: "MIX_B", c: "MIX_C" },
  },
  order: {
    id: "T-4",
    objective: "X",
    format: "order",
    ...both(ABCD),
    answer: ["c", "a", "d", "b"],
  },
  match: {
    id: "T-5",
    objective: "X",
    format: "match",
    ...both(ABC, { targets: { "1": "x", "2": "y", "3": "z" } }),
    answer: { a: "2", b: "3", c: "1" },
  },
  word_bank: {
    id: "T-6",
    objective: "X",
    format: "word_bank",
    en: { ...block(ABC), prompt: "Plants are ___ things." },
    af: { ...block(ABC), prompt: "Plante is ___ dinge." },
    answer: "c",
  },
  true_false: {
    id: "T-7",
    objective: "X",
    format: "true_false",
    ...both(),
    answer: "false",
    mixUps: { true: "BELIEVES_IT" },
  },
  spell: {
    id: "T-8",
    objective: "X",
    format: "spell",
    ...both(),
    answer: "colour",
    accept: ["color"],
    wordLanguage: "en",
  },
  build_word: {
    id: "T-9",
    objective: "X",
    format: "build_word",
    ...both(undefined, { options: { a: "c", b: "a", c: "t", d: "s" } }),
    answer: "cat",
  },
};

/** Every answer a child could build by tapping, for small questions. */
function everyTapAnswer(k: MarkKey): string[] {
  const subsets = (xs: string[]): string[][] =>
    xs.length === 0 ? [[]] : subsets(xs.slice(1)).flatMap((s) => [s, [xs[0], ...s]]);
  const perms = (xs: string[]): string[][] =>
    xs.length <= 1
      ? [xs]
      : xs.flatMap((x, i) => perms(xs.filter((_, j) => j !== i)).map((p) => [x, ...p]));
  switch (k.format) {
    case "choose_all":
      return subsets(k.keys)
        .filter((s) => s.length > 0)
        .map((s) => s.join(","));
    case "order":
      return perms(k.keys).map((p) => p.join(","));
    case "match":
      return perms(k.targets!).map((p) => k.keys.map((l, i) => `${l}:${p[i]}`).join(","));
    case "spell":
      return [];
    case "build_word":
      return subsets(k.keys)
        .filter((s) => s.length > 0)
        .flatMap(perms)
        .map((p) => p.join(","));
    default:
      return k.keys;
  }
}

describe("the example questions pass the checks", () => {
  for (const [name, q] of Object.entries(QUESTIONS)) {
    it(name, () => expect(questionProblems(q)).toEqual([]));
  }
});

describe("marking: right only for the key, wrong for every other answer", () => {
  for (const [name, q] of Object.entries(QUESTIONS)) {
    it(name, () => {
      const k = markKey(q);
      expect(markAnswer(k, rightAnswer(k)).status).toBe("right");
      expect(markAnswer(k, wrongAnswer(k)).status).toBe("wrong");
      const all = everyTapAnswer(k);
      const rights = all.filter((a) => markAnswer(k, a).status === "right");
      expect(rights.length, "exactly one tap answer is right").toBe(all.length ? 1 : 0);
      for (const a of all) expect(markAnswer(k, a).status).not.toBe("unmarkable");
    });
  }

  it("choose all: any order is the same answer, stored sorted", () => {
    const k = markKey(QUESTIONS.choose_all);
    expect(markAnswer(k, "c,a")).toEqual({ status: "right", given: "a,c" });
    expect(markAnswer(k, "a")).toEqual({ status: "wrong", given: "a" });
    expect(markAnswer(k, "a,b,c")).toEqual({ status: "wrong", given: "a,b,c" });
  });

  it("order: the order matters", () => {
    const k = markKey(QUESTIONS.order);
    expect(markAnswer(k, "c,a,d,b").status).toBe("right");
    expect(markAnswer(k, "a,c,d,b")).toEqual({ status: "wrong", given: "a,c,d,b" });
  });

  it("match: pairs in any order, stored by the left key", () => {
    const k = markKey(QUESTIONS.match);
    expect(markAnswer(k, "c:1,a:2,b:3")).toEqual({ status: "right", given: "a:2,b:3,c:1" });
  });

  it("one-tap formats report the mix-up of the wrong option tapped", () => {
    expect(markAnswer(markKey(QUESTIONS.choose_one), "a")).toEqual({
      status: "wrong",
      given: "a",
      mixUp: "SOME_MIX_UP",
    });
    expect(markAnswer(markKey(QUESTIONS.choose_one), "c")).toEqual({ status: "wrong", given: "c" });
    expect(markAnswer(markKey(QUESTIONS.true_false), "true").status).toBe("wrong");
    expect(markAnswer(markKey(QUESTIONS.true_false), "true")).toHaveProperty(
      "mixUp",
      "BELIEVES_IT",
    );
  });

  it("spell: case and spaces around do not matter; a listed spelling is accepted", () => {
    const k = markKey(QUESTIONS.spell);
    expect(markAnswer(k, "Colour ")).toEqual({ status: "right", given: "colour" });
    expect(markAnswer(k, "color").status).toBe("right");
    expect(markAnswer(k, "colur")).toEqual({ status: "wrong", given: "colur" });
    // Afrikaans letters are letters.
    expect(markAnswer({ ...k, answer: "môre" }, "MÔRE").status).toBe("right");
  });
});

describe("marking: anything the code cannot read is never counted", () => {
  const cases: Record<string, string[]> = {
    choose_one: ["", "d", "B", "a,b", "a ", "1", "<script>"],
    choose_all: ["", "a,a", "a,,c", "a,z", "A,c", "a c"],
    best_explanation: ["", "z", "a,b"],
    order: ["", "c,a,d", "c,a,d,b,b", "c,a,d,z", "c;a;d;b"],
    match: ["", "a:2,b:3", "a:2,b:2,c:1", "a:2,b:3,c:9", "a-2,b-3,c-1", "a:2,a:3,c:1"],
    word_bank: ["", "d", "x"],
    true_false: ["", "yes", "TRUE", "1"],
    spell: ["", "col our", "colour1", "colour!", "a".repeat(21), "two words", "<b>"],
  };
  for (const [name, answers] of Object.entries(cases)) {
    it(name, () => {
      const k = markKey(QUESTIONS[name]);
      for (const a of answers)
        expect(markAnswer(k, a), JSON.stringify(a)).toEqual({ status: "unmarkable" });
    });
  }
  it("over 50 characters is refused before anything else", () => {
    expect(markAnswer(markKey(QUESTIONS.choose_one), "a".repeat(51))).toEqual({
      status: "unmarkable",
    });
  });
});

describe("the checks refuse a badly made question", () => {
  const cases: [string, QuestionDef, RegExp][] = [
    [
      "languages with different options",
      { ...QUESTIONS.choose_one, af: block({ a: "x", b: "y" }) },
      /different keys/,
    ],
    ["answer not an option", { ...QUESTIONS.choose_one, answer: "z" }, /one of the option keys/],
    [
      "too few options",
      { ...QUESTIONS.choose_one, ...both({ a: "x" }), answer: "a" },
      /2-4 options/,
    ],
    [
      "two options the same",
      { ...QUESTIONS.choose_one, ...both({ a: "same", b: "same", c: "other" }) },
      /two options are the same/,
    ],
    [
      "choose all with every option right",
      { ...QUESTIONS.choose_all, answer: ["a", "b", "c", "d"] },
      /at least one/,
    ],
    [
      "order missing a key",
      { ...QUESTIONS.order, answer: ["a", "b", "c"] },
      /every option key once/,
    ],
    [
      "match pairing two with one target",
      { ...QUESTIONS.match, answer: { a: "1", b: "1", c: "2" } },
      /different target/,
    ],
    ["word bank without a gap", { ...QUESTIONS.word_bank, af: block(ABC) }, /exactly one gap/],
    ["true/false with options", { ...QUESTIONS.true_false, ...both(ABC) }, /has no options/],
    ["true/false answer", { ...QUESTIONS.true_false, answer: "yes" }, /"true" or "false"/],
    ["spell with a space", { ...QUESTIONS.spell, answer: "two words" }, /one lower-case word/],
    ["spell in capitals", { ...QUESTIONS.spell, answer: "Colour" }, /one lower-case word/],
    ["spell without a language", { ...QUESTIONS.spell, wordLanguage: undefined }, /wordLanguage/],
    [
      "mix-up on the right option",
      { ...QUESTIONS.choose_one, mixUps: { b: "MIX" } },
      /not a wrong option/,
    ],
    [
      "mix-up on a format with many taps",
      { ...QUESTIONS.order, mixUps: { a: "MIX" } },
      /cannot name mix-ups/,
    ],
    [
      "best explanation without a mix-up for a wrong option",
      { ...QUESTIONS.best_explanation, mixUps: { b: "MIX_B" } },
      /"c" needs a mix-up/,
    ],
  ];
  for (const [name, q, problem] of cases) {
    it(name, () => expect(questionProblems(q).join("; ")).toMatch(problem));
  }

  const file = (questions: QuestionDef[], extra: Partial<QuestionFile> = {}): QuestionFile => ({
    curriculumVersion: "2026 ATP",
    subject: "NST",
    grade: 6,
    mixUps: { SOME_MIX_UP: { en: "Thinks so.", af: "Dink so." } },
    passages: {},
    questions,
    classroomOnly: [],
    superseded: [],
    ...extra,
  });

  it("a file: the same id twice, an unexplained mix-up, a duplicate question", () => {
    const q = QUESTIONS.choose_one;
    expect(fileProblems(file([q]))).toEqual([]);
    const problems = fileProblems(
      file([q, { ...q, mixUps: { a: "NOT_EXPLAINED" } }], { mixUps: {} }),
    ).join("\n");
    expect(problems).toMatch(/id is used twice/);
    expect(problems).toMatch(/same question twice/);
    expect(problems).toMatch(/NOT_EXPLAINED is not explained/);
  });

  it("a file: an objective cannot have questions and be classroom only", () => {
    expect(
      fileProblems(
        file([QUESTIONS.choose_one], { classroomOnly: [{ objective: "X", why: "Dancing." }] }),
      ),
    ).toEqual(["X has questions and is classroom only"]);
  });

  it("a file: a superseded question is replaced by a question of the same objective in the file", () => {
    const q = QUESTIONS.choose_one;
    const old = `${q.objective}-Q9`;
    const ok = { id: old, by: q.id, why: "Marking corrected." };
    expect(fileProblems(file([q], { superseded: [ok] }))).toEqual([]);
    const problems = fileProblems(
      file([q], {
        superseded: [
          { id: q.id, by: q.id, why: "x" },
          ok,
          ok,
          { id: "OTHER-Q1", by: "MISSING-Q1", why: "x" },
        ],
      }),
    ).join("\n");
    expect(problems).toMatch(/still a question in this file/);
    expect(problems).toMatch(/listed twice/);
    expect(problems).toMatch(/MISSING-Q1 is not a question in this file/);
    const otherObjective = fileProblems(
      file(
        [
          q,
          {
            ...q,
            id: "Z-OTHER-Q1",
            objective: "Z-OTHER",
          },
        ],
        {
          superseded: [{ id: old, by: "Z-OTHER-Q1", why: "x" }],
        },
      ),
    ).join("\n");
    expect(otherObjective).toMatch(/must belong to the same objective/);
  });

  it("parsing refuses unknown fields and bad keys, with a readable message", () => {
    const base = file([QUESTIONS.choose_one]);
    expect(() => parseQuestionFile({ ...base, extra: 1 })).toThrow(QuestionImportError);
    const badKey = { ...QUESTIONS.choose_one, ...both({ "A,b": "x", b: "y" }) };
    expect(() => parseQuestionFile(file([badKey]))).toThrow(/Not a question file/);
  });
});

describe("language subjects are written in their own language only (Stage 27c)", () => {
  const q = { ...QUESTIONS.choose_one };
  const english = { en: q.en, af: undefined };
  const base = {
    curriculumVersion: "2026 ATP",
    subject: "ENGHL",
    grade: 6,
    language: "en",
    mixUps: { SOME_MIX_UP: { en: "Thinks so." } },
    questions: [{ ...q, ...english }],
  };

  it("one block per question is enough; the same words are used in both app languages", () => {
    const parsed = parseQuestionFile(base);
    expect(parsed.questions[0].af).toEqual(q.en);
    expect(parsed.mixUps.SOME_MIX_UP.af).toBe("Thinks so.");
  });

  it("a second language block, a missing or wrong language, or one on another subject is refused", () => {
    expect(() => parseQuestionFile({ ...base, questions: [q] })).toThrow(/own language only/);
    expect(() => parseQuestionFile({ ...base, language: undefined })).toThrow(/language subject/);
    expect(() => parseQuestionFile({ ...base, language: "af" })).toThrow(QuestionImportError);
    expect(() => parseQuestionFile({ ...base, subject: "NST" })).toThrow(/only language subjects/);
  });
});

describe("reading passages (Stage 28a)", () => {
  const q = { ...QUESTIONS.choose_one, passage: "story-1" };
  const passage = {
    title: "The lost dog",
    text: "Sipho looked everywhere.\n\nThen he heard a bark.",
  };
  const base = {
    curriculumVersion: "2026 ATP",
    subject: "ENGHL",
    grade: 6,
    language: "en",
    mixUps: { SOME_MIX_UP: { en: "Thinks so." } },
    passages: { "story-1": { en: passage } },
    questions: [{ ...q, af: undefined }],
  };

  it("a question can use a passage; it is stored with the question", () => {
    const file = parseQuestionFile(base);
    expect(file.passages["story-1"].af).toEqual(passage);
    expect(storedContent(file.questions[0], file).passageText).toEqual({
      en: passage,
      af: passage,
    });
    expect(fromStored("X", "Y", storedContent(file.questions[0], file))).not.toHaveProperty(
      "passageText",
    );
  });

  it("a missing passage, an unused one or a bad id is refused", () => {
    expect(() => parseQuestionFile({ ...base, passages: {} })).toThrow(/not in "passages"/);
    expect(() =>
      parseQuestionFile({ ...base, passages: { ...base.passages, spare: { en: passage } } }),
    ).toThrow(/spare is not used/);
    expect(() =>
      parseQuestionFile({ ...base, questions: [{ ...q, af: undefined, passage: "Bad Id" }] }),
    ).toThrow(/Not a question file/);
  });
});

it("the right answer in words, for 'The answer is ...'", () => {
  const labels = { true: "True", false: "False" };
  expect(answerInWords(QUESTIONS.choose_all, "en", labels)).toBe("one, three");
  expect(answerInWords(QUESTIONS.order, "af", labels)).toBe("af three → af one → af four → af two");
  expect(answerInWords(QUESTIONS.match, "en", labels)).toBe("one – y; two – z; three – x");
  expect(answerInWords(QUESTIONS.true_false, "en", labels)).toBe("False");
  expect(answerInWords(QUESTIONS.spell, "af", labels)).toBe("colour");
});

describe("every question file in data/questions", () => {
  const files = questionFiles();
  const LABELS = {
    en: /\b(needs help|weak|wrong|fail(ed)?|stupid|silly)\b/i,
    af: /\b(hulp nodig|swak|verkeerd|gedruip|dom)\b/i,
  };

  it("there are question files", () => expect(files.length).toBeGreaterThan(0));

  for (const path of files) {
    describe(path, () => {
      const f = readQuestionFile(path); // throws on any problem

      it("every question marks its key right and a wrong answer wrong", () => {
        for (const q of f.questions) {
          const k = markKey(q);
          expect(markAnswer(k, rightAnswer(k)).status, q.id).toBe("right");
          expect(markAnswer(k, wrongAnswer(k)).status, q.id).toBe("wrong");
          const all = everyTapAnswer(k);
          const rights = all.filter((a) => markAnswer(k, a).status === "right").length;
          // Make the word: two tiles with the same letter ("t" in tent) are both right.
          if (q.format === "build_word") expect(rights, q.id).toBeGreaterThanOrEqual(1);
          else expect(rights, q.id).toBe(all.length ? 1 : 0);
        }
      });

      it("ids and objectives belong to the file's subject and grade", () => {
        const prefix = `${f.subject}-G${f.grade}-`;
        for (const q of f.questions) {
          expect(q.objective.startsWith(prefix), q.id).toBe(true);
          expect(q.id.startsWith(`${q.objective}-Q`), q.id).toBe(true);
        }
      });

      it("child-screen words: no labels about the child, no scores", () => {
        for (const q of f.questions) {
          for (const lang of ["en", "af"] as const) {
            const b = q[lang];
            for (const t of [b.prompt, b.hint, b.why]) {
              expect(t, `${q.id} ${lang}`).not.toMatch(LABELS[lang]);
              expect(t, `${q.id} ${lang}`).not.toMatch(/%/);
            }
          }
        }
      });
    });
  }
});

describe("Life Skills and Life Orientation never ask about the child's own life (Stages 38-39)", () => {
  // Questions are about ideas and made-up people, never the child's own feelings, body,
  // family or home. A teacher or parent talks about those, not a tap question.
  const ASKS_ABOUT_CHILD = {
    en: /\b(do|did|have|are|were) you\b|\bhow (do|did) you feel\b|\byour (family|home|house|parents?|mother|father|mom|mum|dad|body|feelings?)\b/i,
    af: /\b(voel jy|het jy|is jy|was jy)\b|\bjou (gesin|familie|huis|ouers?|ma|pa|liggaam|gevoelens?)\b/i,
  };
  const files = questionFiles().filter((p) => /\/(ls|lo)\/grade[1-7]\.json$/.test(p));

  it("finds the Grade 1-6 Life Skills and Grade 7 LO files (Stage 39: Grades 1-3)", () =>
    expect(files).toHaveLength(7));

  it.each(files)("%s", (path) => {
    const f = readQuestionFile(path);
    const found: string[] = [];
    for (const q of f.questions) {
      for (const lang of ["en", "af"] as const) {
        const b = q[lang];
        if (!b) continue;
        const texts = [
          b.prompt,
          ...Object.values(b.options ?? {}),
          ...Object.values(b.targets ?? {}),
        ];
        for (const t of texts)
          if (ASKS_ABOUT_CHILD[lang].test(String(t))) found.push(`${q.id} ${lang}: ${t}`);
      }
    }
    expect(found).toEqual([]);
  });

  it("the check catches a question about the child", () => {
    expect(ASKS_ABOUT_CHILD.en.test("How do you feel when you are sad?")).toBe(true);
    expect(ASKS_ABOUT_CHILD.en.test("Who lives in your house?")).toBe(true);
    expect(ASKS_ABOUT_CHILD.af.test("Hoe voel jy as jy hartseer is?")).toBe(true);
    expect(ASKS_ABOUT_CHILD.en.test("How does Sipho feel when he wins?")).toBe(false);
  });
});

describe("the review sheets", () => {
  for (const source of questionFiles()) {
    it(`the sheet for ${source} is up to date (npm run review:questions)`, async () => {
      const f = readQuestionFile(source);
      const path = sheetPath(f);
      const options = (await resolveConfig(path)) ?? {};
      const made = await format(questionSheet(f, source), { ...options, filepath: path });
      expect(readFileSync(path, "utf8")).toBe(made);
    });
  }
});

describe("Grades 1-3: pictures and make the word (Stage 35)", () => {
  const pictureQ: QuestionDef = {
    id: "P-1",
    objective: "X",
    format: "choose_one",
    ...both(),
    en: { ...block({ a: "ball", b: "sun", c: "cat" }), prompt: "Which one starts with b?" },
    af: { ...block({ a: "ball", b: "sun", c: "cat" }), prompt: "Which one starts with b?" },
    pictures: { a: "ball", b: "sun", c: "cat" },
    showWords: false,
    answer: "a",
  };

  it("a picture question passes; pictures must be on the list and match their option", () => {
    expect(questionProblems(pictureQ)).toEqual([]);
    expect(
      questionProblems({ ...pictureQ, pictures: { ...pictureQ.pictures, a: "unicorn" } }),
    ).toContain('picture "unicorn" is not on the picture list');
    expect(
      questionProblems({ ...pictureQ, pictures: { ...pictureQ.pictures, a: "bat" } }),
    ).toContain('option "a" must be the picture\'s word "bat"');
    expect(questionProblems({ ...pictureQ, picture: "dragon" })).toContain(
      'picture "dragon" is not on the picture list',
    );
    expect(questionProblems({ ...pictureQ, pictures: undefined })).toContain(
      "showWords is only for questions with pictures",
    );
  });

  it("make the word: two tiles with the same letter are both right", () => {
    const q: QuestionDef = {
      ...QUESTIONS.build_word,
      ...both(undefined, { options: { a: "m", b: "u", c: "m", d: "t" } }),
      answer: "mum",
    };
    expect(questionProblems(q)).toEqual([]);
    const k = markKey(q);
    expect(markAnswer(k, "a,b,c")).toEqual({ status: "right", given: "a,b,c" });
    expect(markAnswer(k, "c,b,a")).toEqual({ status: "right", given: "c,b,a" });
    expect(markAnswer(k, "a,b,d").status).toBe("wrong");
    expect(markAnswer(k, "a,a,b").status).toBe("unmarkable");
    expect(markAnswer(k, "a,x").status).toBe("unmarkable");
    expect(markAnswer(k, wrongAnswer(k)).status).toBe("wrong");
    expect(answerInWords(q, "en", { true: "", false: "" })).toBe("mum");
  });

  it("make the word: tiles can be letter groups; the checks refuse tiles that cannot make it", () => {
    const sh: QuestionDef = {
      ...QUESTIONS.build_word,
      ...both(undefined, { options: { a: "sh", b: "i", c: "p" } }),
      answer: "ship",
    };
    expect(questionProblems(sh)).toEqual([]);
    expect(markAnswer(markKey(sh), "a,b,c").status).toBe("right");
    expect(questionProblems({ ...sh, answer: "shop" })).toContain('the tiles cannot make "shop"');
    expect(
      questionProblems({ ...sh, ...both(undefined, { options: { a: "Sh", b: "ip" } }) }),
    ).toContain('tile "a" must be 1-3 lower-case letters');
    expect(
      questionProblems({ ...sh, ...both(undefined, { options: { a: "ship", b: "x" } }) }),
    ).toContain("the word must take at least 2 tiles");
  });

  describe("Grade 1-3 language files: short prompts, few choices, short stories", () => {
    const one = (q: QuestionDef) => ({ ...q, af: undefined });
    const file = (grade: number, questions: object[], passages = {}) => ({
      curriculumVersion: "2021 ATP",
      subject: "ENGHL",
      grade,
      language: "en",
      passages,
      questions,
    });

    it("a Grade 1 picture question passes", () => {
      expect(() => parseQuestionFile(file(1, [one(pictureQ)]))).not.toThrow();
    });

    it("a long prompt, four choices in Grade 1, or a long story is refused", () => {
      const long = {
        ...pictureQ,
        en: { ...pictureQ.en, prompt: "Look at the pictures and find the ball." },
      };
      expect(() => parseQuestionFile(file(1, [one(long)]))).toThrow(/at most 6 words/);
      const four = {
        ...QUESTIONS.choose_one,
        en: { ...block(ABCD), prompt: "Which one?" },
        mixUps: undefined,
      };
      expect(() => parseQuestionFile(file(1, [one(four)]))).toThrow(/at most 3 choices/);
      expect(() => parseQuestionFile(file(2, [one(four)]))).not.toThrow();
      const story = { title: "A story", text: Array(31).fill("word").join(" ") };
      const reading = { ...one(pictureQ), passage: "story-1" };
      expect(() => parseQuestionFile(file(1, [reading], { "story-1": { en: story } }))).toThrow(
        /31 words, Grade 1 stories have at most 30/,
      );
      expect(() =>
        parseQuestionFile(file(2, [reading], { "story-1": { en: story } })),
      ).not.toThrow();
    });

    it("Grades 4-7 and other subjects keep their own limits", () => {
      const long = {
        ...pictureQ,
        en: { ...pictureQ.en, prompt: "Look at the pictures and find the ball." },
      };
      expect(() => parseQuestionFile(file(4, [one(long)]))).not.toThrow();
    });
  });

  it("every picture is one short emoji with a lower-case word", () => {
    for (const [word, emoji] of Object.entries(PICTURES)) {
      // One word, or two ("ice cream", Stage 39).
      expect(word).toMatch(/^[a-z][a-z-]*( [a-z]+)?$/);
      expect([...new Intl.Segmenter().segment(emoji)]).toHaveLength(1);
    }
  });

  it("no picture is used for two words (Stage 36)", () => {
    const emoji = Object.values(PICTURES);
    expect(new Set(emoji).size).toBe(emoji.length);
  });

  it("Afrikaans names (Stage 39): lower case, each used once, only for pictures on the list", () => {
    const names = Object.values(PICTURES_AF);
    expect(new Set(names).size).toBe(names.length);
    for (const [word, name] of Object.entries(PICTURES_AF)) {
      expect(Object.hasOwn(PICTURES, word)).toBe(true);
      expect(name).toMatch(/^\p{Ll}+( \p{Ll}+)?$/u);
    }
    // Most pictures have one; those that do not are left out on purpose (pictures.ts).
    expect(names.length).toBeGreaterThan(Object.keys(PICTURES).length * 0.9);
    expect(pictureName("cow", "af")).toBe("koei");
    expect(pictureName("box", "af")).toBeNull();
  });

  it("an Afrikaans picture option must use the picture's Afrikaans name (Stage 39)", () => {
    const af = {
      ...pictureQ,
      af: { ...pictureQ.af, options: { a: "bal", b: "son", c: "kat" } },
    };
    expect(questionProblems(af, ["en", "af"])).toEqual([]);
    const wrong = { ...af, af: { ...af.af, options: { a: "ball", b: "son", c: "kat" } } };
    expect(questionProblems(wrong, ["en", "af"])).toContain(
      'option "a" must be the picture\'s word "bal" (af)',
    );
    const noName = {
      ...af,
      pictures: { ...af.pictures, a: "box" },
      en: { ...af.en, options: { ...af.en.options, a: "box" } },
    };
    expect(questionProblems(noName, ["en", "af"]).join("; ")).toMatch(
      /"box" has no Afrikaans name/,
    );
  });
});

describe("Read to me (Stage 35): hidden until a recording exists", () => {
  it("clip ids are short and plain", () => {
    expect(clipId("Which one starts with b?")).toBe("which-one-starts-with-b");
    expect(clipId("Wat begin met ê?")).toBe("wat-begin-met-e");
    expect(clipId("x".repeat(80))).toHaveLength(60);
  });

  it("asks the parent to read along with a Grade 1 FAL child only (Stages 36 and 40)", () => {
    expect(readWithChildNote(1, "af", "Lwazi")).toMatch(/Lwazi is just starting to learn English/);
    expect(readWithChildNote(1, "en", "Lwazi")).toMatch(
      /Lwazi is just starting to learn Afrikaans\. Please read the Afrikaans First Additional Language/,
    );
    expect(readWithChildNote(2, "af", "Lwazi")).toBeNull();
    expect(readWithChildNote(2, "en", "Lwazi")).toBeNull();
  });

  it("no clip is recorded yet, so no button is shown", () => {
    expect(clipUrl("en", "Which one starts with b?")).toBeNull();
  });
});
