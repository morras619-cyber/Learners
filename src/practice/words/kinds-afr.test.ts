/** The Afrikaans rules and lessons of UEI6 (DRAFT): what they know, and what they leave alone. */
import { describe, expect, it } from "vitest";
import { askedQuestions } from "./bank";
import { cardsOf, lessonsFor, ownWordOnCard, textOf } from "./choose";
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
    ["letter-find in-short", ask("Watter woord het 'n kort u?", ["bus", "buur"])],
    [
      "word-inside two-parts",
      ask("Watter twee woorde is in reënjas?", ["reën + jas", "re + ënjas"]),
    ],
    ["spell-length one-end", ask("Watter woord is reg gespel?", ["nag", "nagg", "naag"])],
    ["compare changed", ask("Lank, langer, ...", ["langste", "lankste", "lank"])],
    [
      "sentence-order command",
      ask("Watter sin is in volgorde?", [
        "Spaar water nou.",
        "Water spaar nou.",
        "Nou water spaar.",
      ]),
    ],
    [
      "sentence-marks name-in-line",
      ask("Wat ontbreek: Pa ry na durban.", ["'n Hoofletter", "'n Punt"]),
    ],
    [
      "tense to-now",
      ask("Maak dit teenwoordig: Hulle het gesing.", ["Hulle sing.", "Hulle het sing."]),
    ],
    [
      "before-noun any-line",
      ask("Watter sinne praat van enige ding?", ["Lina soek 'n pen.", "Die pen is rooi."]),
    ],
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
    ["a fact, not a way to work", ask("Waar is die hond?", ["hond", "kat", "vis"])],
    ["English", ask("Which word has oo?", ["moon", "man"], { language: "en", subject: "ENGHL" })],
    ["another subject", ask("Watter woord het oo?", ["boog", "bok"], { subject: "LS" })],
  ])("gives no answer: %s", (_why, q) => expect(afrAsk(q)).toBeNull());
});

