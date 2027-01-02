/**
 * Afrikaans sounds, letters and spelling for Huistaal and Eerste Addisionele Taal (DRAFT, 1 January
 * 2027, UEI6): see kinds-afr.ts. Not yet read by a teacher or a first-language reader. Mostly
 * Grades 1 to 3. The first way mostly uses the ear, the second way the eye or the hand.
 */
import { asksAfr } from "./kinds-afr";
import { plainAsk, soundAsked } from "./kinds-afr-letters";
import type { Ask } from "./kinds";
import { card, inOrder, tell, tryOut, type WordLesson } from "./lesson";

const young = { band: "1-3" } as const;
/** The example's sound is never the child's own sound. */
const other =
  (letters: string, rule: (q: Ask) => boolean) =>
  (q: Ask): boolean =>
    rule(q) && soundAsked(q)?.letters !== letters;
const says =
  (pattern: RegExp, rule: (q: Ask) => boolean) =>
  (q: Ask): boolean =>
    rule(q) && pattern.test(plainAsk(q.prompt));
const not =
  (pattern: RegExp, rule: (q: Ask) => boolean) =>
  (q: Ask): boolean =>
    rule(q) && !pattern.test(plainAsk(q.prompt));
const find = (...asks: string[]) => asksAfr("letter-find", ...asks);

const starts: WordLesson[] = [
  {
    ...young,
    kind: "letter-find",
    prompt: "Wat hoor jy heel eerste in neus?",
    when: other("n", find("start-1")),
    steps: [
      tell("Ek sê neus baie stadig. Wat maak my mond heel eerste?", "[n]eus"),
      tryOut("Watter woord begin ook met n?", [
        card("nag", true, "Nnn-ag. Die n kom heel eerste."),
        card("son", false, "Hier is 'n n, maar dit is die laaste klank."),
        card("mond", false, "Mmm-ond. Dit begin met m."),
      ]),
      tell("Nou jy. Sê jou woord stadig. Watter klank kom eerste?"),
    ],
    another: [
      tell("Nog 'n manier: sê die klank 'n paar keer, en dan die woord.", "n, n, n ... neus"),
      tryOut("Voor watter woord pas n, n, n?", [
        card("seep", false, "N, n, seep pas nie. Seep begin met s."),
        card("naald", true, "N, n, naald pas. Dit is dieselfde klank."),
      ]),
      tell("Nou jy. Sê die klank, en dan jou woord. Begin hulle dieselfde?"),
    ],
  },
  {
    ...young,
    kind: "letter-find",
    prompt: "Hoor jy twee klanke voor in knop?",
    when: other("kn", find("start-2")),
    steps: [
      tell("Twee klanke staan styf teen mekaar. Ek hoor elkeen.", "[k][n]op"),
      tryOut("Watter woord begin ook met kn?", [
        card("knie", true, "K en dan n. Albei is daar."),
        card("kis", false, "Die k is daar. Maar ek hoor nie 'n n nie."),
        card("nies", false, "Die n is daar. Maar die k is weg."),
      ]),
      tell("Nou jy. Sê die begin stadig. Hoor jy albei klanke?"),
    ],
    another: [
      tell("Nog 'n manier: haal die eerste klank weg. Wat bly oor?", "[k]nop → nop"),
      tryOut("Haal die k van knip af. Wat bly oor?", [
        card("kip", false, "Nou is die n weg, en die k is nog daar."),
        card("nip", true, "Ja. Die n kom net ná die k."),
      ]),
      tell("Nou jy. Watter klank haal jy weg? Waarmee begin die res?"),
    ],
  },
  {
    ...young,
    kind: "letter-find",
    prompt: "Hoor jy drie klanke voor in splinter?",
    when: other("spl", find("start-3")),
    steps: [
      tell("Drie klanke staan styf teen mekaar. Ek hoor elkeen.", "[s][p][l]inter"),
      tryOut("Watter woord begin ook met spl?", [
        card("splits", true, "S, p, l. Al drie is daar."),
        card("spits", false, "S en p is daar. Die l is weg."),
        card("sleep", false, "S en l is daar. Die p kom eers heel laaste."),
      ]),
      tell("Nou jy. Sê die begin stadig. Hoor jy al drie klanke?"),
    ],
    another: [
      tell("Nog 'n manier: een vinger vir elke klank voor die klinker.", "s · p · l · [i]nter"),
      tryOut("Hoeveel vingers kry splinter voor die i?", [
        card("twee", false, "S en p is twee. Daar kom nog een: l."),
        card("drie", true, "S, p, l. Elke klank het sy eie vinger."),
      ]),
      tell("Nou jy. Gee elke klank voor die klinker 'n vinger. Pas die letters?"),
    ],
  },
];

