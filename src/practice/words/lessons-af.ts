/**
 * KONSEP-lesse in Afrikaans (DRAFT): vir Afrikaans Huistaal, Eerste Addisionele Taal en die ander
 * vakke in Afrikaans. Written as Afrikaans in its own right, with its own examples (sounds, tenses
 * and rhymes work differently), not translated from lessons-en.ts. Not reviewed by a teacher or a
 * first-language speaker yet. The rules are checked by lessons.test.ts.
 */
import { askedClass, askedTense } from "./kinds";
import {
  asksFeeling,
  card,
  emoji,
  atText,
  inOrder,
  sentences,
  inTheText,
  pic,
  soundOf,
  tell,
  tryOut,
  type Card,
  type WordLesson,
  withSecondWays,
  type WordStep,
} from "./lesson";
import type { PictureWord } from "@/questions/pictures";
import { GRAMMAR_LESSONS_AF } from "./lessons-grammar-af";
import { IDEA_LESSONS_AF } from "./lessons-ideas-af";
import { OWN_IDEAS_AF } from "./lessons-ideas-own-af";
import { COMPREHENSION_LESSONS_AF } from "./lessons-comprehension-af";
import { GAP_LESSONS_AF } from "./lessons-gaps-af";
import { SCAN_LESSONS_AF } from "./lessons-scan-af";
import { TERM_LESSONS_AF } from "./lessons-terms-af";
import { USAGE_LESSONS_AF } from "./lessons-usage-af";
import { TEXT_LESSONS_AF } from "./lessons-texts-af";
import { asksYoung } from "./kinds-young";
import { AFR_LESSONS_AF, oldRule } from "./lessons-afr-af";
import { YOUNG_LESSONS_AF } from "./lessons-young-af";
import { READING_LESSONS_AF } from "./lessons-reading-af";
import { SECOND_WAYS_AF } from "./lessons-second-af";
import { LANGUAGE_LESSONS_AF } from "./lessons-language-af";
import { SOC_LESSONS_AF } from "./lessons-society-af";
import { SCIENCE_LESSONS_AF } from "./lessons-science-more-af";
import { SUB_LESSONS_AF } from "./lessons-sub-af";

const p = (word: PictureWord, fits: boolean, reply: string) => pic(word, "af", fits, reply);
const letters = soundOf;
const twoSounds = (q: Parameters<typeof soundOf>[0]) =>
  /^[^aeiouyêëïôûáéíóú]{2}$/.test(letters(q)) && !["ng", "tj", "gh"].includes(letters(q));

const gapWord = (e: {
  frame: string;
  tries: Card[];
  ownWord: string;
  again: Card[];
  filled: string;
}): WordLesson => ({
  kind: "gap-word",
  band: "1-3",
  prompt: e.frame,
  steps: [
    tell("Lees eers die hele sin. Een woord is weg.", e.frame),
    tryOut("Probeer nou elke woord in die gaping. Tik op 'n woord.", e.tries, e.frame),
    tell("Kyk weer: lees die hele sin. Kan dit regtig gebeur?", e.filled),
    tell("Nou jou sin. Probeer elke woord in die gaping."),
  ],
  another: [
    tell("Nog 'n manier: moenie eers na die woorde kyk nie. Dink self aan 'n woord.", e.frame),
    tryOut(e.ownWord, e.again, e.frame),
    tell("Nou jy. Watter woord in die sin gee 'n leidraad? Gebruik dit."),
  ],
});
const gaps: WordLesson[] = [
  gapWord({
    frame: "Die voël ___ in die boom.",
    tries: [
      card("lees", false, "'n Voël kan nie lees nie. Dit is snaaks. Nee."),
      card("sing", true, "Ja! Voëls doen dit regtig in 'n boom."),
      card("swem", false, "Swem in 'n boom? Daar is geen water nie. Nee."),
    ],
    ownWord: "Ek dink: 'n voël sit, vlieg of sing. Is een van my woorde hier?",
    again: [
      card("swem", false, "Ek het nie aan swem gedink nie. 'n Boom het nie water nie."),
      card("sing", true, "Ja, sing was een van my woorde. Dit pas."),
      card("lees", false, "Ek het nie aan lees gedink nie. 'n Voël het nie 'n boek nie."),
    ],
    filled: "Die voël [sing] in die boom.",
  }),
  gapWord({
    frame: "Ouma gooi die tee in 'n ___.",
    tries: [
      card("koppie", true, "Ja! 'n Koppie kan tee hou."),
      card("kous", false, "Tee in 'n kous? Dit loop uit. Nee."),
      card("liedjie", false, "'n Liedjie sing ons. Dit kan nie tee hou nie."),
    ],
    ownWord: "Ek dink: 'n beker of 'n koppie. Is een van my woorde hier?",
    again: [
      card("liedjie", false, "Ek soek 'n ding wat tee kan hou."),
      card("kous", false, "Tee maak 'n kous nat. Dit was nie my woord nie."),
      card("koppie", true, "Ja, koppie was een van my woorde. Dit pas."),
    ],
    filled: "Ouma gooi die tee in 'n [koppie].",
  }),
];

const line = (a: string, b: string, c: string) => [`verby: ${a}`, `nou: ${b}`, `later: ${c}`];
const when: WordLesson[] = [
  {
    kind: "gap-when",
    band: "1-3",
    prompt: "Gister ___ ons teen die bult uitgeklim.",
    steps: [
      tryOut("Wanneer gebeur dit? Tik op die woord wat sê wanneer.", [
        card("ons", false, "Die woord 'ons' sê wie dit doen. Ek soek wanneer."),
        card("Gister", true, "Ja. Gister is die dag voor vandag. Dit is verby."),
        card("die bult", false, "'Die bult' sê waar. Ek soek wanneer."),
      ]),
      tryOut(
        "Dit is verby. Probeer nou elke woord in die gaping.",
        [
          card("sal", false, "Die woord 'sal' is vir iets wat nog kom. Gister is verby."),
          card("het", true, "Ja! Dit is verby: het, en later in die sin uitgeklim."),
          card("gaan", false, "Die woord 'gaan' is vir iets wat nog kom. Gister is verby."),
        ],
        "Gister ___ ons teen die bult uitgeklim.",
      ),
      tell("Nou jy. Soek jou tydwoord. Is dit verby, nou, of kom dit nog?"),
    ],
    another: [
      tell(
        "Nog 'n manier: sit dit op 'n tydlyn.",
        ...line("ons [het] geklim", "ons klim", "ons [sal] klim"),
      ),
      tryOut("Waar op die lyn kom gister?", [
        card("nou", false, "Nou is hierdie oomblik. Gister is verby."),
        card("verby", true, "Ja. Dan kyk ek na die woorde op daardie lyn: het geklim."),
        card("later", false, "Later moet nog kom. Gister is verby."),
      ]),
      tell("Nou jy. Waar op die lyn kom jou sin?"),
    ],
  },
  {
    kind: "gap-when",
    band: "1-3",
    prompt: "Môre ___ Pa die motor was.",
    steps: [
      tryOut("Wanneer gebeur dit? Tik op die woord wat sê wanneer.", [
        card("Môre", true, "Ja. Môre is die dag ná vandag. Dit moet nog kom."),
        card("Pa", false, "Die woord 'Pa' sê wie dit doen. Ek soek wanneer."),
        card("die motor", false, "'Die motor' sê wat hy was. Ek soek wanneer."),
      ]),
      tryOut(
        "Dit moet nog kom. Probeer nou elke woord in die gaping.",
        [
          card("het", false, "Die woord 'het' is vir iets wat verby is: Pa het die motor gewas."),
          card("is", false, "Die woord 'is' wys nie dat dit nog moet kom nie."),
          card("sal", true, "Ja! Die woord 'sal' is vir iets wat nog kom."),
        ],
        "Môre ___ Pa die motor was.",
      ),
      tell("Nou jy. Soek jou tydwoord. Is dit verby, nou, of kom dit nog?"),
    ],
    another: [
      tell(
        "Nog 'n manier: sit dit op 'n tydlyn.",
        ...line("Pa [het] dit [ge]was", "Pa was dit", "Pa [sal] dit was"),
      ),
      tryOut("Waar op die lyn kom môre?", [
        card("verby", false, "Verby is klaar. Môre moet nog kom."),
        card("later", true, "Ja. Dan kyk ek na die woorde op daardie lyn: sal was."),
        card("nou", false, "Nou is hierdie oomblik. Môre is die volgende dag."),
      ]),
      tell("Nou jy. Waar op die lyn kom jou sin?"),
    ],
  },
];

const sameLetters = (word: string, tries: Card[], start: Card[], left: string): WordLesson => ({
  kind: "same-letters",
  band: "1-3",
  prompt: `Soek dié woord: ${word}`,
  about: word,
  steps: [
    tell("Kyk letter vir letter. Begin links.", word.split("").join(" ")),
    tryOut(`Watter een het dieselfde letters as ${word}? Tik op een.`, tries, `${word} = ___`),
    tell("Nou jy. Sit jou vinger onder elke letter."),
  ],
  another: [
    tryOut(`Nog 'n manier: kyk net na die eerste letter, ${word[0]}.`, start),
    tell(left, word.split("").join(" ")),
    tell("Nou jy. Eers die eerste letter, dan die laaste, dan die middel."),
  ],
});
const same: WordLesson[] = [
  sameLetters(
    "mond",
    [
      card("mand", false, "m, a, n, d. Die tweede letter is nie dieselfde nie."),
      card("rond", false, "r, o, n, d. Die eerste letter is nie dieselfde nie."),
      card("mond", true, "m, o, n, d. Elke letter is dieselfde. Ja!"),
    ],
    [
      card("rond", false, "Dit begin met r. Weg daarmee."),
      card("mand", true, "Dit begin met m. Hou dit."),
      card("mond", true, "Dit begin met m. Hou dit."),
    ],
    "Twee bly oor: mand en mond. Kyk na die tweede letter: o.",
  ),
  sameLetters(
    "dun",
    [
      card("dun", true, "d, u, n. Elke letter is dieselfde. Ja!"),
      card("din", false, "d, i, n. Die middelste letter is nie dieselfde nie."),
      card("bun", false, "b, u, n. 'n b lyk soos d, maar sy magie sit regs."),
    ],
    [
      card("din", true, "Dit begin met d. Hou dit."),
      card("bun", false, "Dit is 'n b, nie 'n d nie. Weg daarmee."),
      card("dun", true, "Dit begin met d. Hou dit."),
    ],
    "Twee bly oor: din en dun. Kyk na die middelste letter: u.",
  ),
];

