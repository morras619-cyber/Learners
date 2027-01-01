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
      tell("Nou jy. Sê jou sin met gister, nou en môre. Watter een pas?"),
    ],
  },
  {
    ...young,
    kind: "tense",
    prompt: "Ma sny brood. Is dit gister, nou of môre?",
    when: added(asksAfr("tense", "which-time")),
    steps: [
      tell(
        "Kyk vir klein woorde. Hulle sê wanneer.",
        "[het ge]sny = verby: verlede tyd",
        "[sny] = nou: teenwoordige tyd",
        "[sal] sny = later: toekomende tyd",
      ),
      tryOut("Watter sin is al verby?", [
        card("Ma het brood gesny.", true, "Ek sien het en ge-. Dit is verby."),
        card("Ma sny brood.", false, "Geen het nie. Geen sal nie. Dit is nou."),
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
      tell("Nou jy. Sê gister, nou of môre voor jou sin. Wat klink reg?"),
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
        card("Ons", true, "Oor ons gaan dit."),
        card("het", true, "Het kom vroeg in die sin.", "Dit kom ná wie dit doen."),
        card("geklim.", true, "Die ge-woord kom heel laaste.", "Dit staan heel agter."),
        card("klim.", false, "Ná het kom die woord met ge-."),
      ]),
      tell("Nou jy. Is albei dele daar: het en ge-? Een alleen is nie genoeg nie."),
    ],
  },
  {
    ...young,
    kind: "tense",
    prompt: "Laas week ___ ons gespeel.",
    when: asksAfr("tense", "helper"),
    steps: [
      tell(
        "Soek eers die woord wat sê wanneer.",
        "verby: [het] + ge-",
        "nog nie gebeur nie: [sal]",
      ),
      tryOut(
        "Laas week is verby. Watter helper pas?",
        [
          card("het", true, "Verby, en ek sien ge-. Dus het."),
          card("is", false, "Is sê hoe iets nou is. Dit pas nie by gespeel nie."),
        ],
        "Laas week ___ ons gespeel.",
      ),
      tell("Nou jy. Wat sê wanneer? Is dit verby, of moet dit nog kom?"),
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
      tell("Nou jy. Wanneer gebeur dit? Kies die werkwoord sonder iets by."),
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
        "Soek eers die hulpwerkwoord. Kyk dan na die hoofwerkwoord aan die einde.",
        "[het] ... [ge]teken → verlede tyd",
        "[sal] ... teken → toekomende tyd",
        "teken, sonder hulpwerkwoord → teenwoordige tyd",
      ),
      tryOut("Watter sin moet nog gebeur?", [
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
      tell("Nou jy. Sê elke sin met gister, nou en môre. Waar op die lyn pas dit?"),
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
        card("deurtjie", false, "Dit is een klein deur. Klein is nie meer nie."),
      ]),
      tell("Nou jy. Sê een en twee voor elke woord. Wat klink reg?"),
    ],
    another: [
      tell(
        "Nog 'n manier: kyk of daar iets agter bygekom het.",
        "deur → deur[e]",
        "broer → broer[s]",
      ),
      tryOut("Wat het by deur gekom om meer as een te wys?", [
        card("-tjie", false, "Dit maak die deur klein, nie meer nie."),
        card("-e", true, "Deur word deure. By broer is dit -s."),
      ]),
      tell("Nou jy. Dink aan die woord vir een. Wat het agter bygekom?"),
    ],
  },
];

