/**
 * LE2.21 (LE2 section 4): the draft library of mascot invitations. Every purpose has words for
 * every grade group in both languages; the length, honesty and no-cue rules hold for each one;
 * and the choice of words is worked out, never random. Good words are still people's to judge:
 * these tests only keep the rules a program can check.
 */
import { describe, expect, it } from "vitest";
import { homeEn } from "@/i18n/home-en";
import type { Purpose } from "@/learning/planner/types";
import { GRADE_GROUPS, type GradeGroup } from "@/lib/grade-group";
import { invitationsAf } from "./af";
import { invitationsEn } from "./en";
import { invitationFor, YOUNG_WORDS, type Inviter } from "./index";
import type { InvitationLibrary } from "./types";

// The approved words cover every purpose (their type says so), so they are the list.
const PURPOSES = Object.keys(homeEn.invitation) as Purpose[];
const ASSESSMENT: Purpose[] = [
  "diagnose",
  "independent_check",
  "retention_check",
  "transfer_check",
];
const TOPIC = "Aaa";
const SUBJECT = "Bbb";
const count = (s: string) => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
/** Most words: hook, purpose (with one-word names), button, greeting (with a one-word name). */
const LIMITS: Record<GradeGroup, [number, number, number, number]> = {
  young: [6, 7, 3, 5],
  middle: [13, 15, 4, 7],
  senior: [16, 16, 4, 6],
};

/** Whole words only: "leer" may hold "eer". Never allowed in any invitation. */
const word = (list: string) => new RegExp(`(?<![\\p{L}’])(?:${list})(?![\\p{L}])`, "iu");
const FORBIDDEN: Record<string, RegExp> = {
  "a game": word("games?|play\\w*|fun|speel\\w*|speletjies?|spel|pret"),
  "a prize": word(
    "prizes?|win|stars?|xp|points?|rewards?|unlock\\w*|badges?|streaks?|pryse?|wen|sterre?|punte|beloning\\w*|ontsluit",
  ),
  "a judgement or diagnosis": word(
    "struggl\\w*|difficult\\w*|problems?|weak\\w*|wrong|mistakes?|errors?|gaps?|behind|easy|hard|clever|smart|master\\w*|better|improv\\w*|sukkel\\w*|moeilik\\w*|probleme?|swak\\w*|verkeerd\\w*|foute?|gapings?|agter|maklik\\w*|slim|bemeester\\w*|beter|verbeter\\w*",
  ),
  "a rest": word("rest\\w*|breaks?|tired|wait\\w*|paus\\w*|rus\\w*|pouses?|moeg|wag"),
  "fear or hurry": word(
    "fail\\w*|exams?|must|hurry|quick\\w*|worr\\w*|afraid|scared|late|marks?|scores?|druip\\w*|eksamens?|moet|gou|vinnig\\w*|bang|bekommer\\w*|laat|punt",
  ),
  "another child": word(
    "friends?|others|everyone|classmates?|maats?|maatjies?|ander kinders|almal",
  ),
  // The app cannot know this, or it is a verdict on the child.
  "a claim it cannot know": word(
    "(?:not|never) (?:met|seen)|before we|really (?:know|stayed)|nog nie|regtig",
  ),
  "a time": word("minutes?|seconds?|minute|minuut|sekondes?"),
};
/** Words that would tell a child how to do an assessment, or what it is about. */
const CUE = word(
  "hints?|clues?|answers?|add|subtract|multiply|divide|times|plus|minus|denominators?|numerators?|equal|same|draw|count|use a|remember to|tip|wenke?|antwoorde?|tel|trek af|vermenigvuldig|deel|noemers?|tellers?|gelyk|dieselfde|teken|onthou om",
);

const LIBRARIES: [string, InvitationLibrary][] = [
  ["English", invitationsEn],
  ["Afrikaans", invitationsAf],
];