const soundFirst = (e: {
  sound: string;
  how: string;
  tries: Card[];
  friend: string;
  again: Card[];
  when: WordLesson["when"];
}): WordLesson => ({
  kind: "sound-first",
  band: "1-3",
  prompt: `Watter een begin met ${e.sound}?`,
  about: e.sound,
  when: e.when,
  steps: [
    tell(e.how, `[${e.sound}]`),
    tryOut("Sê elke naam stadig. Luister na die begin. Tik op een.", e.tries),
    tell("Nou jy. Sê net die begin van elke woord."),
  ],
  another: [
    tryOut(`Nog 'n manier: sê ${e.friend}. Watter een begin net so?`, e.again),
    tell("Nou jy. Dink aan 'n woord wat jy ken met jou klank."),
  ],
});
const first: WordLesson[] = [
  soundFirst({
    sound: "m",
    how: "Sê eers die klank: mmm. Jou lippe is toe.",
    tries: [
      p("sun", false, "Sss-on. My lippe is oop. Dit is s."),
      p("moon", true, "Mmm-aan. My lippe gaan eers toe. Ja, dit is m!"),
      p("cat", false, "K-at. Dit begin agter in my mond. Dit is k."),
    ],
    friend: "melk",
    again: [
      p("cat", false, "Melk, kat. Hulle begin nie dieselfde nie."),
      p("moon", true, "Melk, maan. Mmm en mmm. Ja, dieselfde begin!"),
      p("sun", false, "Melk, son. Hulle begin nie dieselfde nie."),
    ],
    when: (q) => letters(q).length === 1,
  }),
  soundFirst({
    sound: "v",
    how: "Die letter v klink soos fff. Jou tande raak aan jou lip.",
    tries: [
      p("fish", true, "Fff-is. My tande raak aan my lip. Ja, dit is die klank!"),
      p("book", false, "B-oek. My lippe plof. Dit is b."),
      p("dog", false, "H-ond. Ek blaas net lug uit. Dit is h."),
    ],
    friend: "vyf",
    again: [
      p("dog", false, "Vyf, hond. Hulle begin nie dieselfde nie."),
      p("book", false, "Vyf, boek. Hulle begin nie dieselfde nie."),
      p("fish", true, "Vyf, vis. Ja, dieselfde begin!"),
    ],
    // F sounds the same: "ons skryf v" would be wrong there.
    when: (q) => letters(q).length === 1 && !["f", "w"].includes(letters(q)),
  }),
  soundFirst({
    sound: "st",
    how: "Sê albei klanke, een ná die ander: s, t.",
    tries: [
      p("sun", false, "S-on. Ná s hoor ek o. Daar is nie 'n t nie."),
      p("tent", false, "T-ent. Dit het 'n t, maar geen s daarvoor nie."),
      p("chair", true, "S-t-oel. Eers s, dan t. Ja!"),
    ],
    friend: "stap",
    again: [
      p("chair", true, "Stap, stoel. St en st. Ja, dieselfde begin!"),
      p("tent", false, "Stap, tent. Tent het nie 'n s aan die begin nie."),
      p("sun", false, "Stap, son. Son het nie 'n t ná die s nie."),
    ],
    when: twoSounds,
  }),
  soundFirst({
    sound: "br",
    how: "Sê albei klanke, een ná die ander: b, r.",
    tries: [
      p("bread", true, "B-r-ood. Eers b, dan r. Ja!"),
      p("tree", false, "B-oom. Ná b hoor ek oo. Daar is nie 'n r nie."),
      p("dress", false, "R-ok. Dit het 'n r, maar geen b daarvoor nie."),
    ],
    friend: "bruin",
    again: [
      p("tree", false, "Bruin, boom. Boom het nie 'n r ná die b nie."),
      p("bread", true, "Bruin, brood. Br en br. Ja, dieselfde begin!"),
      p("dress", false, "Bruin, rok. Rok het nie 'n b aan die begin nie."),
    ],
    when: twoSounds,
  }),
];

const soundLast = (
  sound: string,
  how: string,
  tries: Card[],
  when: WordLesson["when"],
): WordLesson => ({
  kind: "sound-last",
  band: "1-3",
  prompt: `Watter een eindig met ${sound}?`,
  about: sound,
  when,
  steps: [
    tell(how, `[${sound}]`),
    tryOut("Sê elke woord stadig. Hou die einde vas. Tik op een.", tries),
    tell("Nou jy. Sê die woord en hou die laaste klank vas."),
  ],
});
const last: WordLesson[] = [
  soundLast(
    "s",
    "Die einde is die laaste ding wat jy hoor: sss.",
    [
      p("sun", false, "So-n. Dit begin met s. Maar die einde is n."),
      p("house", true, "Hui-s. My mond stop op sss. Ja!"),
      p("cat", false, "Ka-t. Die laaste ding wat ek hoor, is t."),
    ],
    (q) => letters(q).length === 1,
  ),
  soundLast(
    "n",
    "Die einde is die laaste ding wat jy hoor: nnn.",
    [
      p("nose", false, "Neu-s. Dit begin met n. Maar die einde is s."),
      p("moon", true, "Maa-n. My mond stop op nnn. Ja!"),
      p("tree", false, "Boo-m. My lippe gaan toe. Dit is m."),
    ],
    (q) => letters(q).length === 1,
  ),
  soundLast(
    "rt",
    "Twee klanke, een ná die ander: r, t. Hoor jy albei aan die einde?",
    [
      p("cat", false, "Ka-t. Ek hoor t, maar geen r daarvoor nie."),
      p("heart", true, "Ha-r-t. Eers r, dan t. Ja!"),
      p("fire", false, "Vuu-r. Ek hoor r, maar geen t daarna nie."),
    ],
    twoSounds,
  ),
  soundLast(
    "lk",
    "Twee klanke, een ná die ander: l, k. Hoor jy albei aan die einde?",
    [
      p("ball", false, "Ba-l. Ek hoor l, maar geen k daarna nie."),
      p("milk", true, "Me-l-k. Eers l, dan k. Ja!"),
      p("cake", false, "Koe-k. Ek hoor k, maar geen l daarvoor nie."),
    ],
    twoSounds,
  ),
];

const soundIn = (e: { sound: string; how: string; tries: Card[]; short: boolean }): WordLesson => ({
  kind: "sound-in",
  band: "1-3",
  prompt: `In watter een hoor jy ${e.sound}?`,
  about: e.sound,
  when: (q) => (letters(q).length === 1) === e.short,
  steps: [
    tell(e.how, `[${e.sound}]`),
    tryOut("Sê elke woord stadig. Luister na die middel. Tik op een.", e.tries),
    tell("Nou jy. Luister na die middel van elke woord."),
  ],
});
const inside: WordLesson[] = [
  soundIn({
    sound: "a",
    how: "Sê eers die klank: a, soos in pap. My mond is wyd oop.",
    tries: [
      p("fish", false, "V-i-s. My mond is amper toe. Dit is i."),
      p("cat", true, "K-a-t. My mond is wyd oop. Ja, dit is a!"),
      p("goat", false, "B-o-k. My mond is rond. Dit is o."),
    ],
    short: true,
  }),
  soundIn({
    sound: "o",
    how: "Sê eers die klank: o, soos in pot. My mond is rond.",
    tries: [
      p("sun", true, "S-o-n. My mond is rond. Ja, dit is o!"),
      p("bus", false, "B-u-s. My mond is nie so rond nie. Dit is u."),
      p("pan", false, "P-a-n. My mond is wyd oop. Dit is a."),
    ],
    short: true,
  }),
  soundIn({
    sound: "oe",
    how: "O en e werk saam. Hulle maak een klank: oe. My lippe is klein en rond.",
    tries: [
      p("dress", false, "R-o-k. Dit is net o. Ek hoor nie oe nie."),
      p("book", true, "B-oe-k. My lippe is klein en rond. Ja!"),
      p("leg", false, "B-ee-n. My lippe trek breed. Dit is ee."),
    ],
    short: false,
  }),
  soundIn({
    sound: "aa",
    how: "Twee a's maak een lang klank: aa. Rek dit uit.",
    tries: [
      p("ball", false, "B-a-l. Dit is kort. Ek hoor net a."),
      p("cheese", true, "K-aa-s. Dit is lank. Ja!"),
      p("tree", false, "B-oo-m. Dit is lank, maar my mond is rond. Dit is oo."),
    ],
    short: false,
  }),
];

