/**
 * DRAFT Afrikaans lessons for the grammar and word use of kinds-usage.ts, not yet read by a
 * teacher or a first-language reader.
 */
import { asks } from "./kinds-language";
import { matches } from "./kinds-usage";
import { card, keep, mixed, tell, tryOut, type WordLesson } from "./lesson";

const band = "4-7";

// ---- woorde
const words: WordLesson[] = [
  {
    kind: "group-word",
    band,
    when: asks("which"),
    prompt: "Watter woord pas: 'n ___ sprinkane?",
    steps: [
      tell(
        "Een woord kan 'n hele groep noem. Party groepe het hulle eie woord.",
        "dolfyne: 'n [skool]",
        "piesangs: 'n [tros]",
      ),
      tryOut("Duisende sprinkane vlieg saam verby. Watter woord pas by hulle?", [
        card("swerm", true, "'n Swerm is 'n groot groep diere wat saam vlieg."),
        card("skool", false, "Dit is vir diere wat saam swem."),
        card("tros", false, "Dit is vir vrugte wat aan een steel hang."),
      ]),
      tell(
        "Nie seker nie? Dink waar jy elke woord al gehoor het. Een woord kan by meer as een groep pas.",
        "swerm: voëls",
        "skool: dolfyne",
      ),
      tell("Nou jy. Watter woorde pas glad nie by jou groep nie? Trek hulle eerste dood."),
    ],
  },
  {
    kind: "group-word",
    band,
    when: (q) => asks("which")(q) && !matches(q, "bobbejane", "skape", "skepe", "spelers"),
    prompt: "Watter woord pas: 'n ___ bobbejane?",
    steps: [
      tell(
        "Een woord kan 'n hele groep noem. Party groepe het hulle eie woord.",
        "osse voor 'n ploeg: 'n [span]",
        "skepe: 'n [vloot]",
      ),
      tryOut("Dertig bobbejane stap saam oor die berg. Watter woord pas by hulle?", [
        card("trop", true, "Diere wat saam loop, soos bobbejane, skape en leeus, is 'n trop."),
        card("span", false, "'n Span werk of speel saam, soos osse voor 'n ploeg."),
        card("vloot", false, "Dit is vir skepe wat saam vaar."),
      ]),
      tell(
        "Nie seker nie? Dink waar jy elke woord al gehoor het. Een woord kan by meer as een groep pas.",
        "trop: skape, leeus",
        "span: osse, spelers",
      ),
      tell("Nou jy. Watter woorde pas glad nie by jou groep nie? Trek hulle eerste dood."),
    ],
  },
  {
    kind: "group-word",
    band,
    when: asks("find"),
    prompt: "Watter woord is 'n versamelnaam: vloot, skip, matroos of see?",
    steps: [
      tell(
        "'n Versamelnaam is een woord vir 'n hele groep. Vra: is dit 'n groep diere, mense of dinge?",
        "een speler, twee spelers ... 'n [span]",
      ),
      tryOut("Watter woord is die naam van 'n hele groep?", [
        card("vloot", true, "Een skip is nie 'n vloot nie. Al die skepe saam is 'n vloot."),
        card("skip", false, "Dit is net een. Dit noem nie die hele groep nie."),
        card("matroos", false, "Een mens kan 'n matroos wees. Dit is nie 'n groep nie."),
      ]),
      tell(
        "Pasop: 'n meervoud is nie 'n versamelnaam nie. Dit sê net dat daar meer as een is.",
        "skepe: meer as een skip",
        "'n vloot: een groep",
      ),
      tell("Nou jy. Vra by elke woord: is dit 'n groep diere, mense of dinge?"),
    ],
  },
  {
    kind: "short-form",
    band,
    when: asks("kind"),
    prompt: "Watter soort kort vorm is 'TV'?",
    steps: [
      tell("Sê die kort vorm hardop. Sê jy letters, of sê jy 'n woord?", "'kilo': jy sê 'n woord"),
      tryOut("Hoe sê jy 'TV'?", [
        card("letter vir letter", true, "Tee-vee. Jy sê die naam van elke letter."),
        card("as een nuwe woord", false, "Dan sou die letters saam 'n klank maak. Sê dit weer."),
        card("as 'n stuk van 'n langer woord", false, "'Kilo' is so 'n stuk: kilogram."),
      ]),
      tell(
        "Party kort vorms skryf ons net. As ons lees, sê ons die volle woord.",
        "bl. → ons sê [bladsy]",
        "kilo: 'n [stuk] van kilogram",
        "Soweto: [begindele] van meer woorde",
      ),
      tell(
        "Nou jy. Sê ons die volle woord? Is dit 'n stuk van een woord, of begindele van meer woorde?",
      ),
    ],
  },
  {
    kind: "short-form",
    band,
    when: asks("full"),
    prompt: "Waarvoor staan 'Sept.'?",
    steps: [
      tell(
        "'n Kort vorm leen sy letters by die volle woord, in dieselfde volgorde.",
        "Nov. → [Nov]ember",
      ),
      tryOut("Watter volle woord het S, e, p, t in daardie volgorde?", [
        card("September", true, "[Sept]ember: al die letters is daar, in die regte volgorde."),
        card("Sondag", false, "Dit begin met S, maar daar is geen e, p of t nie."),
        card("pette", false, "Hier is geen S nie, en die p staan voor die e."),
      ]),
      tell("Nou jy. Pas die letters by meer as een? Toets elkeen in 'n sin. Watter een maak sin?"),
    ],
  },
  {
    kind: "two-senses",
    band,
    prompt: "In watter sin beteken 'blik' 'n houer vir kos?",
    steps: [
      tell(
        "Een woord, twee betekenisse. Haal die woord uit, en sit die betekenis in sy plek.",
        "betekenis: ['n houer vir kos]",
      ),
      tryOut("In watter sin kan dit 'n houer vir kos wees?", [
        card(
          "Ma maak 'n blik boontjies oop.",
          true,
          "Ma maak 'n houer met boontjies oop. Dit maak sin.",
        ),
        card(
          "Hy gee my 'n kwaai blik.",
          false,
          "Gee hy 'n kwaai houer? Nee. Hier is dit hoe hy kyk.",
        ),
      ]),
      tell("Nou jy. Sit die betekenis in elke sin. Soek jy dieselfde betekenis, of 'n ander een?"),
    ],
  },
  {
    kind: "word-feel",
    band,
    when: asks("feeling"),
    prompt: "'Dapper' of 'roekeloos': watter een is 'n belediging?",
    steps: [
      tell(
        "Twee woorde kan amper dieselfde beteken, maar anders voel. Sê elkeen vir 'n maat.",
        "Jy is so [dapper]!",
        "Jy is so [roekeloos]!",
      ),
      tryOut("By watter woord sal jou maat ongelukkig wees?", [
        card(
          "roekeloos",
          true,
          "Dit sê ook dat iemand baie waag, maar dat dit dom was. Dit voel negatief.",
        ),
        card("dapper", false, "Jou maat sal glimlag. Dit is 'n kompliment: dit voel positief."),
      ]),
      tell("Nou jy. Sê elke woord vir 'n maat. Glimlag hy of sy, of nie?"),
    ],
  },
  {
    kind: "word-feel",
    band,
    when: asks("jargon"),
    prompt: "Watter woord is jargon: 'Die bakker laat die deeg rys'?",
    steps: [
      tell(
        "Party woorde hoort by een werk, sport of stokperdjie. Ons noem dit jargon.",
        "in die bakkery: [rys], [knie]",
      ),
      tryOut("Watter woord het vir 'n bakker 'n spesiale betekenis?", [
        card("rys", true, "Vir 'n bakker beteken dit: die deeg word groter. Dit is 'n vakwoord."),
        card("laat", false, "Almal gebruik daardie woord, elke dag."),
        card("die", false, "Dit is 'n gewone klein woordjie vir almal."),
      ]),
      tell("Nou jy. By watter werk, sport of stokperdjie hoor jy so 'n woord?"),
    ],
  },
  {
    kind: "word-feel",
    band,
    when: asks("everyday"),
    prompt: "'Eish, ek is pootuit, hoor!' Vir wie sal jy dit sê?",
    steps: [
      tell("Dink aan twee mense: jou beste maat, en die skoolhoof."),
      keep("Eish, ek is pootuit, hoor!", "Vir wie sal jy dit net so sê?", [
        card(
          "vir my beste maat",
          true,
          "Kort, los woorde, soos ons elke dag gesels. Dit is informele taal.",
        ),
        card(
          "vir die skoolhoof, in 'n brief",
          false,
          "Daar skryf jy: Ek is baie moeg. Dit is formele taal.",
        ),
      ]),
      tell("Nou jy. Is dit hoe maats gesels, of hoe jy vir iemand belangrik skryf?"),
    ],
  },
];

