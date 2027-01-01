import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { aboutThePerson, mixUpToKeep, PERSON_CODES } from "./about-the-person";
import { usable } from "./corrections";

const at = new Date("2027-01-01T10:00:00Z");
const answer = (misconceptionCode?: string) => ({
  questionId: "q",
  shown: {},
  answeredAt: at,
  misconceptionCode,
});

/** Every label in the question files: its subject and its words. */
const root = path.join(process.cwd(), "data/questions");
const LABELS = readdirSync(root, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .flatMap((d) =>
    readdirSync(path.join(root, d.name)).flatMap((f) => {
      const file = JSON.parse(readFileSync(path.join(root, d.name, f), "utf8")) as {
        mixUps?: Record<string, { en?: string; af?: string }>;
      };
      return Object.entries(file.mixUps ?? {}).map(([code, t]) => ({
        subject: d.name.toUpperCase(),
        code,
        words: t.en ?? t.af ?? "",
      }));
    }),
  );

describe("a label about the person is never a finding (FD-0124)", () => {
  it("Life Skills and Life Orientation: every label, also one written later", () => {
    const own = LABELS.filter((x) => ["LS", "LO"].includes(x.subject));
    expect(own.length).toBeGreaterThan(500);
    for (const { subject, code } of [...own, { subject: "LS", code: "NOT_WRITTEN_YET" }]) {
      const key = `${subject}-G6-T1-01-01-Q1`;
      expect(aboutThePerson(key, code), code).toBe(true);
      expect(mixUpToKeep(code, key), code).toBeNull();
      expect(usable(answer(code), { authoredKey: key }), code).toEqual({
        mark: true,
        mixUp: false,
      });
    }
  });

  it("elsewhere only the listed ones; what a child knows of the subject stays", () => {
    const key = "AFRFAL-G3-T1-01-01-Q1";
    expect(mixUpToKeep("ONVRIENDELIK", key)).toBeNull();
    expect(usable(answer("ONVRIENDELIK"), { authoredKey: key })).toEqual({
      mark: true,
      mixUp: false,
    });
    expect(mixUpToKeep("TENSE_MIXED", key)).toBe("TENSE_MIXED");
    expect(usable(answer("TENSE_MIXED"), { authoredKey: key }).mixUp).toBe(true);
    // A question made by code has no authored id.
    expect(mixUpToKeep("FR6-X", undefined)).toBe("FR6-X");
  });

  it("every listed label is a real one", () => {
    const real = new Set(LABELS.map((x) => x.code));
    for (const code of PERSON_CODES) expect(real, code).toContain(code);
  });

  /** Words that could judge a person. A new label with one is listed, or added here after reading. */
  const JUDGES =
    /\b(unkind|rude|polite|honest|lazy|selfish|prejudice|stereotype|respect|conventions|someone else's job|friendship|onvriendelike?|beleefd|eerlik|maniere)\b/i;
  const READ_AND_ABOUT_THE_SUBJECT = new Set([
    "ADVERT_PRINCIPLES", // what a good advert is
    "VALUE_MIXED", // which value a text shows
    "SOCIAL_PHRASE", // which set phrase fits: thank you, goodbye
    "PERSUASION_MIXED", // "maniere": the ways a text persuades
    "REGISTER_MIXED", // formal and informal language
    "TONE_MIXED", // the tone of a letter
    "MOOD_MIXED", // the grammatical mood of a verb
  ]);
  it("a new label whose words could judge a child must be decided, not slip through", () => {
    const open = LABELS.filter(
      (x) =>
        !["LS", "LO"].includes(x.subject) &&
        JUDGES.test(x.words) &&
        !PERSON_CODES.has(x.code) &&
        !READ_AND_ABOUT_THE_SUBJECT.has(x.code),
    );
    expect(open).toEqual([]);
  });
});
