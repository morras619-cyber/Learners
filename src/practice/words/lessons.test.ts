/**
 * What must be true of every word lesson (DRAFT), and of every lesson next to every question in
 * the question files. Whether a lesson helps a child is not something a test can show.
 */
import { describe, expect, it } from "vitest";
import { askedQuestions } from "./bank";
import { cardsOf, lessonsFor, textOf, wordLesson } from "./choose";
import type { WordKind } from "./kinds";
import { LANGUAGE_KINDS } from "./kinds-language";
import type { WordLesson, WordStep } from "./lesson";
import { withBoard } from "./open";
import { LESSONS_AF } from "./lessons-af";
import { LESSONS_EN } from "./lessons-en";

const all = [
  ...LESSONS_EN.map((l) => ({ l, lang: "en" as const })),
  ...LESSONS_AF.map((l) => ({ l, lang: "af" as const })),
].map((x, i) => ({ ...x, name: `${x.lang} ${x.l.kind} ${x.l.band} #${i}: ${x.l.prompt}` }));
const words = (s: string) => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const ways = (l: WordLesson): WordStep[][] => [l.steps, ...(l.another ? [l.another] : [])];
const plain = (s: string) =>
  s
    .toLocaleLowerCase("en")
    .replace(/[^\p{L}\p{N} ]/gu, "")
    .trim();