const A_OR_THE = [
  ["1-3", "Daar sit ___ voël in die boom. Watter een? Ek weet nie.", "'n", "any"],
  ["4-7", "Daar staan ___ hond by ons hek. Niemand ken hom nie.", "'n", "any"],
  ["1-3", "Ons huis het net een hek. ___ hek is oop.", "die", "known"],
  ["4-7", "Ons huis het een voordeur. Maak ___ voordeur toe.", "die", "known"],
] as const;
const littleWords: WordLesson[] = [
  ...A_OR_THE.map(([band, prompt, right, kind]): WordLesson => ({
    kind: "before-noun",
    band,
    prompt,
    when: asksAfr("before-noun", "any", "known"),
    steps: [
      tell(
        "Weet ons presies watter een? Of kan dit enige een wees?",
        "[die]: ons weet watter een",
        "['n]: enige een",
      ),
      {
        ...tryOut("Watter woordjie pas hier?", [
          card(
            right,
            true,
            kind === "any"
              ? "Ons ken hierdie een nog nie. Dit is enige een."
              : "Daar is net een so. Ons weet watter een.",
          ),
          card(
            right === "die" ? "'n" : "die",
            false,
            kind === "any"
              ? "Dan moet ons al weet watter een."
              : "Dan kan dit enige een wees. Maar ons weet watter een.",
          ),
        ]),
        show: [prompt],
      },
      tell("Nou jy. Lees die hele sin. Weet ons watter een dit is?"),
    ],
    another: [
      {
        ...tryOut("Nog 'n manier: dink jy is daar. Kan jy wys en sê: net daardie een?", [
          card(
            "Ja, net een pas.",
            kind === "known",
            kind === "known" ? "Dan sê ons die." : "Daar is baie. Ons weet nie watter een nie.",
          ),
          card(
            "Nee, dit kan baie wees.",
            kind === "any",
            kind === "any" ? "Dan sê ons 'n." : "Lees weer. Daar is net een so.",
          ),
        ]),
        show: [prompt],
      },
      tell("Nou jy. Wys in jou kop. Is dit net een, of enige een?"),
    ],
  })),
  ...(
    [
      [
        "Die bal is rond. ___ rol weg.",
        "Dit",
        "Hulle",
        "die bal",
        "Een ding: dit.",
        "Hulle is meer as een. Hier is net een bal.",
        "Die bal rol weg.",
      ],
      [
        "Anna en Ben is klaar. ___ gaan huis toe.",
        "Hulle",
        "Ek",
        "Anna en Ben",
        "Twee mense: hulle.",
        "Ek praat van myself. Hier is twee ander mense.",
        "Anna en Ben gaan huis toe.",
      ],
    ] as const
  ).map(([prompt, right, wrong, who, why, whyNot, back]): WordLesson => ({
    ...young,
    kind: "stand-in",
    prompt,
    when: asksAfr("stand-in", "who"),
    steps: [
      tell(
        "'n Klein woord kom in die plek van 'n naam. Vra: wie of wat?",
        "hy: een man   sy: een vrou   dit: een ding",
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
      tell("Nou jy. Oor wie gaan die eerste sin? Is dit een, of meer?"),
    ],
    another: [
      tell("Nog 'n manier: sit die naam self in die gaping. Dit moet sin maak.", back),
      tryOut(`Watter woord kan nou in die plek van ${who} staan?`, [
        card(wrong, false, "Dan gaan dit oor iemand anders."),
        card(right, true, "Die sin sê nog dieselfde."),
      ]),
      tell("Nou jy. Lees dit eers met die naam. Ruil dan die naam om."),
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
        "Een hand is 'n bakkie. Waar is jou vinger?",
        "binne-in die bakkie",
        "bo my hand",
      ],
      [
        "Ek dra 'n hoed. Die hoed is ___ my kop.",
        "op",
        "in",
        "Die hoed raak bo aan my kop. Dus op.",
        "Dan is die hoed binne-in my kop!",
        "'n Vuis is my kop. Waar sit die hoed?",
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
      tryOut(`Nog 'n manier: gebruik jou hande. ${hand}`, [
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
        card("diepte", false, "Dit is nie 'n trap nie. Dit sê hoe ver ondertoe."),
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
        card("diepste", true, "Nie een is meer as gat 3 nie."),
      ]),
      tell("Nou jy. Dink aan drie dinge in 'n ry. Watter een kort 'n woord?"),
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
        "sop, sop: [ontelbaar] = ek kan nie tel nie",
      ),
      tryOut("Watter een kan ek tel?", [
        card("lepels", true, "Een lepel, twee lepels. Lepels is telbaar."),
        card("sop", false, "Ek kan die borde tel, maar nie die sop self nie."),
        card("olie", false, "Ons sê nie twee olies op tafel nie. Dit is ontelbaar."),
      ]),
      tell("Nou jy. Sê een, twee, drie voor elke woord."),
    ],
    another: [
      tell(
        "Nog 'n manier: pak dit in jou kop in 'n ry.",
        "lepel   lepel   lepel",
        "olie: dit loop weg",
      ),
      tryOut("Watter een kan jy een vir een in 'n ry pak?", [
        card("olie", false, "Dit loop weg. Jy het 'n bottel nodig."),
        card("lepels", true, "Elkeen lê op sy eie. Jy kan hulle tel."),
      ]),
      tell("Nou jy. Kan jy dit een vir een neersit? Of loop of val dit?"),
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
      tell("Nou jy. Tel albei kante. Lees weer: vra hulle meer of minder?"),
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
      tell("Nou jy. Lees elke sin hardop. Waar hoor jy wie dit doen?"),
    ],
    another: [
      tell("Nog 'n manier: bou self die sin met vrae.", "wie? die kat", "doen wat? drink"),
      tryOut("Wat kom net ná 'Die kat'?", [
        card("melk", false, "Eers wat sy doen. Dan wat sy drink."),
        card("drink", true, "Die kat drink. Nou kan melk kom."),
      ]),
      tell("Nou jy. Wie doen dit? Wat doen hulle? Soek daardie sin."),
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
      tell("Nou jy. Is die eerste letter groot? Staan daar 'n teken aan die einde?"),
    ],
    another: [
      tell("Nog 'n manier: lees dit hardop en luister na jou stem.", "Waar slaap die uil"),
      tryOut("Wat doen hierdie sin?", [
        card("Dit vertel iets.", false, "Dan sou 'n punt aan die einde kom."),
        card("Dit vra iets.", true, "Dus kom 'n vraagteken aan die einde."),
      ]),
      tell("Nou jy. Lees hardop. Vertel of vra dit? En hoe begin dit?"),
    ],
  },
  {
    ...young,
    kind: "sentence-marks",
    prompt: "Lwazi of lwazi: hoe skryf ons 'n naam?",
    when: asksAfr("sentence-marks", "name-word"),
    steps: [
      tell(
        "Die eie naam van 'n mens, plek of dier kry 'n hoofletter, net heel voor.",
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
        "stelsin: vertel iets",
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
        "'n Samestelling is twee of meer woorde wat een nuwe woord maak. Elke deel kan alleen staan.",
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
      tell("Nou jy. Knip elke woord in twee. Is albei dele woorde op hul eie?"),
    ],
    another: [
      tell("'n Ander manier: maak die woord los in 'n paar woorde.", "reënjas → 'n jas vir reën"),
      tryOut("Watter woord kan jy ook so losmaak?", [
        card("leesbaar", false, "'n Baar vir lees? Dit beteken niks nie."),
        card("boekrak", true, "'n Rak vir boeke. Dit werk, dus is dit 'n samestelling."),
      ]),
      tell("Nou jy. Probeer: ''n ... vir ...' of ''n ... van ...'. By watter woord werk dit?"),
    ],
  },
  {
    kind: "built-word",
    band: "4-7",
    prompt: "Is 'bangheid' 'n afleiding?",
    when: asksAfr("built-word", "with-piece"),
    steps: [
      tell(
        "'n Afleiding is 'n woord met 'n stukkie by. Daardie stukkie kan nie alleen staan nie.",
        "bang + [heid] → bangheid",
        "[on] + veilig → onveilig",
      ),
      tryOut("Watter woord is ook 'n afleiding?", [
        card("leesbaar", true, "Lees is 'n woord. Die stukkie -baar staan nie so alleen nie."),
        card("bangbroek", false, "Bang en broek is albei woorde. Dit is 'n samestelling."),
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

/** Kept together so that the shared lesson list needs one line. */
export const AFR_FORM_LESSONS: WordLesson[] = [...times, ...littleWords, ...lines, ...built];
