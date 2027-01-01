/**
 * DRAFT Afrikaans lessons for more Natural Sciences ideas of Grade 7 (ideas.ts), not yet read by a
 * teacher or a first-language reader. The same examples as in English (lessons-ideas-g7b-en.ts).
 */
import { card, tell, tryOut, type WordLesson } from "./lesson";
import type { IdeaKind } from "./ideas";

const idea = (kind: IdeaKind, prompt: string, ...steps: WordLesson["steps"]): WordLesson => ({
  kind,
  band: "4-7",
  prompt,
  steps,
});

export const G7_LATER_IDEAS_AF: WordLesson[] = [
  idea(
    "idea-adapted",
    "'n Pikkewyn swem in yskoue water. Hoekom verkluim dit nie?",
    tell(
      "Kyk na die lyf, en vra waarvoor elke deel goed is.",
      "Digte, olierige vere: hou koue water uit",
      "'n Laag vet: hou hitte binne",
    ),
    tryOut("Jy neem een pikkewyn na 'n warm, droë plek. Wat gebeur met sy lyf?", [
      card(
        "Dit bly 'n lyf vir koue water.",
        true,
        "Een dier kan nie sy lyf verander omdat hy dit nodig het nie. Pikkewyne is aangepas by koue water.",
      ),
      card(
        "Dit verloor gou sy vet en vere.",
        false,
        "'n Nuwe lyf kom nie omdat jy dit nodig het nie. 'n Soort verander net oor baie geslagte.",
      ),
    ]),
    tell("Nou jy. Kyk eers na die lyf. Op watter plek sou dit nuttig wees?"),
  ),
  idea(
    "idea-biosphere",
    "'n Droë been lê in die veld. Tel dit as deel van die biosfeer?",
    tell(
      "Grond, water en lug hoort ook daarby. Vra twee dinge oor 'n dooie voorwerp.",
      "Lewe dit?",
      "Indien nie: kom dit van iets wat gelewe het?",
    ),
    tryOut("Die been lewe nie. Hoort dit steeds daarby?", [
      card(
        "Ja, dit kom van 'n dier.",
        true,
        "'n Lewende liggaam het dit gemaak. Ons noem dit dooie organiese materiaal, en dit hoort daarby.",
      ),
      card(
        "Nee, net lewende dinge hoort daarby.",
        false,
        "Dan word die kos van wurms en sampioene uitgelaat. Hulle leef van wat gesterf het.",
      ),
      card(
        "Ja, elke voorwerp hoort daarby.",
        false,
        "'n Glasbottel lê ook daar. Dit was nooit deel van 'n lewende liggaam nie.",
      ),
    ]),
    tell("Nou jy. Lewe dit, kom dit van iets wat gelewe het, of leef daar iets in?"),
  ),
  idea(
    "idea-microbe",
    "Jy meng gis, louwarm water en suiker. Gou borrel dit. Hoekom?",
    tell(
      "Gis lyk soos droë bruin poeier. Onder 'n mikroskoop sien jy piepklein ronde liggaampies.",
      "Hulle leef van die suiker.",
      "Hulle gee 'n gas af: die borrels.",
      "Hulle maak nog van hulleself.",
    ),
    tryOut("Lewe gis?", [
      card(
        "Ja, dit leef van suiker en vermeerder.",
        true,
        "Dit is wat lewende dinge doen. Dit maak nie saak dat hulle piepklein is nie.",
      ),
      card("Nee, dit is te klein.", false, "Grootte besluit nie. Kyk wat dit met die suiker doen."),
      card(
        "Nee, dit is nie 'n dier of 'n plant nie.",
        false,
        "Dit is waar. Maar daar is meer groepe lewende dinge as net daardie twee.",
      ),
    ]),
    tell("Nou jy. Leef en vermeerder dit? Het jy 'n mikroskoop nodig om dit te sien?"),
  ),
  idea(
    "idea-biodiversity",
    "Twee tuine: 500 rose, of 40 dinge wat almal verskil. Watter een is ryker aan lewe?",
    tell(
      "Moenie tel hoeveel daar is nie. Tel hoeveel verskillende soorte daar is.",
      "Tuin A: 500 rose, almal een soort",
      "Tuin B: kruie, bye, paddas, 'n dammetjie, mos",
    ),
    tryOut("Watter tuin het die meeste verskeidenheid?", [
      card("Tuin B", true, "Minder dinge, maar baie soorte. Verskeidenheid is wat tel."),
      card("Tuin A", false, "Dit het die meeste plante, maar hulle is almal dieselfde soort."),
    ]),
    tell(
      "Die dammetjie tel ook. Waar sou die paddas daarsonder bly?",
      "'n Blyplek weg: die soorte wat dit nodig het ook weg",
    ),
    tell("Nou jy. Wat leef daar wat jy nie eens kan sien nie? En wat het daardie plek nodig?"),
  ),
  idea(
    "idea-invertebrate-group",
    "'n Naakslak het geen skulp nie. Watter soort dier is dit?",
    tell(
      "Nie een van hierdie twee het 'n ruggraat nie. Voel die buitekant en soek dan pote.",
      "Sprinkaan: harde buitekant, pote met gewrigte",
      "Naakslak: sagte lyf, geen pote met gewrigte nie",
    ),
    tryOut("'n Tuinslak het 'n skulp en die naakslak nie. Is hulle in een groep?", [
      card(
        "Ja, albei se lywe is sag.",
        true,
        "Albei is weekdiere (molluske). Baie van hulle het 'n skulp, maar nie almal nie.",
      ),
      card(
        "Nee, die skulp besluit.",
        false,
        "Kyk binne-in die skulp: dieselfde sagte lyf sonder pote met gewrigte.",
      ),
    ]),
    tell(
      "Die sprinkaan is in die ander groep, die geleedpotiges.",
      "Hard aan die buitekant + gewrigte: geleedpotige",
      "Insekte, soos die sprinkaan, het ses pote.",
    ),
    tell("Nou jy. Is die lyf sag, of is dit hard met pote wat gewrigte het?"),
  ),
  idea(
    "idea-seed-place",
    "'n Sipresboom en 'n tamatieplant maak albei sade. Waar groei die sade?",
    tell(
      "Hou elke plant 'n jaar lank dop.",
      "Sipres: klein houtagtige keëls, nooit 'n blom nie",
      "Tamatie: geel blomme, en dan tamaties",
    ),
    tryOut("Waar begin die sade van die tamatie?", [
      card(
        "In die geel blom",
        true,
        "'n Deel binne-in die blom word die tamatie. Die sade groei daarin.",
      ),
      card(
        "In 'n keël",
        false,
        "Jy kry nie 'n keël aan 'n tamatieplant nie. Keëls is vir plante soos die sipres.",
      ),
    ]),
    tell(
      "Die twee groepe het name.",
      "Sade in keëls: gimnosperme",
      "Sade uit blomme: angiosperme, al is die blom klein",
    ),
    tell("Nou jy. Kry hierdie plant ooit blomme of vrugte? Of het dit keëls?"),
  ),
  idea(
    "idea-seed-leaves",
    "Gars of tamatie: watter een se saad het een saadlob?",
    tell(
      "Jy hoef nie die saad oop te maak nie. Drie leidrade loop saam.",
      "Gars: lang, dun blare met lyne langs mekaar",
      "Gars: 'n bos dun wortels, almal ewe dik",
      "Gars: een saadlob, 'n eensaadlobbige",
    ),
    tryOut("'n Tamatieblaar is breed, met lyne soos 'n net. Hoeveel saadlobbe?", [
      card(
        "Twee",
        true,
        "'n Net van lyne en een hoofwortel pas by twee saadlobbe. Dit is 'n tweesaadlobbige.",
      ),
      card("Een", false, "Een saadlob pas by lyne wat langs mekaar loop, soos by gars."),
    ]),
    tell("Nou jy. Kyk na die lyne of die wortels. 'n Dun blaar alleen is nie genoeg nie."),
  ),
  idea(
    "idea-acid-base",
    "Tamatie, tandepasta, petroleumjellie: drie groepe. Hoe sorteer jy hulle?",
    tell(
      "Kos en skoonmaakmiddels kan albei in hierdie groepe val. Soek 'n leidraad.",
      "Kos met 'n suur smaak: sure",
      "Baie dinge wat skoonmaak: basisse",
      "Geen teken van een van die twee: dikwels neutraal",
    ),
    tryOut("Tamatiesap met suiker proe soet. In watter groep is dit?", [
      card(
        "Steeds die sure",
        true,
        "Die suiker steek die suur smaak weg. Die suur is steeds daar.",
      ),
      card("Nou die basisse", false, "Suiker maak nie 'n suur 'n basis nie."),
      card("Nou neutraal", false, "Suiker self is neutraal, maar dit haal nie die suur weg nie."),
    ]),
    tell(
      "Nou jy. Is dit suur kos, iets wat skoonmaak, of nie een nie? Moenie proe om te toets nie.",
    ),
  ),
  idea(
    "idea-alkali",
    "Twee basisse gaan in water. Net een is ook 'n alkali. Watter een?",
    tell(
      "Baie skoonmaakmiddels is basisse. 'n Sterk een kan jou vel brand, daarom dra mense handskoene.",
      "Basisse voel glibberig. Moenie daaraan vat om te toets nie.",
    ),
    tell(
      "Roer nou twee ander basisse in water.",
      "Wassoda: verdwyn in die water",
      "Fyn eierdop: bly op die bodem lê",
    ),
    tryOut("'n Alkali is 'n basis wat oplos. Watter een is dit?", [
      card("Die wassoda", true, "Dit is 'n basis, en dit los op. Albei moet waar wees."),
      card("Die fyn eierdop", false, "Dit is 'n basis, maar dit los nie op nie."),
      card("Al twee", false, "Al twee is basisse. Maar net een los op."),
    ]),
    tell("Nou jy. Is dit 'n basis? Vra dan: los dit op, en kan dit my vel seermaak?"),
  ),
  idea(
    "idea-system",
    "'n Stoomtrein is 'n stelsel. Wat maak dit een?",
    tell(
      "Soek dele, en kyk wat hulle saam doen.",
      "Vuur, ketel, pype, wiele",
      "Haal een deel weg en die trein staan stil.",
    ),
    tryOut("Die vuur brand nog nie. Waar is die energie?", [
      card(
        "Dit wag in die steenkool.",
        true,
        "Dit is daar gestoor as potensiële energie. Die vuur laat dit vry, en dan beweeg die wiele.",
      ),
      card(
        "Daar is nog geen energie nie.",
        false,
        "Vuur maak nie energie uit niks nie. Dit laat vry wat gestoor was.",
      ),
      card("In die wiele", false, "Die wiele staan stil. Bewegingsenergie kom eers later."),
    ]),
    tell(
      "Wat die stelsel laat werk, sê watter soort dit is.",
      "Hitte?  Stroom in drade?  Dele wat beweeg?  'n Lyf?",
    ),
    tell("Nou jy. Watter dele werk saam? Waar wag die energie, en waarheen gaan dit?"),
  ),
  idea(
    "idea-useful-output",
    "'n Wasmasjien beweeg, zoem en word warm. Watter een wil jy hê?",
    tell(
      "Elektriese energie gaan in. Meer as een soort kom uit.",
      "Trommel wat draai",
      "Gezoem",
      "Warm motor",
    ),
    tryOut("Hoekom het iemand hierdie masjien gekoop? Tik waarvoor dit is.", [
      card(
        "Die trommel wat draai",
        true,
        "Om die wasgoed te beweeg, is sy werk. Daardie uitset is dus nuttig.",
      ),
      card("Die gezoem", false, "Dit zoem, maar niemand koop dit vir die geraas nie."),
      card("Die warm motor", false, "Die motor word warm, maar dit was niks skoon nie."),
    ]),
    tell("Nou jy. Waarvoor is hierdie ding? Dit is sy nuttige uitset."),
  ),
  idea(
    "idea-shore",
    "Teen 'n hawemuur leef klipmossels net in een strook. Hoekom daar?",
    tell(
      "Twee keer per dag styg die see teen die muur op en sak weer.",
      "Bo teen die muur: altyd droog",
      "Middelste strook: onder water, dan droog",
      "Onder: altyd onder water",
    ),
    tryOut("Wat gee die stygende see vir die klipmossels?", [
      card(
        "Water, en kos teen die nat muur",
        true,
        "As die see sak, klou hulle styf vas sodat hulle nie uitdroog nie.",
      ),
      card("Niks", false, "Hulle eet piepklein alge, en dié het die water nodig."),
      card("'n Droë plek om te rus", false, "Dit kom as die see sak, nie as dit styg nie."),
    ]),
    tell(
      "So hoort die lewende dinge, die muur en die bewegende see bymekaar.",
      "Sonder die stygende see sou die lewe daar verander.",
    ),
    tell("Nou jy. Watter strook is dit? Wat doen die bewegende water vir die lewe daar?"),
  ),
];