const rhymes = (e: {
  word: string;
  end: string;
  start: string;
  tries: Card[];
  made: string[];
  here: Card[];
}): WordLesson => ({
  kind: "rhyme",
  band: "1-3",
  prompt: `Watter woord rym met ${e.word}?`,
  about: e.word,
  steps: [
    tell(
      `Rymwoorde klink aan die einde dieselfde. Haal die begin van ${e.word} af.`,
      `${e.start} [${e.end}]`,
    ),
    tryOut("Sê elke woord. Klink die einde dieselfde? Tik op een.", e.tries),
    tell("Nou jy. Haal die begin van jou woord af. Sê wat oorbly."),
  ],
  another: [
    tell(
      `Nog 'n manier: hou ${e.end}. Sit nuwe klanke voor.`,
      ...e.made.map((w) => `${w.slice(0, w.length - e.end.length)}[${e.end}]`),
    ),
    tryOut("Watter woord het ons gemaak?", e.here),
    tell("Nou jy. Maak eers self rymwoorde. Kyk dan."),
  ],
});
const rhyme: WordLesson[] = [
  rhymes({
    word: "bok",
    start: "b",
    end: "ok",
    tries: [
      card("bak", false, "Bok, bak. Hulle begin dieselfde. Die einde is nie dieselfde nie."),
      card("rok", true, "Bok, rok. Ok en ok. Ja, hulle rym!"),
      card("bos", false, "Bok, bos. Die middel is dieselfde. Die einde is nie dieselfde nie."),
    ],
    made: ["hok", "rok", "sok"],
    here: [
      card("bos", false, "Bos eindig nie op ok nie."),
      card("rok", true, "Ja, ons het rok gemaak. Dit rym met bok."),
      card("bak", false, "Bak eindig nie op ok nie."),
    ],
  }),
  rhymes({
    word: "sand",
    start: "s",
    end: "and",
    tries: [
      card("hand", true, "Sand, hand. And en and. Ja, hulle rym!"),
      card("sak", false, "Sand, sak. Hulle begin dieselfde. Die einde is nie dieselfde nie."),
      card("hond", false, "Sand, hond. Naby, maar ond is nie and nie."),
    ],
    made: ["land", "hand", "band"],
    here: [
      card("hond", false, "Hond eindig nie op and nie."),
      card("sak", false, "Sak eindig nie op and nie."),
      card("hand", true, "Ja, ons het hand gemaak. Dit rym met sand."),
    ],
  }),
];

const makeWord = (e: {
  word: string;
  picture: PictureWord;
  slow: string;
  sounds: string;
  tiles: Card[];
  gap: string;
  middle: Card[];
  known: string;
  when: WordLesson["when"];
}): WordLesson => ({
  kind: "make-word",
  band: "1-3",
  prompt: `Maak die woord: ${e.word}.`,
  about: e.word,
  when: e.when,
  steps: [
    { ...tell(e.sounds, e.slow), emoji: emoji(e.picture) },
    inOrder("Tik op die klanke soos jy hulle hoor.", e.tiles),
    tell("Lees dit nou terug. Skuif jou vinger onderdeur.", e.slow),
    tell("Nou jy. Sê jou woord stadig. Wat hoor jy eerste?"),
  ],
  another: [
    { ...tell(e.known, e.gap), emoji: emoji(e.picture) },
    tryOut("Probeer elkeen in die gaping. Lees wat jy gemaak het.", e.middle, e.gap),
    tell("Nou jy. Van watter klanke is jy seker? Begin daar."),
  ],
});
const make: WordLesson[] = [
  makeWord({
    word: "ses",
    picture: "six",
    slow: "s - e - s",
    sounds: "Sê dit stadig: s, e, s. Ek hoor drie klanke.",
    tiles: [
      card("s", true, "S kom eerste. Sss."),
      card("e", true, "Dan e, in die middel.", "Ek hoor e in die middel. Wat kom daarvoor?"),
      card("s", true, "Dan weer s, aan die einde. Ses!", "Nog 'n s kom aan die einde."),
      card("a", false, "A is in kat. Ek hoor nie a in ses nie."),
    ],
    known: "Nog 'n manier: begin met die klanke wat jy ken. Ek ken s en s.",
    gap: "s ___ s",
    middle: [
      card("a", false, "S-a-s. Sas is nie die getal nie."),
      card("e", true, "S-e-s. Ses! Dit is die getal."),
      card("o", false, "S-o-s. Sos is nie die getal nie."),
    ],
    when: (q) => q.options.every((o) => o.length === 1),
  }),
  makeWord({
    word: "voet",
    picture: "foot",
    slow: "v - oe - t",
    sounds: "Sê dit stadig: v, oe, t. Ek hoor drie klanke.",
    tiles: [
      card("v", true, "V kom eerste."),
      card(
        "oe",
        true,
        "Dan oe. Twee letters, een klank.",
        "Ek hoor oe in die middel. Wat kom daarvoor?",
      ),
      card("t", true, "Dan t, aan die einde. Voet!", "T is die heel laaste klank."),
      card("o", false, "O alleen is in bok. In voet hoor ek oe."),
    ],
    known: "Nog 'n manier: begin met die klanke wat jy ken. Ek ken v en t.",
    gap: "v ___ t",
    middle: [
      card("e", false, "V-e-t. Dit is vet, nie voet nie."),
      card("a", false, "V-a-t. Dit is vat, nie voet nie."),
      card("oe", true, "V-oe-t. Voet! Dit is waarop ek staan."),
    ],
    when: (q) => q.options.some((o) => o.length > 1),
  }),
];

const sentence: WordLesson[] = [
  {
    kind: "sentence-order",
    band: "1-3",
    prompt: "Sit die woorde in volgorde.",
    steps: [
      tell(
        "Soek twee leidrade: 'n hoofletter en 'n punt.",
        "[D]ie  /  hond  /  slaap  /  buite[.]",
      ),
      inOrder("Tik op die woorde in volgorde. Watter een kan begin?", [
        card("Die", true, "Die het 'n hoofletter. Dit begin die sin."),
        card(
          "hond",
          true,
          "Die hond. Nou weet ek wie.",
          "Hond het nie 'n hoofletter nie. Dit kan nie begin nie.",
        ),
        card(
          "slaap",
          true,
          "Die hond slaap. Nou weet ek wat hy doen.",
          "Ek wil eers weet wie slaap.",
        ),
        card(
          "buite.",
          true,
          "Buite het die punt. Dit is die einde.",
          "Ek sien 'n punt. Hierdie woord kom laaste.",
        ),
      ]),
      tell("Lees dit van die begin af. Klink dit reg?", "Die hond slaap buite."),
      tell("Nou jy. Soek eers die hoofletter en die punt."),
    ],
    another: [
      tryOut("Nog 'n manier: vra wie. Oor wie gaan dit?", [
        card("hond", true, "Ja. Die hond. 'Die' kom voor 'hond'."),
        card("slaap", false, "Slaap is wat hy doen. Ek vra wie."),
        card("buite.", false, "Buite is waar. Ek vra wie."),
      ]),
      tryOut("Wat doen die hond?", [
        card("buite.", false, "Buite is waar. Ek vra wat hy doen."),
        card("slaap", true, "Ja. Die hond slaap. Dan sê ek waar: buite."),
      ]),
      tell("Nou jy. Oor wie gaan dit? Wat doen hulle?"),
    ],
  },
];

const clap = (e: {
  word: string;
  picture: PictureWord;
  parts: string[];
  tries: Card[];
}): WordLesson => ({
  kind: "syllables",
  band: "1-3",
  prompt: `Hoeveel lettergrepe het ${e.word}?`,
  about: e.word,
  steps: [
    {
      ...tell("Sê dit stadig. Klap een keer vir elke deel.", e.parts.join(" · ")),
      emoji: emoji(e.picture),
    },
    tryOut("Elke klap is een lettergreep. Hoeveel het jy gehoor?", e.tries),
    tell("Nou jy. Sê jou woord stadig en klap."),
  ],
  another: [
    tell("Nog 'n manier: hou jou hand onder jou ken. Sê dit stadig.", e.parts.join(" · ")),
    tell("Jou ken sak een keer vir elke lettergreep. Tel dit."),
    tell("Nou jy. Probeer dit met jou woord."),
  ],
});
const claps: WordLesson[] = [
  clap({
    word: "krokodil",
    picture: "crocodile",
    parts: ["kro", "ko", "dil"],
    tries: [
      card("2", false, "Kro-ko. Ek het te gou gestop. Dil kom nog."),
      card("3", true, "Kro, ko, dil. Ja, drie lettergrepe."),
      card("4", false, "Klap weer: kro, ko, dil. Dan is die woord klaar."),
    ],
  }),
  clap({
    word: "lepel",
    picture: "spoon",
    parts: ["le", "pel"],
    tries: [
      card("1", false, "Le. Die woord is nie klaar nie. Pel kom nog."),
      card("2", true, "Le, pel. Ja, twee lettergrepe."),
      card("3", false, "Klap weer: le, pel. Dan is die woord klaar."),
    ],
  }),
];

const opposites = (e: {
  word: string;
  frame: string;
  tries: Card[];
  line: string;
  ends: Card[];
}): WordLesson => ({
  kind: "opposite",
  band: "1-3",
  prompt: `Wat is die teenoorgestelde van ${e.word}?`,
  about: e.word,
  steps: [
    tell(`Teenoorgestelde beteken: net andersom. Sê: nie ${e.word} nie, maar ...`, e.frame),
    tryOut("Probeer elke woord in die gaping.", e.tries, e.frame),
    tell("Nou jy. Sê dit met nie: nie dit nie, maar ..."),
  ],
  another: [
    tell("Nog 'n manier: trek 'n lyn. Jou woord is aan die een kant.", e.line),
    tryOut("Wat is heel aan die ander kant?", e.ends),
    tell("Nou jy. Sit jou woord aan die een kant van 'n lyn."),
  ],
});
const opposite: WordLesson[] = [
  opposites({
    word: "dik",
    frame: "Die boek is nie dik nie. Dit is ___.",
    tries: [
      card("nuut", false, "'n Nuwe boek kan ook dik wees."),
      card("dun", true, "Nie dik nie, maar dun. Ja! Dit is net andersom."),
      card("lees", false, "Lees is wat ons met 'n boek doen."),
    ],
    line: "[dik] ———————— ?",
    ends: [
      card("nuut", false, "Nuut sê nie hoe dik iets is nie."),
      card("dun", true, "Ja. Dik, 'n bietjie dik, dun."),
    ],
  }),
  opposites({
    word: "hard",
    frame: "Die kussing is nie hard nie. Dit is ___.",
    tries: [
      card("sag", true, "Nie hard nie, maar sag. Ja! Dit is net andersom."),
      card("bed", false, "'n Bed is waar die kussing lê."),
      card("blou", false, "Blou is 'n kleur. 'n Harde ding kan ook blou wees."),
    ],
    line: "[hard] ———————— ?",
    ends: [
      card("sag", true, "Ja. Hard, nie so hard nie, sag."),
      card("blou", false, "Blou is 'n kleur. Dit is nie op hierdie lyn nie."),
    ],
  }),
];

