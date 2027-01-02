/**
 * Afrikaans word forms, sentences and reading for Huistaal and Eerste Addisionele Taal (DRAFT,
 * 1 January 2027, UEI6): see kinds-afr.ts. Not yet read by a teacher or a first-language reader.
 * A First Additional Language learner hears the school word and what it means; a Home Language
 * learner has the word already.
 */
import { asksAfr } from "./kinds-afr";
import type { Ask } from "./kinds";
import { card, inOrder, tell, tryOut, type Card, type WordLesson, type WordStep } from "./lesson";

const young = { band: "1-3" } as const;
/** Something to try, with more than one line still in sight. */
const see = (show: string[], say: string, cards: Card[]): WordStep => ({
  ...tryOut(say, cards),
  show,
});
const home =
  (rule: (q: Ask) => boolean) =>
  (q: Ask): boolean =>
    rule(q) && q.subject === "AFRHL";
const added =
  (rule: (q: Ask) => boolean) =>
  (q: Ask): boolean =>
    rule(q) && q.subject === "AFRFAL";

const times: WordLesson[] = [
  {
    ...young,
    kind: "tense",
    prompt: "Is die brood al gesny?",
    when: home(asksAfr("tense", "which-time")),
    steps: [
      tell(
        "Die werkwoord en sy helper sê wanneer dit gebeur.",
        "[het ge]sny: verlede tyd",
        "[sny]: teenwoordige tyd",
        "[sal] sny: toekomende tyd",
      ),
      tryOut("In watter sin is die brood al klaar gesny?", [
        card("Ma het die brood gesny.", true, "Het en ge-. Dit is verby: verlede tyd."),
        card("Ma sny die brood.", false, "Net sny, sonder helper. Dit gebeur gewoonlik nou."),
        card("Ma sal die brood sny.", false, "Sal wys dat dit nog moet gebeur."),
      ]),
      tell("Nou jy. Soek het en ge-, of sal. Nie een daar nie? Gewoonlik is dit nou."),
    ],
    another: [
      tell("Nog 'n manier: sit die sin op 'n tydlyn.", "gister ← nou → môre"),
      tryOut("Waar op die lyn pas 'Ma sal die brood sny'?", [
        card("by gister", false, "Ons sê nie 'Gister sal Ma' nie."),
        card("by môre", true, "'Môre sal Ma die brood sny.' Dit klink reg."),
      ]),
      tell(
        "Nou jy. Pas gister? Sien jy sal? Of nie een van die twee nie?",
        "gister pas: verby",
        "sal: môre",
        "nie een nie: nou",
      ),
    ],
  },
  {
    ...young,
    kind: "tense",
    prompt: "Ma sny brood. Is dit gister, nou of môre?",
    when: added(asksAfr("tense", "which-time")),
    steps: [
      tell(
        "Soek die klein woordjies. Hulle sê wanneer.",
        "[het ge]sny = verby: verlede tyd",
        "[sny] = nou: teenwoordige tyd",
        "[sal] sny = later: toekomende tyd",
      ),
      tryOut("Watter sin is al verby?", [
        card("Ma het brood gesny.", true, "Ek sien het en ge-. Dit is verby."),
        card("Ma sny brood.", false, "Geen het nie. Geen sal nie. Dit is gewoonlik nou."),
        card("Ma sal brood sny.", false, "Ek sien sal. Dit kom later."),
      ]),
      tell("Nou jy. Sien jy het en ge-? Sien jy sal? Of nie een nie?"),
    ],
    another: [
      tell("Nog 'n manier: sit 'n tydwoord voor die sin.", "gister = verby", "nou", "môre = later"),
      tryOut("Watter woord pas? '___ sal Ma brood sny.'", [
        card("Gister", false, "Gister is verby. Sal is vir later."),
        card("Môre", true, "Môre kom nog. Dit pas by sal."),
      ]),
      tell(
        "Nou jy. Pas gister? Sien jy sal? Of nie een van die twee nie?",
        "gister pas: verby",
        "sal: môre",
        "nie een nie: nou",
      ),
    ],
  },
  {
    ...young,
    kind: "tense",
    prompt: "Ons klim. Hoe sê ek dit vir gister?",
    when: asksAfr("tense", "make-past"),
    steps: [
      tell("Gister is verby. By die meeste werkwoorde kom het en ge- by.", "klim → [het] [ge]klim"),
      tryOut(
        "Watter woord pas?",
        [
          card("geklim", true, "Het staan daar. Ge- kom ook by: het geklim."),
          card("klim", false, "Het is daar. Maar die ge- kort nog."),
          card("sal klim", false, "Sal is vir later. Gister is verby."),
        ],
        "Gister het ons in die boom ___.",
      ),
      tell("Nou jy. Soek het. Sit ge- voor die werkwoord."),
    ],
    another: [
      inOrder("Nog 'n manier: bou die sin vir gister. Tik in volgorde.", [
        card("Ons", true, "Dit gaan oor ons."),
        card("het", true, "Het kom vroeg in die sin.", "Dit kom ná wie dit doen."),
        card("geklim.", true, "Die ge-woord kom heel laaste.", "Dit staan heel agter."),
        card("klim.", false, "Ná het kom die woord met ge-."),
      ]),
      tell("Nou jy. Is albei dele daar: het en ge-? Hier het jy albei nodig."),
    ],
  },
  {
    ...young,
    kind: "tense",
    prompt: "Ons het geklim. Hoe sê ek dit vir nou?",
    when: asksAfr("tense", "to-now"),
    steps: [
      tell("Nou is nie verby nie. Het gaan weg, en ge- ook.", "[het] [ge]klim → klim"),
      tryOut("Ons het geklim. Hoe sê ek dit vir nou?", [
        card("Ons klim.", true, "Geen het en geen ge- nie. Dit gebeur nou."),
        card("Ons het klim.", false, "Het is nog daar. Dit moet ook weg."),
        card("Ons sal klim.", false, "Sal is vir later."),
      ]),
      tell("Nou jy. Haal het weg. Haal ge- weg. Moenie sal bysit nie."),
    ],
    another: [
      tell("Nog 'n manier: maak of jy dit nou doen. Wat sê jy?", "Kyk! Ek ..."),
      tryOut("Jy is nou in die boom. Wat sê jy?", [
        card("Kyk! Ek het geklim.", false, "Dan is jy al klaar."),
        card("Kyk! Ek klim.", true, "Ja. Jy doen dit nou."),
      ]),
      tell("Nou jy. Maak of dit nou voor jou gebeur. Sê wat jy sien."),
    ],
  },
  {
    ...young,
    kind: "tense",
    prompt: "Verlede week ___ ons gespeel.",
    when: asksAfr("tense", "helper"),
    steps: [
      tell(
        "Soek eers die woord wat sê wanneer.",
        "verby: [het] + ge-",
        "nog nie gebeur nie: [sal]",
      ),
      tryOut(
        "Verlede week is verby. Watter helper pas?",
        [
          card("het", true, "Verby, en ek sien ge-. Dus het."),
          card("is", false, "Is sê hoe iets nou is. Dit pas nie by gespeel nie."),
        ],
        "Verlede week ___ ons gespeel.",
      ),
      tell("Nou jy. Verby, of kom dit nog? Geen tydwoord nie? Kyk na die laaste woord."),
    ],
    another: [
      tell("Nog 'n manier: kyk na die laaste woord van die sin.", "... [ge]speel", "... speel"),
      tryOut("Gespeel begin met ge-. Wat sê dit vir my?", [
        card("Dit kom nog.", false, "Dan staan daar net speel, sonder ge-."),
        card("Dit is verby.", true, "Ge- en het werk saam."),
      ]),
      tell("Nou jy. Is daar ge- in die laaste woord, of nie?"),
    ],
  },
  {
    ...young,
    kind: "tense",
    prompt: "Elke aand ___ Pa kos.",
    when: asksAfr("tense", "now"),
    steps: [
      tell("Iets gebeur nou, of elke dag. Dan bly die werkwoord net so.", "elke aand: [kook]"),
      tryOut(
        "Watter woord pas?",
        [
          card("kook", true, "Elke aand weer. Die werkwoord bly net so."),
          card("gekook", false, "Ge- kom gewoonlik saam met het. Hier is geen het nie."),
          card("sal", false, "Daar is dan geen woord vir wat Pa doen nie."),
        ],
        "Elke aand ___ Pa kos.",
      ),
      tell("Nou jy. Wanneer gebeur dit? Kies die werkwoord wat net so bly."),
    ],
    another: [
      tell("Nog 'n manier: soek het of sal in die sin.", "Elke aand ___ Pa kos."),
      tryOut("Is daar 'n het of 'n sal?", [
        card("Ja", false, "Lees weer elke woord. Ek sien nie een nie."),
        card("Nee", true, "Dan staan die werkwoord alleen, sonder ge-."),
      ]),
      tell("Nou jy. Geen het en geen sal nie? Dan staan die werkwoord alleen."),
    ],
  },
  {
    kind: "tense",
    band: "4-7",
    prompt: "Musa teken 'n kaart: watter drie tye kan jy maak?",
    when: asksAfr("tense", "which-time"),
    steps: [
      tell(
        "Soek eers die hulpwerkwoord. Kyk dan na die hoofwerkwoord.",
        "[het] ... [ge]teken → verlede tyd",
        "[sal] ... teken → toekomende tyd",
        "teken, sonder hulpwerkwoord → teenwoordige tyd",
      ),
      tryOut("Watter sin sê dat iets nog moet gebeur?", [
        card("Musa sal 'n kaart teken.", true, "Sal wys vooruit: toekomende tyd."),
        card("Musa het 'n kaart geteken.", false, "Het en ge- wys dat dit klaar is: verlede tyd."),
        card("Musa teken 'n kaart.", false, "Daar is geen hulpwerkwoord nie: teenwoordige tyd."),
      ]),
      tell(
        "Nou jy. Merk het of sal in elke sin. Nie een nie? Dikwels teenwoordige tyd, maar pasop vir was.",
      ),
    ],
    another: [
      tell("'n Ander manier: sit elke sin op 'n tydlyn.", "gister ← [nou] → môre"),
      tryOut("Waar pas 'Musa het 'n kaart geteken'?", [
        card("by môre", false, "'Môre het Musa geteken' maak nie sin nie."),
        card("by gister", true, "'Gister het Musa 'n kaart geteken.' Dit pas."),
      ]),
      tell(
        "Nou jy. Toets eers gister. Pas dit nie? Sal wys na môre. Geen sal nie? Teenwoordige tyd.",
      ),
    ],
  },
  {
    ...young,
    kind: "plural-af",
    prompt: "Deur, deure, deurtjie: watter een is meer as een?",
    when: asksAfr("plural-af", "which-more"),
    steps: [
      tell("Sê twee voor elke woord. Meervoud beteken meer as een.", "een deur", "twee deur[e]"),
      tryOut("Watter woord pas ná twee?", [
        card("deure", true, "Twee deure. Dit is meer as een."),
        card("deur", false, "Dit is net een deur."),
        card("deurtjie", false, "Dit is 'n klein deur, maar dit is nog net een."),
      ]),
      tell("Nou jy. Sit een en twee voor elke woord. Watter woord hoort by twee?"),
    ],
    another: [
      tell(
        "Nog 'n manier: kyk of daar iets agter bygekom het.",
        "deur → deur[e]",
        "broer → broer[s]",
      ),
      tryOut("Wat het by deur gekom om meer as een te wys?", [
        card("-tjie", false, "Dit maak die deur net klein. Dit bly een deur."),
        card("-e", true, "Deur word deure. By broer is dit -s."),
      ]),
      tell("Nou jy. Dink aan die woord vir een. Wat het agter bygekom?"),
    ],
  },
];