// ---- sinne en tekste
const texts: WordLesson[] = [
  {
    kind: "two-ways",
    band,
    when: asks("why"),
    prompt: "'Sipho slaan die man met die sambreel.' Wat is snaaks hier?",
    steps: [
      tell("Teken dit in jou kop. Vra dan: kan iemand anders 'n ander prent teken?"),
      keep("Sipho slaan die man met die sambreel.", "By wie is die sambreel?", [
        card(
          "Dit kan by Sipho wees, of by die man.",
          true,
          "Twee verskillende prente pas by dieselfde woorde. So is die sin nie duidelik nie.",
        ),
        card("Net Sipho kan dit hê.", false, "Dalk dra die man dit. Die sin sê dit nie."),
      ]),
      tell(
        "Maak dit reg: sit die woorde langs die mens by wie hulle hoort.",
        "[Met sy sambreel] slaan Sipho die man.",
      ),
      tell("Nou jy. Watter twee prente kan jy by jou sin teken?"),
    ],
  },
  {
    kind: "two-ways",
    band,
    when: asks("which"),
    prompt: "'Ons sien die seuns op die bult.' Hoe maak jy dit duidelik?",
    steps: [
      tell(
        "Teken twee prente: in die een staan die seuns op die bult. En in die ander?",
        "prent 1: die seuns is op die bult",
        "prent 2: ons is op die bult",
      ),
      tryOut("Watter sin pas net by een prent?", [
        card(
          "Van die bult af sien ons die seuns.",
          true,
          "Nou kan dit net een ding beteken: ons staan op die bult.",
        ),
        card(
          "Op die bult sien ons die seuns.",
          false,
          "Wie is op die bult: ons, hulle, of almal? Nog altyd twee prente.",
        ),
      ]),
      tell("Nou jy. Teken elke sin. Watter een gee net een prent, en vertel nog die hele storie?"),
    ],
  },
  {
    kind: "loaded-word",
    band,
    when: asks("feeling"),
    prompt: "Watter sin wil hê jy moet iets voel?",
    steps: [
      tell("Party sinne gee net inligting. Ander kies woorde wat jou hartseer, kwaad of bly maak."),
      tryOut("Watter sin wil jou hart raak?", [
        card(
          "Die eensame ou hond wag treurig by die hek.",
          true,
          "'Eensame' en 'treurig' laat jou jammer voel. Dit is gevoelswoorde.",
        ),
        card(
          "Die hond sit van twee tot vier by die hek.",
          false,
          "Dit sê waar en wanneer. Jy voel niks besonders nie.",
        ),
        card("Die hek is van staal gemaak.", false, "Dit is net inligting oor 'n hek."),
      ]),
      tell(
        "Toets dit: haal die gevoelswoorde uit. Is die gevoel nou weg?",
        "Die hond wag by die hek.",
      ),
      tell("Nou jy. Soek woorde wat jou laat voel, nie woorde wat net inlig nie."),
    ],
  },
  {
    kind: "loaded-word",
    band,
    when: asks("side"),
    prompt: "'Die lawaaierige kinders het weer die park bederf.' Is dit regverdig?",
    steps: [
      tell("Vind eers wat regtig gebeur het. Soek dan die woorde wat sê wat die skrywer dink."),
      keep(
        "Die lawaaierige kinders het weer die park bederf.",
        "Watter woord is nie regverdig teenoor hulle nie?",
        [
          card(
            "bederf",
            true,
            "Dit laat een groep sleg lyk. 'n Kamera sou net kinders sien speel.",
          ),
          card("park", false, "Dit is net die plek waar dit gebeur het."),
          card("die", false, "Dié woord oordeel oor niemand nie."),
        ],
      ),
      tell(
        "'n Regverdige skrywer wys albei kante, en laat jou self besluit.",
        "Veertig kinders het Saterdag in die park gespeel.",
      ),
      tell("Nou jy. Kies die skrywer kant? Watter woorde wys dit?"),
    ],
  },
  {
    kind: "special-mark",
    band,
    when: asks("dots"),
    prompt: "'Iets beweeg in die donker en toe ...' Hoekom die puntjies?",
    steps: [
      tell(
        "Lees dit hardop. Wag 'n oomblik by die drie puntjies, asof jy nog nie klaar is nie.",
        "Iets beweeg in die donker en toe [...]",
      ),
      tryOut("Wat voel jy as die leser daar stilbly?", [
        card(
          "Ek wil weet wat nou gaan gebeur.",
          true,
          "Daar is meer, maar die skrywer gee dit nog nie. Jy moet wag.",
        ),
        card("Dit is verby. Ek kan die boek toemaak.", false, "Dit is wat een punt doen."),
        card(
          "Iemand wil 'n antwoord van my hê.",
          false,
          "Daarvoor is daar 'n ander teken: 'n vraagteken.",
        ),
      ]),
      tell("Nou jy. Lees dit hardop en wag by die puntjies. Hoekom wag die spreker of skrywer?"),
    ],
  },
  {
    kind: "new-paragraph",
    band,
    prompt: "Waar moet hierdie storie 'n nuwe paragraaf kry?",
    steps: [
      tell(
        "Luister waar die teks oor iets anders begin praat.",
        "1. Ons skool het 'n tuin.",
        "2. Ons plant spinasie daar.",
        "3. Vrydae speel ons netbal.",
      ),
      tryOut("Voor watter sin sal jy 'n nuwe een begin?", [
        card("sin 3", true, "Eers gaan dit oor die tuin. Nou gaan dit oor sport."),
        card("sin 2", false, "Spinasie groei in die tuin. Dit hoort nog bymekaar."),
      ]),
      tell(
        "Dit gaan nie oor lank of kort nie, en nie oor hoe vol die bladsy is nie.",
        "tuin + spinasie: bymekaar",
        "netbal: iets anders",
      ),
      tell("Nou jy. Wat verander in die teks net voor 'n nuwe paragraaf?"),
    ],
  },
];