const readFind = (e: {
  band: "1-3" | "4-7";
  prompt: string;
  first: WordStep;
  look: Card[];
  check: WordStep;
  keys: string;
  again: Card[];
}): WordLesson => ({
  kind: "read-find",
  band: e.band,
  prompt: e.prompt,
  steps: [
    e.first,
    inTheText(
      e.band === "1-3" ? "Tik op die sin met die antwoord." : "Tik op die sin met die antwoord.",
      e.look,
    ),
    e.check,
    e.band === "1-3"
      ? tell("Nou jou storie. Vra die vraag wie, waar, wanneer of wat?")
      : tell("Nou jy. Wat vra jou vraag: 'n mens, 'n plek of 'n tyd?"),
  ],
  another: [
    tell("Nog 'n manier: soek woorde uit die vraag in die teks.", e.keys),
    inTheText("Waar sien jy daardie woorde, of woorde wat so lyk?", e.again),
    tell("Nou jy. Kies twee woorde uit jou vraag. Gaan soek hulle."),
  ],
});
const find: WordLesson[] = [
  readFind({
    band: "1-3",
    prompt: "Waar speel Mia met haar hond?",
    first: tell("Die vraag begin met 'waar'. Ek soek dus 'n plek.", "[Waar] speel Mia?"),
    look: [
      card("Mia het 'n bruin hond.", false, "Dit sê wat sy het. Ek sien nie 'n plek nie."),
      card("Hulle speel in die park.", true, "In die park. Dit is 'n plek. Hier is dit!"),
      card("Die hond is baie moeg.", false, "Dit sê hoe die hond voel. Dit is nie 'n plek nie."),
    ],
    check: tell("Kyk weer: waar speel hulle? In die park. Dit pas.", "in die [park]"),
    keys: "Waar [speel] Mia met haar [hond]?",
    again: [
      card(
        "Mia het 'n bruin hond.",
        false,
        "Die woord 'hond' is hier, maar 'speel' nie. Lees verder.",
      ),
      card("Hulle speel in die park.", true, "Speel is hier. Die antwoord is naby."),
      card("Die hond is baie moeg.", false, "Die woord 'hond' is hier, maar 'speel' nie."),
    ],
  }),
  readFind({
    band: "1-3",
    prompt: "Wie help vir Pa?",
    first: tell("Die vraag begin met 'wie'. Ek soek dus 'n naam.", "[Wie] help vir Pa?"),
    look: [
      card("Pa was die motor.", false, "Pa is 'n naam. Maar wie help hom?"),
      card("Die water is koud.", false, "Dit gaan oor die water. Daar is nie 'n naam nie."),
      card("Sipho help hom.", true, "Sipho is 'n naam, en hy help. Hier is dit!"),
    ],
    check: tell("Kyk weer: wie help vir Pa? Sipho. Dit pas.", "[Sipho] help hom."),
    keys: "Wie [help] vir [Pa]?",
    again: [
      card("Pa was die motor.", false, "Die woord 'Pa' is hier, maar 'help' nie. Lees verder."),
      card("Die water is koud.", false, "Nie Pa nie, en ook nie help nie."),
      card("Sipho help hom.", true, "Help is hier. Die antwoord is naby."),
    ],
  }),
  readFind({
    band: "4-7",
    prompt: "Wanneer mag leerders twee boeke leen?",
    first: tell(
      "Twee dinge tel: wat die vraag vra, en waaroor dit gaan.",
      "[Wanneer] mag leerders [twee boeke leen]?",
    ),
    look: [
      card(
        "Die biblioteek maak elke oggend om sewe oop.",
        false,
        "Sewe is 'n tyd. Maar dit sê wanneer die deure oopgaan, nie wanneer ons leen nie.",
      ),
      card("Mevrou Naidoo skakel die ligte aan.", false, "Dit sê wie. Ek soek 'n tyd."),
      card(
        "Op Vrydae mag leerders twee boeke huis toe neem.",
        true,
        "'Op Vrydae' is 'n tyd. 'Huis toe neem' beteken hier 'leen'. Hier is dit.",
      ),
    ],
    check: tell(
      "Die eerste tyd wat jy sien, is nie altyd die antwoord nie. Kyk waaroor dit gaan.",
      "sewe: die deure gaan oop",
      "[Vrydae: twee boeke]",
    ),
    keys: "Wanneer mag leerders [twee boeke] [leen]?",
    again: [
      card(
        "Die biblioteek maak elke oggend om sewe oop.",
        false,
        "Biblioteek pas by boeke, maar niemand leen hier iets nie.",
      ),
      card("Mevrou Naidoo skakel die ligte aan.", false, "Nie een van die woorde is hier nie."),
      card(
        "Op Vrydae mag leerders twee boeke huis toe neem.",
        true,
        "Leerders en twee boeke is hier. 'n Teks sê dit dikwels in ander woorde.",
      ),
    ],
  }),
  readFind({
    band: "4-7",
    prompt: "Watter water gebruik Thabo en sy tante vir die spinasie?",
    first: tell(
      "Twee dinge tel: wat die vraag vra, en waaroor dit gaan.",
      "[Watter water] gebruik hulle vir [die spinasie]?",
    ),
    look: [
      card(
        "Thabo en sy tante plant spinasie in ou bande.",
        false,
        "Dit sê waarin hulle plant. Ek soek die water.",
      ),
      card(
        "Hulle maak dit nat met reënwater uit 'n tenk.",
        true,
        "Die woord 'dit' is die spinasie. En hier is die water!",
      ),
      card(
        "Die verpleegsters koop dit op Maandae.",
        false,
        "Dit sê wie dit koop. Ek soek die water.",
      ),
    ],
    check: tell(
      "Dit, hy of hulle kom in die plek van 'n naam. Vra: wie of wat?",
      "Hulle maak [dit] nat: dit = die spinasie",
    ),
    keys: "Watter [water] gebruik hulle vir die [spinasie]?",
    again: [
      card(
        "Thabo en sy tante plant spinasie in ou bande.",
        false,
        "Die woord 'spinasie' is hier, maar niemand gee nog water nie. Lees verder.",
      ),
      card(
        "Hulle maak dit nat met reënwater uit 'n tenk.",
        true,
        "Nat en reënwater pas by water. Lees hierdie sin stadig.",
      ),
      card("Die verpleegsters koop dit op Maandae.", false, "Hier is niks oor water nie."),
    ],
  }),
];