/** The example's word is always the other one, so each of these lessons meets one side only. */
const A_OR_THE = [
  ["1-3", "Daar sit ___ voël in die boom. Watter een? Ek weet nie.", "'n"],
  ["4-7", "Daar staan ___ hond by ons hek. Niemand ken hom nie.", "'n"],
  ["1-3", "Ons huis het net een hek. ___ hek is oop.", "die"],
  ["4-7", "Ons huis het een voordeur. Maak ___ voordeur toe.", "die"],
] as const;
const littleWords: WordLesson[] = [
  ...A_OR_THE.map(([band, prompt, right]): WordLesson => ({
    kind: "before-noun",
    band,
    prompt,
    when: asksAfr("before-noun", right === "die" ? "any" : "known"),
    steps: [
      tell(
        "Weet ons al watter een? Of hoor ons nou eers daarvan?",
        band === "1-3"
          ? "[die]: ons weet watter een"
          : "[die], bepaalde lidwoord: ons weet watter een",
        band === "1-3"
          ? "['n]: nuut, of enige een"
          : "['n], onbepaalde lidwoord: nuut, of enige een",
      ),
      {
        ...tryOut("Watter woordjie pas hier?", [
          right === "die"
            ? card("die", true, "Ons het pas daarvan gepraat. Ons weet watter een.")
            : card("'n", true, "Ons hoor nou eers hiervan. Ons weet nie watter een nie."),
          right === "die"
            ? card("'n", false, "Dan is dit iets nuuts. Maar ons het pas daarvan gepraat.")
            : card("die", false, "Dan moet ons al weet watter een."),
        ]),
        show: [prompt],
      },
      tell("Nou jy. Lees die hele sin. Weet ons al watter een? Of is dit nuut?"),
    ],
    another:
      right === "die"
        ? [
            {
              ...tryOut("Nog 'n manier: sit een in die gaping. Beteken dit nog dieselfde?", [
                card("Ja", false, "Een kan enige een wees. Ons bedoel die een by ons huis."),
                card("Nee", true, "Dan pas 'n ook nie. Hier pas die."),
              ]),
              show: [prompt],
            },
            tell("Nou jy. Sit een in jou sin. Beteken dit nog dieselfde? Dan pas 'n."),
          ]
        : [
            {
              ...tryOut("Nog 'n manier: soek woorde wat presies sê watter een.", [
                card(
                  band === "1-3" ? "Ek weet nie." : "Niemand ken hom nie.",
                  false,
                  "Dit sê juis dat ons nie weet nie.",
                ),
                card("Geen woord sê watter een nie.", true, "Dan is dit enige een: 'n."),
              ]),
              show: [prompt],
            },
            tell("Nou jy. Soek woorde wat sê watter een. Of ken almal dit al, soos die lug?"),
          ],
  })),
  {
    ...young,
    kind: "before-noun",
    prompt: "Bring 'n lepel. Bring die lepel. Wat is die verskil?",
    when: asksAfr("before-noun", "any-line"),
    steps: [
      tell(
        "Een klein woordjie maak die verskil.",
        "Bring ['n] lepel: enige een",
        "Bring [die] lepel: net daardie een",
      ),
      tryOut("Watter sin praat van enige stoel?", [
        card("Vat 'n stoel.", true, "'n: enige stoel is goed."),
        card("Vat die stoel.", false, "Die: ons praat van een wat ons ken."),
      ]),
      tell("Nou jy. Soek 'n of die in elke sin. Watter woordjie sê enige een?"),
    ],
    another: [
      tell("Nog 'n manier: maak of jy dit moet gaan haal.", "Bring 'n lepel."),
      tryOut("In die laai is baie lepels. Wat doen jy?", [
        card("Ek vra: watter een?", false, "Dit vra jy by: bring die lepel."),
        card("Ek vat enige een.", true, "Ja. Almal is goed."),
      ]),
      tell("Nou jy. Maak of jy daar is. Is enige een goed, of net daardie een?"),
    ],
  },
  ...(
    [
      [
        "Die bal is rond. ___ rol weg.",
        "Dit",
        "Hulle",
        "die bal",
        "Een ding: dit.",
        "Hulle is meer as een. Hier is net een bal.",
        "na een ding",
        "Hier is net een bal.",
        "na baie mense",
      ],
      [
        "Anna en Ben is klaar. ___ gaan huis toe.",
        "Hulle",
        "Ek",
        "Anna en Ben",
        "Twee mense: hulle.",
        "Ek praat van myself. Hier is twee ander mense.",
        "na twee ander mense",
        "Ek is nie by nie. Dit is Anna en Ben.",
        "na myself",
      ],
    ] as const
  ).map(([prompt, right, wrong, who, why, whyNot, points, notSo, elsewhere]): WordLesson => ({
    ...young,
    kind: "stand-in",
    prompt,
    when: asksAfr("stand-in", "who"),
    steps: [
      tell(
        "'n Klein woord kom in die plek van 'n naam. Vra: wie of wat?",
        "hy: seun of man   sy: meisie of vrou   dit: 'n ding",
        "hulle: meer as een",
        "ons: ek en nog iemand",
      ),
      {
        ...tryOut(`Dit gaan oor ${who}. Watter woord pas?`, [
          card(right, true, why),
          card(wrong, false, whyNot),
        ]),
        show: [prompt],
      },
      tell("Nou jy. Een of meer? By een persoon, soek 'n leidraad soos haar of oupa."),
    ],
    another: [
      tell("Nog 'n manier: sien die storie voor jou. Wys met jou hand.", prompt),
      tryOut(`Dit gaan oor ${who}. Waarheen wys jy?`, [
        card(elsewhere, false, notSo),
        card(points, true, `Ja. Daarvoor sê ons ${right.toLowerCase()}.`),
      ]),
      tell(
        "Nou jy. Wys na wie of wat dit is. Watter woord op die bord pas?",
        "hy: seun of man   sy: meisie of vrou   dit: 'n ding",
        "hulle: meer as een   ons: ek en nog iemand",
        "Soek ook 'n leidraad, soos haar.",
      ),
    ],
  })),
  ...(
    [
      [
        "Ek skink melk. Die melk is ___ die glas.",
        "in",
        "op",
        "Die glas is om die melk. Dus in.",
        "Dan lê die melk bo die glas.",
        "jou hand is 'n bakkie. Sit jou vinger in. Waar is dit?",
        "binne-in die bakkie",
        "bo my hand",
      ],
      [
        "Ek dra 'n hoed. Die hoed is ___ my kop.",
        "op",
        "in",
        "Die hoed raak bo aan my kop. Dus op.",
        "Dan is die hoed binne-in my kop!",
        "jou vuis is 'n kop. Sit jou hand bo-op. Waar is dit?",
        "bo, teen die vuis",
        "binne-in die vuis",
      ],
    ] as const
  ).map(([prompt, right, wrong, why, whyNot, hand, where, notThere]): WordLesson => ({
    ...young,
    kind: "place-word",
    prompt,
    when: asksAfr("place-word", "where"),
    steps: [
      tell("Maak 'n prent in jou kop. Sien albei dinge. Waar is die eerste een?", prompt),
      tryOut(
        "Watter woord pas by die prent?",
        [
          card(right, true, why),
          card(wrong, false, whyNot),
          card("onder", false, "Dan is dit heel onderaan. Dit pas nie by die prent nie."),
        ],
        prompt,
      ),
      tell("Nou jy. Sien albei dinge in jou kop. Waar is die eerste een?"),
    ],
    another: [
      tryOut(`Nog 'n manier: ${hand}`, [
        card(notThere, false, "Kyk weer na jou hande. So is dit nie."),
        card(where, true, `Ja. Daarvoor sê ons ${right}.`),
      ]),
      tell("Nou jy. Wys dit met jou twee hande. Sê dan die woord."),
    ],
  })),
  {
    ...young,
    kind: "compare",
    prompt: "Diep, dieper: wat kom dan?",
    when: asksAfr("compare", "steps"),
    steps: [
      tell(
        "Drie trappe. Elke trap het sy eie einde.",
        "diep",
        "diep[er] = meer",
        "diep[ste] = die meeste",
      ),
      tryOut("Diep, dieper, ... Watter een is die laaste trap?", [
        card("diepste", true, "-ste wys die een bo almal."),
        card("dieper", false, "-er is die middelste trap."),
        card("diepte", false, "Dit is nie 'n trap nie. Dit sê hoe ver dit ondertoe gaan."),
      ]),
      tell("Nou jy. Sê al drie trappe hardop. Watter een kort?"),
    ],
    another: [
      tell(
        "Nog 'n manier: dink aan drie gate in die grond.",
        "gat 1: diep",
        "gat 2: nog meer",
        "gat 3: die meeste",
      ),
      tryOut("Watter woord kry net gat 3?", [
        card("dieper", false, "Gat 2 is ook dieper as gat 1."),
        card("diepste", true, "Geen gat is dieper as gat 3 nie."),
      ]),
      tell("Nou jy. Dink aan drie dinge. Nommer 2 kry -er. Nommer 3 kry net -ste."),
    ],
  },
  {
    ...young,
    kind: "compare",
    prompt: "Jonk, jonger: wat kom dan?",
    when: asksAfr("compare", "changed"),
    steps: [
      tell(
        "By party woorde verander die einde. Kyk na trap 2.",
        "jonk",
        "jo[ng]er",
        "jo[ng] + ste",
      ),
      tryOut("Jonk, jonger, ... Watter een is die laaste trap?", [
        card("jongste", true, "Jong, net soos in jonger, en dan -ste."),
        card("jonkste", false, "Kyk na jonger. Daar is die k al weg."),
        card("jonk", false, "Dit is die eerste trap."),
      ]),
      tell("Nou jy. Kyk na trap 2. Haal -er af en sit -ste by."),
    ],
    another: [
      tell("Nog 'n manier: sê dit hardop en luister na die middel.", "jonger", "jong... + ste"),
      tryOut("Watter klank hoor jy in jonger?", [
        card("nk, soos in dink", false, "Sê dit weer: jong-er."),
        card("ng, soos in sing", true, "Ja. Hou daardie klank vir trap 3."),
      ]),
      tell("Nou jy. Sê trap 2 hardop. Hoor jy dieselfde klank in jou keuse?"),
    ],
  },
  {
    ...young,
    kind: "count-noun",
    prompt: "Kan ek lepels tel? Kan ek sop tel?",
    when: asksAfr("count-noun", "can-count"),
    steps: [
      tell(
        "Sê een, twee, drie voor die woord. Klink dit reg?",
        "een lepel, twee lepels: [telbaar] = ek kan tel",
        "een sop, twee ...?: [ontelbaar] = ek kan nie tel nie",
      ),
      tryOut("Watter een kan ek tel?", [
        card("lepels", true, "Een lepel, twee lepels. Lepels is telbaar."),
        card("sop", false, "Ek kan die borde tel, maar nie die sop self nie."),
        card("olie", false, "Ons sê nie drie olies nie. Dit is ontelbaar."),
      ]),
      tell("Nou jy. Sê een, twee, drie voor elke woord."),
    ],
    another: [
      tell(
        "Nog 'n manier: sit baie voor die woord. Kyk of die woord verander.",
        "een lepel → baie lepel[s]",
        "olie → baie olie",
      ),
      tryOut("Watter woord kry 'n ander vorm ná baie?", [
        card("olie", false, "Baie olie. Die woord bly net so."),
        card("lepel", true, "Een lepel, baie lepels. Dit is telbaar."),
      ]),
      tell("Nou jy. Sê een ..., en dan baie ... Verander die woord? Dan is dit gewoonlik telbaar."),
    ],
  },
  {
    ...young,
    kind: "more-less",
    prompt: "Twee rye sirkels: waar is meer?",
    when: asksAfr("more-less", "pairs"),
    steps: [
      tell("Gee elke sirkel bo 'n maat onder. Bly daar oor? Dan is dit meer.", "● ● ● ● ●", "● ●"),
      see(["● ● ● ● ●", "● ●"], "Watter ry het sirkels sonder 'n maat?", [
        card("die boonste ry", true, "Hier bly nog sirkels oor."),
        card("die onderste ry", false, "Almal hier het 'n maat. Niks bly oor nie."),
      ]),
      tell("Nou jy. Gee elkeen 'n maat. Vra jou vraag meer of minder?"),
    ],
    another: [
      tell("Nog 'n manier: tel elke ry.", "● ● ● ● ● = 5", "● ● = 2"),
      tryOut("Watter getal is minder?", [
        card("5", false, "Ek tel verder om by 5 te kom. 5 is meer."),
        card("2", true, "As ek tel, kom 2 voor 5."),
      ]),
      tell("Nou jy. Tel albei kante. Lees weer die vraag: meer of minder?"),
    ],
  },
];