describe("which side of a kind", () => {
  it.each<[string | null, Ask]>([
    ["start-one", truth("Pan begin met p.")],
    ["start-blend", truth("Drie begin met dr.")],
    ["middle-short", truth("Ons hoor a in pan.")],
    ["middle-long", truth("Ons hoor aa in tas.")],
    ["middle-pair", truth("Ons hoor ui in duif.")],
    ["end-part", truth("Tafel eindig met -el.")],
    ["present", ask("Watter sin gebeur nou?", ["Ek lees.", "Ek het gelees."])],
    ["future", ask("Watter sin gebeur later?", ["Ek sal lees.", "Ek lees."])],
    ["future", ask("Watter sin gaan nog gebeur?", ["Ek sal lees.", "Ek lees."])],
    ["past", ask("Watter sin het al gebeur?", ["Ek het gelees.", "Ek lees."])],
    ["past", ask("Watter sin het reeds gebeur?", ["Ek het gelees.", "Ek lees."])],
    ["which-time", truth("'Sy sal speel' gebeur nou.")],
    ["more", ask("Watter kant het meer sirkels?", ["● ● ●", "●"])],
    ["less", gap("Sipho: ●. Lebo: ● ● ●. Sipho het ___.", ["minder", "meer"])],
    ["question", ask("Watter sin is 'n vraagsin?", ["Waar is jy?", "Ek is hier."])],
    ["command", ask("Watter sin is 'n bevelsin?", ["Kom hier.", "Ek kom."])],
    ["statement", ask("Watter een is 'n stelling?", ["Ek kom.", "Kom jy?"])],
    ["capital", ask("Wat ontbreek in: die hond blaf.", ["'n Hoofletter", "'n Punt"])],
    ["end-mark", ask("Watter teken kort: Wie is dit", ["?", "."])],
    ["hulle", gap("Die kinders lag. ___ is bly.", ["Hulle", "Sy", "Dit"])],
    ["hy-sy", gap("Ouma is moeg. ___ slaap.", ["Sy", "Hy", "Dit"])],
    ["place", ask("Die laaste klank in sag?", ["g", "s", "a"])],
    ["end-letters", ask("Watter woord eindig op -lm?", ["helm", "hel", "hek"])],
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

  it("a true or false question's own word is never on a card", () => {
    const ui = mine.find((q) => q.id === "AFRFAL-G3-T3-04-05-Q7")!;
    expect(ui.prompt).toBe("Duif het die klank ui.");
    expect(lessonsFor(ui).map((l) => l.prompt)).toEqual([
      "Watter twee letters maak een klank in vrou?",
    ]);
    for (const q of mine.filter((x) => x.format === "true_false"))
      for (const l of lessonsFor(q))
        expect(ownWordOnCard(l, q), `${q.prompt} / ${l.prompt}`).toBe(false);
  });

  /** The questions that an audit walked through and found a misleading or empty lesson (1 January 2027). */
  it.each<[string, string]>([
    ["AFRFAL-G2-T2-04-03-Q3", "Dan was die klank al daar."],
    ["AFRHL-G3-T1-02-01-Q5", "Dan was die klank al daar."],
    ["AFRFAL-G3-T1-02-45-Q8", "'n Groot letter voor tel ook"],
    ["AFRHL-G2-T1-05-06-Q7", "Anders is dit nou."],
    ["AFRFAL-G3-T3-06-01-Q3", "Anders is dit nou."],
    ["AFRFAL-G3-T2-06-07-Q1", "Geen tydwoord nie? Kyk na die laaste woord."],
    ["AFRHL-G3-T4-02-03-Q8", "maar lyk dit soos een klank"],
    ["AFRFAL-G7-T2-04-01-Q6", "Die eerste lettergreep hou net een e."],
    ["AFRHL-G3-T3-02-12-Q1", "Skryf dan een klinker."],
    ["AFRHL-G3-T2-02-05-Q6", "klap vir klap"],
    ["AFRHL-G2-T3-03-11-Q2", "twee eenderse klinkers"],
    ["AFRHL-G1-T4-05-07-Q7", "Skryf net een medeklinker."],
    ["AFRHL-G2-T1-03-03-Q7", "Kyk ook na die laaste klank: maak die woord langer."],
    ["AFRHL-G3-T3-02-12-Q6", "Hoor jy t aan die einde? Dit kan d wees. Maak dit langer."],
    ["AFRHL-G3-T4-02-01-Q6", "Kyk ook na die ander letters."],
    ["AFRHL-G3-T1-02-11-Q3", "Kyk ook na die ander letters."],
    ["AFRHL-G3-T2-02-08-Q4", "Kyk ook na die ander letters."],
    ["AFRHL-G3-T4-04-09-Q6", "Is al die letters van die lang woord daar?"],
    ["AFRHL-G3-T3-02-10-Q2", "Aa, oe en eeu is elk net een klank."],
    ["AFRHL-G1-T3-05-07-Q3v2", "Watter woord op die bord pas?"],
    ["AFRFAL-G7-T3-04-05-Q2", "Beteken dit nog dieselfde? Dan pas 'n."],
    ["AFRHL-G1-T2-03-04-Q1", "Klink elke klap dieselfde?"],
    ["AFRHL-G3-T1-02-07-Q1", "Twee eenderse medeklinkers? Een na elke kant."],
    ["AFRHL-G3-T4-04-09-Q7", "Is elke stuk 'n woord?"],
    ["AFRFAL-G3-T3-06-06-Q4", "Verander die woord?"],
    ["AFRFAL-G3-T3-06-05-Q4", "Of is dit nuut?"],
    ["AFRFAL-G3-T4-06-02-Q8", "Watter woordjie sê enige een?"],
    ["AFRHL-G1-T3-05-06-Q3", "soek 'n leidraad soos haar"],
    ["AFRHL-G7-T2-04-03-Q4", "Toets elke eerste deel"],
    ["AFRHL-G4-T2-04-01-Q6", "Sê wat dit beteken."],
    ["AFRHL-G1-T3-05-04-Q7", "Soek dan name van mense en plekke."],
    ["AFRHL-G1-T2-04-29-Q4", "Vertel of vra dit?"],
    ["AFRFAL-G3-T4-06-04-Q3", "Kyk na trap 2."],
    ["AFRFAL-G2-T4-06-07-Q6", "wat jy moet doen"],
    ["AFRFAL-G4-T2-04-01-Q6v2", "Ná 'n sagte a net 'n s."],
    ["AFRHL-G3-T2-02-04-Q1", "Bedek die begin."],
    ["AFRHL-G3-T2-04-10-Q2", "Haal het weg. Haal ge- weg."],
    ["AFRHL-G1-T3-03-10-Q6", "Staan daar net een?"],
    ["AFRHL-G3-T2-02-02-Q2", "Klap die woord."],
    ["AFRHL-G2-T4-03-03-Q5", "Hoor jy d of t?"],
    // The replacement questions of 1 January 2027: none may be without teaching.
    ["AFRFAL-G3-T1-07-01-Q2v2", "van hom → sy"],
    ["AFRFAL-G3-T1-07-01-Q3v2", "Van wie is dit?"],
    ["AFRFAL-G3-T1-07-01-Q6v2", "Van wie is dit?"],
    ["AFRFAL-G3-T1-07-02-Q6v2", "Soek die groepie."],
    ["AFRFAL-G3-T4-06-07-Q1v2", "Soek die groepie."],
    ["AFRFAL-G3-T4-06-07-Q2v2", "Soek die groepie."],
    ["AFRHL-G2-T3-03-01-Q4v2", "Hoor jy drie klanke"],
    // Prys without its first sound begins with r, and so does br-: the first sound counts too.
    ["AFRHL-G2-T3-03-05-Q8v2", "Watter klank haal jy weg? Waarmee begin die res?"],
    ["AFRHL-G2-T3-03-07-Q7v2", "Hoor jy twee klanke"],
    ["AFRHL-G2-T3-03-08-Q7v2", "Hoor jy twee klanke"],
    ["AFRHL-G2-T3-03-09-Q7v2", "Hoor jy twee klanke"],
    ["AFRHL-G2-T4-05-03-Q1v2", "Wat moet heel eerste kom?"],
    ["AFRFAL-G4-T1-04-05-Q3v2", "Is die werkwoord in blokkie 2?"],
    ["AFRHL-G4-T1-04-05-Q3v2", "Wat wag tot laaste?"],
    ["AFRHL-G5-T3-04-03-Q4v2", "Wat wag tot laaste?"],
    ["AFRHL-G5-T3-04-03-Q1v2", "Watter werkwoord kom net daarna?"],
    ["AFRHL-G7-T3-04-02-Q1v2", "Nog 'n werkwoord? Dit wag tot heel laaste."],
  ])("%s has a lesson that says: %s", (id, words) => {
    const asked = bank.filter((q) => q.id === id);
    expect(asked.length).toBeGreaterThan(0);
    const found = asked.flatMap(lessonsFor);
    expect(found.length).toBeGreaterThan(0);
    for (const l of found) expect(l.another, l.prompt).toBeDefined();
    expect(
      found.some((l) => textOf(l).includes(words)),
      found.map(textOf).join("\n"),
    ).toBe(true);
  });
  it("a question about the boy or the girl does not get a board that says: seun, meisie", () => {
    const asked = mine.filter((q) => told(q) === "stand-in who-child");
    expect(asked.length).toBeGreaterThan(5);
    for (const q of asked)
      for (const l of lessonsFor(q)) expect(textOf(l)).not.toMatch(/\b(seun|meisie|kinders)\b/);
  });
  it("the opposite of a word in a text is not looked up in the text", () => {
    const q = bank.find((x) => x.id === "AFRHL-G2-T3-04-09-Q3")!;
    expect(wordKind(q)).toBe("opposite");
    expect(lessonsFor(q).length).toBeGreaterThan(0);
  });
  it("the lesson about dik does not tell what the opposite of nuut is", () => {
    const q = bank.find((x) => x.id === "AFRHL-G2-T3-04-09-Q6")!;
    expect(q.right).toEqual(["Oud"]);
    expect(lessonsFor(q).length).toBeGreaterThan(0);
    for (const l of lessonsFor(q)) expect(textOf(l)).not.toMatch(/\boud\b/i);
  });
  it("bank, gans: the ear cannot tell, so no lesson asks it to", () => {
    for (const q of mine.filter((x) => /-n[ks]\b/.test(x.prompt)))
      for (const l of lessonsFor(q)) expect(l.steps.at(-1)!.say).not.toMatch(/hoor/i);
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