const readWhy: WordLesson[] = [
  {
    kind: "read-why",
    band: "1-3",
    prompt: "Hoe voel Ben?",
    when: asksFeeling,
    steps: [
      inTheText("Hierdie storie sê dit nie. Dit gee leidrade. Tik op 'n leidraad.", [
        card("Dit is donker.", true, "'n Leidraad. Die donker kan 'n mens laat skrik."),
        card("Ben hoor 'n harde slag.", true, "'n Leidraad. 'n Harde slag laat jou skrik."),
        card("Hy hardloop na Ma toe.", true, "'n Leidraad. Hy wil veilig voel."),
      ]),
      tryOut("Watter antwoord pas by al die leidrade?", [
        card("bly", false, "Donker, 'n slag, en hy hardloop. So lyk 'n bly seun nie."),
        card("bang", true, "Donker, 'n slag, en hy wil by Ma wees. Ja, alles pas."),
        card("honger", false, "Ek sien geen kos in die storie nie. Geen leidraad nie."),
      ]),
      tell("Nou jy. Kyk eers: sê die teks dit? Indien nie, soek die leidrade."),
    ],
    another: [
      tell("Nog 'n manier: maak asof jy Ben is. Dit is donker. Boem! Wat doen jy?"),
      tryOut("Ek sal na iemand toe hardloop. Hoe voel ek dan?", [
        card("bang", true, "Ja. En Ben doen dieselfde as ek."),
        card("bly", false, "As ek bly is, hardloop ek nie weg nie."),
      ]),
      tell("Nou jy. Maak asof jy die kind in jou storie is. Hoe voel dit?"),
    ],
  },
  {
    kind: "read-why",
    band: "1-3",
    prompt: "Hoekom los Lerato haar skoene buite?",
    when: (q) => !asksFeeling(q),
    steps: [
      inTheText("Hierdie storie sê nie hoekom nie. Dit gee leidrade. Tik op 'n leidraad.", [
        card("Lerato stap in die reën huis toe.", true, "'n Leidraad. Reën maak die grond nat."),
        card("Haar skoene is vol modder.", true, "'n Leidraad. Modder maak die vloer vuil."),
        card("Sy los hulle buite.", false, "Dit is wat sy doen. Ek wil weet hoekom."),
      ]),
      tryOut("Watter antwoord pas by die leidrade?", [
        card("Die skoene is te klein.", false, "Ek sien geen leidraad oor klein skoene nie."),
        card(
          "Sy wil die vloer skoon hou.",
          true,
          "Modder aan die skoene, dus bly hulle buite. Ja!",
        ),
        card("Sy het nie ander skoene nie.", false, "Die storie sê dit nie. Geen leidraad nie."),
      ]),
      tell("Nou jy. Kyk eers: sê die teks dit? Indien nie, soek die leidrade."),
    ],
    another: [
      tell("Nog 'n manier: maak asof jy Lerato is. Jou skoene is vol modder. Jy stap in."),
      tryOut("Wat gebeur met die vloer?", [
        card("Dit word vuil.", true, "Ja. Daarom los sy hulle buite."),
        card("Dit bly net so.", false, "Modder val van skoene af. Kyk weer na die vloer."),
      ]),
      tell("Nou jy. Maak asof jy die mens in jou storie is. Hoekom sou jy dit doen?"),
    ],
  },
  {
    kind: "read-why",
    band: "4-7",
    prompt: "Hoekom haal Zodwa die lakens van die wasgoedlyn af?",
    when: (q) => !asksFeeling(q),
    steps: [
      tell(
        "Hierdie teks sê dit nie reguit nie. Die skrywer gee leidrade.",
        "leidraad + wat ek weet = antwoord",
      ),
      inTheText("Tik op 'n sin wat 'n leidraad is.", [
        card("Zodwa kyk weer na die lug.", true, "'n Leidraad: sy dink aan die weer."),
        card(
          "Donker wolke hang oor die berge.",
          true,
          "'n Leidraad. Ek weet wat donker wolke kan bring.",
        ),
        card(
          "Sy haal die lakens van die lyn af.",
          false,
          "Dit is wat sy doen. Die vraag vra hoekom sy dit doen.",
        ),
      ]),
      tryOut("Watter antwoord pas by die leidrade?", [
        card("Die lakens was nog vuil.", false, "Dit kan gebeur, maar geen woord hier sê dit nie."),
        card(
          "Sy dink dit gaan reën.",
          true,
          "Die lug en die donker wolke wys albei daarna. Die leidrade pas daarby.",
        ),
        card("Sy is moeg vir die wind.", false, "Daar is geen wind in die teks nie."),
      ]),
      tell("Nou jy. Kyk eers: sê die teks dit? Indien nie, soek die leidrade."),
    ],
    another: [
      tryOut(
        "Nog 'n manier: maak een sin met omdat.",
        [
          card(
            "hulle vuil is",
            false,
            "Dan het die donker wolke niks daarmee te doen nie. Hoekom is hulle in die teks?",
          ),
          card("sy reën sien kom", true, "Nou help elke sin in die teks om dit te verduidelik."),
        ],
        "Sy haal die lakens af omdat ___.",
      ),
      tell("'n Goeie antwoord gebruik die leidrade. 'n Swak antwoord los hulle uit."),
      tell("Nou jy. Sê jou vraag as een sin met omdat."),
    ],
  },
  {
    kind: "read-why",
    band: "4-7",
    prompt: "Hoe voel Mandla nadat hy die boodskap gelees het?",
    when: asksFeeling,
    steps: [
      tell(
        "Hierdie skrywer noem nie die gevoel nie. Jy sien dit in wat hy doen.",
        "wat hy doen + wat ek weet = antwoord",
      ),
      inTheText("Tik op 'n sin wat 'n leidraad is.", [
        card("Mandla lees die boodskap twee keer.", true, "'n Leidraad: dit is vir hom belangrik."),
        card(
          "Hy staan by die venster en sê niks.",
          true,
          "'n Leidraad. Mense raak dikwels stil as iets verkeerd is.",
        ),
        card("Sy kos word koud.", true, "'n Leidraad: hy is nie lus om te eet nie."),
      ]),
      tryOut("Watter antwoord pas by die leidrade?", [
        card("trots", false, "'n Trotse mens wil dit vir ander vertel. Mandla sê niks."),
        card("ontsteld", true, "Stil, en hy eet nie. Al die leidrade pas daarby."),
        card("vaak", false, "Hy staan by die venster. Geen woord sê dat hy moeg is nie."),
      ]),
      tell("Nou jy. Kyk eers: sê die teks dit? Indien nie, soek die leidrade."),
    ],
    another: [
      tell("Nog 'n manier: toets een antwoord. As hy trots was, wat sou hy doen?"),
      tryOut("Wat sou die teks dan sê?", [
        card(
          "Hy hardloop om sy ma te vertel.",
          true,
          "Ja. Maar die teks sê net die teenoorgestelde. Dus is dit nie trots nie.",
        ),
        card("Hy sê niks.", false, "Dit is wat 'n stil, hartseer mens doen."),
      ]),
      tell("Nou jy. Vat een antwoord. Wat sou jy dan in die teks sien?"),
    ],
  },
];

const readTrue: WordLesson[] = [
  {
    kind: "read-true",
    band: "1-3",
    prompt: "Waar of onwaar? Die henne slaap in 'n boom.",
    steps: [
      inTheText("Soek eers die sin oor dieselfde ding.", [
        card("Tumi het twee henne.", false, "Dit sê hoeveel. Waar slaap hulle?"),
        card("Die henne slaap in 'n hok.", true, "Ja. Dit gaan oor waar hulle slaap."),
        card("Hulle lê elke dag eiers.", false, "Dit gaan oor eiers. Waar slaap hulle?"),
      ]),
      tell("Sit hulle nou onder mekaar. Kyk na elke woord.", "in 'n [hok]", "in 'n [boom]"),
      tell("Hok en boom is nie dieselfde nie. Dus is dit onwaar."),
      tell("Nou jy. Soek die sin. Kyk dan na elke woord."),
    ],
  },
  {
    kind: "read-true",
    band: "1-3",
    prompt: "Waar of onwaar? Tumi het henne.",
    steps: [
      inTheText("Soek eers die sin oor dieselfde ding.", [
        card("Hulle lê elke dag eiers.", false, "Dit gaan oor eiers. Wie het die henne?"),
        card("Tumi het twee henne.", true, "Ja. Dit gaan oor Tumi en haar henne."),
        card("Die henne slaap in 'n hok.", false, "Dit gaan oor slaap. Wie het die henne?"),
      ]),
      tell(
        "Sit hulle nou onder mekaar. Sê hulle dieselfde?",
        "Tumi het twee [henne].",
        "Tumi het [henne].",
      ),
      tell("Twee henne is ook henne. Dit klop. Dus is dit waar."),
      tell("Nou jy. Soek die sin. Klop dit?"),
    ],
  },
  {
    kind: "read-true",
    band: "4-7",
    prompt: "Waar of onwaar? Die Sondagbus vertrek om ses.",
    steps: [
      tell("Soek die woorde wat saak maak.", "Die [Sondag]bus vertrek [om ses]."),
      inTheText("Watter sin wys of dit waar is?", [
        card(
          "In die week vertrek die bus om ses.",
          false,
          "Ses is hier. Maar dit gaan oor die week, nie oor Sondag nie. Lees verder.",
        ),
        card(
          "Op Sondae vertrek dit 'n uur later.",
          true,
          "Dit gaan oor Sondag. 'n Uur later as ses is sewe.",
        ),
        card("Klein kinders ry verniet.", false, "Dit gaan oor die prys, nie oor die tyd nie."),
      ]),
      tell("Vergelyk hulle.", "die vraag: Sondag, [ses]", "die teks: Sondag, [sewe]"),
      tell(
        "Hulle sê nie dieselfde nie, dus is dit onwaar. Een woord wat pas, is nie genoeg nie.",
        "ses ≠ sewe",
      ),
      tell("Nou jy. Merk die woorde wat saak maak. Soek dan die bewys."),
    ],
  },
  {
    kind: "read-true",
    band: "4-7",
    prompt: "Waar of onwaar? Besoekers mag nie die eende voer nie.",
    steps: [
      tell("Soek die woorde wat saak maak.", "Besoekers [mag nie] die eende [voer] nie."),
      inTheText("Watter sin wys of dit waar is?", [
        card(
          "Die dam het eende en ganse.",
          false,
          "Die woord 'eende' is hier, maar niks oor kos nie.",
        ),
        card(
          "Hou asseblief jou brood vir jouself.",
          true,
          "Ja. Dit sê in ander woorde: moenie jou kos vir die voëls gee nie.",
        ),
        card("Die hek sluit om vyf.", false, "Dit gaan oor tyd, nie oor kos nie."),
      ]),
      tell(
        "Vergelyk hulle. Die woorde verskil, maar die betekenis is dieselfde.",
        "mag nie voer nie = hou jou brood",
      ),
      tell("Dus is dit waar. Soek dieselfde betekenis, nie net dieselfde woorde nie."),
      tell("Nou jy. Merk die woorde wat saak maak. Soek dan die bewys."),
    ],
  },
];

/**
 * Waar of onwaar, only where the sentence itself shows how to test it: two facts in one sentence,
 * or alle / net / nooit. Half of these examples are true.
 */
const parts = (e: {
  band: "1-3" | "4-7";
  prompt: string;
  cut: string;
  tries: Card[];
  so: string;
  sum: string;
}): WordLesson => ({
  kind: "true-parts",
  band: e.band,
  prompt: `Waar of onwaar? ${e.prompt}`,
  steps: [
    tell("Hierdie sin sê twee dinge. Knip dit in twee.", e.cut),
    tryOut(
      "Toets elke deel alleen. Tik op 'n deel.",
      e.tries.map((c) => ({ ...c, mark: c.fits ? "yes" : "no" })),
    ),
    tell(e.so, e.sum),
    tell("Nou jy. Knip jou sin in twee. Toets elke deel."),
  ],
});
/** In a false sentence the card to find breaks it; in a true one, the others do not count. */
const signOf = (c: Card, holds: boolean): Pick<Card, "mark"> =>
  holds ? (c.fits ? { mark: "yes" } : {}) : { mark: c.fits ? "no" : "yes" };