describe("each lesson", () => {
  it.each(all)("$name", ({ l }) => {
    const young = l.band === "1-3";
    for (const way of ways(l)) {
      expect(way.length).toBeGreaterThanOrEqual(way === l.steps ? 3 : 2);
      expect(way.length).toBeLessThanOrEqual(young ? 4 : 6);
      // It ends with the child's own question, not with an answer; nothing to tap there.
      expect(way.at(-1)!.act).toBeUndefined();
      expect(way.at(-1)!.say).toMatch(/^(Now|Nou) /);
      for (const s of way) {
        const max = young ? 16 : 20;
        expect(words(s.say), s.say).toBeLessThanOrEqual(max);
        for (const line of s.show ?? []) expect(line.length, line).toBeLessThanOrEqual(60);
        if (!s.act) continue;
        if (!("cards" in s.act)) throw new Error("only the clue lesson has something to judge");
        const { cards, kind, frame } = s.act;
        expect(cards.length).toBeGreaterThanOrEqual(2);
        expect(cards.length).toBeLessThanOrEqual(4);
        expect(cards.some((c) => c.fits)).toBe(true);
        if (kind !== "order")
          expect(new Set(cards.map((c) => c.text)).size, "each card once").toBe(cards.length);
        if (frame) expect(frame).toContain("___");
        for (const c of cards) {
          // Every tap is answered with a reason, never only "yes" or "no".
          expect(words(c.reply), c.reply).toBeGreaterThanOrEqual(3);
          expect(words(c.reply), c.reply).toBeLessThanOrEqual(max + 2);
          if (kind === "order" && c.fits && c !== cards[0]) expect(c.early).toBeTruthy();
        }
      }
    }
    // The child does something, and something they can tap does not fit (except clues, all useful).
    expect(l.steps.some((s) => s.act)).toBe(true);
    if (l.kind !== "true-parts")
      // both parts may be true
      expect(cardsOf(l).some((c) => !c.fits || c.early)).toBe(true);
    expect(textOf(l)).not.toMatch(/\p{Extended_Pictographic}|wrong!|verkeerd!/iu);
  });

  it("tells the truth about letters, sounds, rhymes and claps (worked out by code)", () => {
    for (const { l } of all) {
      const tries = l.steps.flatMap((s) => (s.act?.kind === "try" ? s.act.cards : []));
      const built = l.steps.flatMap((s) => (s.act?.kind === "order" ? s.act.cards : []));
      if (l.kind === "same-letters")
        for (const c of tries) expect(c.fits, c.text).toBe(c.text === l.about);
      if (l.kind === "make-word")
        expect(
          built
            .filter((c) => c.fits)
            .map((c) => c.text)
            .join(""),
        ).toBe(l.about);
      if (l.kind === "syllables")
        expect(tries.find((c) => c.fits)!.text).toBe(String(l.steps[0].show![0].split("·").length));
      if (l.kind === "syllables") expect(l.steps[0].show![0].replace(/[ ·]/g, "")).toBe(l.about);
      if (l.kind === "rhyme") {
        const end = /\[(.+)\]/.exec(l.steps[0].show![0])![1];
        expect(l.about!.endsWith(end)).toBe(true);
        for (const c of tries) expect(c.text.endsWith(end), c.text).toBe(c.fits);
      }
    }
  });

  it("is there in both languages, for the kinds both languages have", () => {
    const has = (lessons: WordLesson[]) => new Set(lessons.map((l) => `${l.kind} ${l.band}`));
    const [en, af] = [has(LESSONS_EN), has(LESSONS_AF)];
    // English verbs and plurals change with who and how many; Afrikaans verbs do not.
    expect([...en].filter((k) => !af.has(k)).sort()).toEqual([
      "a-an 1-3",
      "a-an 4-7",
      "agree 1-3",
      "agree 4-7",
      "apostrophe 4-7",
      "be-ing 1-3",
      "belong-s 1-3",
      "blend 1-3",
      "capitals 1-3",
      "change-sound 1-3",
      "count-noun 4-7",
      "finite-verb 4-7",
      "first-sounds 1-3",
      "gap-many 1-3",
      "gap-read 1-3",
      "gap-who 1-3",
      "hear-same 1-3",
      // "Stadig" is the same word for how it is done and for what a thing is like.
      "how-word 1-3",
      "how-word 4-7",
      "ing-noun 4-7",
      "join-end 1-3",
      "join-sentences 4-7",
      "joining 1-3",
      "letter-team 1-3",
      "magic-e 1-3",
      "many-ending 1-3",
      "measure-word 1-3",
      "noun-kind 4-7",
      "order-signs 4-7",
      "past-own 1-3",
      "plural-y 1-3",
      "plural-y 4-7",
      "pronoun-kind 4-7",
      "same-meaning 1-3",
      "self-word 4-7",
      "short-not 1-3",
      "silent-letter 1-3",
      "sound-count 1-3",
      "sound-parts 1-3",
      "sound-true 1-3",
      "sounds-alike 1-3",
      "speaker-trick 4-7",
      "spell-look 1-3",
      "step-word 1-3",
      "strong-word 4-7",
      "swap-word 4-7",
      "tense-name 4-7",
      "the-one 1-3",
      "the-one 4-7",
      "time-now 1-3",
      "time-verb 4-7",
      "two-senses 1-3",
      "verb-object 4-7",
      "when-sentence 1-3",
      "who-word 1-3",
      "word-family 1-3",
      "word-parts 1-3",
    ]);
    expect([...af].filter((k) => !en.has(k))).toEqual([
      "sound-in 1-3",
      "plural-af 1-3",
      "adj-form 4-7",
      "small-form 4-7",
      "word-order 4-7",
      "time-helper 4-7",
      "number-word 4-7",
      "join-parts 1-3",
      "small-form 1-3",
      // Only the Afrikaans questions have rules for these (kinds-afr.ts).
      "letter-find 1-3",
      "sound-box 1-3",
      "sound-swap 1-3",
      "word-inside 1-3",
      "spell-end 1-3",
      "spell-length 1-3",
      "split-word 1-3",
      "two-dots 1-3",
      "two-dots 4-7",
      "tense 1-3",
      "before-noun 1-3",
      "stand-in 1-3",
      "more-less 1-3",
      "built-word 4-7",
      // kinds-afr-more.ts
      "word-count 1-3",
      "gap-build 1-3",
      "belongs 1-3",
      "speech-marks 1-3",
      "joining 1-3",
      "sound-twins 4-7",
      "clash-pair 4-7",
      "stem-word 4-7",
      "hyphen 4-7",
      "strong-form 4-7",
      "reflex 4-7",
      "word-job 4-7",
    ]);
  });
});