const HEN = ["Die hen sit op ses eiers.", "Sy hou hulle warm.", "Toe kom ses kuikens uit."];
const lines: WordLesson[] = [
  {
    ...young,
    kind: "sentence-order",
    prompt: "Die kat drink melk: watter sin klink reg?",
    when: asksAfr("sentence-order", "which"),
    steps: [
      tell(
        "Lees elke sin hardop. Dikwels eers wie, en dan wat hulle doen.",
        "[Die kat] drink melk.",
      ),
      tryOut("Watter sin klink reg?", [
        card("Die kat drink melk.", true, "Wie? Die kat. Wat doen sy? Sy drink melk."),
        card(
          "Melk die drink kat.",
          false,
          "Die woorde staan deurmekaar. Ek weet nie wie drink nie.",
        ),
        card("Drink kat melk die.", false, "'Die' moet voor kat staan."),
      ]),
      tell("Nou jy. Kom wie of wat eerste? En dan wat dit doen of is?"),
    ],
    another: [
      tell("Nog 'n manier: bou self die sin met vrae.", "wie? die kat", "doen wat? drink"),
      tryOut("Wat kom net ná 'Die kat'?", [
        card("melk", false, "Eers wat sy doen. Dan wat sy drink."),
        card("drink", true, "Die kat drink. Nou kan melk kom."),
      ]),
      tell("Nou jy. Vra: wie of wat? Vra dan: wat doen of is dit? Soek daardie sin."),
    ],
  },
  {
    ...young,
    kind: "sentence-order",
    prompt: "Iemand moet iets doen: watter sin klink reg?",
    when: asksAfr("sentence-order", "command"),
    steps: [
      tell(
        "Sê iemand vir jou wat om te doen? Dan kom die doen-woord eerste.",
        "[Hang] jou jas op.",
      ),
      tryOut("Watter sin klink reg?", [
        card("Hang jou jas op.", true, "Wat moet ek doen? Hang. Dan: wat? Jou jas."),
        card("Jas hang op jou.", false, "'n Jas kan dit nie self doen nie."),
        card("Op jou hang jas.", false, "Die woorde staan deurmekaar."),
      ]),
      tell("Nou jy. Watter sin begin met wat jy moet doen? Lees dit hardop."),
    ],
    another: [
      tell("Nog 'n manier: maak of 'n grootmens jou dit vra. Wat hoor jy?", "'Hang jou jas op.'"),
      tryOut("Kan jy doen wat die sin sê?", [
        card("Nee: 'Op jas jou hang.'", false, "Dit sê nie duidelik wat jy moet doen nie."),
        card("Ja: 'Hang jou jas op.'", true, "Ek weet wat om te doen."),
      ]),
      tell("Nou jy. Hoor elke sin. By watter een weet jy presies wat om te doen?"),
    ],
  },
  {
    ...young,
    kind: "sentence-marks",
    prompt: "Sipho woon in soweto. Wat is nog nie reg nie?",
    when: asksAfr("sentence-marks", "name-in-line"),
    steps: [
      tell("Kyk eers heel voor en heel agter. Kyk dan na elke naam.", "[S]ipho woon in soweto[.]"),
      tryOut("Watter woord is nog nie reg geskryf nie?", [
        card("soweto", true, "Dit is 'n plek se naam. Die s is nog klein."),
        card("woon", false, "Dit is nie 'n naam nie. Dit is reg."),
        card("Sipho", false, "Die S is groot. Dit is reg."),
      ]),
      tell("Nou jy. Is voor en agter reg? Soek dan name van mense en plekke."),
    ],
    another: [
      tell(
        "Nog 'n manier: wys na elke woord en vra: kan ek dit op 'n kaart soek?",
        "woon? soweto?",
      ),
      tryOut("Watter een kan jy op 'n kaart soek?", [
        card("woon", false, "Dit is wat iemand doen."),
        card("soweto", true, "Ja, dit is 'n plek. Kyk hoe die naam begin."),
      ]),
      tell("Nou jy. Watter woord is 'n plek op 'n kaart? Hoe moet dit begin?"),
    ],
  },
  {
    ...young,
    kind: "sentence-marks",
    prompt: "Waar slaap die uil (wat kort hier?)",
    when: asksAfr("sentence-marks", "missing"),
    steps: [
      tell("Kyk eers heel voor. Kyk dan heel agter.", "[W]aar slaap die uil[_]"),
      tryOut("Wat kort hierdie sin?", [
        card("iets heel agter", true, "Die W is groot. Maar agter staan geen teken nie."),
        card("iets heel voor", false, "Voor is dit reg: daar is 'n groot W."),
      ]),
      tell(
        "Nou jy. Is die eerste letter groot? Staan daar 'n teken agter? Vertel of vra dit?",
        "vertel: .",
        "vra: ?",
      ),
    ],
    another: [
      tell("Nog 'n manier: lees dit hardop en luister na jou stem.", "Waar slaap die uil"),
      tryOut("Wat doen hierdie sin?", [
        card("Dit vertel iets.", false, "Waar wys dat iemand iets wil weet."),
        card("Dit vra iets.", true, "Ja. Jy wag vir 'n antwoord."),
      ]),
      tell("Nou jy. Lees hardop. Vertel of vra dit? En hoe begin dit?", "vertel: .", "vra: ?"),
    ],
  },
  {
    ...young,
    kind: "sentence-marks",
    prompt: "Lwazi of lwazi: hoe skryf ons 'n naam?",
    when: asksAfr("sentence-marks", "name-word"),
    steps: [
      tell(
        "Die eie naam van 'n mens, plek of dier kry 'n hoofletter, gewoonlik net heel voor.",
        "[L]wazi",
        "[P]olokwane",
      ),
      tryOut("Watter een is reg?", [
        card("Lwazi", true, "Groot L voor. Die res is klein."),
        card("lwazi", false, "Dit is 'n eie naam. Die l moet groot wees."),
        card("lWazi", false, "Die groot letter kom heel voor, nie in die middel nie."),
      ]),
      tell("Nou jy. Is dit iemand se eie naam? Kyk dan na die eerste letter."),
    ],
    another: [
      tell("Nog 'n manier: vra: is dit die soort ding, of die eie naam?", "dorp: die soort plek"),
      tryOut("Watter woord is een plek se eie naam?", [
        card("dorp", false, "Daar is baie dorpe. Dit kry 'n klein letter."),
        card("Polokwane", true, "So heet die plek. Dit kry 'n hoofletter."),
      ]),
      tell("Nou jy. Sê dit watter soort ding, of hoe iemand of iets heet?"),
    ],
  },
  {
    ...young,
    kind: "sentence-job",
    prompt: "Is jy honger? Eet jou kos. Wat is die verskil?",
    when: asksAfr("sentence-job", "find"),
    steps: [
      tell(
        "Sinne doen verskillende werk.",
        "vraagsin: wil 'n antwoord hê",
        "bevelsin: jy moet iets doen",
        "stelsin (stelling): vertel iets",
      ),
      tryOut("Watter sin wil 'n antwoord hê?", [
        card("Is jy honger?", true, "Jy antwoord ja of nee. Dit is 'n vraagsin."),
        card("Eet jou kos.", false, "Jy moet iets doen. Dit is 'n bevelsin."),
        card("Ek is honger.", false, "Dit vertel net iets. Dit is 'n stelsin."),
      ]),
      tell("Nou jy. Lees elke sin hardop. Watter werk doen dit?"),
    ],
    another: [
      tell("Nog 'n manier: iemand sê dit vir jou. Wat doen jy?", "'Eet jou kos.'"),
      tryOut("Wat doen jy nou?", [
        card("Ek sê ja of nee.", false, "Niemand het iets gevra nie."),
        card("Ek begin eet.", true, "Jy doen iets. Dit was 'n bevelsin."),
      ]),
      tell("Nou jy. Hoor jou sin. Antwoord jy, doen jy iets, of luister jy net?"),
    ],
  },
  {
    ...young,
    kind: "main-idea",
    prompt: "Waaroor gaan die storie van die hen?",
    when: asksAfr("main-idea", "whole"),
    steps: [
      tell("Lees alles. Waaroor gaan al die sinne saam?", ...HEN),
      tryOut("Watter een pas by die hele storie?", [
        card("'n Hen kry kuikens", true, "Elke sin help om dit te vertel."),
        card("'n Warm dag", false, "'Warm' staan daar, maar die storie gaan nie oor die weer nie."),
        card("Die getal ses", false, "Dit is net 'n klein deeltjie."),
      ]),
      tell("Nou jy. Hou elke antwoord by die hele teks. Pas dit by alles?"),
    ],
    another: [
      tell("Nog 'n manier: teken een prent vir die hele storie.", ...HEN),
      tryOut("Wat moet in jou prent wees?", [
        card("net 'n leë nes", false, "Dan mis ons die hen en die kuikens."),
        card("die hen met haar kuikens", true, "Nou wys een prent die hele storie."),
      ]),
      tell("Nou jy. Watter prent wys jou hele teks? Watter antwoord pas daarby?"),
    ],
  },
];