const all = (e: {
  band: "1-3" | "4-7";
  prompt: string;
  /** Is the sentence true? */
  holds: boolean;
  word: string;
  ask: string;
  tries: Card[];
  so: string;
}): WordLesson => ({
  kind: "true-all",
  band: e.band,
  prompt: `Waar of onwaar? ${e.prompt}`,
  steps: [
    tell(`Die woord '${e.word}' beteken elkeen. Een wat nie pas nie, maak die sin onwaar.`, e.ask),
    tryOut(
      "Toets 'n paar voorbeelde. Tik op elkeen.",
      e.tries.map((c) => ({ ...c, ...signOf(c, e.holds) })),
    ),
    tell(e.so),
    tell("Nou jy. Soek een wat nie pas nie. Kry jy niks? Dan kan dit waar wees."),
  ],
});
const truth: WordLesson[] = [
  parts({
    band: "1-3",
    prompt: "'n Koei gee melk, en sy lê eiers.",
    cut: "'n Koei gee melk / sy lê eiers",
    tries: [
      card("'n Koei gee melk", true, "Waar. Maar toets die ander deel ook."),
      card("sy lê eiers", false, "Henne lê eiers. 'n Koei nie. Hierdie deel is onwaar."),
    ],
    so: "Een deel is onwaar. Dus is die hele sin onwaar.",
    sum: "waar + [onwaar] = onwaar",
  }),
  parts({
    band: "1-3",
    prompt: "'n Padda kan spring, en hy kan swem.",
    cut: "'n Padda kan spring / hy kan swem",
    tries: [
      card("'n Padda kan spring", true, "Waar. Maar toets die ander deel ook."),
      card("hy kan swem", true, "Waar. 'n Padda swem in 'n dam."),
    ],
    so: "Albei dele is waar. Dus is die hele sin waar.",
    sum: "waar + waar = [waar]",
  }),
  parts({
    band: "4-7",
    prompt: "Pikkewyne is voëls, en hulle kan vlieg.",
    cut: "Pikkewyne is voëls / hulle kan vlieg",
    tries: [
      card("Pikkewyne is voëls", true, "Hulle het vere en lê eiers. Waar. Gaan aan."),
      card(
        "hulle kan vlieg",
        false,
        "Hulle vlerke help hulle swem, nie vlieg nie. Dié deel is onwaar.",
      ),
    ],
    so: "Elke deel moet waar wees. Een onwaar deel maak die hele sin onwaar.",
    sum: "waar + [onwaar] = onwaar",
  }),
  parts({
    band: "4-7",
    prompt: "Walvisse bly in die see, maar hulle asem lug in.",
    cut: "Walvisse bly in die see / hulle asem lug in",
    tries: [
      card("Walvisse bly in die see", true, "Waar. Maar dit is net een deel. Gaan aan."),
      card(
        "hulle asem lug in",
        true,
        "Hulle kom bo uit om asem te haal. Dit klink vreemd, maar dit is waar.",
      ),
    ],
    so: "Albei dele is waar, dus is die sin waar. Vreemd is nie dieselfde as onwaar nie.",
    sum: "waar + waar = [waar]",
  }),
  all({
    band: "1-3",
    prompt: "Alle vrugte is rooi.",
    holds: false,
    word: "alle",
    ask: "[Alle] vrugte is rooi.",
    tries: [
      p("cherries", false, "Kersies is rooi. Dit pas. Kyk na nog vrugte."),
      p("banana", true, "'n Piesang is 'n vrug, en dit is geel. Dit pas nie!"),
      p("tomato", false, "'n Tamatie is rooi. Dit pas. Kyk verder."),
    ],
    so: "Een geel piesang is genoeg. Die sin is onwaar.",
  }),
  all({
    band: "1-3",
    prompt: "Alle voëls het vere.",
    holds: true,
    word: "alle",
    ask: "[Alle] voëls het vere.",
    tries: [
      card("'n hen", true, "'n Hen is 'n voël. Sy het vere. Dit pas."),
      card("'n uil", true, "'n Uil is 'n voël. Hy het vere. Dit pas."),
      card("'n hond", false, "Geen vere nie. Maar 'n hond is nie 'n voël nie. Hy tel nie."),
    ],
    so: "Elke voël pas. Ek kry nie een wat nie pas nie. Die sin is waar.",
  }),
  all({
    band: "4-7",
    prompt: "Alle voëls kan vlieg.",
    holds: false,
    word: "alle",
    ask: "[Alle] voëls kan vlieg.",
    tries: [
      card("'n arend", false, "'n Arend vlieg. Dit pas, dus help dit my nog nie."),
      card("'n volstruis", true, "'n Volstruis is 'n voël en kan nie vlieg nie. Dit pas nie!"),
      card("'n duif", false, "'n Duif vlieg. Dit pas, dus help dit my nog nie."),
    ],
    so: "Een voël wat nie pas nie, is genoeg. Die sin is onwaar.",
  }),
  all({
    band: "4-7",
    prompt: "Alle insekte het ses pote.",
    holds: true,
    word: "alle",
    ask: "[Alle] insekte het ses pote.",
    tries: [
      card("'n mier", true, "'n Mier is 'n insek. Hy het ses pote. Dit pas."),
      card("'n by", true, "'n By is 'n insek. Hy het ses pote. Dit pas."),
      card("'n spinnekop", false, "Agt pote! Maar 'n spinnekop is nie 'n insek nie. Hy tel nie."),
    ],
    so: "Elke insek pas. Dus is dit waar. Die woord 'alle' beteken nie onwaar nie.",
  }),
];

/** Kaarte oor 'n teks: the order is in the text, not in the child's head. */
const stories: WordLesson[] = [
  {
    kind: "order-story",
    band: "1-3",
    prompt: "Sit die storie in volgorde.",
    steps: [
      tell(
        "Die volgorde is in die storie. Gaan dus terug na die storie.",
        ...sentences("Palesa laat val haar kos. 'n Seun sien dit. Hy gee vir haar van sy brood."),
      ),
      atText(
        "Palesa laat val haar kos. 'n Seun sien dit. Hy gee vir haar van sy brood.",
        "Watter kaart kom eerste?",
        [
          card("Palesa het nie kos nie.", true, "Ja. Die storie begin met haar kos."),
          card(
            "'n Seun sien haar.",
            true,
            "Ja. Dit is in die middel.",
            "Kyk terug. Wat gebeur voordat hy haar sien?",
          ),
          card(
            "Hulle deel die brood.",
            true,
            "Ja. Dit is die einde.",
            "Kyk terug. Dit is aan die einde van die storie.",
          ),
        ],
      ),
      tell("Nou jy. Lees jou storie weer. Sit jou vinger op elke kaart se deel."),
    ],
  },
  {
    kind: "order-story",
    band: "4-7",
    prompt: "Sit die gebeure in volgorde.",
    steps: [
      tell(
        "Die volgorde is in die teks. Gaan terug en soek elke kaart daar.",
        ...sentences(
          "Sam het die hek gesluit. [Vroeër] het hy die hond kos gegee. [Toe] hardloop hy na die bus.",
        ),
      ),
      atText(
        "Sam het die hek gesluit. [Vroeër] het hy die hond kos gegee. [Toe] hardloop hy na die bus.",
        "Wat het eerste gebeur?",
        [
          card(
            "Sam gee die hond kos.",
            true,
            "Ja. Die woord 'vroeër' wys dat dit eerste gebeur het.",
          ),
          card(
            "Sam sluit die hek.",
            true,
            "Ja. Die teks vertel dit eerste, maar dit het tweede gebeur.",
            "Die teks begin hier. Maar lees verder: 'vroeër' ...",
          ),
          card(
            "Sam hardloop na die bus.",
            true,
            "Ja. Die woord 'toe' wys dat dit daarna gebeur.",
            "Die woord 'toe' wys dat dit later gebeur.",
          ),
        ],
      ),
      tell(
        "'n Teks kan later vertel wat eerste gebeur het. Kyk dus na die tydwoorde.",
        "[voor]   [ná]   [toe]   [vroeër]",
      ),
      tell("Nou jy. Soek elke kaart in jou teks. Kyk dan na die tydwoorde."),
    ],
  },
  {
    kind: "order-dates",
    band: "4-7",
    prompt: "Sit dit van oudste na nuutste.",
    steps: [
      tell(
        "Soek eers jaartalle. Die kleinste jaartal is die langste gelede.",
        "[1860]  →  1994  →  2010",
      ),
      inOrder("Geen jaartalle nie? Wat het mense eerste gebruik? Tik daarop.", [
        card("'n houtvuur", true, "Ja. Hierop het mense eerste gekook."),
        card(
          "'n koolstoof",
          true,
          "Ja. Nou is daar 'n stoof, maar dit brand steenkool.",
          "Dit kom uit 'n fabriek. Waarop het mense voor dit gekook?",
        ),
        card(
          "'n mikrogolfoond",
          true,
          "Ja. Dit is die nuutste.",
          "Dit is baie nuwer. Wat het lank daarvoor gekom?",
        ),
      ]),
      tell("Kyk weer na die vraag. Begin dit by die oudste, of by die nuutste?"),
      tell("Nou jy. Is daar jaartalle op die kaarte? Sit dié eers in volgorde."),
    ],
  },
];