describe("next to every question in the question files", () => {
  const bank = askedQuestions(process.cwd());

  it("never shows the child's question or answer", () => {
    const fewAnswers: WordKind[] = ["true-parts", "true-all", "read-true", "make-word"];
    let shown = 0;
    for (const q of bank)
      for (const l of lessonsFor(q)) {
        if (l.kind === "clue") continue; // made from the question itself: clue.test.ts
        shown++;
        const where = `${q.id} ${q.language}: ${l.prompt}`;
        // "Put the words in order" is the task, not the question: there the cards count.
        if (l.kind !== "sentence-order" && !l.kind.startsWith("order-"))
          expect(plain(l.prompt), where).not.toBe(plain(q.prompt));
        if (fewAnswers.includes(l.kind)) {
          if (l.kind === "make-word") expect(q.right.map(plain), where).not.toContain(l.about);
          continue;
        }
        const fits = l.steps
          .flatMap((s) => (s.act && "cards" in s.act ? s.act.cards : []))
          .filter((c) => c.fits)
          .map((c) => plain(c.text));
        const right = q.right.map(plain);
        if (!l.kind.startsWith("order-"))
          expect(
            fits.filter((f) => right.includes(f)),
            where,
          ).toEqual([]);
        else {
          const own = q.options.map(plain);
          expect(fits.filter((f) => own.includes(f)).length, where).toBeLessThan(2);
        }
        const same = q.options.filter((o) => cardsOf(l).some((c) => plain(c.text) === plain(o)));
        // One of a few small words or names: there the answer itself was checked above.
        const few = ["gap-who", "gap-when", "syllables", "joining", "figure", "point-word"];
        // Only 'n and die can be chosen in some questions: every lesson about them has both.
        const twoWords = l.kind === "before-noun" && q.options.every((o) => /^('n|die)$/i.test(o));
        if (!few.includes(l.kind) && !twoWords)
          expect(same.length, `${where}: the same choices`).toBeLessThan(
            Math.max(2, q.options.length),
          );
      }
    expect(shown).toBeGreaterThan(4_000);
  });

  /** The questions two reviews found with a wrong lesson (26 December 2026). */
  const lessonFor = (id: string, language: "en" | "af") => {
    const q = bank.find((x) => x.id === id && x.language === language)!;
    return { q, kinds: lessonsFor(q).map((l) => l.kind) };
  };
  it("gives no lesson, or the right one, where a review found a wrong one", () => {
    for (const q of bank) {
      const found = lessonsFor(q);
      const kinds = found.map((l) => l.kind);
      const where = `${q.id} ${q.language}: ${q.prompt}`;
      // The helper word is there already: the verb needs ge-.
      if (/^Gister het .*___/.test(q.prompt)) expect(kinds, where).not.toContain("gap-when");
      if (q.options.includes("was") && q.options.includes("were"))
        expect(kinds, where).not.toContain("gap-when");
      if (/hottest|coldest|warmste|koudste|main character|sedeles|\bmoral\b/i.test(q.prompt))
        expect(kinds, where).not.toContain("read-find");
      if (/(begin|start).* (met|with) f\?/i.test(q.prompt))
        for (const l of found) expect(textOf(l), where).not.toMatch(/letter v/);
      // The child's own sound is never the example's.
      const own = /(?:jy|die|with|met) (\p{L}{1,3})(?:-klank)?\?$/iu.exec(q.prompt)?.[1];
      if (own && kinds.some((k) => k.startsWith("sound-")))
        for (const l of found) expect(l.about, where).not.toBe(own.toLowerCase());
      // Rhymes, plurals and spelling are not "which ones can fly?" or "where does it live?".
      if (/^(ENG|AFR)/.test(q.subject) && (q.format === "match" || q.format === "choose_all"))
        expect(
          [
            "",
            "rhyme",
            "same-letters",
            "word-class",
            "plural-af",
            // Only the Afrikaans questions have rules for these (kinds-afr.ts).
            ...(q.subject.startsWith("AFR") ? ["tense", "syllables", "gap-word"] : []),
            ...LANGUAGE_KINDS,
          ],
          where,
        ).toContain(kinds[0] ?? "");
      if (/oldest|oudste/i.test(q.prompt) && q.format === "order")
        expect(["", "order-dates"], where).toContain(kinds[0] ?? "");
      if (q.format === "order" && q.passage)
        expect(["", "order-story", "abc"]).toContain(kinds[0] ?? "");
    }
  });

  it("does not teach that an s means more than one, or that the text is silent", () => {
    const texts = [...LESSONS_EN, ...LESSONS_AF].map((l) => [l.kind, textOf(l)] as const);
    for (const [kind, text] of texts) {
      if (kind === "gap-who") expect(text).not.toMatch(/no s at the end|has an s\b/i);
      if (kind === "read-why") {
        expect(text).toMatch(/does the text say it\?|sê die teks dit\?/);
        expect(text).not.toMatch(/No sentence says|Geen sin sê/);
      }
    }
    // "Why does he feel ashamed?" asks for a reason, not for a feeling.
    const why = bank.filter((q) => /^(why|hoekom).*(feel|voel)/i.test(q.prompt) && q.passage);
    expect(why.length).toBeGreaterThan(0);
    for (const q of why) for (const l of lessonsFor(q)) expect(l.prompt).toMatch(/^(Why|Hoekom)/);
  });

  it("grammar lessons stay away from the questions their rule does not fit", () => {
    const by = new Map<string, typeof bank>();
    for (const q of bank)
      for (const l of new Set(lessonsFor(q).map((x) => x.kind)))
        by.set(l, [...(by.get(l) ?? []), q]);
    const all = (kind: string) => by.get(kind) ?? [];
    for (const kind of ["word-class", "tense", "speech-indirect", "speech-direct"])
      expect(all(kind).length, kind).toBeGreaterThan(5);
    for (const q of all("word-class"))
      expect(q.prompt).not.toMatch(/main verb|samestelling|quant|degree|graad|proper|finite/i);
    for (const q of all("true-parts")) expect(q.prompt).not.toMatch(/^(Om|Wanneer|When|If) /);
    for (const q of all("read-why")) expect(q.prompt).not.toMatch(/do we call|noem ons/);
    for (const q of all("gap-word")) expect(q.options).not.toContain("happier");
    for (const q of all("tense"))
      // Match and order have no right option: there every card counts.
      for (const said of q.right.length > 0 ? q.right : q.options)
        expect(said, q.prompt).not.toMatch(/gaan swem|het .*vertrek/);
    for (const q of all("speech-indirect")) {
      expect(q.right[0]).not.toMatch(/stel voor| if | of |klaar is met/);
      expect(q.prompt).not.toMatch(/Jy is laat/);
    }
  });

  it("Afrikaans lessons have no English in them", () => {
    for (const l of LESSONS_AF) expect(textOf(l)).not.toMatch(/\b(The|the|word is|sentence)\b/);
  });

  it("the lesson about 'all' stays away from only, for ever, even if and just like", () => {
    const all = bank.filter((q) => lessonsFor(q).some((l) => l.kind === "true-all"));
    expect(all.length).toBeGreaterThan(50);
    for (const q of all)
      expect(q.prompt).not.toMatch(/\b(only|net|slegs|vir altyd|even if|selfs|because it was)\b/i);
    const ids = all.map((q) => q.id);
    for (const id of ["NST-G5-T3-02-04-Q7", "LS-G5-T1-01-05-Q6", "NST-G4-T3-04-05-Q1"])
      expect(ids).not.toContain(id);
  });

  it("the second teaching review: these tasks get no lesson their rule does not fit", () => {
    for (const q of bank) {
      const kinds = lessonsFor(q).map((l) => l.kind);
      if (/konkrete|concrete/i.test(q.prompt)) expect(kinds, q.prompt).not.toContain("word-class");
      // The job of a word is only there in a sentence.
      if (kinds.includes("word-class"))
        for (const o of q.right) expect(q.prompt.toLowerCase()).toContain(o.toLowerCase());
      // Hand and tent end with the same sound in Afrikaans; "shy" does not end with a y sound.
      if (/eindig met (die )?-?(nd|nt|rd|d)\?/i.test(q.prompt) || /ends? with y\?/i.test(q.prompt))
        expect(kinds, q.prompt).not.toContain("sound-last");
      if (q.language === "en" && /\bwill\b/i.test(q.prompt))
        expect(kinds, q.prompt).not.toContain("gap-when");
      if (kinds.includes("true-parts"))
        expect(["LS-G4-T4-01-06-Q3 af", "CADRAMA-G7-T1-01-05-Q8 af"]).not.toContain(
          `${q.id} ${q.language}`,
        );
      if (kinds.includes("gap-many")) expect(q.right[0]).not.toMatch(/oe?s$/);
      if (kinds.includes("true-all")) expect(q.prompt).not.toMatch(/\b(never|nooit)\b/);
    }
  });

  it("no screen of a lesson holds only a sentence, and the last one has the child's question", () => {
    for (const q of bank)
      for (const l of lessonsFor(q))
        for (const way of [l.steps, l.another ?? []]) {
          const seen = withBoard(way, l.prompt, q);
          expect(seen.every((s) => s.show?.length || s.act || s.emoji)).toBe(true);
          const last = way.at(-1);
          if (last && !last.act && !last.show && !last.emoji && q.prompt.length <= 160)
            expect(seen.at(-1)!.show).toEqual([q.prompt]);
        }
  });

  it("I and you have their own word, and the lesson says so", () => {
    const { kinds } = lessonFor("ENGHL-G3-T2-04-02-Q3", "en");
    const l = LESSONS_EN.filter((x) => x.kind === "gap-who" && /___/.test(x.prompt));
    expect(kinds).toContain("gap-who");
    expect(l.some((x) => /I \[am\]/.test(textOf(x)))).toBe(true);
  });

  it("is in the language of the question and gives nothing for a kind it does not know", () => {
    const q = bank.find((x) => x.language === "af" && lessonsFor(x).length > 0)!;
    expect(LESSONS_AF).toContain(wordLesson(q, () => 0));
    expect(wordLesson({ ...q, format: "choose_one", prompt: "Hm?", hint: "" }, () => 0)).toBeNull();
  });
});