/** In gans the n is not heard by itself, and in bank it sounds like ng: there the eye must do it. */
const SEEN_NOT_HEARD = (q: Ask) => /^n[ks]$/.test(soundAsked(q)?.letters ?? "");
const ends: WordLesson[] = [
  {
    ...young,
    kind: "letter-find",
    prompt: "Hoe lyk die einde van stamp?",
    when: (q) => find("end-2")(q) && SEEN_NOT_HEARD(q),
    steps: [
      tell("Jou oor kan jou hier mislei. Bedek die begin en kyk na twee letters.", "···[mp]"),
      tryOut("Watter woord eindig ook op -mp?", [
        card("lamp", true, "M en dan p. Albei is daar."),
        card("stam", false, "Hier is net die m."),
        card("stop", false, "Die p is daar. Maar voor die p staan o."),
      ]),
      tell("Nou jy. Bedek die begin. Pas die laaste twee letters, in volgorde?"),
    ],
    another: [
      tell("Nog 'n manier: lees van agter af, een letter op 'n slag.", "stam[p]", "sta[m]p"),
      tryOut("Watter letter staan net voor die p in stamp?", [
        card("a", false, "Die a staan nog een verder."),
        card("m", true, "M en dan p. Saam is dit -mp."),
      ]),
      tell("Nou jy. Soek die laaste letter. Soek dan die een net voor dit."),
    ],
  },
  {
    ...young,
    kind: "letter-find",
    prompt: "Wat hoor jy heel laaste in muis?",
    when: other("s", find("end-1")),
    steps: [
      tell("Ek sê muis stadig. Ek luister tot heel aan die einde.", "mui[s]"),
      tryOut("Watter woord eindig ook met s?", [
        card("bus", true, "Die s kom heel laaste, net soos in muis."),
        card("sop", false, "Die s is heel voor. Die p kom laaste."),
        card("bed", false, "Hier is nêrens 'n s nie."),
      ]),
      tell("Nou jy. Sê jou woord stadig. Watter klank kom heel laaste?"),
    ],
    another: [
      tell("Nog 'n manier: sê die woord, maar los die laaste klank uit.", "mui ..."),
      tryOut("Watter klank kort nog om muis te sê?", [
        card("m", false, "M is al gesê. Dit kom eerste."),
        card("s", true, "Mui ... s. Dit maak die woord klaar."),
      ]),
      tell("Nou jy. Los die laaste klank van jou woord uit. Watter klank kort nog?"),
    ],
  },
  ...(
    [
      ["mp", "lamp", "stamp", "stam", "Ek hoor m. Maar die p kom nie.", "tamp"],
      ["lk", "melk", "volk", "vol", "Ek hoor l. Maar die k kom nie.", "olk"],
    ] as const
  ).map(([end, word, fits, short, why, without]): WordLesson => ({
    ...young,
    kind: "letter-find",
    prompt: `Watter twee klanke hoor jy laaste in ${word}?`,
    when: (q) => other(end, find("end-2"))(q) && !SEEN_NOT_HEARD(q),
    steps: [
      tell(
        "Sê die woord stadig. Aan die einde kom twee klanke ná mekaar.",
        `${word.slice(0, -2)}[${end[0]}][${end[1]}]`,
      ),
      tryOut(`Watter woord eindig ook op -${end}?`, [
        card(fits, true, `Eers ${end[0]}, dan ${end[1]}. Albei is daar.`),
        card(short, false, why),
        card("sak", false, "Hier kom net een klank ná die a."),
      ]),
      tell("Nou jy. Sê die einde stadig. Hoor jy albei klanke, in daardie volgorde?"),
    ],
    another: [
      tell(
        "Nog 'n manier: bedek die laaste letter met jou vinger.",
        `${fits.slice(0, -1)}[${end[1]}] → ${short}`,
      ),
      tryOut(`Haal die ${end[1]} van ${fits} af. Wat bly oor?`, [
        card(without, false, `Nou is die begin weg, en die ${end[1]} is nog daar.`),
        card(short, true, `Ja. En ${short} eindig op ${end[0]}.`),
      ]),
      tell("Nou jy. Bedek die laaste letter. Watter letter staan net voor dit?"),
    ],
  })),
  {
    ...young,
    kind: "letter-find",
    prompt: "Watter woorde hoort in een familie?",
    when: other("ak", says(/familie/, find("end-part"))),
    steps: [
      tell("In 'n woordfamilie bly die einde dieselfde. Net die begin verander.", "d[ak]", "t[ak]"),
      tryOut("Watter woord hoort by dak en tak?", [
        card("sak", true, "S-ak. Dit eindig ook op ak."),
        card("kat", false, "Die k en die a is daar. Maar die einde is at."),
        card("bok", false, "Die einde is ok. Die klinker is anders."),
      ]),
      tell("Nou jy. Kyk net na die einde van elke woord. Is dit dieselfde?"),
    ],
    another: [
      tell(
        "Nog 'n manier: maak self die familie. Hou ak en sit letters voor.",
        "b + [ak]",
        "h + [ak]",
      ),
      tryOut("Ek sit 'n v voor ak. Watter woord kry ek?", [
        card("vas", false, "Die v is daar. Maar nou is die einde as."),
        card("vak", true, "V-ak. Dit hoort in die familie."),
      ]),
      tell("Nou jy. Hou die einde. Sit ander letters voor. Watter woorde kry jy?"),
    ],
  },
  ...(
    [
      ["el", "sleutel", "sleu · t[el]", "lepel", "le-pel", "lekker", "lek-ker", "elke"],
      ["er", "venster", "ven · st[er]", "water", "wa-ter", "wortel", "wor-tel", "eerste"],
    ] as const
  ).map(([end, word, show, fits, cut, wrong, wrongCut, front]): WordLesson => ({
    ...young,
    kind: "letter-find",
    prompt: `Hoe eindig die woord ${word}?`,
    when: other(end, not(/familie/, find("end-part"))),
    steps: [
      tell("Klap die woord. Luister net na die laaste klap.", show),
      tryOut(`Watter woord eindig ook op -${end}?`, [
        card(fits, true, `Klap dit: ${cut}. Die laaste klap eindig op ${end}.`),
        card(wrong, false, `Klap dit: ${wrongCut}. Die einde is anders.`),
        card(front, false, "Daardie letters staan voor. Ons soek dit aan die einde."),
      ]),
      tell("Nou jy. Klap jou woord. Lang einde? Luister na die laaste twee klappe."),
    ],
    another: [
      tell(
        "Nog 'n manier: bedek die voorkant. Kyk net na die laaste letters.",
        `${"·".repeat(3)}[${end}]`,
      ),
      tryOut(`Wat sien jy as ek die voorkant van ${fits} bedek?`, [
        card(`${end[1]}${end[0]}`, false, "Dit is die regte letters, maar omgeruil."),
        card(end, true, `Ja. Net soos aan die einde van ${word}.`),
      ]),
      tell("Nou jy. Bedek die voorkant. Pas die laaste letters een vir een?"),
    ],
  })),
  {
    ...young,
    kind: "letter-find",
    prompt: "Eindig lint op -nt of -nd?",
    when: find("end-t"),
    steps: [
      tell("Aan die einde klink d ook soos t. Maak dus die woord langer.", "lint → lin[t]e"),
      tryOut("Watter woord eindig op -nt, soos lint?", [
        card("tand", false, "Twee tande. Nou hoor jy 'n d. Ons skryf -nd."),
        card("krant", true, "Twee krante. Jy hoor die t. Ons skryf -nt."),
        card("tin", false, "Hier kom niks ná die n nie."),
      ]),
      tell("Nou jy. Maak jou woord langer. Hoor jy t of d?"),
    ],
    another: [
      tell("Nog 'n manier: bedek die begin. Lees net die laaste twee letters.", "li[nt]", "ta[nd]"),
      tryOut("Watter twee letters sien jy laaste in krant?", [
        card("nt", true, "N en dan t. Net soos in lint."),
        card("nd", false, "Kyk weer na die heel laaste letter. Dit is t."),
      ]),
      tell("Nou jy. Kyk na die laaste twee letters. Pas albei?"),
    ],
  },
];