const order: WordLesson[] = [
  {
    kind: "order-events",
    band: "1-3",
    prompt: "Hoe maak ons 'n toebroodjie met konfyt?",
    steps: [
      inOrder("Wat het ek heel eerste nodig? Tik daarop.", [
        card("Vat twee snye brood.", true, "Eers die brood. Daarsonder kan ek niks doen nie."),
        card(
          "Smeer konfyt op die brood.",
          true,
          "Dan die konfyt. Dit kom bo-op die brood.",
          "Konfyt waarop? Ek het eers die brood nodig.",
        ),
        card(
          "Maak die broodjie toe.",
          true,
          "Nou maak ek dit toe. Die konfyt is binne.",
          "Daar is nog nie konfyt binne nie.",
        ),
        card(
          "Eet dit!",
          true,
          "Heel laaste: eet dit!",
          "Ek kan dit nog nie eet nie. Dit is nie klaar nie.",
        ),
      ]),
      tell("Lees dit van die begin af: eers, dan, laaste. Kan dit so gebeur?"),
      tell("Nou jy. Wat moet heel eerste kom? Wat kan eers daarna kom?"),
    ],
    another: [
      tryOut("Nog 'n manier: begin by die einde. Wat gebeur heel laaste?", [
        card("Maak die broodjie toe.", false, "Daarna wil ek dit nog eet."),
        card("Eet dit!", true, "Ja. As dit opgeëet is, is alles verby."),
        card("Smeer konfyt op die brood.", false, "Daarna is daar nog meer om te doen."),
      ]),
      tell("Vra nou: wat moet net daarvoor gebeur?"),
      tell("Nou jy. Soek die einde. Gaan dan een vir een terug."),
    ],
  },
  {
    kind: "order-events",
    band: "4-7",
    prompt: "'n Waterpyp bars. Sit wat gebeur in volgorde.",
    steps: [
      tell("Soek die begin: die kaart wat eerste kan gebeur."),
      inOrder("Tik op die kaarte in volgorde. Vra: kan dit nou al gebeur?", [
        card("'n Pyp bars onder die pad.", true, "Dit begin alles. Niks hoef eers te gebeur nie."),
        card(
          "'n Buurvrou bel die munisipaliteit.",
          true,
          "Die pyp het gebars, dus bel sy.",
          "Hoekom sou sy bel? Niks is nog verkeerd nie.",
        ),
        card(
          "Werkers grawe 'n gat in die pad.",
          true,
          "Sy het gebel, dus kom die werkers en grawe.",
          "Die werkers weet nog niks daarvan nie. Wie sê vir hulle?",
        ),
        card(
          "Hulle sit 'n nuwe pyp in en gooi die gat toe.",
          true,
          "Hulle het gegrawe, dus kan hulle nou by die pyp kom.",
          "Hulle kan nog nie by die pyp kom nie. Dit is onder die pad.",
        ),
      ]),
      tell("Toets dit met dus: dit bars, dus bel sy, dus grawe hulle, dus maak hulle dit reg."),
      tell("Nou jy. Watter kaart kan eerste gebeur?"),
    ],
    another: [
      tryOut("Nog 'n manier: vat net twee kaarte. Watter een moet eerste kom?", [
        card(
          "Werkers grawe 'n gat in die pad.",
          true,
          "Ja. Hulle moet grawe voor hulle by die pyp kan kom.",
        ),
        card(
          "Hulle sit 'n nuwe pyp in en gooi die gat toe.",
          false,
          "Om 'n gat toe te gooi, moet daar eers 'n gat wees.",
        ),
      ]),
      tell("Vat dan die volgende kaart. Kom dit voor, tussen of ná hulle?"),
      tell("Nou jy. Begin met twee kaarte waarvan jy seker is."),
    ],
  },
];

const why: WordLesson[] = [
  {
    kind: "why",
    band: "1-3",
    prompt: "Hoekom dra ons 'n reënjas?",
    steps: [
      tryOut(
        "Sê dit met want. Probeer elkeen.",
        [
          card("dit is geel", false, "Dit kan geel wees. Maar dit is nie hoekom ons dit dra nie."),
          card("dit hou ons droog", true, "Ja! Dit is wat dit vir ons doen."),
          card(
            "dit laat die reën stop",
            false,
            "Die reën val steeds. 'n Jas kan dit nie stop nie.",
          ),
        ],
        "Ons dra 'n reënjas, want ___.",
      ),
      tell("Dit is nie genoeg dat iets waar is nie. Dit moet sê hoekom."),
      tell("Nou jy. Sê dit met want."),
    ],
    another: [
      {
        ...tell("Nog 'n manier: vat dit weg. Dit reën en jy het nie 'n reënjas nie."),
        emoji: "🌧️",
      },
      tryOut("Wat gebeur dan?", [
        card("Ek word nat.", true, "Ja. Dus is die jas daar om dit te keer."),
        card("Die jas is nie geel nie.", false, "Die kleur help my nie in die reën nie."),
      ]),
      tell("Nou jy. Vat dit weg. Wat loop verkeerd?"),
    ],
  },
  {
    kind: "why",
    band: "4-7",
    prompt: "Hoekom sit ons 'n deksel op 'n pot wanneer ons water kook?",
    steps: [
      tell("Vra twee vrae oor elke antwoord.", "1. Is dit [waar]?", "2. Is dit die [rede]?"),
      tryOut(
        "Sê elkeen met omdat. Toets dit.",
        [
          card(
            "deksels van metaal is",
            false,
            "Dit kan waar wees. Maar metaal alleen is nie hoekom ons dit opsit nie.",
          ),
          card(
            "die deksel die hitte binne hou",
            true,
            "Dit is waar, en dit laat die water gouer kook. Albei is ja.",
          ),
          card("die deksel hitte maak", false, "Nie waar nie. Die stoof maak die hitte."),
        ],
        "Ons gebruik 'n deksel omdat ___.",
      ),
      tell("Die slagyster is 'n antwoord wat waar is, maar niks verduidelik nie."),
      tell("Nou jy. Sê jou antwoorde met omdat. Vra albei vrae."),
    ],
    another: [
      tell("Nog 'n manier: vat dit in jou gedagtes weg. Die pot het nie 'n deksel nie."),
      tryOut("Wat verander?", [
        card(
          "Stoom en hitte ontsnap.",
          true,
          "Ja, en die water vat langer. Dus hou die deksel die hitte binne.",
        ),
        card("Die pot is 'n ander kleur.", false, "Dit verander niks aan die water nie."),
      ]),
      tell("Nou jy. Vat dit weg. Wat sal anders wees?"),
    ],
  },
];

/** Taal, Graad 4 tot 7. A word has a class because of its job in the sentence (Afrikaans tests). */
const LINE = "Die ou bus stop stadig.";
const job = (e: {
  what: "noun" | "verb" | "adjective" | "adverb";
  name: string;
  names: string;
  ask: string;
  board: string;
  tries: Card[];
  swap: string;
  frame: string;
  swaps: Card[];
  yours: string;
}): WordLesson => ({
  kind: "word-class",
  band: "4-7",
  prompt: `Watter woord is die ${e.name}? '${LINE}'`,
  when: (q) => askedClass(q.prompt) === e.what,
  steps: [
    tell(e.ask, e.board),
    tryOut("Vra dit oor elke woord. Wat is sy werk hier?", e.tries),
    tell("'n Woord kry sy naam van sy werk in die sin, nie van hoe hy lyk nie.", LINE),
    tell(e.yours),
  ],
  another: [
    tryOut(e.swap, e.swaps, e.frame),
    tell(`Hierdie woorde doen dieselfde werk daar. Dus is hulle almal ${e.names}.`),
    tell("Nou jy. Ruil jou woord om vir een wat jy ken. Is dit nog 'n goeie sin?"),
  ],
});
const wordClass: WordLesson[] = [
  job({
    what: "noun",
    name: "selfstandige naamwoord",
    names: "selfstandige naamwoorde",
    ask: "Dit noem 'n mens, plek, ding of idee. Vra: noem hierdie woord iets?",
    board: "[Noem] dit iets?",
    tries: [
      card("ou", false, "'Ou' sê watter soort bus dit is. Dit noem nie die ding nie."),
      card("bus", true, "Die bus. Dit noem die ding waaroor ons praat."),
      card("stop", false, "'Stop' sê hier wat die bus doen. Dit is ander werk."),
      card("stadig", false, "'Stadig' sê hoe die bus stop. Dit noem niks nie."),
    ],
    swap: "Nog 'n manier: ruil dit om. Watter woord kan in die plek van 'bus' kom?",
    frame: "Die ou ___ stop stadig.",
    swaps: [
      card("trein", true, "Dit pas. 'Trein' noem ook 'n ding."),
      card("gou", false, "Die ou gou stop stadig? Dit noem niks nie. Dit pas nie."),
      card("man", true, "Dit pas. 'Man' noem 'n mens."),
    ],
    yours: "Nou jy. Watter woord noem 'n mens, plek, ding of idee?",
  }),
  job({
    what: "verb",
    name: "werkwoord",
    names: "werkwoorde",
    ask: "'n Werkwoord sê wat iemand of iets doen of is. Toets: sê dit met 'gister'.",
    board: "gister [het] dit ...   môre [sal] dit ...",
    tries: [
      card("ou", false, "'Ou' sê watter soort bus. Gister het dit geou? Nee."),
      card("bus", false, "'Bus' noem die ding. Dit sê nie wat gebeur nie."),
      card("stop", true, "Gister het dit gestop. Die woord verander saam met die tyd."),
      card("stadig", false, "'Stadig' sê hoe. Dit bly gister en vandag dieselfde."),
    ],
    swap: "Nog 'n manier: ruil dit om. Watter woord kan in die plek van 'stop' kom?",
    frame: "Die ou bus ___ stadig.",
    swaps: [
      card("draai", true, "Dit pas. 'Draai' sê wat die bus doen."),
      card("geel", false, "Die ou bus geel stadig? Niks gebeur nie. Dit pas nie."),
      card("ry", true, "Dit pas. 'Ry' sê wat die bus doen."),
    ],
    yours:
      "Nou jy. Sê dit vir gister, en dan vir môre. Watter woord verander, of kry 'het' of 'sal' by?",
  }),
  job({
    what: "adjective",
    name: "byvoeglike naamwoord",
    names: "byvoeglike naamwoorde",
    ask: "Dit vertel meer van 'n selfstandige naamwoord. Soek dié eers. Vra dan: watter soort?",
    board: "watter soort [bus]?",
    tries: [
      card("stadig", false, "'Stadig' sê hoe die bus stop. Dit gaan oor die werkwoord."),
      card("ou", true, "Watter soort bus? 'n Ou bus. Dit gaan oor die selfstandige naamwoord."),
      card(
        "bus",
        false,
        "'Bus' is die selfstandige naamwoord self. Ons soek die woord wat daarvan vertel.",
      ),
      card("stop", false, "'Stop' sê wat die bus doen. Dit sê nie watter soort nie."),
    ],
    swap: "Nog 'n manier: ruil dit om. Watter woord kan in die plek van 'ou' kom?",
    frame: "Die ___ bus stop stadig.",
    swaps: [
      card("rooi", true, "Dit pas. 'Rooi' vertel ook van die bus."),
      card("sing", false, "Die sing bus? Dit is iets wat 'n mens doen. Dit pas nie."),
      card("vol", true, "Dit pas. 'Vol' vertel ook van die bus."),
    ],
    yours: "Nou jy. Soek eers die selfstandige naamwoord. Watter woord sê watter soort?",
  }),
  job({
    what: "adverb",
    name: "bywoord",
    names: "bywoorde",
    ask: "'n Bywoord vertel dikwels van die werkwoord. Soek dit. Vra dan: hoe, wanneer of waar?",
    board: "stop: [hoe?]  [wanneer?]  [waar?]",
    tries: [
      card("ou", false, "'Ou' vertel van die bus. Die bus is nie 'n werkwoord nie."),
      card("stop", false, "'Stop' is die werkwoord self. Ons soek die woord wat daarvan vertel."),
      card("stadig", true, "Hoe stop dit? Stadig. Dit gaan oor die werkwoord."),
      card("bus", false, "'Bus' noem die ding. Dit sê nie hoe, wanneer of waar nie."),
    ],
    swap: "Nog 'n manier: ruil dit om. Watter woord kan in die plek van 'stadig' kom?",
    frame: "Die ou bus stop ___.",
    swaps: [
      card("hier", true, "Dit pas. 'Hier' sê waar dit stop."),
      card("tafel", false, "Die ou bus stop tafel? Dit noem 'n ding. Dit pas nie."),
      card("vandag", true, "Dit pas. 'Vandag' sê wanneer dit stop."),
    ],
    yours: "Nou jy. Vra jou vraag hoe, wanneer of waar? Vra net dít vir die werkwoord.",
  }),
];

