/**
 * Written answers (Stage 46): the code marks an answer right only when it is certain, never
 * marks an answer it does not recognise wrong (unless only the listed words can be right), and
 * stores nothing that is too long, has odd characters or looks like a phone number.
 */
import { readFileSync } from "node:fs";
import { format, resolveConfig } from "prettier";
import { describe, expect, it } from "vitest";
import { QuestionImportError } from "./import";
import { parseWrittenFile, readWrittenFile, writtenFiles } from "./import-written";
import { writtenSheet, writtenSheetPath } from "./written-sheet";
import {
  editDistance,
  marksForPoints,
  markWritten,
  readTyped,
  tidy,
  writtenFileProblems,
  writtenKey,
  writtenMemo,
  WrittenFileSchema,
  type WrittenKey,
  type WrittenQuestion,
} from "./written";

const key = (over: Partial<WrittenKey> = {}): WrittenKey => ({
  format: "type_short",
  marks: 1,
  accept: ["because it started to rain", "it was raining"],
  closed: false,
  spellingCounts: false,
  caseMatters: false,
  punctuationMatters: false,
  en: true,
  ...over,
});

describe("the memo kept with an answer", () => {
  const side = (l: string) => ({
    prompt: l,
    points: [`point ${l}`],
    model: `model ${l}`,
    accept: [l],
  });
  const q = { id: "X", format: "written", marks: 1, en: side("en"), af: side("af") };
  const memo = (over: object, l: "en" | "af") => writtenMemo({ ...q, ...over } as never, l);

  it("is in the child's language, with the points in English for the parent", () => {
    expect(memo({}, "af")).toMatchObject({
      model: "model af",
      points: ["point af"],
      pointsEn: ["point en"],
      accept: ["af"],
    });
    expect(memo({ pointsEn: ["for the parent"] }, "af").pointsEn).toEqual(["for the parent"]);
    expect(memo({}, "en").model).toBe("model en");
  });

  it("keeps how strictly it is read", () => {
    const strict = { closed: true, spellingCounts: true, reasonNeedsFirst: true, summary: true };
    expect(memo(strict, "en")).toMatchObject(strict);
    expect(memo({}, "en")).toMatchObject({
      closed: false,
      spellingCounts: false,
      reasonNeedsFirst: false,
      summary: false,
    });
  });
});

describe("tidying before comparing", () => {
  it("ignores capitals, spaces, curly quotes and a final full stop", () => {
    expect(tidy("  Because   it STARTED to rain. ")).toBe("because it started to rain");
    expect(tidy("Sipho’s dog!")).toBe("sipho's dog");
  });
  it("writes out English short forms", () => {
    expect(tidy("It isn't raining", { en: true })).toBe("it is not raining");
    expect(tidy("He can't swim", { en: true })).toBe("he cannot swim");
    expect(tidy("They won't come", { en: true })).toBe("they will not come");
    expect(tidy("I shan't go", { en: true })).toBe("i shall not go");
    expect(tidy("He can not swim", { en: true })).toBe("he cannot swim");
  });
  it("keeps capitals and punctuation when the question tests them", () => {
    expect(tidy("the dog ran.", { caseMatters: true, punctuationMatters: true })).toBe(
      "the dog ran.",
    );
    expect(tidy("isn't", { punctuationMatters: true, en: true })).toBe("isn't");
  });
  it("counts one-letter slips", () => {
    expect(editDistance("herbivore", "herbivor")).toBe(1);
    expect(editDistance("recieve", "receive")).toBe(1); // two letters swapped
    expect(editDistance("cat", "dog")).toBe(3);
  });
});