const inside: WordLesson[] = [
  ...(
    [
      ["i", "kis", "k · [i] · s", "lip", "lap", "L-a-p. Ek hoor a.", "pot", "P-o-t. Ek hoor o."],
      ["o", "bos", "b · [o] · s", "pop", "pap", "P-a-p. Ek hoor a.", "vis", "V-i-s. Ek hoor i."],
    ] as const
  ).map(([letters, word, show, fits, a, whyA, b, whyB]): WordLesson => ({
    ...young,
    kind: "letter-find",
    prompt: `Watter klank is binne-in ${word}?`,
    when: other(letters, find("in-one")),
    steps: [
      tell("Ek sê elke klank apart. Een klank is in die middel.", show),
      tryOut(`Watter woord het ook ${letters} in die middel?`, [
        card(fits, true, `Ja. Ek hoor ${letters}, net soos in ${word}.`),
        card(a, false, whyA),
        card(b, false, whyB),
      ]),
      tell("Nou jy. Sê elke klank van jou woord apart. Hoor jy die klank?"),
    ],
    another: [
      tell(
        "Nog 'n manier: sit die klank in die woord. Bly dit dieselfde woord?",
        letters === "i" ? "Is i in lap?" : "Is o in pap?",
      ),
      tryOut(`Ek sit ${letters} in ${a}. Wat kry ek?`, [
        card(`weer ${a}`, false, `Sê dit hardop met ${letters}. Die woord verander.`),
        card(`nou ${fits}`, true, `Dit is 'n ander woord. Daar was nie 'n ${letters} in ${a} nie.`),
      ]),
      tell("Nou jy. Sit die klank in. Bly die woord dieselfde? Dan was die klank al daar."),
    ],
  })),
  {
    ...young,
    kind: "letter-find",
    prompt: "Is die a in kat kort of lank?",
    when: find("in-short"),
    steps: [
      tell(
        "'n Kort klank is gou klaar. 'n Lang klank kan jy aanhou.",
        "k[a]t: kort",
        "k[aa]rt: lank",
      ),
      tryOut("Watter woord het ook 'n kort a?", [
        card("tak", true, "Tak. Die klank is gou klaar."),
        card("taak", false, "Hier hou ek die klank lank aan."),
        card("tik", false, "Dit is kort, maar dit is i."),
      ]),
      tell("Nou jy. Sê elke woord. Watter een het die klank, en is dit gou klaar?"),
    ],
    another: [
      tell(
        "Nog 'n manier: kyk na die letters. Hoeveel a's staan langs mekaar?",
        "k[a]t",
        "k[aa]rt",
      ),
      tryOut("Waar staan net een a tussen ander letters?", [
        card("maan", false, "Hier is twee a's. Dit is die lang klank."),
        card("man", true, "Net een a. Dit is die kort klank."),
      ]),
      tell("Nou jy. Soek die letter. Staan daar net een? Dan is dit gewoonlik kort."),
    ],
  },
  ...(
    [
      ["aa", "maan", "baas", "bas", "a"],
      ["oo", "roos", "stoof", "stof", "o"],
    ] as const
  ).map(([letters, word, fits, short, one]): WordLesson => ({
    ...young,
    kind: "letter-find",
    prompt: `Hoe lank hou jy die klank in ${word} aan?`,
    when: other(letters, find("in-long")),
    steps: [
      tell(
        "Party klanke is lank. Jy kan hulle aanhou. Ander is kort.",
        `${word.replace(letters, `[${letters}]`)}: lank`,
        `${short.replace(one, `[${one}]`)}: kort`,
      ),
      tryOut(`Watter woord het dieselfde lang klank as ${word}?`, [
        card(fits, true, `Ja. Ek kan die ${letters} lank aanhou.`),
        card(short, false, `Dit is kort. Ek hoor net een ${one}.`),
        card("neus", false, "Dit is lank, maar dit is 'n ander klank."),
      ]),
      tell("Nou jy. Sê jou woord stadig. Kan jy daardie klank aanhou?"),
    ],
    another: [
      tell(
        `Nog 'n manier: kyk na die letters. Die lang ${one} word hier met twee letters geskryf.`,
        `${one} ${one} → [${letters}]`,
      ),
      tryOut(`Waar staan twee ${one}'s langs mekaar?`, [
        card(short, false, `Hier is net een ${one}.`),
        card(fits, true, `Twee ${one}'s. Saam maak hulle een lang klank.`),
      ]),
      tell("Nou jy. Kyk of daardie twee letters langs mekaar staan."),
    ],
  })),
  ...(
    [
      ["ou", "vrou", "hout", "hoed", "Hier maak o en e saam oe.", "goud", "oe"],
      ["ie", "vier", "dief", "duim", "Hier maak u en i saam ui.", "riem", "ui"],
    ] as const
  ).map(([letters, word, fits, wrong, why, more, named]): WordLesson => ({
    ...young,
    kind: "letter-find",
    prompt: `Watter twee letters maak een klank in ${word}?`,
    // A card says which letters make the other sound: not for a question about that one.
    when: other(named, other(letters, find("in-pair"))),
    steps: [
      tell(
        "Twee letters werk saam. Ek sê nie elkeen apart nie. Hulle maak een klank.",
        word.replace(letters, `[${letters}]`),
      ),
      tryOut(`Watter woord het ook ${letters}?`, [
        card(
          fits,
          true,
          `${letters[0].toUpperCase()} en ${letters[1]} staan langs mekaar en maak een klank.`,
        ),
        card(wrong, false, why),
        card("sak", false, "Hier is net een klinker: a."),
      ]),
      tell("Nou jy. Vind die twee letters wat saamwerk. Sê hulle as een klank."),
    ],
    another: [
      tell(
        `Nog 'n manier: onthou een woord met daardie klank. Myne is ${word}.`,
        `[${letters}] soos in ${word}`,
      ),
      tryOut(`Waar hoor jy dieselfde klank as in ${word}?`, [
        card("bok", false, "Die klank is kort en klink anders."),
        card(more, true, `Ja. Ek hoor die klank van ${word} weer.`),
      ]),
      tell("Nou jy. Dink aan 'n woord met daardie klank. Klink joune ook so?"),
    ],
  })),
  ...(
    [
      ["ooi", "nooi", "mooi", "moeg", "Hier is net oe, twee letters.", "haai"],
      ["eeu", "spreeu", "leeu", "leer", "Hier is net ee, sonder die u.", "nooi"],
    ] as const
  ).map(([letters, word, fits, wrong, why, odd]): WordLesson => ({
    ...young,
    kind: "letter-find",
    prompt: `Watter drie letters maak een klank in ${word}?`,
    when: other(letters, find("in-three")),
    steps: [
      tell(
        "Drie letters werk saam. Saam maak hulle een klank.",
        word.replace(letters, `[${letters}]`),
      ),
      tryOut(`Watter woord het ook ${letters}?`, [
        card(fits, true, `${letters}: al drie letters is daar.`),
        card(wrong, false, why),
        card(odd, false, "Ook drie letters, maar hulle maak 'n ander klank."),
      ]),
      tell("Nou jy. Soek die drie letters. Sê hulle as een klank."),
    ],
    another: [
      tell(
        "Nog 'n manier: sit 'n vinger onder elke letter, van links na regs.",
        letters.split("").join(" · "),
      ),
      tryOut(`Waar staan ${letters.split("").join(", ")} net so langs mekaar?`, [
        card(wrong, false, "Een van die drie letters is nie daar nie."),
        card(fits, true, "Ja. Al drie, in hierdie volgorde."),
      ]),
      tell("Nou jy. Drie vingers, drie letters. Is almal daar en in volgorde?"),
    ],
  })),
];