const built: WordLesson[] = [
  {
    kind: "built-word",
    band: "4-7",
    prompt: "Is 'reënjas' 'n samestelling?",
    when: asksAfr("built-word", "two-words"),
    steps: [
      tell(
        "'n Samestelling is twee of meer woorde wat saam een nuwe woord vorm. Elke deel kan alleen staan.",
        "[reën] + [jas] → reënjas",
      ),
      tryOut("Watter woord bestaan ook uit twee hele woorde?", [
        card("boekrak", true, "Boek en rak. Albei kan alleen staan."),
        card("leesbaar", false, "Lees kan alleen staan. Maar -baar is hier net 'n agtervoegsel."),
        card("skoene", false, "Die -e wys net dat daar meer as een is."),
      ]),
      tell(
        "Die laaste deel sê gewoonlik watter soort ding dit is.",
        "'n reënjas is 'n soort [jas]",
      ),
      tell("Nou jy. Knip elke woord. Is albei dele woorde? Soms kom daar 'n s of e tussenin."),
    ],
    another: [
      tell("'n Ander manier: maak die woord los in 'n paar woorde.", "reënjas → 'n jas vir reën"),
      tryOut("Watter woord kan jy ook so losmaak?", [
        card("leesbaar", false, "'n Baar vir lees? Dit beteken niks nie."),
        card("boekrak", true, "'n Rak vir boeke. Dit werk, dus is dit 'n samestelling."),
      ]),
      tell("Nou jy. Probeer: “'n ... vir ...” of “'n ... van ...”. By watter woord werk dit?"),
    ],
  },
  {
    kind: "built-word",
    band: "4-7",
    prompt: "Watter dele pas saam: koffie, tande, pasta, beker?",
    when: asksAfr("built-word", "which-pair"),
    steps: [
      tell(
        "Nie enige twee woorde maak 'n samestelling nie. Die nuwe woord moet iets beteken.",
        "koffie + beker → koffiebeker",
        "'n [beker] vir koffie",
      ),
      tryOut("Watter deel pas by 'tande'?", [
        card("pasta", true, "Tandepasta: pasta vir jou tande."),
        card("beker", false, "'n Beker vir tande is nie 'n gewone ding nie."),
      ]),
      tell("Nou jy. Sit elke twee dele saam. Ken jy die ding? Sê wat dit beteken."),
    ],
    another: [
      tell(
        "'n Ander manier: begin by 'n raaisel. Die antwoord is die nuwe woord.",
        "Waaruit drink ek koffie?",
      ),
      tryOut("Wat druk jy op jou tandeborsel? Dit begin met 'tande'.", [
        card("tandekoffie", false, "So iets ken ons nie."),
        card("tandepasta", true, "Nou ken jy albei dele: tande en pasta."),
      ]),
      tell("Nou jy. Maak 'n raaisel vir elke paar. Watter paar gee 'n regte antwoord?"),
    ],
  },
  {
    kind: "built-word",
    band: "4-7",
    prompt: "Uit watter soort woorde is 'witbrood' gebou?",
    when: asksAfr("built-word", "first-part"),
    steps: [
      tell(
        "Knip die samestelling. Vra dan by elke deel: watter soort woord is dit?",
        "[wit] + brood: wit sê hoe iets is → byvoeglike naamwoord",
        "wit + [brood]: brood is 'n ding → selfstandige naamwoord",
      ),
      tryOut("Watter woord begin ook met 'n byvoeglike naamwoord?", [
        card("rooibos", true, "Rooi sê hoe iets is. Bos is 'n ding."),
        card("broodmes", false, "Brood is 'n ding. Mes ook."),
        card("tuinhek", false, "Tuin is 'n ding. Hek ook."),
      ]),
      tell("Nou jy. Knip elke woord. Sê die eerste deel hoe iets is, of is dit self 'n ding?"),
    ],
    another: [
      tell(
        "'n Ander manier: toets die eerste deel in 'n sin.",
        "Hoe [wit] is dit?",
        "Hoe [brood] is dit? ?",
      ),
      tryOut("Watter eerste deel pas in 'Hoe ... is dit?'", [
        card("tuin, uit tuinhek", false, "'Hoe tuin is dit?' sê ons nie. Tuin is 'n ding."),
        card("rooi, uit rooibos", true, "'Hoe rooi is dit?' Rooi is 'n byvoeglike naamwoord."),
      ]),
      tell("Nou jy. Toets elke eerste deel: 'Hoe ... is dit?' Watter een pas?"),
    ],
  },
  {
    kind: "built-word",
    band: "4-7",
    prompt: "Is 'bangheid' 'n afleiding?",
    when: asksAfr("built-word", "with-piece"),
    steps: [
      tell(
        "'n Afleiding is 'n woord met 'n voor- of agtervoegsel. Daardie stukkie kan nie alleen staan nie.",
        "bang + [heid] → bangheid",
        "[on] + veilig → onveilig",
      ),
      tryOut("Watter woord is ook 'n afleiding?", [
        card("leesbaar", true, "Lees is 'n woord. Die stukkie -baar staan nie so alleen nie."),
        card("tuinhek", false, "Tuin en hek is albei woorde. Dit is 'n samestelling."),
        card("bang", false, "Hier het niks bygekom nie."),
      ]),
      tell("Nou jy. Soek die woord binne-in. Kan die stukkie wat oorbly, alleen staan?"),
    ],
    another: [
      tell(
        "'n Ander manier: kyk wat die stukkie met die woord doen.",
        "Ek is [bang]. → Sy [bangheid] is weg.",
        "Dit is [veilig]. → Dit is [onveilig].",
      ),
      tryOut("Wat het on- aan 'veilig' gedoen?", [
        card(
          "Dit het 'n tweede ding bygevoeg.",
          false,
          "On- noem nie 'n ding nie. Dit verander net die woord.",
        ),
        card(
          "Dit het die betekenis omgedraai.",
          true,
          "Onveilig is die teenoorgestelde van veilig.",
        ),
      ]),
      tell("Nou jy. Is die woord net verander, of is daar twee dinge in? Verander: 'n afleiding."),
    ],
  },
];

