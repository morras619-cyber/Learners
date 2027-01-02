/**
 * Nog KONSEP-lesse vir die ander vakke, Afrikaans, 1 Januarie 2027: dieselfde denke as
 * lessons-sub-more-en.ts, in eie Afrikaans geskryf. Die voorbeelde is ons eie. 'n Onderwyser moet
 * elkeen nagaan.
 */
import { ownLesson } from "./kinds-sub";
import { card, tell, tryOut, type Card, type WordLesson } from "./lesson";

const kyk = (show: string[], say: string, cards: Card[]) => ({ ...tryOut(say, cards), show });

export const SUB_MORE_AF: WordLesson[] = [
  {
    kind: "sub-climate-place",
    band: "4-7",
    prompt: "'n Klimaatgrafiek: elke maand warm, reën van Oktober tot Maart. Wat groei daar?",
    steps: [
      tell(
        "'n Klimaatgrafiek sê twee dinge. Saam wys hulle wat daar kan groei.",
        "Hoe warm is dit, en in watter maande?",
        "Hoeveel reën val, en in watter maande?",
      ),
      tryOut(
        "Hier is dit elke maand warm, maar dit reën net van Oktober tot Maart. Wanneer is die gras groen?",
        [
          card(
            "in die nat maande",
            true,
            "Ja. Dit is heeltyd warm, dus hang dit hier van die reën af.",
          ),
          card("die hele jaar", false, "Kyk na Julie. Waar kry die gras dan water?"),
        ],
      ),
      tell(
        "Vra dus wat die plante kry.",
        "warm en heeljaar nat → plante hou nooit op groei nie",
        "warm, met byna geen water nie → baie min plante",
        "lang, harde ryp → net bome met dun, taai blare",
      ),
      {
        ...tryOut("In Januarie swem Sizwe in Durban. Wat dra sy neef in Londen?", [
          card("'n dik jas", true, "Ja. Die twee helftes van die Aarde maak beurte."),
          card(
            "'n swembroek",
            false,
            "Londen lê in die noordelike helfte. Watter helfte leun nou na die Son?",
          ),
        ]),
        show: [
          "een helfte van die Aarde leun na die Son toe: somer",
          "die ander helfte leun weg: winter",
          "reg in die middel: die hele jaar warm",
        ],
      },
      tell("Nou jou vraag. Hoe warm is dit, hoeveel reën val, en in watter maande?"),
    ],
    another: [
      tell("Nog 'n manier: jy gaan bly 'n jaar lank daar. Pak jou tas volgens die grafiek."),
      kyk(
        ["Desember: 32 °C", "Junie: 12 °C"],
        "In watter maand het jy die trui nodig, en is dit soos by ons?",
        [
          card("Junie, net soos ons", true, "Ja. Hierdie plek is dus in ons helfte van die Aarde."),
          card(
            "Desember, anders as ons",
            false,
            "By 32 °C wil jy nie 'n trui hê nie. Kyk na Junie.",
          ),
        ],
      ),
      tryOut("Op 'n ander plek is net ses weke sonder ys. Kan hoë bome daar groei?", [
        card("nee, net lae plantjies", true, "Ja. 'n Boom het 'n langer somer as dit nodig."),
        card("ja, palmbome", false, "Hulle sou verkluim. Hoe lank is dit hier warm?"),
      ]),
      tell("Nou pak jy vir jou vraag. Wat het jy nodig, wanneer, en wat groei om jou?"),
    ],
  },
  {
    kind: "sub-map-height",
    band: "4-7",
    prompt: "'n Kaart van 'n baai: ligblou, blou en donkerblou. Wat sê die kleure vir jou?",
    steps: [
      tell(
        "'n Fisiese kaart wys die Aarde self.",
        "Haal alle mense, huise en grense weg.",
        "Wat is nog oor om te teken?",
      ),
      kyk(
        ["strand | ligblou | blou | donkerblou"],
        "'n Boot vaar van die strand af weg. Wat verander onder die boot by elke kleur?",
        [
          card("hoe diep die water is", true, "Ja. Die kleure gaan in stappe, soos 'n trap."),
          card(
            "hoeveel visse daar is",
            false,
            "Niemand het hulle getel nie. Hoe diep lê die bodem?",
          ),
        ],
      ),
      tell(
        "Op land het elke stap ook sy eie kleur. Die sleutel wys watter een.",
        "die laagste stap → dan die volgende → tot by die punte",
      ),
      tryOut(
        "Waar op die land is die laagste stap: langs die see, of ver binnelands op die pieke?",
        [
          card("langs die see", true, "Ja. Kyk in 'n atlas watter kleur dikwels daar lê."),
          card("op die pieke", false, "Water loop af see toe. Watter kant is dus laag?"),
        ],
      ),
      tell("Nou jou vraag. Dink aan die land sonder mense, en begin by die see."),
    ],
    another: [
      tell("Nog 'n manier: maak 'n kleiberg in 'n bak en gooi 'n bietjie water in."),
      tryOut(
        "Jy trek 'n lyn al langs die rand van die water. Wat is op daardie hele lyn dieselfde?",
        [
          card("hoe hoog die klei is", true, "Ja. Elke plek op die lyn is ewe hoog."),
          card("hoe steil die klei is", false, "Kyk: party kante is steil en ander nie."),
        ],
      ),
      tryOut("Jy gooi drie keer water by en verf elke strook. Watter strook verf jy eerste?", [
        card("die een heel onder", true, "Ja. Die water kom eerste daar, en dan klim dit."),
        card("die een heel bo", false, "Daar kom die water laaste. Waar begin dit?"),
      ]),
      tell("Nou kyk jy na jou vraag asof dit jou kleiberg is. Wat is geverf?"),
    ],
  },
  {
    kind: "sub-colour-mix",
    band: "4-7",
    prompt: "Kea het pers verf. Sy soek lila vir 'n blom. Wat gebeur in die potjie?",
    steps: [
      tryOut("Sy roer wit verf by die pers in. Hoe lyk dit nou?", [
        card("soos ligter pers", true, "Ja. Dit is lila: nog pers, net ligter."),
        card("soos 'n nuwe kleur", false, "Daar is net pers en wit in. Is dit nog pers?"),
      ]),
      tell(
        "Lig en donker van een kleur het name. 'n Ander kleur doen iets anders.",
        "ligter as wat dit was → 'n tint",
        "donkerder as wat dit was → 'n skakering",
        "rooi met geel by → oranje, 'n ander kleur",
        "een kleur, net ligter of donkerder → monochromaties",
      ),
      tryOut("Nou soek sy donker pers vir 'n grot. Waarvoor moet sy oppas?", [
        card("dat dit pers bly", true, "Ja. Donkerder, maar steeds dieselfde kleur."),
        card("dat dit ligter word", false, "Sy wil die ander kant toe. Wat moet dieselfde bly?"),
      ]),
      tell("Nou jou vraag. Word dit ligter of donkerder, of is dit 'n ander kleur?"),
    ],
    another: [
      tell(
        "Nog 'n manier: 'n pers bal lê op die gras, half in die son.",
        "sonkant | kant weg van die son",
      ),
      tryOut("Hoe lyk die pers aan die kant weg van die son?", [
        card(
          "donkerder",
          true,
          "Ja. Daardie kant lê in die skadu. Skadu en skakering klink amper eners.",
        ),
        card("ligter", false, "Geen son val aan daardie kant nie. Kyk na 'n bal buite."),
      ]),
      tryOut("Jy verf die sonkant. Wat roer jy by die pers in?", [
        card("iets ligs", true, "Ja. Dit is dieselfde bal, dus bly dit pers."),
        card("iets groens", false, "Dan word dit modderig. Is die sonkant modderig?"),
      ]),
      tell("Nou hou jy die kleur in jou vraag in die son. Watter kant van die bal is dit?"),
    ],
  },
  {
    kind: "sub-part-job",
    band: "4-7",
    prompt: "'n Ou watermeul maal mielies. Wat doen elke deel?",
    steps: [
      tell(
        "In 'n masjien doen elke deel iets aan die volgende deel. Begin voor.",
        "rivier → wiel → stene → ?",
      ),
      tryOut("Die rivier loop teen die wiel vas. Wat doen dit aan die wiel?", [
        card(
          "Dit laat dit draai",
          true,
          "Ja. Die werk van die rivier is dus om die wiel te stoot.",
        ),
        card(
          "Dit maal die mielies",
          false,
          "Die rivier raak nooit aan die mielies nie. Waaraan wel?",
        ),
      ]),
      tryOut("Die wiel sit aan dieselfde paal as die stene. Wat is die wiel se werk?", [
        card(
          "om die stene te laat beweeg",
          true,
          "Ja. 'n Deel se werk is wat dit aan die volgende een doen.",
        ),
        card("om die rivier te stoot", false, "Dit is agterstevoor. Wie stoot vir wie hier?"),
      ]),
      tell(
        "Net die laaste deel gee wat mense wil hê: hier is dit meel.",
        "Watter deel is eerste? Watter een is laaste?",
      ),
      tell("Nou jou vraag. Sit die dele in 'n ry. Wat doen elkeen aan die volgende?"),
    ],
    another: [
      tell("Nog 'n manier: staan met twee maats in 'n ry. Elkeen is 'n deel van die meul."),
      tryOut("Jy is die wiel. Wie se skouer tik jy?", [
        card("die maat wat die stene is", true, "Ja. Dan weet die stene: nou moet ek beweeg."),
        card(
          "die maat wat die rivier is",
          false,
          "Die rivier het jou eerste getik. Wie is volgende?",
        ),
      ]),
      tryOut("Die wiel gaan huis toe. Wat kom aan die einde van die ry uit?", [
        card("niks", true, "Ja. Elke deel wag vir die een voor hom."),
        card("net soveel meel", false, "Wie sal nou die stene tik? Probeer dit in jou ry."),
      ]),
      tell("Nou gee jy elke deel in jou vraag vir 'n maat. Wie tik vir wie?"),
    ],
  },
  {
    kind: "sub-note-beats",
    band: "4-7",
    when: ownLesson("note names"),
    prompt: "'n Vreemde noot het drie vlaggies. Is dit lank of kort?",
    steps: [
      tell(
        "Teken die noot en kyk daarna. Elke ding wat bykom, maak dit half so lank.",
        "oop ring → stok → ingekleur → een vlaggie → twee vlaggies",
      ),
      tryOut("Twee note: een het twee vlaggies en een het drie. Watter een is korter?", [
        card("die een met drie", true, "Ja. Die derde vlaggie halveer dit nog 'n keer."),
        card("die een met twee", false, "Nog 'n vlaggie maak dit korter. Watter een het meer?"),
      ]),
      tryOut("Jy hou 'n noot agt klappe lank. Halveer dit, en halveer dit weer. Hoe lank nou?", [
        card("twee klappe", true, "Ja. Agt, vier, twee. Gaan so aan van die langste noot af."),
        card("vier klappe", false, "Dit is net een keer gehalveer. Doen dit weer."),
      ]),
      tell(
        "'n Punt langs 'n noot halveer dit nie. Dit tel die helfte van die noot by.",
        "net om te oefen, 10 slae met 'n punt: 10 + 5 = 15",
      ),
      tell(
        "Nou teken jy elke noot in jou vraag. Halveer vir elke ding wat bykom. Soek dan 'n punt.",
      ),
    ],
    another: [
      tell("Nog 'n manier: 'n maat klap egalig hande. Jou voete stap die note."),
      tryOut("Jy gee een tree vir elke twee klappe. Dan stap jy dubbel so vinnig. Wat nou?", [
        card("een tree op elke klap", true, "Ja. Dubbel so vinnig is half so lank vir elke tree."),
        card("een tree in vier klappe", false, "Dit is stadiger. Jou voete moet nou gou maak."),
      ]),
      tryOut("Ma gee 3 treë en 'n muis gee 48 in dieselfde tyd. Wie se tree duur die langste?", [
        card("Ma s'n", true, "Ja. Min treë in dieselfde tyd: elkeen duur lank."),
        card("die muis s'n", false, "Die muis is haastig. Hoe lank duur een klein treetjie?"),
      ]),
      tell("Nou stap jy elke noot in jou vraag. By watter een staan jy die langste stil?"),
    ],
  },
  {
    kind: "sub-stiff-shape",
    band: "4-7",
    when: ownLesson("stiff test"),
    prompt: "Is 'n strook van twee lae stywer as 'n strook van een? Hoe vind jy uit?",
    steps: [
      tell(
        "Moenie raai nie. Doen 'n toets, regtig of in jou kop.",
        "'n strook: hou een punt vas. Hang die ander punt af?",
        "'n raam: druk teen 'n hoek. Leun dit oor?",
      ),
      tryOut("Jy plak twee stroke papier op mekaar vas. Wat doen die los punt?", [
        card("Dit hang minder af", true, "Ja. Dit het dus gehelp: dit buig nou moeiliker."),
        card("Dit hang meer af", false, "Probeer dit met twee stroke. Twee lae is dikker."),
      ]),
      tryOut(
        "'n Raam van vier stokkies leun oor. Jy sit 'n stok van hoek tot hoek vas. Druk weer!",
        [
          card("Dit bly net so", true, "Ja. Dit het ook gehelp. Tel die kante van elke helfte."),
          card("Dit leun net so ver", false, "Die nuwe stok is in die pad. Teken dit en kyk."),
        ],
      ),
      tell("Nou jou vraag. Toets elke antwoord. Buig of leun dit daarna minder?"),
    ],
    another: [
      tell("Nog 'n manier: wees 'n speurder. Soek dinge wat nie mag deursak nie."),
      tryOut("'n Ou gordyn hang los tussen twee stoele. Kan dit 'n koppie in die middel dra?", [
        card("nee, dit sak deur", true, "Ja. Niks in die lap hou sy vorm nie."),
        card("ja, maklik", false, "Dink aan die koppie. Waarheen gaan die lap?"),
      ]),
      tryOut("Dieselfde gordyn lê nou op 'n houtdeur. Hoekom bly die koppie bo?", [
        card("die deur buig nie", true, "Ja. Dit is wat styf beteken: dit hou sy vorm."),
        card("die koppie is ligter", false, "Dit is dieselfde koppie. Wat lê nou daaronder?"),
      ]),
      tell("Nou toets jy elke antwoord op 'n vel karton of 'n raam van stokkies. Wat word stywer?"),
    ],
  },
  {
    kind: "sub-need-want",
    band: "4-7",
    when: ownLesson("how wants behave"),
    prompt: "Lindi het die vlieër gekry wat sy wou hê. Is haar wenslys nou leeg?",
    steps: [
      tell("Vra twee kinders wat hulle graag wil hê. Vra 'n jaar later weer. Vergelyk dan."),
      kyk(
        ["Lindi: 'n vlieër", "Sipho: 'n drom"],
        "Hoekom staan daar nie dieselfde op albei lyste nie?",
        [
          card(
            "hulle hou van ander dinge",
            true,
            "Ja. Wat vir een lekker is, is vir 'n ander vervelig.",
          ),
          card("een lys is verkeerd", false, "Niemand is verkeerd nie. Waarvan hou elkeen?"),
        ],
      ),
      kyk(
        [
          "Lindi verlede jaar: 'n vlieër",
          "sy het dit gekry",
          "Lindi vanjaar: 'n pet soos haar maat s'n",
        ],
        "Wat het gebeur nadat sy die vlieër gekry het?",
        [
          card("'n nuwe wens het gekom", true, "Ja. Kyk na jou eie wense van verlede jaar."),
          card(
            "sy wou niks meer hê nie",
            false,
            "Lees die laaste reël. Wat staan nou op haar lys?",
          ),
        ],
      ),
      tell(
        "Behoeftes is nie so nie. Maak ook daardie lys en sit dit langs die eerste een.",
        "Lindi en Sipho, verlede jaar en nou: water, kos, 'n huis",
      ),
      tell("Nou jou vraag. Hou elke sin teen die twee lyste."),
    ],
    another: [
      tell("Nog 'n manier: jy het 'n winkel. Kyk waarvoor mense vra."),
      tryOut("In die winter wou almal rooi pette hê. Nou bly die rooi pette op die rak. Hoekom?", [
        card("hulle hou nou van iets anders", true, "Ja. Jy sal iets nuuts moet bestel."),
        card("niemand het meer 'n kop nie", false, "Die koppe is nog daar! Wat het wel verander?"),
      ]),
      tryOut("Dieselfde mense kom koop brood. Wat sal jy volgende jaar ook verkoop?", [
        card("die brood", true, "Ja. Hulle het vanjaar en volgende jaar kos nodig."),
        card("die rooi pette", false, "Die mode is al verby. Wat het mense altyd nodig?"),
      ]),
      tell("Nou staan jy met jou vraag agter jou toonbank. Watter antwoord sien jy daar?"),
    ],
  },
  {
    kind: "sub-germ-road",
    band: "1-3",
    when: ownLesson("what washes"),
    prompt: "Sam het modder aan sy hande. Kan hy hulle met konfyt was?",
    steps: [
      tell(
        "Iets waarmee jy was, moet twee dinge doen.",
        "die vuil gaan weg",
        "geen nuwe gemors nie",
      ),
      tryOut("Sam vryf konfyt aan sy modderhande. Wat het hy nou?", [
        card("modder en konfyt", true, "Ja. Konfyt is taai. Jy kan dus nie daarmee was nie."),
        card("skoon hande", false, "Konfyt is taai! Kyk weer na sy hande."),
      ]),
      tell("Nou jou vraag. Vryf elkeen aan jou hande. Wanneer is hulle skoon?"),
    ],
    another: [
      tell("Nog 'n manier: bad 'n pop."),
      tryOut("Jy vryf die pop met groen verf. Is sy nou skoon?", [
        card("nee, sy is vol verf", true, "Ja. Verf laat merke op haar."),
        card("ja, sy is skoon", false, "Kyk na haar gesig. Wat het die verf gedoen?"),
      ]),
      tell("Nou bad jy die pop met elke ding in jou vraag. Help dit haar?"),
    ],
  },
  {
    kind: "sub-need-want",
    band: "4-7",
    when: ownLesson("hard month"),
    prompt: "'n Bril, 'n goue horlosie en 'n haarsny: drie soorte uitgawes. Wat is die verskil?",
    steps: [
      tell(
        "Drie kinders sorteer waaraan hulle geld bestee.",
        "Ayanda, by behoeftes: my bril",
        "Sipho, by begeertes: 'n goue horlosie",
        "Zanele, by dienste: 'n haarsny",
      ),
      tryOut("Vat die bril en die horlosie 'n jaar lank weg. Wie kry swaar by die skool?", [
        card("Ayanda", true, "Ja. Sy kan nie die bord lees nie."),
        card("Sipho", false, "Hy is dalk hartseer. Maar wat kan hy steeds by die skool doen?"),
      ]),
      tryOut("Waarvoor het Zanele betaal?", [
        card("werk wat iemand gedoen het", true, "Ja. Sy kan dit nie in 'n sak sit nie."),
        card("iets vir haar rak", false, "Soek dit op haar rak. Wat het sy regtig gekry?"),
      ]),
      tell("Nou jou vraag. Is dit die meeste soos die bril, die horlosie of die haarsny?"),
    ],
    another: [
      tell(
        "Nog 'n manier: die geld is hierdie maand min. Ma kyk na haar lys.",
        "mieliemeel, taxigeld werk toe, 'n rekenaarspeletjie",
      ),
      tryOut("Een ding moet van die lys af. Watter een maak die minste saak vir die gesin?", [
        card("die rekenaarspeletjie", true, "Ja. Niemand ly honger of verloor 'n werk nie."),
        card("die mieliemeel", false, "Dink aan aandete. Wat gaan hulle eet?"),
      ]),
      tell("Oor wat op die lys bly, sê Ma: 'Dit is ons behoeftes.'"),
      tell("Nou jou vraag. Bly dit hierdie maand op Ma se lys? Is dit een van haar behoeftes?"),
    ],
  },
  {
    kind: "sub-money-way",
    band: "4-7",
    when: ownLesson("in and out words"),
    prompt: "'Uitgang', 'uitvoer', 'uitasem': wat is in al drie woorde dieselfde?",
    steps: [
      tell(
        "Party lang woorde gee met hul eerste letters 'n leidraad.",
        "uit-: uitgang, uitvoer, uitasem",
        "in-: ingang, invoer, inasem",
      ),
      tryOut("'n Plaas voer lemoene uit. Waarheen gaan die lemoene?", [
        card("na 'n ander land", true, "Ja. Die eerste deel van 'uitvoer' sê dit vir jou."),
        card("na ons land toe", false, "Dit is invoer. Dink aan die uitgang van 'n winkel."),
      ]),
      tryOut("Asem in. Waarheen gaan die lug?", [
        card("na jou longe toe", true, "Ja. Ook hier wys die eerste deel die rigting."),
        card("weg van jou longe af", false, "Doen dit stadig. Word jou bors groter of kleiner?"),
      ]),
      tell("Nie elke woord het so 'n leidraad nie. Doen eers die woorde wat een het."),
      tell("Nou jou vraag. Kyk na die eerste letters. Watter kant toe gaan die geld?"),
    ],
    another: [
      tell(
        "Nog 'n manier: Nomsa verkoop vetkoek. Haar boekie het drie bladsye.",
        "bladsy 1: my skatting vir volgende maand",
        "bladsy 2: R20 van 'n klant",
        "bladsy 3: R35 vir gas",
      ),
      tryOut("Sy verkoop nog vier vetkoeke. Op watter bladsy skryf sy dit?", [
        card("bladsy 2", true, "Ja. Nou is daar meer in haar blik."),
        card("bladsy 3", false, "Kyk in haar blik. Is daar nou meer in, of minder?"),
      ]),
      tryOut("Vir volgende maand skryf sy: 'meel, R120'. Wat sal dit met haar blik doen?", [
        card(
          "dit leër maak",
          true,
          "Ja. Dit het nog nie gebeur nie, maar die rigting is dieselfde.",
        ),
        card("dit voller maak", false, "Wie kry die R120: Nomsa of die winkel?"),
      ]),
      tell("Nou jou vraag. Is dit 'n skatting vooruit, 'n voller blik of 'n leër blik?"),
    ],
  },
];