const boxes: WordLesson[] = [
  {
    ...young,
    kind: "sound-box",
    prompt: "Waar in mes hoor jy die s?",
    when: asksAfr("sound-box", "place"),
    steps: [
      tell("Elke klank kry 'n blokkie. Ek sê dit stadig en wys.", "| m | e | [s] |"),
      tryOut("In watter blokkie is die s?", [
        card("heel agter", true, "M, e, s. Die s is in die laaste blokkie."),
        card("heel voor", false, "Heel voor is die m."),
        card("in die tweede blokkie", false, "Daar is die e."),
      ]),
      tell("Nou jy. Wys 'n blokkie vir elke klank. In watter blokkie is jou klank?"),
    ],
    another: [
      tell("Nog 'n manier: gebruik jou lyf. Kop, maag, tone.", "m: kop", "e: maag", "s: tone"),
      tryOut("Ek sê mes. Waar is my hand as ek s sê?", [
        card("op my kop", false, "By my kop sê ek m, die eerste klank."),
        card("op my tone", true, "Tone is die einde. Daar sê ek s."),
      ]),
      tell("Nou jy. Sê die woord en wys na kop, maag en tone. Waar is jou klank?"),
    ],
  },
  ...(
    [
      ["stop", "s · t · o · p", "4", "3", ["stop", "top", "op", "p"]],
      ["os", "o · s", "2", "1", ["os", "s"]],
    ] as const
  ).map(([word, show, right, wrong, peel]): WordLesson => ({
    ...young,
    kind: "sound-box",
    prompt: `Hoeveel klanke is daar in ${word}?`,
    when: asksAfr("sound-box", "count"),
    steps: [
      tell("Ek sê elke klank apart. Elke klank kry 'n vinger.", show),
      tryOut("Hoeveel vingers is op?", [
        card(right, true, "Een vinger vir elke klank wat ek sê."),
        card(wrong, false, "Sê dit weer stadig. Een klank kort nog."),
        card("5", false, "Dit is te veel. Gee elke klank net een vinger."),
      ]),
      tell("Nou jy. Een vinger vir elke klank. Aa, oe en eeu is elk net een klank."),
    ],
    another: [
      tell(`Nog 'n manier: haal elke keer die eerste klank af.`, peel.join(" → ")),
      tryOut("Tel die stukke op die bord. Hoeveel stukke het ek gesê?", [
        card("5", false, "Tel weer op die bord. Dit is te veel."),
        card(right, true, "Daar is net soveel stukke as klanke."),
      ]),
      tell("Nou jy. Haal telkens die eerste klank af. Hoeveel keer kan jy dit doen?"),
    ],
  })),
  ...(
    [
      ["rok", "middel", "o", "r", "Die r is eerste.", "k", "Die k is laaste.", "maag"],
      ["pen", "einde", "n", "p", "Die p is eerste.", "e", "Die e is in die middel.", "tone"],
    ] as const
  ).map(([word, where, right, a, whyA, b, whyB, body]): WordLesson => ({
    ...young,
    kind: "sound-box",
    prompt: `Watter klank is ${where === "einde" ? "aan die einde" : "in die middel"} van ${word}?`,
    when: asksAfr("sound-box", "spot"),
    steps: [
      tell("Elke klank kry 'n blokkie. Sê dit stadig.", `| ${word.split("").join(" | ")} |`),
      tryOut(
        where === "einde" ? "Wat is in die laaste blokkie?" : "Wat is in die middelste blokkie?",
        [
          card(right, true, "Ja. Ek wys na daardie blokkie en sê die klank."),
          card(a, false, whyA),
          card(b, false, whyB),
        ],
      ),
      tell("Nou jy. Eerste, middel of laaste? Wys na daardie blokkie."),
    ],
    another: [
      tell(
        "Nog 'n manier: eerste is jou kop, middel jou maag, laaste jou tone.",
        word.split("").join(" · "),
      ),
      tryOut(`Watter klank sê ek by my ${body}?`, [
        card(a, false, "Dit sê ek by my kop."),
        card(right, true, "Ja. Daar kom hierdie klank."),
      ]),
      tell("Nou jy. Sê jou woord van kop tot tone. Watter klank soek jy?"),
    ],
  })),
];

