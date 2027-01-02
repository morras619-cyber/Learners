import { describe, expect, it } from "vitest";
import { askedQuestions } from "./bank";
import { lessonsFor, textOf } from "./choose";
import { wordKind } from "./kinds";
import { moreAsk } from "./kinds-afr-more";
import { AFR_MORE_LESSONS } from "./lessons-afr-more-af";
import { LESSONS_AF } from "./lessons-af";
import { SECOND_AFR_TERMS_AF, SEED_NOTES } from "./second-afr-terms-af";

const bank = askedQuestions(process.cwd()).filter(
  (q) => q.language === "af" && /^AFR(HL|FAL)$/.test(q.subject),
);
const at = (id: string) => bank.find((q) => q.id === id)!;
const taught = (id: string) => lessonsFor(at(id)).map((l) => l.prompt);

describe("more Afrikaans questions (kinds-afr-more.ts)", () => {
  it("knows each group by what it asks", () => {
    const kinds: Record<string, string> = {
      "AFRHL-G1-T2-04-23-Q5": "word-count",
      "AFRFAL-G3-T1-05-03-Q7": "gap-build",
      "AFRFAL-G3-T4-06-03-Q1": "belongs",
      "AFRHL-G3-T4-04-11-Q4": "abc",
      "AFRHL-G3-T1-03-07-Q5": "speech-marks",
      "AFRHL-G3-T3-04-08-Q1": "joining",
      "AFRFAL-G4-T3-04-01-Q2": "sound-twins",
      "AFRHL-G6-T3-04-03-Q8": "sound-twins",
      "AFRHL-G5-T3-04-05-Q1": "clash-pair",
      "AFRHL-G4-T3-04-01-Q5": "stem-word",
      "AFRFAL-G6-T1-04-02-Q3": "hyphen",
      "AFRHL-G6-T3-04-05-Q6": "split-word",
      "AFRHL-G7-T4-04-01-Q5": "strong-form",
      "AFRFAL-G6-T2-04-01-Q1": "reflex",
      "AFRHL-G6-T3-04-05-Q1": "adj-form",
      "AFRHL-G4-T4-04-03-Q7": "passive",
      "AFRHL-G4-T2-04-04-Q6": "word-order",
      "AFRHL-G4-T4-04-02-Q1": "word-job",
    };
    for (const [id, kind] of Object.entries(kinds)) {
      expect(wordKind(at(id)), id).toBe(kind);
      expect(lessonsFor(at(id)).length, id).toBeGreaterThan(0);
    }
  });

  it("knows nothing of a question with a passage, or of ou and oue", () => {
    for (const q of bank) if (q.passage) expect(moreAsk(q), q.id).toBeNull();
    // "Koud, koue" would lead to "oue".
    expect(moreAsk(at("AFRHL-G7-T2-04-03-Q1"))).toBeNull();
    // The same pattern as the example in the lesson about the doer: the older lesson stays.
    expect(taught("AFRHL-G5-T2-04-02-Q7").join()).toMatch(/lydende vorm/);
  });

  it("every question a new rule gives a lesson has a second way too", () => {
    const mine = new Set(AFR_MORE_LESSONS.map((l) => l.prompt));
    for (const q of bank)
      for (const l of lessonsFor(q)) if (mine.has(l.prompt)) expect(l.another, q.id).toBeDefined();
  });

  it("the names of words that look the same are taught in parts, never as the answer", () => {
    const l = AFR_MORE_LESSONS.find((x) => x.kind === "sound-twins" && x.prompt.includes("siek"))!;
    expect(textOf(l)).not.toMatch(/homoniem|polisemie|sinoniem|antoniem|homofoon/i);
    const job = AFR_MORE_LESSONS.find((x) => x.kind === "word-job")!;
    expect(textOf(job)).not.toMatch(/bywoord|byvoeglike naamwoord/i);
  });
});

describe("the second ways of Grades 4 to 7", () => {
  it("say what the child does, and judge nobody's home, food or money", () => {
    for (const s of [...Object.values(SECOND_AFR_TERMS_AF).flat(), ...SEED_NOTES]) {
      const text = JSON.stringify(s);
      expect(text).not.toMatch(/\b(arm mense|ryk mense|normaal|abnormaal|dom|lui mense)\b/i);
    }
  });

  it("are used: each one stands in its lesson", () => {
    for (const key of Object.keys(SECOND_AFR_TERMS_AF))
      expect(LESSONS_AF.find((l) => l.prompt === key)?.another, key).toBeDefined();
    const seeds = LESSONS_AF.filter((l) => l.prompt.startsWith("Jy wil wys hoe 'n saadjie"));
    expect(seeds.length).toBe(2);
    for (const l of seeds) expect(l.another).toBeDefined();
  });
});