/** Questions that name a boy or a girl, or a person with a thing: the board must not say it for them. */
const people: WordLesson[] = [
  {
    ...young,
    kind: "stand-in",
    prompt: "My broer slaap. Is dit hy, sy of hulle?",
    when: asksAfr("stand-in", "who-child"),
    steps: [
      tell(
        "Kyk na die groepies. Wat is dieselfde in elke groepie?",
        "hy: oom, pa, oupa",
        "sy: tannie, ma, ouma",
        "hulle: twee oupas, al die katte",
      ),
      tryOut("In watter groepie pas 'my broer'?", [
        card("by oom en pa", true, "Ja. 'n Broer is soos 'n oom. Kyk wat voor die groepie staan."),
        card("by tannie en ma", false, "Ma en tannie is vroue. 'n Broer is nie 'n vrou nie."),
        card("by al die katte", false, "Dit is baie katte. My broer is net een."),
      ]),
      tell(
        "Nou jy. Oor wie gaan dit? Soek die groepie. Lees dan die klein woord.",
        "hy: oom, pa, oupa",
        "sy: tannie, ma, ouma",
        "hulle: twee oupas, al die katte",
      ),
    ],
    another: [
      tell("Nog 'n manier: tel op jou vingers. Hoeveel is daar?", "een, of meer as een?"),
      tryOut("Die twee bakkers is moeg. Hoeveel vingers?", [
        card("een vinger", false, "Daar is twee bakkers. Elkeen kry 'n vinger."),
        card("twee vingers", true, "Ja. Dit is meer as een. Ons sê: hulle."),
      ]),
      tell(
        "Nou jy. Tel eers. Is dit net een? Vra dan: soos 'n pa of 'n ma?",
        "meer as een: hulle",
        "een, soos 'n pa: hy",
        "een, soos 'n ma: sy",
      ),
    ],
  },
  {
    ...young,
    kind: "stand-in",
    prompt: "Die twee bakkers dra ___ wit jasse.",
    when: asksAfr("stand-in", "whose"),
    steps: [
      tell(
        "Pasop: 'sy' het twee werke.",
        "[Sy] lag. → die tannie lag",
        "Dit is [sy] jas. → die jas van die oom",
      ),
      tryOut("Die twee bakkers dra ___ wit jasse. Van wie is die jasse?", [
        card("hulle", true, "Van twee bakkers, dus meer as een. Hulle wit jasse."),
        card("haar", false, "Haar jasse: dan is dit van net een vrou."),
        card("sy", false, "Sy jasse: dan is dit van net een man."),
      ]),
      tell(
        "Nou jy. Van wie is dit? Watter reël op die bord pas daarby?",
        "van 'n oom: sy jas",
        "van 'n tannie: haar jas",
        "van twee ooms: hulle jasse",
      ),
    ],
    another: [
      tell(
        "Nog 'n manier: sê eers 'van'.",
        "die jas van hom → sy jas",
        "die jas van haar → haar jas",
        "die jasse van hulle → hulle jasse",
      ),
      tryOut("Oom Jan het 'n jas. Is die jas van hom of van haar?", [
        card("van haar", false, "Haar is vir 'n vrou. 'n Oom is 'n man."),
        card("van hom", true, "Ja, van hom. Watter woord kom dan voor 'jas'?"),
      ]),
      tell(
        "Nou jy. Is dit van hom, van haar of van hulle? Kies dan die woord.",
        "van hom → sy",
        "van haar → haar",
        "van hulle → hulle",
      ),
    ],
  },
];