// ---- grammatika
const jobs: WordLesson[] = [
  {
    kind: "noun-phrase",
    band,
    when: asks("find"),
    prompt: "'Die ou rooi bus stop hier.' Watter woorde hoort by 'bus'?",
    steps: [
      tell(
        "Vind eers die selfstandige naamwoord. Versamel dan elke woord wat meer daarvan vertel.",
        "Die ou rooi [bus] stop hier.",
      ),
      tryOut("Sit 'hy' in die plek van die hele groep. Watter groep haal jy uit?", [
        card("Die ou rooi bus", true, "Hy stop hier. Die hele groep is uit, en dit werk."),
        card("rooi bus", false, "Die ou hy stop hier? Daar het woorde agtergebly."),
        card("bus stop", false, "'Stop' is wat hy doen. Dit hoort nie by die naam nie."),
      ]),
      tell("Nou jy. In die plek van watter hele groep kan jy hy, sy, dit of hulle sit?"),
    ],
  },
  {
    kind: "noun-phrase",
    band,
    when: asks("core"),
    prompt: "'die blou, stukkende fiets' Wat is die kern?",
    steps: [
      tell(
        "Die kern is die een woord waaroor al die ander woorde vertel.",
        "die blou, stukkende fiets",
      ),
      tryOut("Trek woorde dood. Watter een moet bly, anders weet niemand waaroor dit gaan nie?", [
        card(
          "fiets",
          true,
          "'Blou' en 'stukkende' vertel van die fiets. Sonder die fiets is daar niks.",
        ),
        card("stukkende", false, "'Die stukkende' wat? Die ding self is weg."),
        card("blou", false, "'Die blou' wat? Dit vertel net hoe die ding is."),
      ]),
      tell("Nou jy. Vra by elke woord: vertel dit van iets, of is dit die ding self?"),
    ],
  },
  {
    kind: "verb-describer",
    band,
    when: asks("find"),
    prompt: "'Ons vee die gevalle blare op.' Wat doen 'gevalle'?",
    steps: [
      tell(
        "Hierdie woord kom van 'n werkwoord: val. Maar kyk wat dit hier doen.",
        "die [gevalle] blare",
      ),
      tryOut("Wat sê 'gevalle' vir jou in hierdie sin?", [
        card(
          "watter blare ons opvee",
          true,
          "Dit beskryf die blare. Die werkwoord doen hier die werk van 'n beskryfwoord.",
        ),
        card("wat ons doen", false, "Ons vee op. 'Gevalle' is nie wat ons doen nie."),
        card("waar die blare lê", false, "Geen woord hier sê waar nie."),
      ]),
      tell(
        "So 'n woord heet 'n deelwoord. Jy kry twee soorte voor 'n naamwoord.",
        "dit gebeur nou: die [lekkende] kraan",
        "dit is klaar: die [geverfde] muur",
      ),
      tell("Nou jy. Watter woord kom van 'n werkwoord, maar beskryf iets? Is dit klaar?"),
    ],
  },
  {
    kind: "verb-describer",
    band,
    when: asks("done"),
    prompt: "'Sello het die bal geskop.' Watter woord is die voltooide deelwoord?",
    steps: [
      tell(
        "Voltooid beteken klaar. Soek eers 'het': hy werk saam met 'n ander woord.",
        "Sello [het] die bal geskop.",
      ),
      tryOut("Wat is klaar gedoen? Watter woord sê dit?", [
        card("geskop", true, "Het ... geskop. Dit staan aan die einde, en dit sê wat klaar is."),
        card("het", false, "Dit help net. Dit sê nie wat gedoen is nie."),
        card("bal", false, "Dit is die ding wat geskop is, nie wat gedoen is nie."),
      ]),
      tell(
        "Meestal kry dit ge- voor. Het die werkwoord al 'n voorvoegsel, soos be-, ont- of ver-? Dan nie.",
        "skop → het [ge]skop",
        "besoek → het besoek",
        "verf → het [ge]verf (hier is ver- nie 'n voorvoegsel nie)",
      ),
      tell("Nou jy. Soek 'het'. Watter woord aan die einde werk saam met hom?"),
    ],
  },
  {
    kind: "adj-place",
    band,
    prompt: "Waar staan 'stowwerig': voor sy naamwoord, of later?",
    steps: [
      tell(
        "'n Byvoeglike naamwoord kan op twee plekke staan.",
        "die [stowwerige] pad: voor die naamwoord",
        "Die pad is [stowwerig]: ná die werkwoord",
      ),
      tryOut("Waar is dit predikatief: ná die werkwoord, nie voor 'n naamwoord nie?", [
        card("Die kat was vaak.", true, "'Vaak' staan ná 'was', en dit vertel van die kat."),
        card("Die vaak kat lê daar.", false, "Hier staan dit voor 'kat'. Dit is attributief."),
        card("Die kat lê daar.", false, "Hier is glad nie 'n woord wat die kat beskryf nie."),
      ]),
      tell(
        "Nou jy. Vind elke beskryfwoord. Staan dit voor sy naamwoord, of alleen ná die werkwoord?",
      ),
    ],
  },
  {
    kind: "clause-job",
    band,
    when: asks("noun", "adjective"),
    prompt: "'Ons het gery toe die son sak.' Wat doen die laaste deel?",
    steps: [
      tell(
        "'n Bysin kan die werk van een woord doen. Vra watter vraag dit beantwoord.",
        "Ons het gery [toe die son sak].",
      ),
      tryOut("Watter vraag beantwoord hierdie deel?", [
        card(
          "Wanneer het ons gery?",
          true,
          "Wanneer, waar en hoekom: dit sê 'n bywoord. So 'n bysin werk soos 'n bywoord.",
        ),
        card("Watter mens bedoel jy?", false, "Hier word geen mens beskryf nie."),
      ]),
      tell(
        "Hier is twee soorte werk wat 'n bysin kan doen:",
        "Watter een? Dit werk soos 'n byvoeglike naamwoord.",
        "Wanneer, waar, hoekom? Dit werk soos 'n bywoord.",
      ),
      tell("Nou jy. Watter een van die twee vrae beantwoord die bysin?"),
    ],
  },
  {
    kind: "clause-job",
    band,
    when: asks("adverb"),
    prompt: "'Die meisie wat wen, is my maat.' Wat doen 'wat wen'?",
    steps: [
      tell(
        "'n Bysin kan die werk van een woord doen. Vra watter vraag dit beantwoord.",
        "Die meisie [wat wen], is my maat.",
      ),
      tryOut("Watter vraag beantwoord hierdie deel?", [
        card(
          "Watter meisie?",
          true,
          "Dit sê watter een, soos 'n byvoeglike naamwoord. So 'n bysin beskryf iemand of iets.",
        ),
        card("Wanneer wen sy?", false, "Die sin sê nie wanneer nie."),
      ]),
      tell(
        "Hier is twee soorte werk wat 'n bysin kan doen:",
        "Watter een? Dit werk soos 'n byvoeglike naamwoord.",
        "Wanneer, waar, hoekom? Dit werk soos 'n bywoord.",
      ),
      tell("Nou jy. Watter een van die twee vrae beantwoord die bysin?"),
    ],
  },
];

export const USAGE_LESSONS_AF: WordLesson[] = mixed([...words, ...texts, ...jobs]);
