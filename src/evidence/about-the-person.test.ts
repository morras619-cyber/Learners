import { createHash } from "node:crypto";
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
        /** Of its words in both languages: new words are read again. */
        hash: createHash("sha256")
          .update(`${t.en ?? ""}|${t.af ?? ""}`)
          .digest("hex")
          .slice(0, 8),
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

  /**
   * Every label of the other subjects that was read and decided: on PERSON_CODES, or about the
   * subject. A new label, new words, or an old one in a new subject, stops here: read its words, put it on
   * PERSON_CODES where they could say something about the child, then add its line to the file. The line
   * ends in "person" where it is listed, so a label cannot quietly leave the list either.
   */
  it("a label nobody has read does not slip through", () => {
    const read = new Set(
      readFileSync(path.join(__dirname, "mix-up-codes-read.txt"), "utf8").trim().split("\n"),
    );
    const unread = new Set(
      LABELS.filter((x) => !["LS", "LO"].includes(x.subject))
        .map((x) => `${x.code} ${x.subject} ${x.hash}${PERSON_CODES.has(x.code) ? " person" : ""}`)
        .filter((line) => !read.has(line)),
    );
    expect([...unread]).toEqual([]);
  });
});