describe("marking: right only when certain", () => {
  it("an accepted wording is right, in any capitals and with a full stop", () => {
    for (const a of ["Because it started to rain.", "it was raining", "IT WAS RAINING!"]) {
      expect(markWritten(key(), a), a).toMatchObject({ status: "right", awarded: 1 });
    }
  });
  it("another wording is never marked wrong by the app: the parent checks it", () => {
    for (const a of ["the rain came", "he was scared of the storm", "no idea"]) {
      expect(markWritten(key(), a), a).toEqual({ status: "check", given: a, awarded: null });
    }
  });
  it("a spelling slip in a reading question goes to the parent, with a note", () => {
    const k = key({ format: "type_word", accept: ["herbivore"] });
    expect(markWritten(k, "herbivor")).toEqual({
      status: "check",
      given: "herbivor",
      awarded: null,
      nearMiss: "herbivore",
    });
  });
  it("a closed word (only these can be right) marks anything else wrong", () => {
    const k = key({
      format: "type_word",
      accept: ["children"],
      closed: true,
      spellingCounts: true,
    });
    expect(markWritten(k, "Children")).toMatchObject({ status: "right", awarded: 1 });
    expect(markWritten(k, "childs")).toMatchObject({ status: "wrong", awarded: 0 });
    expect(markWritten(k, "childen")).toMatchObject({ status: "wrong", awarded: 0 });
  });
  it("a closed word where spelling does not count: a slip goes to the parent", () => {
    const k = key({ format: "type_word", accept: ["photosynthesis"], closed: true });
    expect(markWritten(k, "photosynthesus")).toMatchObject({ status: "check" });
    expect(markWritten(k, "respiration")).toMatchObject({ status: "wrong" });
  });
  it("a one-word question answered in more words goes to the parent, never wrong", () => {
    const k = key({
      format: "type_word",
      accept: ["children"],
      closed: true,
      spellingCounts: true,
    });
    expect(markWritten(k, "the children")).toMatchObject({ status: "check" });
  });
  it("short words never count as slips ('hat' is not 'cat')", () => {
    const k = key({ format: "type_word", accept: ["cat"], closed: true });
    expect(markWritten(k, "hat")).toMatchObject({ status: "wrong" });
  });
  it("capitals count when the question tests them", () => {
    const k = key({
      accept: ["Thabo lives in Durban."],
      caseMatters: true,
      punctuationMatters: true,
    });
    expect(markWritten(k, "Thabo lives in Durban.")).toMatchObject({ status: "right" });
    expect(markWritten(k, "thabo lives in durban.")).toMatchObject({ status: "check" });
    expect(markWritten(k, "Thabo lives in Durban")).toMatchObject({ status: "check" });
  });
  it("a written answer always goes to the parent; on paper too, with nothing stored", () => {
    expect(markWritten(key({ format: "written", accept: [] }), "I agree because...")).toEqual({
      status: "check",
      given: "I agree because...",
      awarded: null,
    });
    expect(markWritten(key({ format: "on_paper", accept: [] }), "anything")).toEqual({
      status: "check",
      given: "",
      awarded: null,
    });
  });
  it("Afrikaans answers are compared the same way (no English short forms)", () => {
    const k = key({ accept: ["omdat dit gereën het"], en: false });
    expect(markWritten(k, "Omdat dit gereën het.")).toMatchObject({ status: "right" });
    expect(markWritten(k, "dit het gereen")).toMatchObject({ status: "check" });
  });
});

describe("what a child may type", () => {
  it("refuses empty, too long, odd characters, emoji and long numbers", () => {
    expect(readTyped("   ", "type_short")).toEqual({ ok: false, reason: "empty" });
    expect(readTyped(42, "type_short")).toEqual({ ok: false, reason: "empty" });
    expect(readTyped("a".repeat(31), "type_word")).toEqual({ ok: false, reason: "too_long" });
    expect(readTyped("x".repeat(121), "type_short")).toEqual({ ok: false, reason: "too_long" });
    expect(readTyped("me@example.com", "type_short")).toEqual({
      ok: false,
      reason: "not_allowed",
    });
    expect(readTyped("happy 😀", "type_short")).toEqual({ ok: false, reason: "not_allowed" });
    expect(readTyped("call 082 555 1234", "written")).toEqual({
      ok: false,
      reason: "long_number",
    });
    expect(readTyped("two\nlines", "type_short")).toEqual({ ok: false, reason: "not_allowed" });
  });
  it("allows letters of any alphabet, short numbers, punctuation and (written) new lines", () => {
    expect(readTyped("In 1994 everyone voted.", "type_short")).toEqual({
      ok: true,
      text: "In 1994 everyone voted.",
    });
    expect(readTyped("Dis 'n ête wat ek geniet!", "type_short").ok).toBe(true);
    expect(readTyped("First line\n\n\nSecond   line", "written")).toEqual({
      ok: true,
      text: "First line\nSecond line",
    });
  });
  it("a refused answer is never marked (so never stored)", () => {
    expect(markWritten(key(), "x".repeat(200))).toEqual({ status: "refused", reason: "too_long" });
  });
});