const WHOLE = /^vervang \p{L}{3,} in \p{L}+ met \p{L}{3,}\.$/u;
const LONG_PART = /^(sê )?\p{L}+ sonder \p{L}{2,}( |\.)/u;
const swaps: WordLesson[] = [
  {
    ...young,
    kind: "sound-swap",
    prompt: "Vervang tuin in tuinhek met skool.",
    when: says(WHOLE, asksAfr("sound-swap", "swap")),
    steps: [
      tell("Die lang woord het twee stukke. Ek vat een uit.", "[tuin] + hek"),
      tryOut("Nou sit ek skool op daardie plek. Watter woord is dit?", [
        card("skoolhek", true, "Skool staan nou waar tuin was. Hek het gebly."),
        card("hekskool", false, "Die nuwe stuk moet op die ou plek kom, heel voor."),
        card("tuinhek", false, "Dit is nog die ou woord."),
      ]),
      tell("Nou jy. Watter stuk gaan uit? Sit die nuwe stuk op dieselfde plek."),
    ],
    another: [
      inOrder("Nog 'n manier: dink aan kaartjies. Bou die nuwe woord in volgorde.", [
        card("skool", true, "Dit kom op die plek van tuin."),
        card("hek", true, "Hek bly waar dit was.", "Dit bly agter. Wat kom eerste?"),
        card("tuin", false, "Daardie kaartjie is uitgehaal."),
      ]),
      tell("Nou jy. Ruil een kaartjie, op dieselfde plek. Lees dan albei saam."),
    ],
  },
  {
    ...young,
    kind: "sound-swap",
    prompt: "hok: die h gaan uit en 'n r kom in.",
    when: not(WHOLE, asksAfr("sound-swap", "swap")),
    steps: [
      tell("Net die begin verander. Die res bly net so.", "[h]ok → [r]ok"),
      tryOut("Sê r en dan ok. Watter woord hoor jy?", [
        card("rok", true, "R-ok. Die ok het gebly."),
        card("rak", false, "Die r is reg. Maar die ok het verander."),
        card("hor", false, "Die h moes uitgaan."),
      ]),
      tell("Nou jy. Hou die res van die woord. Sê die nuwe begin daarvoor."),
    ],
    another: [
      tell(
        "Nog 'n manier: die nuwe woord rym met die oue. Die einde bly dieselfde.",
        "h[ok]   s[ok]   ...[ok]",
      ),
      tryOut("Watter een rym met hok en begin met r?", [
        card("rus", false, "Dit begin met r, maar dit rym nie met hok nie."),
        card("rok", true, "Hok, rok. Dit rym, en dit begin met r."),
      ]),
      tell("Nou jy. Soek die woord met die nuwe klank wat nog rym."),
    ],
  },
  {
    ...young,
    kind: "sound-swap",
    prompt: "sandkasteel: wat bly as sand weggaan?",
    when: says(LONG_PART, asksAfr("sound-swap", "without")),
    steps: [
      tell("Sê die lang woord stadig. Hoor die twee stukke.", "[sand] + kasteel"),
      tryOut("Ek sê nou nie sand nie. Wat hoor jy?", [
        card("kasteel", true, "Net die tweede stuk bly oor."),
        card("sand", false, "Dit is juis die stuk wat weggaan."),
        card("sandkasteel", false, "Dit is nog die hele woord."),
      ]),
      tell("Nou jy. Watter stuk gaan weg? Sê net die ander stuk."),
    ],
    another: [
      tell("Nog 'n manier: maak twee vuiste. Een is sand, een is kasteel.", "sand", "kasteel"),
      tryOut("Steek die sandvuis agter jou rug weg. Watter vuis sien jy nog?", [
        card("sand", false, "Daardie vuis is agter jou rug."),
        card("kasteel", true, "Ja. Dit is wat oorbly."),
      ]),
      tell("Nou jy. Gee elke stuk 'n vuis. Steek een weg en sê die ander."),
    ],
  },
  {
    ...young,
    kind: "sound-swap",
    prompt: "stoel: wat bly as die s weggaan?",
    when: not(LONG_PART, asksAfr("sound-swap", "without")),
    steps: [
      tell("Sê eers die klank wat weggaan. Sê dan die res.", "[s] · toel"),
      tryOut("Ek los die s uit. Wat hoor jy?", [
        card("toel", true, "Dit is geen regte woord nie, maar dit is wat oorbly."),
        card("stoe", false, "Nou is die l weg, en die s is nog daar."),
        card("soel", false, "Nou is die t weg. Net die s moet weg."),
      ]),
      tell("Nou jy. Is die klank voor of agter? Los net daardie een uit."),
    ],
    another: [
      tell("Nog 'n manier: bedek die letter met jou vinger en lees die res.", "[s]toel"),
      tryOut("My vinger is op die s. Watter letter lees ek nou eerste?", [
        card("s", false, "Die s is onder my vinger."),
        card("t", true, "Ja. Ek lees van die t af verder."),
      ]),
      tell("Nou jy. Bedek een letter. Lees al die ander, sonder om iets te skuif."),
    ],
  },
  {
    ...young,
    kind: "word-inside",
    prompt: "Watter klein woord sit in deurmat?",
    when: asksAfr("word-inside", "small"),
    steps: [
      tell("Sê die lang woord stadig. Hoor jy 'n woord wat jy ken?", "deur ... mat"),
      tryOut("Watter woordjie hoor jy in deurmat?", [
        card("mat", true, "Deur-mat. Ek hoor mat aan die einde."),
        card("mot", false, "Amper. Maar ek hoor a, nie o nie."),
        card("maan", false, "Dit begin ook met m, maar dit klink anders."),
      ]),
      tell("Nou jy. Sê jou lang woord stadig. Watter klein woord hoor jy?"),
    ],
    another: [
      tell("Nog 'n manier: kyk. Die letters moet net so langs mekaar staan.", "[deur]mat"),
      tryOut("Watter woordjie staan net so in deurmat?", [
        card("duur", false, "D, u en r is daar. Maar daar is nie twee u's nie."),
        card("deur", true, "D, e, u, r. Al vier, langs mekaar."),
        card("dam", false, "Die letters is daar, maar nie langs mekaar nie."),
      ]),
      tell("Nou jy. Hou elke keuse teen die lang woord. Pas elke letter?"),
    ],
  },
];

/** Every choice holds all the letters, so here the meaning of both parts decides. */
const twoParts: WordLesson = {
  ...young,
  kind: "word-inside",
  prompt: "Waar knip ek skooltas in twee woorde?",
  when: asksAfr("word-inside", "two-parts"),
  steps: [
    tell("Knip die lang woord. Albei stukke moet woorde wees wat jy ken.", "skool | tas"),
    tryOut("Watter knip gee twee regte woorde?", [
      card("skool + tas", true, "Skool is 'n woord. Tas is 'n woord."),
      card("skoo + ltas", false, "Ltas is nie 'n woord nie."),
      card("skoolt + as", false, "As is 'n woord, maar skoolt nie."),
    ]),
    tell("Nou jy. Is elke stuk 'n woord? Is al die letters van die lang woord daar?"),
  ],
  another: [
    tell("Nog 'n manier: sê wat die lang woord beteken.", "'n skooltas is 'n tas vir skool"),
    tryOut("Watter twee woorde hoor jy in 'n tas vir skool?", [
      card("as en skool", false, "Dit is nie 'n as nie. Dit is 'n tas."),
      card("tas en skool", true, "Ja. Dit is die twee stukke."),
    ]),
    tell("Nou jy. Sê wat jou lang woord beteken. Watter twee woorde gebruik jy?"),
  ],
};

