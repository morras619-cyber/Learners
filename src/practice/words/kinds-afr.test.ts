/** The Afrikaans rules and lessons of UEI6 (DRAFT): what they know, and what they leave alone. */
import { describe, expect, it } from "vitest";
import { askedQuestions } from "./bank";
import { cardsOf, lessonsFor, textOf } from "./choose";
import { wordKind, type Ask } from "./kinds";
import { AFR_KINDS, afrAsk, afrSide } from "./kinds-afr";
import { AFR_LESSONS_AF } from "./lessons-afr-af";
import type { WordStep } from "./lesson";
import { SECOND_AFR_AF } from "./second-afr-af";

const ask = (prompt: string, options: string[], q: Partial<Ask> = {}): Ask => ({
  subject: "AFRHL",
  grade: 2,
  language: "af",
  format: "choose_one",
  prompt,
  options,
  right: [options[0]],
  hint: "",
  pictures: [],
  hideWords: false,
  ...q,
});
const gap = (prompt: string, options: string[], q: Partial<Ask> = {}) =>
  ask(prompt, options, { format: "word_bank", ...q });
const truth = (prompt: string, q: Partial<Ask> = {}) =>
  ask(prompt, [], { format: "true_false", right: ["true"], ...q });
const told = (q: Ask) => {
  const a = afrAsk(q);
  return a && `${a.kind} ${a.ask}`;
};

describe("what the question asks", () => {
  it.each<[string, Ask]>([
    ["letter-find start-1", truth("Pan begin met p.")],
    ["letter-find start-2", ask("Watter woord begin met dr?", ["draad", "raad", "daad"])],
    ["letter-find start-3", ask("Watter woord begin met str?", ["straat", "staat", "raat"])],
    ["letter-find end-2", ask("Watter woord eindig op -lm?", ["helm", "hel", "hek"])],
    ["letter-find end-t", ask("Watter woord eindig met -nt?", ["tent", "ten", "tak"])],
    ["letter-find end-part", ask("Watter woord is in die -ot-familie?", ["pot", "kat", "pen"])],
    ["letter-find in-one", truth("Ons hoor a in pan.")],
    ["letter-find in-long", ask("Watter woord het oo?", ["boog", "bok", "buig"])],
    ["letter-find in-pair", ask("Watter woord het ui?", ["tuin", "toon", "tien"])],
    ["letter-find in-three", truth("Kraai het die klank aai.")],
    ["sound-box place", ask("Waar hoor jy die k?", ["Aan die begin", "Aan die einde"])],
    ["sound-swap without", ask("Sê skat sonder s.", ["kat", "ska", "sat"])],
    ["word-inside small", ask("Watter woordjie is in handsak?", ["hand", "huis", "hoed"])],
    ["spell-end longer", ask("Watter woord is reg gespel?", ["hond", "hont", "honnd"])],
    ["spell-length one-beat", ask("Watter woord is reg gespel?", ["maan", "man", "mahn"])],
    ["spell-length short-two", ask("Watter woord is reg gespel?", ["lekker", "leker", "lekkir"])],
    ["spell-length open", ask("Watter lettergreep is oop?", ["bo", "kat", "son"])],
    ["two-dots apart", ask("Watter woord is reg gespel?", ["voël", "voel", "foël"])],
    ["tense which-time", ask("Watter sin is verlede tyd?", ["Ek het gelees.", "Ek lees."])],
    ["tense make-past", gap("Gister het ons sokker ___.", ["gespeel", "speel", "sal"])],
    ["tense helper", gap("Volgende week ___ ons see toe gaan.", ["sal", "het", "is"])],
    ["tense now", gap("Elke dag ___ ek my boek.", ["lees", "gelees", "het"])],
    ["stand-in who", gap("Ouma is moeg. ___ slaap.", ["Sy", "Hy", "Dit"])],
    ["before-noun any", gap("Daar was eendag ___ koning.", ["'n", "die"])],
    ["count-noun can-count", ask("Watter een kan ons tel?", ["eiers", "melk", "meel"])],
    ["plural-af which-more", ask("Watter woord is 'n meervoud?", ["huise", "huis", "huisie"])],
    [
      "built-word two-words",
      ask("Watter woord is 'n samestelling?", ["voetbal", "mooi"], { grade: 5 }),
    ],
  ])("%s", (kind, q) => expect(told(q)).toBe(kind));

  it.each<[string, Ask]>([
    ["f and v sound alike", ask("Watter een begin met f?", ["fiets", "vis", "pen"])],
    ["v is said like f", truth("Dit begin met v.")],
    ["y and ei sound alike", ask("Watter woord het ei?", ["reis", "rys", "roes"])],
    ["ng is one sound, not two", ask("Watter woord eindig op -ng?", ["sing", "sink", "sin"])],
    ["one last t or d", ask("Watter een eindig met t?", ["kat", "hond", "bus"])],
    ["a word that breaks the rule", ask("Watter woord is reg gespel?", ["vrou", "frou", "vrau"])],
    ["a kappie, not two dots", ask("Watter woord kry 'n kappie?", ["sê", "se", "voël"])],
    [
      "verbs without ge-",
      ask("Maak dit verlede tyd: Ons vertrek.", ["Ons het vertrek.", "Ons sal vertrek."]),
    ],
    ["whose it is can be anyone", gap("Sipho het ___ hond gewas.", ["sy", "haar", "ons"])],
    ["across and through are both possible", gap("Ons stap ___ die park.", ["deur", "oor", "in"])],
    [
      "a name does not say he or she",
      gap("Sipho lees. ___ lees 'n storie.", ["Hy", "Sy", "Hulle"]),
    ],
    ["u is there, but not that sound", ask("Watter woord het 'n kort u?", ["bus", "buur"])],
    ["a fact, not a way to work", ask("Waar is die hond?", ["hond", "kat", "vis"])],
    ["English", ask("Which word has oo?", ["moon", "man"], { language: "en", subject: "ENGHL" })],
    ["another subject", ask("Watter woord het oo?", ["boog", "bok"], { subject: "LS" })],
  ])("gives no answer: %s", (_why, q) => expect(afrAsk(q)).toBeNull());
});