describe.each(LIBRARIES)("%s", (_, library) => {
  const all = PURPOSES.flatMap((purpose) =>
    GRADE_GROUPS.flatMap((group) =>
      library.words[purpose][group].map((w) => ({
        purpose,
        group,
        hook: w.hook,
        line: w.purpose(TOPIC, SUBJECT),
        action: w.action,
      })),
    ),
  );

  it("every purpose has at least two invitations for every grade group", () => {
    expect(PURPOSES).toHaveLength(9);
    expect(Object.keys(library.words).sort()).toEqual([...PURPOSES].sort());
    for (const p of PURPOSES)
      for (const g of GRADE_GROUPS) {
        const words = library.words[p][g];
        expect(words.length, `${p} ${g}`).toBeGreaterThanOrEqual(2);
        expect(new Set(words.map((w) => w.hook)).size).toBe(words.length);
      }
  });

  it("each has a hook, an honest purpose that names what it is about, and a short button", () => {
    for (const w of all) {
      const at = `${w.purpose} ${w.group}`;
      expect(w.hook, at).toMatch(/[.!?]$/);
      // A transfer check names only the subject: the topic would say which idea to use.
      if (w.purpose === "transfer_check") {
        expect(w.line, at).toContain(SUBJECT);
        expect(w.line, at).not.toContain(TOPIC);
      } else expect(w.line, at).toContain(TOPIC);
      if (w.purpose === "test_preparation") expect(w.line, at).toContain(SUBJECT);
      const [hook, line, action] = LIMITS[w.group];
      expect(count(w.hook), `${at}: ${w.hook}`).toBeLessThanOrEqual(hook);
      expect(count(w.line), `${at}: ${w.line}`).toBeLessThanOrEqual(line);
      expect(count(w.action), `${at}: ${w.action}`).toBeLessThanOrEqual(action);
      expect(w.action.length, `${at}: ${w.action}`).toBeLessThanOrEqual(20);
    }
  });

  it("greets by nickname only, and offers another choice in every group", () => {
    for (const g of GRADE_GROUPS) {
      for (const greet of g === "young" ? [] : library.greetings[g]) {
        expect(greet("Lindi")).toMatch(/^Lindi, /);
        expect(count(greet("Lindi")), greet("Lindi")).toBeLessThanOrEqual(LIMITS[g][3]);
      }
      // WCAG 2.5.3: the spoken name starts with the words on the button.
      expect(library.other[g].name.startsWith(library.other[g].short)).toBe(true);
    }
  });

  it("no promise, judgement, rest, fear, comparison or time", () => {
    const texts = [
      ...all.flatMap((w) => [w.hook, w.line, w.action]),
      ...GRADE_GROUPS.flatMap((g) => [
        ...(g === "young" ? [] : library.greetings[g].map((greet) => greet("Lindi"))),
        library.other[g].name,
      ]),
      ...Object.values(library.page).flatMap((p) => [p.ready, p.pinned]),
    ];
    for (const [what, re] of Object.entries(FORBIDDEN))
      for (const text of texts) expect(text, `${what}: ${text}`).not.toMatch(re);
  });

  // LE1.08: the youngest read the whole note, with the longest names the curriculum really has.
  it("Grades 1 to 3: no greeting, and at most 12 words on the whole note", () => {
    const LONG_TOPICS = [
      "Length, Mass, Capacity – practise more problem solving using formal units of measuring",
      "Solve problems in context, explain solutions to problems to at least 20",
      "Describe, compare and order numbers to 5 (use a number line)",
      "Counting - integrated with number patterns and mental maths",
      "Diere en kreature wat in water leef",
      "Common fractions",
    ];
    const SUBJECTS = [
      "Mathematics",
      "Life Skills",
      "English First Additional Language",
      "Afrikaans Eerste Addisionele Taal",
    ];
    const language = library === invitationsAf ? "af" : "en";
    for (const purpose of PURPOSES)
      for (const subject of SUBJECTS)
        for (const topic of LONG_TOPICS) {
          const said = new Set<string>();
          for (let i = 0; i < 30; i++) {
            const w = invitationFor(
              { id: "c", gradeNumber: 1, language, nickname: "Lindi", day: `day ${i}` },
              purpose,
              topic,
              subject,
            );
            expect(w.greeting).toBeUndefined();
            const note = `${w.hook} ${w.purpose}`;
            expect(count(note), note).toBeLessThanOrEqual(12);
            // Still honest about what it is for, and never a shortened or changed name.
            expect(w.purpose.includes(topic) || w.purpose.includes(subject)).toBe(true);
            said.add(w.hook);
          }
          expect(said.size).toBe(library.words[purpose].young.length);
        }
    expect(YOUNG_WORDS).toBe(12);
  });

  it("an assessment carries no number, answer, method or hint; only test work names a test", () => {
    for (const w of all) {
      const text = [w.hook, w.line, w.action].join(" ");
      expect(text).not.toMatch(/\d|[=×÷+%]/);
      if (ASSESSMENT.includes(w.purpose)) expect(text).not.toMatch(CUE);
      if (w.purpose !== "test_preparation") expect(text).not.toMatch(/\btest|toets/i);
    }
  });
});

describe("the choice of words", () => {
  const child: Inviter = {
    id: "child-1",
    gradeNumber: 5,
    language: "en",
    nickname: "Lindi",
    day: "2027-03-01",
  };
  const said = (c: Inviter, p: Purpose = "teach") => invitationFor(c, p, TOPIC, SUBJECT);

  it("is the same every time for one child, day and purpose", () => {
    for (const p of PURPOSES) expect(said({ ...child }, p)).toEqual(said(child, p));
  });

  it("uses every version over the days, with no version much favoured", () => {
    for (const p of PURPOSES) {
      const hooks = Array.from({ length: 200 }, (_, i) => said({ ...child, day: `day ${i}` }, p));
      const versions = invitationsEn.words[p].middle.map(
        (w) => hooks.filter((h) => h.hook === w.hook).length,
      );
      for (const n of versions) expect(n, p).toBeGreaterThan(50);
      expect(new Set(hooks.map((h) => h.greeting)).size).toBe(2);
    }
  });

  it("follows the child's grade and language, and greets only with a nickname", () => {
    const hooks = (l: InvitationLibrary, g: GradeGroup) => l.words.teach[g].map((w) => w.hook);
    expect(hooks(invitationsEn, "young")).toContain(said({ ...child, gradeNumber: 3 }).hook);
    expect(hooks(invitationsEn, "middle")).toContain(said({ ...child, gradeNumber: 4 }).hook);
    expect(hooks(invitationsEn, "senior")).toContain(said({ ...child, gradeNumber: 7 }).hook);
    expect(hooks(invitationsAf, "middle")).toContain(said({ ...child, language: "af" }).hook);
    // No Sepedi library yet: English, as on every other screen without its own words.
    expect(hooks(invitationsEn, "middle")).toContain(said({ ...child, language: "nso" }).hook);
    expect(said({ ...child, nickname: undefined }).greeting).toBeUndefined();
  });
});