const tense: WordLesson[] = [
  {
    kind: "tense",
    band: "4-7",
    prompt: "Ma kook pap. Watter sin is in die verlede tyd?",
    when: (q) => askedTense(q.prompt) === "past",
    steps: [
      tell("Verlede tyd: dit is verby. Meestal het jy twee dele nodig.", "[het]  ...  [ge]kook"),
      tryOut("Kyk of albei dele daar is.", [
        card("Ma sal pap kook.", false, "'Sal' wys dat dit nog moet kom."),
        card("Ma het pap kook.", false, "'Het' is daar, maar 'ge-' is weg."),
        card(
          "Ma het pap gekook.",
          true,
          "'Het' en 'gekook'. Albei dele is daar, en 'gekook' staan aan die einde.",
        ),
      ]),
      tell(
        "'Gister' alleen is nie genoeg nie. Die werkwoord moet ook verander.",
        "gister + [het ... gekook]",
      ),
      tell("Nou jy. Is 'het' daar? Is die ander werkwoord reg vir verby, en staan dit agter?"),
    ],
    another: [
      tryOut(
        "Nog 'n manier: gebruik jou oor. Wat pas in hierdie sin?",
        [
          card("kook", false, "Verlede week het Ma pap kook? Dit klink nie reg nie."),
          card("gekook", true, "Verlede week het Ma pap gekook. Dit klink reg."),
          card("sal kook", false, "Dit kan nie verby wees en nog kom nie."),
        ],
        "Verlede week het Ma pap ___.",
      ),
      tell("Nou jy. Sê elke sin met 'verlede week'. Staan daar nog 'n werkwoord by 'het'?"),
    ],
  },
  {
    kind: "tense",
    band: "4-7",
    prompt: "Ma kook pap. Watter sin is in die toekomende tyd?",
    when: (q) => askedTense(q.prompt) === "future",
    steps: [
      tell(
        "Toekomende tyd: dit moet nog gebeur. 'Sal' kom vroeg, die ander werkwoord laaste.",
        "Ma [sal] pap [kook].",
      ),
      tryOut("Kyk na 'sal', en waar die ander werkwoord staan.", [
        card("Ma sal kook pap.", false, "'Sal' is daar, maar 'kook' moet aan die einde staan."),
        card("Ma het pap gekook.", false, "'Het' en 'ge-' wys dat dit verby is."),
        card("Ma sal pap kook.", true, "'Sal' is daar, en 'kook' staan aan die einde."),
      ]),
      tell("Nou jy. Soek 'sal'. Staan die ander werkwoord aan die einde?"),
    ],
    another: [
      tell("Nog 'n manier: sit elke sin op 'n tydlyn.", "het gekook ← nou → [sal kook]"),
      tryOut("Watter woorde kom regs van 'nou'?", [
        card("kook elke dag", false, "Dit is 'n gewoonte. Dit gebeur nou, oor en oor."),
        card("sal kook", true, "Ja. Aan daardie kant moet dit nog gebeur."),
        card("het gekook", false, "Dit is links. Dit is verby."),
      ]),
      tell("Nou jy. Waar kom elke sin op die lyn?"),
    ],
  },
];

const speech: WordLesson[] = [
  {
    kind: "speech-indirect",
    band: "4-7",
    prompt: 'Musa sê: "Ek is laat." Watter sin is die indirekte rede?',
    steps: [
      tell(
        "Nou vertel JY wat Musa sê. Jy herhaal nie sy presiese woorde nie.",
        '"Ek is laat."  →  hy ...',
      ),
      tryOut("Watter sin vertel dit reg?", [
        card("Musa sê dat ek laat is.", false, "Nou is jy laat! 'Ek' was Musa. Dus: hy."),
        card(
          "Musa sê dat hy is laat.",
          false,
          "'Hy' is reg. Maar ná 'dat' skuif die werkwoord na die einde.",
        ),
        card("Musa sê dat hy laat is.", true, "'Ek' word 'hy', en 'is' staan aan die einde."),
      ]),
      tell(
        "Kyk na drie dinge: wie, waar die werkwoord staan, en die tekens.",
        "ek → [hy]",
        "dat hy laat [is]",
        'geen " "',
      ),
      tell(
        "Nou jy. Wie is 'ek' of 'ons' in jou sin? Staan 'dat' daar? Dan kom die werkwoord laaste.",
      ),
    ],
    another: [
      tell("Nog 'n manier: speel dit uit. Musa sê dit vir jou, en jy vertel dit vir 'n maat."),
      tryOut("Wat sê jy vir jou maat?", [
        card("Ek is laat.", false, "Jou maat dink dat jy laat is."),
        card("Hy is laat.", true, "Jou maat weet dit is Musa. Met 'dat' word dit: dat hy laat is."),
      ]),
      tell("Nou jy. Jy dra die boodskap oor. Hoe sal jy dit vertel?"),
    ],
  },
  {
    kind: "speech-direct",
    band: "4-7",
    prompt: "Musa sê dat hy laat is. Watter sin is die direkte rede?",
    steps: [
      tell(
        "Direkte rede is soos 'n spraakborrel: die presiese woorde uit sy mond.",
        'Musa: " ... "',
      ),
      tryOut("Watter een wys sy presiese woorde?", [
        card('Musa sê: "Hy is laat."', false, "Sal Musa 'hy' sê oor homself? Nee, hy sê 'ek'."),
        card(
          'Musa sê: "Ek is laat."',
          true,
          "Sy eie woorde, tussen aanhalingstekens. Dit is wat ons sou hoor.",
        ),
        card("Musa sê: Ek is laat.", false, "Die woorde is reg, maar die aanhalingstekens is weg."),
      ]),
      tell(
        "Kyk na drie dinge: die dubbelpunt, die aanhalingstekens en die hoofletter.",
        'sê[: "E]k is laat[."]',
      ),
      tell("Nou jy. Dink aan 'n spraakborrel. Watter presiese woorde is daarin?"),
    ],
  },
];

/** Boom, bome: open syllable, one letter. Kat, katte: short sound, double letter. */
const pluralAf: WordLesson[] = [
  {
    kind: "plural-af",
    band: "1-3",
    when: (q) => !asksYoung("s-or-e")(q),
    prompt: "Watter meervoud is reg gespel?",
    steps: [
      tell("Sê die woord stadig. Is die klank lank of kort?", "b[oo]t: lank", "p[o]t: kort"),
      tryOut("Een boot, twee ... Die klank is lank. Tik op een.", [
        card("boote", false, "Klap: bo-te. Hier is een o te veel."),
        card("bote", true, "Klap: bo-te. Een o is genoeg. Dit klink nog lank."),
        card("botte", false, "Klap: bot-te. Nou is die klank kort. Dit is nie meer 'boot' nie."),
      ]),
      tryOut("Een pot, twee ... Die klank is kort. Tik op een.", [
        card("pote", false, "Klap: po-te. Nou is die klank lank. 'n Hond het pote!"),
        card("potte", true, "Klap: pot-te. Twee t's hou die klank kort."),
      ]),
      tell(
        "Nou jy. Klap jou woord. Lank: dikwels een klinker. Kort: dikwels twee dieselfde medeklinkers.",
      ),
    ],
  },
];

export const LESSONS_AF: WordLesson[] = withSecondWays(SECOND_WAYS_AF, [
  ...gaps,
  ...when,
  ...same,
  ...first,
  ...last,
  ...inside,
  ...rhyme,
  ...make,
  ...sentence,
  ...claps,
  ...opposite,
  ...find,
  ...readWhy,
  ...readTrue,
  ...order,
  ...truth,
  ...wordClass,
  ...tense,
  ...speech,
  ...pluralAf,
  ...stories,
  ...why,
  ...LANGUAGE_LESSONS_AF,
  ...GRAMMAR_LESSONS_AF,
  ...READING_LESSONS_AF,
  ...COMPREHENSION_LESSONS_AF,
  ...GAP_LESSONS_AF,
  ...TERM_LESSONS_AF,
  ...USAGE_LESSONS_AF,
  ...SCAN_LESSONS_AF,
  ...TEXT_LESSONS_AF,
  ...YOUNG_LESSONS_AF,
  ...IDEA_LESSONS_AF,
  ...OWN_IDEAS_AF,
  ...AFR_LESSONS_AF,
  ...SUB_LESSONS_AF,
  ...SOC_LESSONS_AF,
  ...SCIENCE_LESSONS_AF,
]).map(oldRule);