describe("the parent's ticks", () => {
  it("one mark per point ticked; unknown or repeated points do not count", () => {
    expect(marksForPoints([0, 1], 3, false)).toBe(2);
    expect(marksForPoints([0, 0, 7, -1], 3, false)).toBe(1);
  });
  it("a reason counts only when the first point (fact or opinion) is right", () => {
    expect(marksForPoints([1], 2, true)).toBe(0);
    expect(marksForPoints([0, 1], 2, true)).toBe(2);
  });
});

// ─── The file checks ───

const q = (over: Partial<WrittenQuestion> = {}): WrittenQuestion => {
  const block = {
    prompt: "Why did Sipho run home?",
    model: "Because it started to rain.",
    points: ["Says it started to rain"],
    accept: ["Because it started to rain.", "It was raining."],
  };
  return {
    id: "NST-G6-T1-01-W1",
    objective: "NST-G6-T1-01",
    format: "type_short",
    marks: 1,
    en: block,
    af: {
      ...block,
      accept: ["Omdat dit begin reën het.", "Dit het gereën."],
      model: "Omdat dit begin reën het.",
    },
    spellingCounts: false,
    ...over,
  };
};
const file = (questions: WrittenQuestion[], extra: object = {}) =>
  WrittenFileSchema.parse({
    curriculumVersion: "2026 ATP",
    subject: "NST",
    grade: 6,
    questions,
    ...extra,
  });

describe("written-question file checks", () => {
  it("a good question passes", () => expect(writtenFileProblems(file([q()]))).toEqual([]));
  it("the model answer must itself be marked right", () => {
    const bad = q({ en: { ...q().en, model: "It rained a lot." } });
    expect(writtenFileProblems(file([bad])).join()).toMatch(
      /model answer must be one of the accepted/,
    );
  });
  it("one marking point per mark", () => {
    const bad = q({
      format: "written",
      marks: 2,
      en: { prompt: "Why?", model: "Because.", points: ["One"] },
      af: { prompt: "Hoekom?", model: "Omdat.", points: ["Een", "Twee"] },
      spellingCounts: undefined,
    });
    expect(writtenFileProblems(file([bad])).join()).toMatch(/1 marking points for 2 marks/);
  });
  it("typed answers are worth 1 mark; more marks need a written answer", () => {
    const bad = q({ marks: 2 });
    expect(writtenFileProblems(file([bad])).join()).toMatch(/worth 1 mark/);
  });
  it("must say whether spelling counts, and type_word is one word", () => {
    expect(writtenFileProblems(file([q({ spellingCounts: undefined })])).join()).toMatch(
      /spellingCounts/,
    );
    const two = q({
      format: "type_word",
      en: { ...q().en, accept: ["two words"], model: "two words" },
    });
    expect(writtenFileProblems(file([two])).join()).toMatch(/more than one word/);
  });
  it("closed is for language structure or where spelling counts, never for content (#144)", () => {
    const word = { accept: ["rain"], model: "rain" };
    const closed = (spellingCounts: boolean) =>
      q({
        ...{ format: "type_word", closed: true, spellingCounts },
        ...{ en: { ...q().en, ...word }, af: { ...q().af, ...word } },
      });
    expect(writtenFileProblems(file([closed(false)])).join()).toMatch(/closed is only for/);
    expect(writtenFileProblems(file([closed(true)]))).toEqual([]);
  });
  it("ids follow the objective, -W and a number", () => {
    expect(writtenFileProblems(file([q({ id: "NST-G6-T1-01-Q1" })])).join()).toMatch(
      /-W and a number/,
    );
  });
  it("an accepted answer a child could not type is refused", () => {
    const bad = q({ en: { ...q().en, accept: [...q().en.accept!, "call 0825551234"] } });
    expect(writtenFileProblems(file([bad])).join()).toMatch(/could not be typed/);
  });
  it("Afrikaans language questions need the points in English for the parent", () => {
    const af = {
      prompt: "Hoekom het Sipho huis toe gehardloop?",
      model: "Omdat dit begin reën het.",
      points: ["Sê dit het begin reën"],
      accept: ["Omdat dit begin reën het."],
    };
    const f = WrittenFileSchema.parse({
      curriculumVersion: "2026 ATP",
      subject: "AFRHL",
      grade: 6,
      language: "af",
      questions: [
        { ...q({ id: "AFRHL-G6-T1-01-W1", objective: "AFRHL-G6-T1-01" }), en: undefined, af },
      ],
    });
    expect(writtenFileProblems(f).join()).toMatch(/pointsEn/);
  });
  it("only Grades 4-7 have written questions", () => {
    expect(() => file([q()], { grade: 3 })).toThrow();
  });
  it("a file with problems is refused by the import", () => {
    expect(() =>
      parseWrittenFile({
        curriculumVersion: "x",
        subject: "NST",
        grade: 6,
        questions: [q({ marks: 2 })],
      }),
    ).toThrow(QuestionImportError);
  });
});

