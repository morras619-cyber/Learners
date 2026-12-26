/**
 * What must be true of every word lesson (DRAFT), and of every lesson next to every question in
 * the question files. Whether a lesson helps a child is not something a test can show.
 */
import { describe, expect, it } from "vitest";
import { askedQuestions } from "./bank";
import { cardsOf, lessonsFor, textOf, wordLesson } from "./choose";
import type { WordKind } from "./kinds";
import type { WordLesson, WordStep } from "./lesson";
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
    expect([...en].filter((k) => !af.has(k)).sort()).toEqual(["gap-many 1-3", "gap-who 1-3"]);
    expect([...af].filter((k) => !en.has(k))).toEqual(["sound-in 1-3"]);
  });
});

describe("next to every question in the question files", () => {
  const bank = askedQuestions(process.cwd());

  it("never shows the child's question or answer", () => {
    const fewAnswers: WordKind[] = ["true-false", "read-true", "make-word"];
    let shown = 0;
    for (const q of bank)
      for (const l of lessonsFor(q)) {
        shown++;
        const where = `${q.id} ${q.language}: ${l.prompt}`;
        // "Put the words in order" is the task, not the question: there the cards count.
        if (l.kind !== "sentence-order") expect(plain(l.prompt), where).not.toBe(plain(q.prompt));
        if (fewAnswers.includes(l.kind)) {
          if (l.kind === "make-word") expect(q.right.map(plain), where).not.toContain(l.about);
          continue;
        }
        const fits = l.steps
          .flatMap((s) => s.act?.cards ?? [])
          .filter((c) => c.fits)
          .map((c) => plain(c.text));
        const right = q.right.map(plain);
        if (l.kind !== "match" && l.kind !== "order-events")
          expect(
            fits.filter((f) => right.includes(f)),
            where,
          ).toEqual([]);
        else {
          const own = q.options.map(plain);
          expect(fits.filter((f) => own.includes(f)).length, where).toBeLessThan(2);
        }
        const same = q.options.filter((o) => cardsOf(l).some((c) => plain(c.text) === plain(o)));
        if (!["gap-who", "gap-when", "syllables"].includes(l.kind))
          expect(same.length, `${where}: the same choices`).toBeLessThan(
            Math.max(2, q.options.length),
          );
      }
    expect(shown).toBeGreaterThan(10_000);
  });

  it("is in the language of the question and gives nothing for a kind it does not know", () => {
    const q = bank.find((x) => x.language === "af" && lessonsFor(x).length > 0)!;
    expect(LESSONS_AF).toContain(wordLesson(q, () => 0));
    expect(wordLesson({ ...q, format: "choose_one", prompt: "Hm?", hint: "" }, () => 0)).toBeNull();
  });
});