const join: WordLesson[] = [
  {
    ...young,
    kind: "join-parts",
    prompt: "ta-fel-doek: sê dit aanmekaar.",
    when: asksAfr("join-parts", "beats"),
    steps: [
      tell("Sê elke stukkie stadig. Sê dit dan vinnig, sonder om te stop.", "ta · fel · doek"),
      tryOut("Watter woord hoor jy?", [
        card("tafeldoek", true, "Ta, fel, doek. Al drie stukkies is daar."),
        card("tafel", false, "Die laaste stukkie kort nog."),
        card("doek", false, "Dit is net die laaste stukkie."),
      ]),
      tell("Nou jy. Sê die stukkies stadig, en dan vinnig ná mekaar."),
    ],
    another: [
      tell("Nog 'n manier: klap die stukkies. Vergelyk dan klap vir klap.", "ta · fel · doek"),
      tryOut("Watter woord klap net so?", [
        card("tafelpoot", false, "Ook drie klappe. Maar die laaste klap is poot."),
        card("tafeldoek", true, "Ta, fel, doek. Elke klap is dieselfde."),
      ]),
      tell("Nou jy. Klap die stukkies. Klap dan elke keuse. Klink elke klap dieselfde?"),
    ],
  },
  {
    ...young,
    kind: "join-parts",
    prompt: "b, e, s: sê dit as een woord.",
    when: asksAfr("join-parts", "blend"),
    steps: [
      tell("Sê die stukkies kort ná mekaar. Moenie tussenin stop nie.", "b → e → s"),
      tryOut("Watter woord hoor jy?", [
        card("bes", true, "B, e, s. Elke klank is daar, in volgorde."),
        card("les", false, "Die begin is l. Dit moet b wees."),
        card("bos", false, "Die middel is o. Dit moet e wees."),
      ]),
      tell("Nou jy. Sê die stukkies al vinniger. Watter woord word dit?"),
    ],
    another: [
      tell("Nog 'n manier: begin agter. Sit dan die eerste klank voor.", "es", "[b]es"),
      tryOut("Ek het al es. Nou kom die b voor. Wat kry ek?", [
        card("seb", false, "Die b is nou agter. Dit moet voor kom."),
        card("bes", true, "B en es is saam bes."),
      ]),
      tell("Nou jy. Sê eers die laaste deel. Sit dan die begin voor."),
    ],
  },
  {
    ...young,
    kind: "join-parts",
    prompt: "Watter stukkie kom eerste: fant, o, li?",
    when: asksAfr("join-parts", "pieces"),
    steps: [
      tell(
        "Sê die stukkies in 'n paar volgordes. Watter een ken jy?",
        "fant · o · li",
        "o · li · fant",
      ),
      inOrder("Bou die woord. Tik op die stukkies in volgorde.", [
        card("o", true, "O: so begin olifant."),
        card("li", true, "O-li. Nou kort net een stukkie.", "Dit is die middel. Wat kom voor dit?"),
        card("fant", true, "O-li-fant. Nou is dit klaar.", "Dit is die einde. Wat kom eerste?"),
      ]),
      tell("Nou jy. Sê die stukkies hardop. Watter volgorde maak 'n woord?"),
    ],
    another: [
      tell("Nog 'n manier: dink aan die hele woord. Klap dit stadig.", "olifant: drie klappe"),
      tryOut("Watter stukkie hoor jy by die laaste klap?", [
        card("li", false, "Dit is die tweede klap."),
        card("fant", true, "O, li, fant. Dit kom laaste."),
      ]),
      tell("Nou jy. Raai die hele woord. Klap dit en sit elke stukkie neer."),
    ],
  },
];

const sameWords: WordLesson[] = [
  {
    ...young,
    kind: "same-letters",
    prompt: "Is Nag en nag dieselfde woord?",
    about: "nag",
    when: asksAfr("same-letters", "letters"),
    steps: [
      tell("Kyk letter vir letter. 'n Groot letter en sy klein letter is maats.", "N a g", "n a g"),
      tryOut("Watter woord is dieselfde as Nag?", [
        card("nag", true, "N, a, g. Elke letter pas."),
        card("nat", false, "Die laaste letter is t, nie g nie."),
        card("lag", false, "Die eerste letter is l, nie n nie."),
      ]),
      tell("Nou jy. Kyk letter vir letter. Kyk ook na tekens bo-op letters."),
    ],
    another: [
      tell("Nog 'n manier: dek die woord toe en skryf dit met jou vinger.", "N a g"),
      tryOut("Ek skryf n, a ... Watter letter kom nou?", [
        card("t", false, "Dan word dit nat. Dit is 'n ander woord."),
        card("g", true, "N, a, g. Dit is klaar."),
      ]),
      tell("Nou jy. Skryf elke woord met jou vinger. Skryf jy dieselfde letters?"),
    ],
  },
  {
    ...young,
    kind: "same-letters",
    prompt: "Staan die woord mat in hierdie sin?",
    about: "mat",
    when: asksAfr("same-letters", "in-line"),
    steps: [
      {
        ...tell("Wys met jou vinger na elke woord. Kyk na een woord op 'n slag."),
        show: ["Die kat lê op die mat."],
      },
      tryOut("Watter woord uit die sin is mat?", [
        card("mat", true, "M, a, t. Presies dieselfde letters."),
        card("kat", false, "Dit lyk amper so, maar dit begin met k."),
        card("lê", false, "Hier is ander letters."),
      ]),
      tell("Nou jy. Is al die letters dieselfde? 'n Groot letter voor tel ook: Mat is mat."),
    ],
    another: [
      {
        ...tryOut("Nog 'n manier: soek net woorde met dieselfde eerste letter, m.", [
          card("die", false, "Dit begin met d. Ek gaan verby."),
          card("mat", true, "Dit begin met m. Nou kyk ek na die res."),
        ]),
        show: ["Die kat lê op die [m]at."],
      },
      tell("Nou jy. Soek die eerste letter, groot of klein. Kyk dan na die hele woord."),
    ],
  },
];