describe("every written-question file in data/questions", () => {
  const files = writtenFiles();
  it("there are written-question files", () => expect(files.length).toBeGreaterThan(0));
  for (const path of files) {
    describe(path, () => {
      const { file: f } = readWrittenFile(path); // throws on any problem
      it("every typed question marks its accepted answers and its model answer right", () => {
        for (const wq of f.questions) {
          if (wq.format !== "type_word" && wq.format !== "type_short") continue;
          for (const lang of f.language ? [f.language] : (["en", "af"] as const)) {
            const k = writtenKey(wq, lang);
            for (const a of [...k.accept, wq[lang].model]) {
              expect(markWritten(k, a).status, `${wq.id} ${lang} "${a}"`).toBe("right");
            }
          }
        }
      });
      it("questions never ask about the child's own life", () => {
        const ASKS =
          /\b(your (family|home|house|parents?|mother|father|body|feelings?))\b|\bjou (gesin|huis|ouers?|ma|pa|liggaam|gevoelens?)\b/i;
        for (const wq of f.questions) {
          for (const lang of ["en", "af"] as const) {
            expect(wq[lang].prompt, wq.id).not.toMatch(ASKS);
          }
        }
      });
      // Stage 48 safety rule (founder decision; lawyer question 82e): in Life Orientation and
      // Life Skills a written question never speaks to the child ("you", "jy") at all: only
      // made-up people or general facts. Puberty and abuse topics get no written questions.
      if (f.subject === "LO" || f.subject === "LS") {
        it("Life Orientation / Life Skills: no 'you', no puberty or abuse questions", () => {
          const TO_CHILD =
            /\b(you|your|yours|yourself|feel|feelings)\b|\b(jy|jou|joune|jouself|voel|gevoelens?)\b/i;
          const TOPIC =
            /abuse|puberty|menstruat|sexual|\brape\b|misbruik|puberteit|menstruas|seksue|verkragting/i;
          for (const wq of f.questions) {
            for (const lang of ["en", "af"] as const) {
              expect(wq[lang].prompt, `${wq.id} ${lang}`).not.toMatch(TO_CHILD);
              const text = [wq[lang].prompt, wq[lang].model, ...wq[lang].points].join(" ");
              expect(text, `${wq.id} ${lang}`).not.toMatch(TOPIC);
            }
          }
        });
      }
    });
  }
});

describe("the written-question review sheets", () => {
  for (const source of writtenFiles()) {
    it(`the sheet for ${source} is up to date (npm run review:questions)`, async () => {
      const { file, passages } = readWrittenFile(source);
      const path = writtenSheetPath(file);
      const options = (await resolveConfig(path)) ?? {};
      const made = await format(writtenSheet(file, source, passages), {
        ...options,
        filepath: path,
      });
      expect(readFileSync(path, "utf8")).toBe(made);
    });
  }
});