describe("which side of a kind", () => {
  it.each<[string | null, Ask]>([
    ["start", truth("Pan begin met p.")],
    ["middle", truth("Ons hoor a in pan.")],
    ["end", ask("Watter woord eindig op -lm?", ["helm", "hel", "hek"])],
    ["past", ask("Watter sin is verlede tyd?", ["Ek het gelees.", "Ek lees."])],
    ["future", gap("Volgende week ___ ons see toe gaan.", ["sal", "het", "is"])],
    ["which-more", ask("Watter woord is 'n meervoud?", ["huise", "huis", "huisie"])],
    [null, ask("Watter woordjie is in handsak?", ["hand", "huis", "hoed"])],
    [null, ask("Waar is die hond?", ["hond", "kat", "vis"])],
  ])("%s", (side, q) => expect(afrSide(q)).toBe(side));
});

describe("next to the questions in the question files", () => {
  const bank = askedQuestions(process.cwd()).filter((q) => q.language === "af");
  const mine = bank.filter((q) => {
    const a = afrAsk(q);
    return a && a.kind === wordKind(q);
  });

  it("nearly every question a rule knows has a lesson", () => {
    expect(mine.length).toBeGreaterThan(1_000);
    const without = mine.filter((q) => lessonsFor(q).length === 0);
    expect(without.map((q) => `${told(q)}: ${q.prompt}`).length).toBeLessThan(mine.length / 100);
  });

  it("no lesson is written for nobody, and every one has a second way", () => {
    const used = new Set(mine.flatMap(lessonsFor).map((l) => l.prompt));
    expect(AFR_LESSONS_AF.map((l) => l.prompt).filter((p) => !used.has(p))).toEqual([]);
    for (const l of AFR_LESSONS_AF) expect(l.another, l.prompt).toBeDefined();
    for (const kind of AFR_KINDS) expect(AFR_LESSONS_AF.some((l) => l.kind === kind)).toBe(true);
  });

  it("the child's own letters are never the example's", () => {
    for (const q of mine.filter((x) => afrAsk(x)!.kind === "letter-find"))
      for (const l of lessonsFor(q))
        for (const c of cardsOf(l).filter((x) => x.fits)) {
          const right = q.right.map((r) => r.toLowerCase());
          expect(right, `${q.prompt} / ${l.prompt}`).not.toContain(c.text.toLowerCase());
        }
  });

  it("Home Language and First Additional Language get their own words for the three times", () => {
    const words = (subject: string) =>
      new Set(
        mine
          .filter((q) => q.subject === subject && q.grade < 4 && told(q) === "tense which-time")
          .flatMap(lessonsFor)
          .map((l) => l.prompt),
      );
    expect([...words("AFRHL")].some((p) => words("AFRFAL").has(p))).toBe(false);
  });
});

describe("the lessons", () => {
  const size = (s: WordStep) => {
    const cards = s.act && "cards" in s.act ? s.act.cards : [];
    const reply = Math.max(0, ...cards.flatMap((c) => [c.reply.length, c.early?.length ?? 0]));
    return [s.say, ...(s.show ?? []), ...cards.map((c) => c.text)].join("").length + reply;
  };
  // The longest step that was there before: what a small phone (375x553) already shows.
  it("no step is longer than the longest older one, and none has more lines", () => {
    for (const l of AFR_LESSONS_AF)
      for (const s of [...l.steps, ...l.another!]) {
        expect(size(s), `${l.prompt}: ${s.say}`).toBeLessThanOrEqual(l.band === "1-3" ? 206 : 276);
        expect(s.show?.length ?? 0, s.say).toBeLessThanOrEqual(l.band === "1-3" ? 3 : 5);
      }
    for (const s of Object.values(SECOND_AFR_AF).flat())
      expect(size(s), s.say).toBeLessThanOrEqual(276);
  });

  it("the second way does not say the first one again", () => {
    for (const l of AFR_LESSONS_AF) {
      const first = new Set(l.steps.map((s) => s.say));
      for (const s of l.another!) expect(first.has(s.say), s.say).toBe(false);
    }
  });

  it("the card that fits is not always in the same place", () => {
    for (const way of ["steps", "another"] as const) {
      const at = AFR_LESSONS_AF.flatMap((l) => l[way]!).flatMap((s) =>
        s.act?.kind === "try" ? [s.act.cards.findIndex((c) => c.fits)] : [],
      );
      for (const place of [0, 1])
        expect(at.filter((x) => x === place).length).toBeGreaterThan(at.length / 4);
    }
  });

  it("no reply calls a child wrong, weak or slow", () => {
    for (const l of AFR_LESSONS_AF)
      expect(textOf(l)).not.toMatch(/\b(verkeerd|swak|dom|fout|stadige)\b/i);
  });
});