/** Putting words in order, Grades 4 to 7: where the verb stands when a sentence has two parts. */
const twoParts: WordLesson[] = [
  {
    kind: "word-order",
    band: "4-7",
    prompt: "Sara vra of die hek oop is. Waar staan die werkwoord?",
    when: asksAfr("word-order", "verb-end"),
    steps: [
      tell(
        "Woorde soos of, hoekom en wie kan twee dele verbind. Kyk waar die tweede werkwoord staan.",
        "Ek weet  +  hoekom die bus laat [kom].",
      ),
      tryOut("Bou verder: 'Sara vra of ...' Watter een is reg?", [
        card("die hek oop is.", true, "Ná 'of' wag die werkwoord 'is' tot die einde."),
        card("die hek is oop.", false, "So staan dit in 'n los sin. Ná 'of' moet 'is' wag."),
        card("is die hek oop.", false, "So begin 'n vraag. Ná 'of' moet 'is' wag."),
      ]),
      tell(
        "Nou jy. Wie doen wat? Dit kom eerste. Watter woord verbind die dele? Wat wag tot laaste?",
      ),
    ],
    another: [
      see(
        ["Die baba slaap nou.", "Ek lees terwyl die baba ... ..."],
        "'n Ander manier: begin met 'n los sinnetjie. Watter woord skuif na die einde ná 'terwyl'?",
        [
          card("nou", false, "'Nou' sê wanneer. Soek die werkwoord."),
          card("slaap", true, "Ek lees terwyl die baba nou slaap. Net die werkwoord het geskuif."),
        ],
      ),
      tell(
        "Nou jy. Sê die tweede deel eers as 'n los sinnetjie. Skuif dan die werkwoord agtertoe.",
      ),
    ],
  },
  {
    kind: "word-order",
    band: "4-7",
    prompt: "As die son sak, word dit koud. Wat staan langs die komma?",
    when: asksAfr("word-order", "comma"),
    steps: [
      tell(
        "Hierdie sin het twee dele. Kyk weerskante van die komma: aan elke kant staan 'n werkwoord.",
        "As die son [sak], [word] dit koud.",
      ),
      tryOut("Watter een is reg?", [
        card(
          "Terwyl Pa kook, dek ons die tafel.",
          true,
          "Kook, dek: 'n werkwoord aan elke kant van die komma.",
        ),
        card(
          "Terwyl Pa kook, ons dek die tafel.",
          false,
          "Ná die komma kom eers die werkwoord, en dan 'ons'.",
        ),
        card(
          "Terwyl kook Pa, dek ons die tafel.",
          false,
          "In die eerste deel wag 'kook' tot by die komma.",
        ),
      ]),
      tell(
        "Nou jy. Bou eers die deel tot by die komma. Watter werkwoord kom net daarna?",
        "Nog 'n werkwoord? Dit wag tot heel laaste.",
      ),
    ],
    another: [
      see(
        ["As die klok lui, ...", "Dan ..."],
        "'n Ander manier: sê net 'dan' in plaas van die lang eerste deel. Watter een is reg?",
        [
          card("Dan almal staan op.", false, "Ná 'dan' kom eers die werkwoord: dan staan."),
          card(
            "Dan staan almal op.",
            true,
            "Sit nou die lang deel terug: As die klok lui, staan almal op.",
          ),
        ],
      ),
      tell("Nou jy. Bou tot by die komma. Sê dan net 'daarom' in die plek daarvan. Wat volg?"),
    ],
  },
];

/** Kept together so that the shared lesson list needs one line. */
export const AFR_FORM_LESSONS: WordLesson[] = [
  ...times,
  ...littleWords,
  ...lines,
  ...built,
  ...people,
  ...twoParts,
];