const WITH_GE = (q: Ask) => /^(het )?ge/.test(plainAsk(q.right[0] ?? ""));
const spelling: WordLesson[] = [
  {
    ...young,
    kind: "spell-end",
    prompt: "Skryf ons wind met d of t?",
    when: asksAfr("spell-end", "longer"),
    steps: [
      tell("Aan die einde klink d en t eenders. Jou oor kan nie kies nie.", "wind of wint?"),
      tryOut("Maak die woord langer: een wind, twee ... Wat klink reg?", [
        card("winde", true, "Nou hoor ek d. Ek skryf dus ook wind met d."),
        card("winte", false, "Sê dit hardop. So sê ons dit nie."),
      ]),
      tell("Nou jy. Maak jou woord langer. Hoor jy d of t?"),
    ],
    another: [
      tell(
        "Nog 'n manier: soek familie van die woord. Familie hou dikwels dieselfde letter.",
        "win[d]pomp",
      ),
      tryOut("Watter woord is ook familie van wind?", [
        card("winter", false, "Dit lyk so, maar dit gaan oor koue maande."),
        card("winderig", true, "Dit gaan oor wind, en jy hoor die d."),
      ]),
      tell("Nou jy. Ken jy 'n familiewoord? Watter letter hoor jy daar?"),
    ],
  },
  {
    ...young,
    kind: "spell-end",
    prompt: "Skryf ons tand met d of t?",
    when: asksAfr("spell-end", "longer"),
    steps: [
      tell(
        "Agteraan klink d en t eenders. Maak dit dus langer en luister weer.",
        "tan[?]  →  tan[d]e",
      ),
      tryOut("Een tand, twee ... Wat hoor jy?", [
        card("tande", true, "Nou hoor ek d. Ek skryf dus ook tand met d."),
        card("tante", false, "Dit klink anders. 'n Tante is 'n mens."),
      ]),
      tell("Nou jy. Maak dit langer: een ..., twee ... Hoor jy d of t?"),
    ],
    another: [
      tell("Nog 'n manier: soek iets wat daarmee begin. Waar hoor jy die letter?", "tan[d]eborsel"),
      tryOut("Ek sê tandeborsel stadig. Watter letter hoor ek ná tan?", [
        card("t", false, "Sê dit weer: tan-de-borsel."),
        card("d", true, "Tan-de. Daar is die d."),
      ]),
      tell("Nou jy. Dink aan iets langer uit dieselfde familie. Hoor jy d of t?"),
    ],
  },
  {
    ...young,
    kind: "spell-length",
    prompt: "Is dit bus, buss of buus?",
    when: asksAfr("spell-length", "one-end"),
    steps: [
      tell(
        "Kort klank, soos in bus? Skryf een klinker. Een klank aan die einde? Skryf een medeklinker.",
        "b[u][s]",
      ),
      tryOut("Watter een is reg geskryf?", [
        card("bus", true, "Kort u, en een s aan die einde."),
        card("buss", false, "Ons skryf nie twee s'e heel agter nie."),
        card("buus", false, "Twee u's maak die klank lank."),
      ]),
      tell(
        "Nou jy. Klink dit kort, soos bus? Een klinker. Een klank aan die einde? Een medeklinker.",
        "Kyk ook na die laaste klank: maak die woord langer.",
      ),
    ],
    another: [
      tell("Nog 'n manier: kyk waar twee eenderse letters kan staan.", "een bus", "twee bu[ss]e"),
      tryOut("Waar staan die twee s'e in busse?", [
        card("heel agter", false, "Heel agter staan die e."),
        card("in die middel", true, "Ja, tussen twee klinkers. In bus is daar net een."),
      ]),
      tell(
        "Nou jy. Twee eenderse medeklinkers heel agter? Nee. Twee eenderse klinkers? Net by 'n lang klank.",
        "Kyk ook na die laaste klank: maak die woord langer.",
      ),
    ],
  },
  {
    ...young,
    kind: "spell-length",
    prompt: "Die glas sit in 'n raam of 'n ram?",
    when: asksAfr("spell-length", "one-beat"),
    steps: [
      tell(
        "Een klap met 'n lang klank? Dan skryf ek dikwels twee eenderse klinkers.",
        "r[aa]m: lank",
        "r[a]m: kort",
      ),
      tryOut("Die glas van die venster sit in 'n ...", [
        card("raam", true, "Ek hou die klank lank aan. Ek skryf twee a's."),
        card("ram", false, "Dit is kort. 'n Ram is 'n skaap."),
      ]),
      tell("Nou jy. Sê jou woord. Is die klank lank of kort?"),
    ],
    another: [
      tell("Nog 'n manier: trek 'n streep solank jy die klank hoor.", "raam  ————————", "ram  ——"),
      tryOut("Watter streep hoort by die raam van 'n venster?", [
        card("die kort streep", false, "Dit is te gou klaar. Dit is ram."),
        card("die lang streep", true, "Die klank hou lank aan. Dus twee a's."),
      ]),
      tell("Nou jy. Trek jou streep. Lank is dikwels twee eenderse klinkers. Kort is een."),
    ],
  },
  {
    ...young,
    kind: "spell-length",
    prompt: "Hoeveel e's kry bene?",
    when: asksAfr("spell-length", "long-one"),
    steps: [
      tell("Klap die woord. Kyk hoe die eerste stukkie eindig.", "b[e] · ne"),
      tryOut("Die stukkie eindig op die klinker. Hoe skryf ons dit?", [
        card("bene", true, "Be-ne. Een e is genoeg. Die klank bly lank."),
        card("beene", false, "Een e te veel. Be eindig al op die e."),
        card("benne", false, "Twee n'e maak die e kort."),
      ]),
      tell(
        "Nou jy. Klap jou woord. Eindig die stukkie op die klinker?",
        "Hoor jy t aan die einde? Dit kan d wees. Maak dit langer.",
        "Kyk ook na die ander letters.",
      ),
    ],
    another: [
      tell("Nog 'n manier: sê dit op twee maniere en luister.", "be · ne: lank", "ben · ne: kort"),
      tryOut("Ek loop met my twee ... Hoe klink dit?", [
        card("benne", false, "Hier is die e kort. So sê ons dit nie."),
        card("bene", true, "Die e is lank. Net een n kom daarna."),
      ]),
      tell(
        "Nou jy. Is die klank lank, en eindig die klap daarop? Skryf dan een klinker.",
        "Hoor jy t aan die einde? Dit kan d wees. Maak dit langer.",
        "Kyk ook na die ander letters.",
      ),
    ],
  },
  {
    ...young,
    kind: "spell-length",
    prompt: "Een d of twee in modder?",
    when: asksAfr("spell-length", "short-two"),
    steps: [
      tell("Klap die woord. Hoor jy hoe die eerste klap met d toemaak?", "mo[d] · [d]er"),
      tryOut("Die o is kort. Hoe skryf ons dit?", [
        card("modder", true, "Mod-der. Een d maak toe, een d begin weer."),
        card("moder", false, "Dit lees mo-der. Nou is die o lank."),
        card("mooder", false, "Twee o's maak die klank ook lank."),
      ]),
      tell(
        "Nou jy. Is die klank kort? Dan kom daar dikwels twee eenderse letters.",
        "Kyk ook na die ander letters.",
      ),
    ],
    another: [
      inOrder("Nog 'n manier: bou dit met stukkies. Sê mod en dan der.", [
        card("mod", true, "Kort o. Die d maak dit toe."),
        card("der", true, "Nou staan daar twee d's.", "Dit is die tweede klap."),
        card("mo", false, "Hier bly die o oop en lank."),
      ]),
      tell(
        "Nou jy. Bou jou woord klap vir klap. Watter letter staan twee keer?",
        "Kyk ook na die ander letters.",
      ),
    ],
  },
  {
    ...young,
    kind: "spell-length",
    prompt: "Is ro in ro-se oop of toe?",
    when: asksAfr("spell-length", "open"),
    steps: [
      tell(
        "Oop: die lettergreep eindig op 'n klinker. Geslote: dit eindig op 'n medeklinker.",
        "r[o] · se: oop",
        "ro[k] · ke: geslote",
      ),
      tryOut("Watter lettergreep is oop?", [
        card("se", true, "Dit eindig op e, 'n klinker."),
        card("sel", false, "Dit eindig op l, 'n medeklinker. Dit is geslote."),
        card("set", false, "Dit eindig op t, 'n medeklinker. Dit is geslote."),
      ]),
      tell(
        "Dit help met spelling: lank en oop, gewoonlik een klinker. Kort, dikwels twee medeklinkers.",
        "ro-se",
        "ro[k]-[k]e",
      ),
      tell("Nou jy. Verdeel die woord. Wat is die laaste letter van die lettergreep?"),
    ],
    another: [
      tell("Nog 'n manier: sê die lettergreep en hou aan. Bly jou mond oop?", "ro ...", "rok"),
      tryOut("By watter een bly my mond oop?", [
        card("rok", false, "Die k maak die klank toe."),
        card("ro", true, "Ek kan die o aanhou. Niks maak dit toe nie."),
      ]),
      tell("Nou jy. Hou jou lettergreep aan. Maak 'n medeklinker jou mond toe?"),
    ],
  },
  ...(
    [
      ["one", "motor", "mo-tor", "mot-or", "m-otor", "m[o] t [o]r", "een"],
      ["two", "borde", "bor-de", "bord-e", "bo-rde", "b[o] r d [e]", "twee"],
    ] as const
  ).map(([ask, word, right, a, b, show, many]): WordLesson => ({
    ...young,
    kind: "split-word",
    prompt: `Waar knip ons ${word}?`,
    when: asksAfr("split-word", ask),
    steps: [
      tell("Klap die woord stadig. Luister wat elke klap sê.", word),
      tryOut("Watter een klink soos jou klappe?", [
        card(right, true, "Ja. So sê ek dit as ek klap."),
        card(a, false, "Sê dit hardop. Die tweede klap begin nie met 'n klinker nie."),
        card(b, false, "Sê dit hardop. Die eerste stukkie klink vreemd."),
      ]),
      tell(
        many === "een"
          ? "Nou jy. Klap jou woord. Sê dan elke keuse hardop."
          : "Nou jy. Klap jou woord. Twee eenderse medeklinkers? Een na elke kant.",
      ),
    ],
    another: [
      tell(
        many === "een"
          ? "Nog 'n manier: soek die klinkers. Een medeklinker tussenin gaan gewoonlik na regs."
          : "Nog 'n manier: soek die klinkers. Twee medeklinkers tussenin: dikwels een na elke kant.",
        show,
      ),
      tryOut(many === "een" ? "Waarheen gaan die t?" : "Waarheen gaan die r en die d?", [
        card(
          many === "een" ? "by mo" : "albei by de",
          false,
          many === "een" ? "Dan lees ons mot. Die o word kort." : "Ons sê nie rde nie.",
        ),
        card(
          many === "een" ? "by or" : "een na elke kant",
          true,
          many === "een" ? "Mo-tor. Die t begin die tweede stukkie." : "Bor-de. Elke kant kry een.",
        ),
      ]),
      tell("Nou jy. Hoeveel medeklinkers staan tussen die klinkers? Knip dan."),
    ],
  })),
  {
    ...young,
    kind: "two-dots",
    prompt: "Hoekom kry knieë twee puntjies?",
    when: asksAfr("two-dots", "apart"),
    steps: [
      tell(
        "Een knie, twee knieë. Die puntjies heet 'n deelteken. Hier begin 'n nuwe klap.",
        "knie · [ë]",
      ),
      tryOut("Watter een is reg geskryf?", [
        card("knieë", true, "Die puntjies staan op die letter wat die nuwe klap begin."),
        card("kniee", false, "Nou lyk dit of ee een klank is."),
        card("kniêe", false, "Dit is 'n kappie, nie twee puntjies nie."),
      ]),
      tell(
        "Nou jy. Hoor jy twee klappe, maar lyk dit soos een klank? Dan kom puntjies.",
        "ee en oe lyk soos een klank",
        "Kyk ook na die ander letters.",
      ),
    ],
    another: [
      tell("Nog 'n manier: lees dit sonder puntjies. Klink dit nog reg?", "kniee", "knieë"),
      tryOut("Wat sê die puntjies vir jou?", [
        card("Sê dit harder.", false, "Dit gaan nie oor hard of sag nie."),
        card("Begin weer 'n klap.", true, "Ja. Dit hou die twee klinkers uitmekaar."),
      ]),
      tell(
        "Nou jy. Lees dit sonder puntjies. Is dit nog dieselfde woord? Anders kort dit puntjies.",
      ),
    ],
  },
  {
    kind: "two-dots",
    band: "4-7",
    prompt: "Waar kom die deelteken in 'geerf'?",
    when: (q) => asksAfr("two-dots", "apart")(q) && WITH_GE(q),
    steps: [
      tell(
        "'n Deelteken wys waar 'n nuwe lettergreep begin. Sonder dit lees ons een klank.",
        "ge + erf → ge·[ë]rf",
      ),
      tryOut("Ouma se ring: Ma het dit ... Watter een is reg?", [
        card("geërf", true, "Ge-ërf. Die tweede e begin 'n nuwe lettergreep en kry die teken."),
        card("geerf", false, "So lees jy een lang ee-klank: 'geerf'."),
        card("gêerf", false, "Dit is 'n kappie, en dit staan op die verkeerde e."),
      ]),
      tell(
        "Die teken kom op die eerste letter van die nuwe lettergreep.",
        "knie → knie·[ë]",
        "tree → tre·[ë]: net een e bly voor die teken",
      ),
      tell("Nou jy. Verdeel jou woord in lettergrepe. Watter klinker begin 'n nuwe een?"),
    ],
    another: [
      tell(
        "'n Ander manier: kyk eers hoe die woord gebou is. Wat was daar voordat dit langer geword het?",
        "erf → [ge] + erf",
      ),
      tryOut("Waar bots twee klinkers wat nie een klank is nie?", [
        card("tussen g en e", false, "G is 'n medeklinker. Daar is niks om uitmekaar te hou nie."),
        card(
          "tussen ge en erf",
          true,
          "Ge eindig op e en erf begin met e. Die teken hou hulle uitmekaar.",
        ),
      ]),
      tell("Nou jy. Haal ge- af. Bly die hele woord oor? Sit die teken op sy eerste klinker."),
    ],
  },
  {
    kind: "two-dots",
    band: "4-7",
    prompt: "Een tree, twee ...: waar kom die deelteken?",
    when: (q) => asksAfr("two-dots", "apart")(q) && !WITH_GE(q),
    steps: [
      tell(
        "'n Deelteken wys waar 'n nuwe lettergreep begin. Sonder dit lees ons een klank.",
        "knie → knie·[ë]",
      ),
      tryOut("Een tree, twee ... Watter een is reg?", [
        card("treë", true, "Tre-ë. Die tweede e begin 'n nuwe lettergreep en kry die teken."),
        card("treeë", false, "Hier bly een e te veel voor die teken."),
        card("trêe", false, "Dit is 'n kappie, nie 'n deelteken nie."),
      ]),
      tell(
        "Nou jy. Verdeel jou woord in lettergrepe. Watter klinker begin 'n nuwe een? Kyk ook na die ander letters.",
      ),
    ],
    another: [
      inOrder("'n Ander manier: bou 'treë' uit sy twee lettergrepe. Tik in volgorde.", [
        card("tre", true, "Die eerste lettergreep hou net een e."),
        card("ë", true, "Die tweede lettergreep begin met die teken.", "Dit kom tweede."),
        card("tree", false, "Dit het een e te veel vir die eerste lettergreep."),
      ]),
      tell("Nou jy. Skryf die eerste lettergreep, dan die tweede. Die tweede begin met die teken."),
    ],
  },
];

/** Kept together so that the shared lesson list needs one line. */
export const AFR_LETTER_LESSONS: WordLesson[] = [
  ...starts,
  ...ends,
  ...inside,
  ...boxes,
  ...swaps,
  twoParts,
  ...join,
  ...sameWords,
  ...spelling,
];
